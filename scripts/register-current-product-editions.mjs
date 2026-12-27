import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export function fixedPoloProducts(root) {
  const read = filename => JSON.parse(readFileSync(resolve(root, filename), 'utf8'));
  const stickers = new Map(read('src/polo-sticker-products.json').garments.map(row => [row.id, row]));
  return ['forest-polo', 'golf-green-polo', 'ivory-cyan-polo'].map(id => {
    const { garment, product } = read(`src/polo-items/${id}.json`);
    if (garment.id !== id || garment.model !== 'polo-shirt' || product.path !== `editorial/garments/polos-v1/${id}.png`) {
      throw new Error(`Unknown approved polo product: ${id}`);
    }
    const sticker = stickers.get(id);
    if (sticker) return { ...sticker, sourceEdition: product, editions: { opaque: product, ...sticker.editions } };
    return {
      id, revision: 'polos-v1', fixedPhotograph: true, layout: 'front-only',
      method: 'Unchanged owner-supplied standalone polo PNG. No recolouring, pattern transfer, overlays or invented garment views.',
      limits: 'Standalone product reference only. Size, fibre, actual fit and an unpictured rear view are not established.',
      editions: { opaque: product, transparent: product, outlined: product },
    };
  });
}

export function registerCurrentProducts(root, garments, revisions, additions = new Set()) {
  const publicRoot = resolve(root, 'public');
  const sourceFor = garment => garment.sourceEdition ?? garment.generatedBlank ?? garment.editions.native ?? garment.editions.opaque ?? garment.editions.product;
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
      const { sourceReference } = edition;
      if (sourceReference && (Object.keys(sourceReference).length !== 2 ||
        !['left', 'right'].includes(sourceReference.panel) || !/^[a-f0-9]{64}$/.test(sourceReference.sha256))) {
        throw new Error(`Invalid local panel provenance: ${alias}`);
      }
      const source = sourceReference ? undefined : sourceFor(garment);
      verify(edition);
      if (source) verify(source);
      const previous = manifest.garments[index];
      if (previous && (previous.sha256 !== edition.sha256 || previous.path !== assetPath(edition))
        && !historical.some(entry => entry.id === previous.id && entry.path === previous.path && entry.sha256 === previous.sha256)) {
        historical.push(previous);
      }
      const { editions: _, width: _width, height: _height, generatedBlank, sourceEdition: _source, ...metadata } = garment;
      if (sourceReference) delete metadata.sourceSHA256;
      manifest.garments[index < 0 ? manifest.garments.length : index] = {
        ...metadata, ...edition,
        ...(generatedBlank ? { generatedBlank: { ...generatedBlank, path: assetPath(generatedBlank) } } : {}),
        path: assetPath(edition),
        ...(source ? { source: assetPath(source), sourceSHA256: source.sha256 } : {}),
        method: edition.method ?? garment.method ?? (garment.fixedPhotograph
          ? 'Unchanged owner-approved supplied garment-only image'
          : 'Ironed photographic blank with retained, non-regenerated source-print transfer'),
      };
      if (!source) continue;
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
  const target = process.argv[2];
  if (process.argv.length > 3 || target && target !== '--solid-oversized' && !target.startsWith('--only=')) {
    throw new Error('Expected --only=<garment-id>[,<garment-id>...] or --solid-oversized.');
  }
  const revisionPath = resolve('src', 'garment-product-revisions.json');
  const revisionText = readFileSync(revisionPath, 'utf8');
  const revisions = JSON.parse(revisionText);
  const solidPath = 'editorial/garments/solid-oversized-v1';
  const prepared = read(resolve('public', solidPath, 'manifest.json'));
  const sourceEdition = {
    path: 'editorial/garments/transparent/navy-half-sleeve.webp', sha256: prepared.source.sha256,
    width: 600, height: 800, method: 'Retained smooth garment-only photographic source',
  };
  const solid = prepared.garments.map(({ id, editions }) => ({
    id, revision: 'solid-oversized-v1', method: prepared.method,
    limits: 'Approximate garment-only reference. Colours, fabric, geometry and fit are not exact.',
    sourceEdition,
    editions: Object.fromEntries(Object.entries({ opaque: editions.product, transparent: editions.transparent, outlined: editions.outlined })
      .map(([kind, edition]) => [kind, { ...edition, path: `${solidPath}/${edition.path}` }])),
  }));
  const activate = target === '--solid-oversized';
  if (activate) {
    const { readOwnedInventory } = await import('./read-owned-inventory.mjs');
    const owned = new Map(readOwnedInventory(root).map(garment => [garment.id, garment]));
    for (const { id, editions } of solid) {
      if (owned.get(id)?.model !== 'short-sleeve') throw new Error(`Prepared product is not an installed half sleeve: ${id}`);
      for (const [kind, { path, sha256 }] of Object.entries(editions)) {
        revisions.assets[`garments/${kind === 'opaque' ? '' : `${kind}/`}${id}`] = { path, sha256 };
      }
    }
    const receipt = `public/${solidPath}/manifest.json`;
    if (!revisions.receipts.includes(receipt)) revisions.receipts.push(receipt);
  }
  const activeSolid = solid.filter(garment => revisions.assets[`garments/outlined/${garment.id}`]);
  const polo = fixedPoloProducts(root);
  const traditional = read(resolve('src', 'traditional-wear-products.json')).garments;
  const businessCasual = read(resolve('src', 'business-casual-braces-products.json')).garments;
  const inventoryOnly = read(resolve('src', 'inventory-only-products.json')).garments;
  const sweatpants = read(resolve('src', 'sweatpants-products.json')).garments;
  const shacket = read(resolve('public', 'editorial', 'garments', 'sources', 'olive-ribbed-shacket-supplied-20261227-v1.json'));
  const all = [...graphic.garments, ...collared.garments, ...activeSolid, ...polo, ...traditional, ...businessCasual, shacket, ...inventoryOnly, ...sweatpants];
  const ids = target && !activate ? new Set(target.slice('--only='.length).split(',')) : undefined;
  const garments = activate ? activeSolid : ids ? all.filter(garment => ids.has(garment.id)) : all;
  if (!garments.length || ids && garments.length !== ids.size) throw new Error(`Unknown current garment: ${target}`);
  const files = registerCurrentProducts(root, garments, revisions.assets,
    new Set([...graphic.additions, ...(collared.additions ?? []), ...activeSolid.map(garment => garment.id),
      ...polo.map(garment => garment.id), ...traditional.map(garment => garment.id), ...businessCasual.map(garment => garment.id),
      ...inventoryOnly.map(garment => garment.id), ...sweatpants.map(garment => garment.id)]));
  if (activate) {
    const ending = revisionText.includes('\r\n') ? '\r\n' : '\n';
    writeFileSync(revisionPath, (JSON.stringify(revisions, null, 2) + '\n').replace(/\n/g, ending));
  }
  console.log(`Registered ${garments.length} current product identities in ${files.length} manifests; historical rows and image bytes retained.`);
}
