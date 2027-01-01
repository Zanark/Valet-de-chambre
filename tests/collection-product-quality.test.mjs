import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { validateCollectionProducts } from '../scripts/check-collection-products.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(join(root, path));
const transitionPath = 'scripts/collection-product-transition.json';
const reviewPath = 'config/collection-product-reviews.json';
const outlineDir = 'public/editorial/garments/outlined';
const legacyId = 'charcoal-tee';
const transition = JSON.parse(read(transitionPath));
const [legacyPath] = transition.originals[legacyId];
const replacementPath = 'public/editorial/garments/revisions/new-sticker.webp';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function fixture(t) {
  const base = join(root, '.local', `collection-quality-test-${randomUUID()}`);
  const dist = join(base, 'dist');
  t.after(() => rmSync(base, { recursive: true, force: true }));
  function save(path, bytes) {
    const filename = join(base, path);
    mkdirSync(dirname(filename), { recursive: true });
    writeFileSync(filename, bytes);
  }
  const saveJson = (path, value) => save(path, JSON.stringify(value));
  function retain(legacy = false, originals = transition.originals) {
    saveJson(transitionPath, { ...transition, originals, retired: Object.keys(originals).filter(id => !legacy || id !== legacyId) });
  }
  function receipt(...reviews) { saveJson(reviewPath, { schemaVersion: 1, reviews }); }
  function image(id, path, bytes, overrides = {}) {
    const sha256 = hash(bytes);
    const { width = 600, height = 800, declaredPath = posix.relative(outlineDir, path), version = sha256.slice(0, 12), category = 'top' } = overrides;
    save('src/wardrobe.ts', `export const wardrobe = [{ id: '${id}', category: '${category}' }];`);
    save('src/garment-art.ts', 'export const garmentCollectionPhoto = (id: string) => ({ name: `garments/outlined/${id}` });');
    const routes = JSON.stringify({ [`garments/outlined/${id}`]: `${path.slice('public/'.length)}?v=${version}` });
    save('src/editorial-assets.ts', `const routes = ${routes};\nexport const editorialAsset = (key: keyof typeof routes) => import.meta.env.BASE_URL + routes[key];`);
    save(path, bytes);
    save(`dist/${path.slice('public/'.length)}`, bytes);
    saveJson(`${outlineDir}/manifest.json`, { garments: [{ id, path: declaredPath, sha256, width, height }] });
    return {
      garmentId: id, path, sha256, reviewer: 'Synthetic test fixture', reviewedAt: '2026-12-26T12:34:56+05:30',
      criteria: { garmentOnly: true, wellPressed: true, smoothWhiteStickerEdge: true },
    };
  }
  return { base, dist, retain, save, receipt, image };
}

test('only an exact original tuple can remain exempt; deleting review or reverting artwork after retirement fails', t => {
  const { base, dist, retain, receipt, image } = fixture(t);
  const original = read(legacyPath);
  retain(true);
  receipt();
  image(legacyId, legacyPath, original);
  assert.deepEqual(validateCollectionProducts(base, dist), { reviewed: 0, retained: 1 });

  const moved = image(legacyId, replacementPath, original);
  assert.throws(() => validateCollectionProducts(base, dist), /retire its transition entry/);
  image(legacyId, legacyPath, Buffer.concat([original, Buffer.from('changed bytes')]));
  assert.throws(() => validateCollectionProducts(base), /retire its transition entry/);

  retain();
  image(legacyId, replacementPath, original);
  assert.throws(() => validateCollectionProducts(base, dist), /missing or stale visual receipt/);
  receipt(moved);
  assert.deepEqual(validateCollectionProducts(base, dist), { reviewed: 1, retained: 0 });
  rmSync(join(base, reviewPath));
  assert.throws(() => validateCollectionProducts(base, dist), /Cannot read config\/collection-product-reviews\.json/);
  receipt();
  image(legacyId, legacyPath, original);
  assert.throws(() => validateCollectionProducts(base, dist), /missing or stale visual receipt/);
});

