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
function write(path, value) {
  const ending = existsSync(path) && readFileSync(path, 'utf8').includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`.replaceAll('\n', ending));
}
const editionFolders = { opaque: '', transparent: 'transparent/', outlined: 'outlined/', front: 'front/', back: 'back/' };
const copied = [];

function copyAssets() {
  for (const [source, destination] of copied) {
    if (existsSync(destination)) continue;
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(source, destination);
  }
}

function addAsset(source, path, sha256, [width, height]) {
  assert.equal(hash(source), sha256, `Changed staged artwork: ${basename(source)}`);
  const destination = join(root, 'public', path);
  if (existsSync(destination)) assert.equal(hash(destination), sha256, `Immutable asset collision: ${path}`);
  copied.push([source, destination]);
  return { path, sha256, width, height };
}

function installGaruda() {
  const garmentId = 'garuda-graphic-tee';
  const staged = read(join(input, 'garuda.json'));
  assert.equal(staged.product.id, garmentId);
  assert.equal(staged.product.layout, 'front-left-back-right');
  assert.deepEqual(Object.keys(staged.product.editions), Object.keys(editionFolders));
  assert.equal(staged.fragments.length, 3);
  const productsPath = join('src', 'graphic-tees-sticker-products.json');
  const revisionsPath = join('src', 'garment-product-revisions.json');
  const templatePath = join('src', 'graphic-tees-templates.json');
  const products = read(productsPath), revisions = read(revisionsPath), previews = read(templatePath);
  for (const [kind, alias] of Object.entries(editionFolders)) {
    const edition = staged.product.editions[kind];
    const filename = basename(edition.path);
    assert.ok(filename.startsWith(`${garmentId}-`));
    assert.equal(edition.path, `${folder}/${filename}`);
    const { path, sha256 } = addAsset(join(input, filename), edition.path, edition.sha256, [edition.width, edition.height]);
    revisions.assets[`garments/${alias}${garmentId}`] = { path, sha256 };
  }
  for (const fragment of staged.fragments) {
    const filename = basename(fragment.path);
    assert.ok(filename.startsWith(`${garmentId}-`));
    assert.equal(fragment.path, `editorial/graphic-templates/artwork/${filename}`);
    assert.equal(fragment.sourceSHA256, staged.product.sourceSHA256);
    const [x, y, right, bottom] = fragment.sourceCrop;
    addAsset(join(input, filename), fragment.path, fragment.sha256, [right - x, bottom - y]);
  }
  const installed = products.garments.find(garment => garment.id === garmentId);
  if (installed) assert.deepEqual(installed, staged.product);
  else {
    products.additions.push(garmentId);
    products.garments.push(staged.product);
  }
  if (previews.garments[garmentId]) assert.deepEqual(previews.garments[garmentId], staged.fragments);
  previews.garments[garmentId] = staged.fragments;
  copyAssets();
  registerCurrentProducts(root, [staged.product], revisions.assets, new Set([garmentId]));
  write(productsPath, products);
  write(revisionsPath, revisions);
  write(templatePath, previews);
  console.log('Registered five Garuda product editions and three print fragments without changing the other tees.');
}

if (process.argv[3] === '--garuda') {
  installGaruda();
  process.exit(0);
}

const existing = read(join(input, 'existing', 'products.json'));
assert.equal(existing.garments.length, 5);
const previousIds = read(join('src', 'graphic-tees-contract.json')).garmentIds;
assert.deepEqual(new Set(existing.garmentIds), new Set(previousIds.filter(key => key !== id)));
const stagedGarments = existing.garments.map(record => ({
  ...record,
  editions: Object.fromEntries(Object.entries(record.editions).map(([kind, edition]) => [kind,
    addAsset(join(input, 'existing', basename(edition.path)), edition.path, edition.sha256, [edition.width, edition.height])])),
}));
const gojo = read(join(input, 'gojo', 'asset-receipt.json'));
assert.equal(gojo.garmentId, id);
const mapped = { opaque: 'product', transparent: 'transparent', outlined: 'outlined', front: 'frontDetail', back: 'backDetail' };
stagedGarments.push({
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
const current = read(manifestPath);
const currentById = new Map(current.garments.map(garment => [garment.id, garment]));
// The historical batch can restore its files without replacing a reviewed current record.
const garments = stagedGarments.map(garment => currentById.get(garment.id) ?? garment);
const additions = current.garments.filter(garment => !garments.some(next => next.id === garment.id));
garments.push(...additions);
const manifest = { ...current, additions: [id, ...additions.map(garment => garment.id)], garments };
const revisionsPath = join('src', 'garment-product-revisions.json');
const revisions = read(revisionsPath);
for (const garment of garments) {
  for (const [kind, { path, sha256 }] of Object.entries(garment.editions)) {
    assert.ok(Object.hasOwn(editionFolders, kind), `Unknown Graphic Tee edition: ${kind}`);
    const alias = editionFolders[kind];
    revisions.assets[`garments/${alias}${garment.id}`] = { path, sha256 };
  }
}
const collared = read(join('src', 'collared-shirts-products.json'));
for (const garment of collared.garments) {
  const { path, sha256 } = garment.editions.outlined;
  revisions.assets[`garments/outlined/${garment.id}`] = { path, sha256 };
}
const receipt = 'src/graphic-tees-sticker-products.json';
if (!revisions.receipts.includes(receipt)) revisions.receipts.push(receipt);
const templatePath = join('src', 'graphic-tees-templates.json');
const previews = read(templatePath);
const { path, sha256, sourceSHA256, sourceCrop, box } = fragment;
previews.garments[id] = [{ path, sha256, sourceSHA256, sourceCrop, box }];
copyAssets();
registerCurrentProducts(root, [...garments, ...collared.garments], revisions.assets,
  new Set([...manifest.additions, ...(collared.additions ?? [])]));
write(manifestPath, manifest);
write(revisionsPath, revisions);
write(templatePath, previews);
console.log(`Registered ${garments.length} Graphic Tee sticker sets and ${collared.garments.length} current collared cutouts.`);
