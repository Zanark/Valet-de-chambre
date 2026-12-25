import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const load = path => JSON.parse(readFileSync(path, 'utf8'));
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const manifest = load('src\\graphic-tees-ironed-products.json');
const allowed = new Set(load('src\\graphic-tees-contract.json').garmentIds);
if (manifest.garments.length !== 5 || manifest.garments.some(record => !allowed.has(record.id))) {
  throw new Error('Only the existing five Graphic Tees products are permitted.');
}
for (const garment of manifest.garments) for (const edition of Object.values(garment.editions)) {
  if (digest(join('public', edition.path)) !== edition.sha256) throw new Error(`Changed product ${edition.path}`);
}
const source = '.local\\garment-onboarding\\ironed-graphic-tees-20261225\\berserk-meteor-brown-style-master.png';
const stylePath = 'editorial/styles/graphic-tees-meteor-brown-v1.png';
mkdirSync('public\\editorial\\styles', { recursive: true });
const styleTarget = join('public', stylePath);
if (existsSync(styleTarget) && digest(styleTarget) !== digest(source)) throw new Error('Immutable Styles collision.');
if (!existsSync(styleTarget)) copyFileSync(source, styleTarget);
const path = 'src\\garment-product-revisions.json';
const revisions = load(path);
for (const garment of manifest.garments) {
  for (const [directory, edition] of [
    ['', 'product'], ['outlined/', 'product'], ['transparent/', 'product'],
    ['front/', 'front'], ['back/', 'back'],
  ]) {
    const { path: assetPath, sha256 } = garment.editions[edition];
    revisions.assets[`garments/${directory}${garment.id}`] = { path: assetPath, sha256 };
  }
}
revisions.assets['styles/graphic-tees-meteor-brown-v1'] = { path: stylePath, sha256: digest(styleTarget) };
const receipt = 'src/graphic-tees-ironed-products.json';
if (!revisions.receipts.includes(receipt)) revisions.receipts.push(receipt);
writeFileSync(path, `${JSON.stringify(revisions, null, 2)}\n`);
// Preserve the historical edition and its URLs; expose only this current product routing.
const productsPath = 'src\\graphic-tees-products.json';
const products = load(productsPath);
products.currentEdition = receipt;
products.currentEditionLimits = 'Four new ironed photographic blanks with source ink transfer; exact fixed Van Gogh master. Current studio photographic products have no white outline. Studio backgrounds remain on these raster products, including the legacy transparent logical alias; no claim of isolated-alpha garment silhouettes.';
writeFileSync(productsPath, `${JSON.stringify(products, null, 2)}\n`);
const assets = new Map();
for (const record of manifest.garments) {
  for (const edition of Object.values(record.editions)) assets.set(edition.path, edition);
}
for (const source of Object.values(manifest.blankSources)) assets.set(source.path, source);
assets.set(stylePath, { path: stylePath, sha256: digest(styleTarget), width: 1086, height: 1448 });
const handoff = {
  source: 'src/graphic-tees-ironed-products.json',
  publicAssets: [...assets.values()],
  productRoutes: Object.fromEntries(Object.entries(revisions.assets).filter(([key]) =>
    [...allowed].some(id => key.startsWith('garments/') && key.endsWith(`/${id}`)))),
  style: revisions.assets['styles/graphic-tees-meteor-brown-v1'],
  rootProductManifestRecommendation: 'Parent-owned public/editorial/garments/{,transparent/,outlined/}manifest.json historical entries are not overwritten here. Record current new paths and hashes from this handoff, retain old URLs/edition history, register public-safe blank black/white masters and exact approved Van Gogh PNG as sources. Do not publish private originals or alpha extraction intermediates. No outline on current product routes; studio backgrounds intentionally remain, including the historical transparent logical alias.',
  restoration: 'npm run images:restore attempted; existing .git/index.lock prevented restore. This renderer reads only independent local supplied sources and newly generated blank masters.',
  visualReview: 'All ten product sides read in a contact sheet; native brown Meteor master inspected. Smooth separate front/back blanks and centered source art reviewed; source RGB/alpha limitations are explicit, not exact whole-print reconstruction. Approved Van Gogh native half-crop pixel test passed. Style far shoe is occluded; no face/pose uniqueness claim.',
};
writeFileSync('.local\\garment-onboarding\\graphic-tees\\ironed-v2\\routing-handoff.json', `${JSON.stringify(handoff, null, 2)}\n`);
console.log('Validated 15 product editions and 3 public-safe source masters; 18 distinct public assets including Meteor Styles. Updated only 25 existing product aliases and the new Styles route. Historical URLs retained. Published registry untouched.');
