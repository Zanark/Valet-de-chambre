import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export function registerCurrentProducts(root, garments, revisions, additions = new Set()) {
  const publicRoot = resolve(root, 'public');
  const sourceFor = garment => garment.generatedBlank ?? garment.editions.native ?? garment.editions.opaque ?? garment.editions.product;
  const verify = edition => {
    const path = resolve(publicRoot, edition.path);
    if (!path.startsWith(publicRoot + sep)
      || createHash('sha256').update(readFileSync(path)).digest('hex') !== edition.sha256) {
      throw new Error(`Invalid current product asset: ${edition.path}`);
    }
  };
  const plans = ['', 'transparent', 'outlined'].map(kind => {
    const directory = resolve(publicRoot, 'editorial', 'garments', kind);
    const filename = resolve(directory, 'manifest.json'), original = readFileSync(filename, 'utf8');
    const manifest = JSON.parse(original);
    const historical = [...(manifest.historicalEditions ?? [])], sources = [...(manifest.sources ?? [])];
    const assetPath = edition => relative(directory, resolve(publicRoot, edition.path)).split(sep).join('/');
    for (const garment of garments) {
      const index = manifest.garments.findIndex(entry => entry.id === garment.id);
      if (index < 0 ? !additions.has(garment.id) : manifest.garments.filter(entry => entry.id === garment.id).length !== 1) {
        throw new Error(`Missing or duplicated current product identity: ${garment.id}`);
      }
      const alias = `garments/${kind ? kind + '/' : ''}${garment.id}`;
      const revision = revisions[alias];
      const edition = Object.values(garment.editions).find(value => value.path === revision?.path);
      if (!edition || edition.sha256 !== revision.sha256) throw new Error(`Unknown current product edition: ${alias}`);
      const source = sourceFor(garment);
      verify(edition); verify(source);
      const previous = manifest.garments[index];
      if (previous && (previous.sha256 !== edition.sha256 || previous.path !== assetPath(edition))
        && !historical.some(entry => entry.id === previous.id && entry.path === previous.path && entry.sha256 === previous.sha256)) {
        historical.push(previous);
      }
      const { editions: _, width: _width, height: _height, generatedBlank, ...metadata } = garment;
      manifest.garments[index < 0 ? manifest.garments.length : index] = {
        ...metadata, ...edition,
        ...(generatedBlank ? { generatedBlank: { ...generatedBlank, path: assetPath(generatedBlank) } } : {}),
        path: assetPath(edition),
        source: assetPath(source),
        sourceSHA256: source.sha256,
        method: garment.method ?? (garment.fixedPhotograph
          ? 'Unchanged owner-approved supplied garment-only image'
          : 'Ironed photographic blank with retained, non-regenerated source-print transfer'),
      };
      const sourcePath = assetPath(source);
      const existing = sources.find(entry => entry.path === sourcePath);
      if (existing && existing.sha256 !== source.sha256) throw new Error(`Historical source bytes changed: ${sourcePath}`);
      if (!existing) sources.push({
        ...source, path: sourcePath,
        method: source.method ?? (garment.fixedPhotograph
          ? 'Unchanged owner-approved supplied garment-only image; no photography or fit claim'
          : 'Native generated garment-only photographic reference; not the actual owned garment'),
      });
    }
    manifest.sources = sources;
    manifest.historicalEditions = historical;
    const ending = original.includes('\r\n') ? '\r\n' : '\n';
    return { filename, text: (JSON.stringify(manifest, null, 2) + '\n').replace(/\n/g, ending) };
  });
  for (const plan of plans) writeFileSync(plan.filename, plan.text);
  return plans.map(plan => plan.filename);
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  const read = filename => JSON.parse(readFileSync(resolve(root, filename), 'utf8'));
  const graphic = read(resolve('src', 'graphic-tees-sticker-products.json'));
  const collared = read(resolve('src', 'collared-shirts-products.json'));
  const only = process.argv[2];
  if (process.argv.length > 3 || only && !only.startsWith('--only=')) throw new Error('Expected --only=<garment-id>.');
  const all = [...graphic.garments, ...collared.garments];
  const garments = only ? all.filter(garment => garment.id === only.slice('--only='.length)) : all;
  if (!garments.length) throw new Error(`Unknown current garment: ${only}`);
  const files = registerCurrentProducts(root, garments, read(resolve('src', 'garment-product-revisions.json')).assets,
    new Set([...graphic.additions, ...(collared.additions ?? [])]));
  console.log(`Registered ${garments.length} current product identities in ${files.length} manifests; historical rows and image bytes retained.`);
}