test('a new owned route needs the hash-bound visual criteria and must independently pass the raster gate', t => {
  const { base, retain, receipt, image } = fixture(t);
  const next = image('new-tee', replacementPath, read(legacyPath));
  retain(false, { ...transition.originals, 'new-tee': [next.path, next.sha256] });
  receipt();
  assert.throws(() => validateCollectionProducts(base), /original Collection transition tuples are frozen/);

  retain();
  receipt({ ...next, path: legacyPath });
  assert.throws(() => validateCollectionProducts(base), /missing or stale visual receipt/);
  receipt({ ...next, sha256: 'f'.repeat(64) });
  assert.throws(() => validateCollectionProducts(base), /missing or stale visual receipt/);
  receipt({ ...next, criteria: { ...next.criteria, wellPressed: false } });
  assert.throws(() => validateCollectionProducts(base), /all visual criteria must be explicitly attested/);
  receipt({ ...next, reviewedAt: '2026-02-30T12:34:56Z' });
  assert.throws(() => validateCollectionProducts(base), /ISO review timestamp required/);
  receipt(next, next);
  assert.throws(() => validateCollectionProducts(base), /duplicate Collection review garment/);

  const opaque = image('new-tee', replacementPath, read('public/editorial/garments/charcoal-tee.webp'));
  receipt(opaque);
  assert.throws(() => validateCollectionProducts(base), /expected real zero-alpha background/);
});

test('only the exact original Aqua-Mint sticker can truthfully fail pressing', t => {
  const { base, dist, retain, save, receipt, image } = fixture(t);
  const id = 'cyan-silver-dupatta-kurta';
  const path = 'public/editorial/garments/traditional-sticker-v3/cyan-silver-dupatta-kurta-outlined.webp';
  const bytes = read(path);
  const unpressed = review => ({ ...review, criteria: { ...review.criteria, wellPressed: false } });
  const approved = unpressed(image(id, path, bytes));
  retain();
  receipt(approved);
  assert.deepEqual(validateCollectionProducts(base, dist), { reviewed: 1, retained: 0 });

  for (const [criterion, invalidValue] of [['garmentOnly', false], ['smoothWhiteStickerEdge', false], ['wellPressed', true]]) {
    receipt({ ...approved, criteria: { ...approved.criteria, [criterion]: invalidValue } });
    assert.throws(() => validateCollectionProducts(base, dist), /owner-authorized cutout requires/);
  }
  receipt(approved);
  image(id, path, bytes, { height: 799 });
  assert.throws(() => validateCollectionProducts(base, dist), /decoded dimensions.*disagree/);
  image(id, path, bytes);
  save(`dist/${path.slice('public/'.length)}`, read(legacyPath));
  assert.throws(() => validateCollectionProducts(base, dist), /built thumbnail differs/);

  for (const [candidateId, candidatePath, candidateBytes] of [
    ['new-tee', path, bytes],
    [id, replacementPath, bytes],
    [id, path, read(legacyPath)],
  ]) {
    receipt(unpressed(image(candidateId, candidatePath, candidateBytes)));
    assert.throws(() => validateCollectionProducts(base, dist), /all visual criteria must be explicitly attested/);
  }
  receipt(approved);
  assert.throws(() => validateCollectionProducts(base, dist), /missing or stale visual receipt/);
});

test('the actual cache-busted Collection route, manifest and built asset must agree', t => {
  const { base, dist, retain, save, receipt, image } = fixture(t);
  const bytes = read(legacyPath);
  retain();
  const newId = 'new-tee';
  receipt(image(newId, replacementPath, bytes, { declaredPath: 'unrelated.webp' }));
  assert.throws(() => validateCollectionProducts(base), /current outlined manifest is missing or does not describe/);
  image(newId, replacementPath, bytes, { version: 'a'.repeat(12) });
  assert.throws(() => validateCollectionProducts(base), /public cache revision does not match/);
  image(newId, replacementPath, bytes, { height: 799 });
  assert.throws(() => validateCollectionProducts(base), /decoded dimensions.*disagree/);
  image(newId, replacementPath, bytes);
  save(`dist/${replacementPath.slice('public/'.length)}`, Buffer.from('not the built product'));
  assert.throws(() => validateCollectionProducts(base, dist), /built thumbnail differs/);
});

