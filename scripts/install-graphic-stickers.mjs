import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { registerCurrentProducts } from './register-current-product-editions.mjs';

const root = process.cwd();
const input = resolve(process.argv[2] ?? '.local/garment-onboarding/graphic-stickers-v1');
const release = 'graphic-stickers-v1', id = 'lavender-gojo-graphic-tee';
const folder = `editorial/garments/${release}`;
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const editionFolders = { opaque: '', transparent: 'transparent/', outlined: 'outlined/', front: 'front/', back: 'back/' };
const copied = [];

function addAsset(source, path, sha256, [width, height]) {
  assert.equal(hash(source), sha256, `Changed staged artwork: ${basename(source)}`);
  const destination = join(root, 'public', path);
  if (existsSync(destination)) assert.equal(hash(destination), sha256, `Immutable asset collision: ${path}`);
  copied.push([source, destination]);
  return { path, sha256, width, height };
}

const existing = read(join(input, 'existing', 'products.json'));
assert.equal(existing.garments.length, 5);
const previousIds = read(join('src', 'graphic-tees-contract.json')).garmentIds;
assert.deepEqual(new Set(existing.garmentIds), new Set(previousIds.filter(key => key !== id)));
const garments = existing.garments.map(record => ({
  ...record,
  editions: Object.fromEntries(Object.entries(record.editions).map(([kind, edition]) => [kind,
    addAsset(join(input, 'existing', basename(edition.path)), edition.path, edition.sha256, [edition.width, edition.height])])),
}));
const gojo = read(join(input, 'gojo', 'asset-receipt.json'));
assert.equal(gojo.garmentId, id);
const mapped = { opaque: 'product', transparent: 'transparent', outlined: 'outlined', front: 'frontDetail', back: 'backDetail' };
garments.push({
  id, revision: release, layout: 'front-left-back-right',
  poseSourceSHA256: gojo.sourceFiles.c64853.sha256,
  printSources: Object.fromEntries(Object.entries(gojo.sources).filter(([role]) => role === 'front' || role === 'back')
    .map(([role, record]) => [role, { sha256: gojo.sourceFiles[record.from].sha256, sourceCrop: record.sourceCrop }])),
  method: 'Lavender photographic garment composite with the supplied Gojo print pixels, transparent matte and white sticker edge.',
  limits: 'Product-photo approximation with front left and back right. Supplied print lettering and artwork are not redrawn. Crop, shading and placement are approximate; original fabric, dye, dimensions and worn fit are not established. The standalone back detail fills the occluded sleeve with a local mirrored fabric patch.',
  editions: Object.fromEntries(Object.entries(mapped).map(([kind, name]) => {
    const edition = gojo.outputs[name];
    return [kind, addAsset(join(input, 'gojo', edition.path), `${folder}/${edition.path}`, edition.sha256, edition.size)];
  })),
});
const fragment = gojo.templateSuggestion;
addAsset(join(input, 'gojo', basename(fragment.path)), fragment.path, fragment.sha256, gojo.outputs.frontFragment.size);
const manifestPath = join('src', 'graphic-tees-sticker-products.json');
const manifest = { schemaVersion: 1, additions: [id], garments };
const revisionsPath = join('src', 'garment-product-revisions.json');
const revisions = read(revisionsPath);
for (const garment of garments) {
  for (const [kind, alias] of Object.entries(editionFolders)) {
    const { path, sha256 } = garment.editions[kind];
    revisions.assets[`garments/${alias}${garment.id}`] = { path, sha256 };
  }
}
const collared = read(join('src', 'collared-shirts-products.json')).garments;
for (const garment of collared) {
  const { path, sha256 } = garment.editions.outlined;
  revisions.assets[`garments/outlined/${garment.id}`] = { path, sha256 };
}
const receipt = 'src/graphic-tees-sticker-products.json';
if (!revisions.receipts.includes(receipt)) revisions.receipts.push(receipt);
const templatePath = join('src', 'graphic-tees-templates.json');
const previews = read(templatePath);
const { path, sha256, sourceSHA256, sourceCrop, box } = fragment;
previews.garments[id] = [{ path, sha256, sourceSHA256, sourceCrop, box }];
for (const [source, destination] of copied) {
  if (existsSync(destination)) continue;
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
}
registerCurrentProducts(root, [...garments, ...collared], revisions.assets, new Set(manifest.additions));
write(manifestPath, manifest);
write(revisionsPath, revisions);
write(templatePath, previews);
console.log(`Registered ${garments.length} Graphic Tee sticker sets, one Gojo preview fragment, and ${collared.length} current collared cutouts.`);