test('a Collection-only pair needs its own manifest entry and review, not the single reference attestation', t => {
  const { base, dist, retain, save, receipt, image } = fixture(t);
  const id = 'new-tee';
  const pairedPath = 'public/editorial/garments/graphic-stickers-v1/berserk-black-swordsman-graphic-tee-pair-outlined-v2.webp';
  const front = image(id, replacementPath, read(legacyPath));
  const pair = image(id, pairedPath, read(pairedPath), { width: 960, height: 1280 });
  const row = (edition, width, height) => ({ id, path: posix.relative(outlineDir, edition.path),
    sha256: edition.sha256, width, height });
  const garments = [row(front, 600, 800)];
  const paired = row(pair, 960, 1280);
  save('src/garment-art.ts', 'export const garmentCollectionPhoto = (id: string) => ({ name: `garments/collection/${id}` });');
  save('src/editorial-assets.ts', `export const editorialAsset = () => import.meta.env.BASE_URL + '${pairedPath.slice('public/'.length)}?v=${pair.sha256.slice(0, 12)}';`);
  retain();
  receipt(front);
  save(`${outlineDir}/manifest.json`, JSON.stringify({ garments }));
  assert.throws(() => validateCollectionProducts(base, dist), /manifest is missing or does not describe/);
  save(`${outlineDir}/manifest.json`, JSON.stringify({ garments, collectionEditions: [paired] }));
  assert.throws(() => validateCollectionProducts(base, dist), /missing or stale visual receipt/);
  receipt(pair);
  assert.deepEqual(validateCollectionProducts(base, dist), { reviewed: 1, retained: 0 });
});

test('body-accessory stickers need their own exact route and accessory-only review, not a worn portrait', t => {
  const { base, dist, retain, receipt, image } = fixture(t);
  const bytes = read(legacyPath);
  const id = 'new-ring';
  const sticker = `public/editorial/accessories/products/${id}-sticker-v1.webp`;
  const options = { category: 'accessories' };
  retain();
  const row = image(id, sticker, bytes, options);
  receipt(row);
  assert.throws(() => validateCollectionProducts(base), /unexpected visual criteria fields/);
  receipt({ ...row, criteria: { accessoryOnly: true, smoothWhiteStickerEdge: true } });
  assert.deepEqual(validateCollectionProducts(base, dist), { reviewed: 1, retained: 0 });

  image(id, 'public/editorial/accessories/products/different-ring-sticker-v1.webp', bytes, options);
  assert.throws(() => validateCollectionProducts(base), /Collection must use a revisioned repository product/);
  image(id, `public/editorial/accessories/worn/${id}-worn-v1.webp`, bytes, options);
  assert.throws(() => validateCollectionProducts(base), /Collection must use a revisioned repository product/);
  image(id, sticker, bytes, { category: 'top' });
  assert.throws(() => validateCollectionProducts(base), /Collection must use a revisioned repository product/);
});

test('all current product publication lanes gate their exact site before upload or recovery', () => {
  const workflow = name => read(`.github/workflows/${name}.yml`).toString().replace(/\r\n/g, '\n');
  for (const name of ['fast-pages', 'pages']) {
    assert.match(workflow(name), /run: npm run build[\s\S]*uses: \.\/\.github\/actions\/collection-product-quality[\s\S]*uses: actions\/upload-pages-artifact@v3/);
    assert.doesNotMatch(workflow(name), /paths-ignore:[\s\S]*?config\/collection-product-reviews\.json/);
  }
  assert.match(read('.github/actions/collection-product-quality/action.yml').toString(), /node scripts\/check-collection-products\.mjs --dist dist/);
  const shared = workflow('garment-test-job');
  assert.match(shared, /Verify built Collection products and visual receipts\n        if: inputs\.retain_site \|\| inputs\.source_sha == github\.sha\n        uses: \.\/\.github\/actions\/collection-product-quality/);
  assert.ok(shared.indexOf('Verify built Collection products') < shared.indexOf('Preserve qualified site'));
  assert.match(workflow('qualify-reviewed-additions'), /uses: \.\/\.github\/workflows\/garment-test-job\.yml[\s\S]*retain_site: \$\{\{ inputs\.publish \}\}/);
  const clothing = workflow('onboard-garment');
  assert.match(clothing, /mjs integrate --prepared[\s\S]*run: node scripts\/check-collection-products\.mjs\n[\s\S]*onboarding:action -- check[\s\S]*check-collection-products\.mjs --dist dist[\s\S]*Freeze the validated source[\s\S]*upload-pages-artifact@v3/);
  assert.match(clothing, /step\.name === 'Verify built Collection products and visual receipts' && step\.status === 'completed' && step\.conclusion === 'success'/);
});
