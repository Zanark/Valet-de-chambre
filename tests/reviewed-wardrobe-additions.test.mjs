import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { additions, compositionHasGarment, manifestPath, mergeCompositions, snapshot, validateComposition, validateReview, verifyProducts } from '../scripts/reviewed-wardrobe-additions.mjs';
import { sha256 } from '../scripts/qualification-action.mjs';

const composition = {
  recommendation: { title: 'Reviewed arrangement', mood: 'everyday', reason: 'Specific composition reason',
    score: 0, status: 'held', principle: 'Visible balanced silhouette', focalPoint: 'Actual garment contrast' },
  assessment: { points: [25, 17, 17, 12, 12], note: 'Construction remains approximate', version: 'reviewed-v1',
    reviewed: '2026-12-25', reviewer: 'Actual named reviewer', evidence: 'Actual named evidence and limitations' },
};
const id = 'sand-cargo-joggers', key = `black-oversized-hoodie--${id}`;

test('preauthored route deliberately allows only exact new item modules, never arbitrary bottom/type relabelling', () => {
  assert.equal(additions[id], 'src/sand-jogger-data.ts');
  assert.equal(additions['deep-black-straight-jeans'], 'src/deep-black-straight-jeans-data.ts');
  assert.equal(additions['black-white-checked-collared-shirt'], 'src/collared-shirts-data.ts');
  assert.equal(additions['berserk-red-graphic-tee'], 'src/graphic-tees-data.ts');
  assert.equal(additions['arbitrary-new-jeans'], undefined);
  assert.equal(Object.keys(additions).length, 10);
  assert.equal(manifestPath('docs/releases/reviewed-additions/new-bottoms.json'), 'docs/releases/reviewed-additions/new-bottoms.json');
  for (const value of ['.local/private.json', '../review.json', 'https://example.org/review.json',
    'docs/releases/reviewed-additions/a/../b.json', 'onboarding/requests/id/manifest.json',
    'onboarding/reviewed-additions/new-bottoms.json']) {
    assert.throws(() => manifestPath(value));
  }
});

test('reviewed compositions require all five components and separate readable recommendations, not personal ratings', () => {
  validateComposition(key, composition);
  for (const change of [
    value => { value.assessment.points = [30, 20, 20, 15, 16]; },
    value => { value.assessment.points.pop(); },
    value => { value.assessment.evidence = ''; },
    value => { value.assessment.reviewed = 'not-reviewed'; },
    value => { value.rating = 5; },
    value => { delete value.recommendation.focalPoint; },
  ]) {
    const value = structuredClone(composition); change(value);
    assert.throws(() => validateComposition(key, value));
  }
});

test('cross-endpoint coverage stays complete and conflicting shared assessments fail instead of overwriting', () => {
  const entries = [
    { garment: { id }, compositions: { [key]: composition } },
    { garment: { id: 'other' }, compositions: { [key]: composition, [`other--${id}`]: composition } },
  ];
  assert.equal(Object.keys(mergeCompositions(entries)).length, 2);
  entries[1].compositions[key] = { ...composition, assessment: { ...composition.assessment, note: 'A changed review differs' } };
  assert.throws(() => mergeCompositions(entries), /Conflicting/);
});

function reviewed() {
  const actual = { files: { 'src/sand-jogger-data.ts': 'a'.repeat(64) },
    garments: { [id]: { compositions: { [key]: composition }, products: { opaque: { sha256: 'b'.repeat(64) } },
      preview: 'existing-photographic-templates' } } };
  return { actual, manifest: { schemaVersion: 1, mode: 'qualify-preauthored', publicSafe: true,
    sessionId: '11111111-2222-3333-4444-555555555555', ownership: { [id]: { confirmed: true, evidence: 'Owner explicitly confirmed this garment' } },
    review: { reviewer: 'Actual named reviewer', reviewed: '2026-12-25', notes: 'Actual product findings and existing-template limitations',
      outputSha256: sha256(JSON.stringify(actual)) }, ...structuredClone(actual) } };
}

test('review binds complete source, exact recipe/assessment maps, public product hashes and honest preview status', () => {
  const { actual, manifest } = reviewed();
  validateReview(manifest, actual, [id]);
  for (const change of [
    value => { value.files['src/sand-jogger-data.ts'] = 'c'.repeat(64); },
    value => { value.garments[id].compositions = {}; },
    value => { value.garments[id].preview = 'invented-qualified-model'; },
    value => { value.garments[id].products.opaque.sha256 = 'c'.repeat(64); },
    value => { value.review.outputSha256 = 'd'.repeat(64); },
    value => { value.review.reviewer = null; },
    value => { value.ownership[id] = null; },
    value => { value.ownership[id].confirmed = false; },
    value => { value.mode = 'add'; },
  ]) {
    const copy = structuredClone(manifest); change(copy);
    assert.throws(() => validateReview(copy, actual, [id]));
  }
  assert.throws(() => validateReview(manifest, actual, [id, 'other']), /ownership/);
});

test('explicit unavailable model support is represented honestly and cannot be silently replaced', () => {
  const { actual, manifest } = reviewed();
  actual.garments[id].preview = 'blocked-no-qualified-full-button-base';
  manifest.garments[id].preview = actual.garments[id].preview;
  manifest.review.outputSha256 = sha256(JSON.stringify(actual));
  validateReview(manifest, actual, [id]);
  actual.garments[id].preview = 'invented-photographic-fallback';
  assert.throws(() => validateReview(manifest, actual, [id]), /snapshot/);
});

test('composition membership retains exact owned-outer identities without matching similar garment IDs', () => {
  const id = 'berserk-red-graphic-tee';
  assert.ok(compositionHasGarment(`${id}--blue-jeans`, id));
  assert.ok(compositionHasGarment(`charcoal-tee--blue-jeans--owned-${id}`, id));
  for (const member of [`dark-${id}`, `${id}-other`, `owned-${id}-other`, `owned-owned-${id}`]) {
    assert.equal(compositionHasGarment(`charcoal-tee--blue-jeans--${member}`, id), false);
  }
});

test('real installed Graphic Tee packets retain all 168 exact keys per tee, all 840 and every new-bottom join', () => {
  const ids = Object.keys(additions);
  const graphicIds = ids.filter(id => additions[id] === 'src/graphic-tees-data.ts');
  const ledger = JSON.parse(readFileSync(join(process.cwd(), 'src', 'graphic-tees-assessments.json'), 'utf8'));
  const current = JSON.parse(readFileSync(join(process.cwd(), 'src', 'garment-product-revisions.json'), 'utf8')).assets;
  const files = {};
  const shirtBases = JSON.parse(readFileSync(join(process.cwd(), 'src', 'registered-shirt-construction.json'), 'utf8'));
  for (const row of Object.values(shirtBases)) {
    for (const asset of [row.photo, row.masks.bottom]) {
      const path = `public/${asset}`;
      files[path] = sha256(readFileSync(join(process.cwd(), path)));
    }
  }
  for (const id of ids) {
    files[additions[id]] = sha256(readFileSync(join(process.cwd(), additions[id])));
    for (const edition of ['opaque', 'transparent', 'outlined', ...(graphicIds.includes(id) ? ['front', 'back'] : [])]) {
      const stem = `garments/${edition === 'opaque' ? '' : `${edition}/`}${id}`;
      const path = `public/${current[stem]?.path ?? `editorial/${stem}.webp`}`;
      files[path] = sha256(readFileSync(join(process.cwd(), path)));
    }
  }
  // Test-only source-map injection isolates membership; production commit admission remains unchanged.
  const actual = snapshot(ids, process.cwd(), () => files);
  const allKeys = [];
  for (const id of graphicIds) {
    const expected = Object.fromEntries(Object.entries(ledger).filter(([key]) =>
      key.startsWith(`${id}--`) || key.endsWith(`--owned-${id}`)));
    assert.equal(Object.keys(expected).length, 168, `Independent authored scope for ${id}`);
    const compositions = actual.garments[id].compositions;
    assert.equal(Object.keys(compositions).length, 168, `Complete packet for ${id}`);
    assert.deepEqual(compositions, expected, `Exact keys, recommendations and assessments for ${id}`);
    const keys = Object.keys(compositions);
    assert.equal(keys.filter(key => key.startsWith(`${id}--`)).length, 24);
    assert.equal(keys.filter(key => key.endsWith(`--owned-${id}`)).length, 144);
    assert.ok(keys.every(key => !key.endsWith('--tucked') && !key.endsWith('--untucked')));
    allKeys.push(...keys);
  }
  assert.equal(new Set(allKeys).size, 840);
  for (const id of ['deep-black-straight-jeans', 'sand-cargo-joggers', 'deep-black-carpenter-jeans']) {
    assert.equal(Object.keys(actual.garments[id].compositions).filter(key => Object.hasOwn(ledger, key)).length, 35,
      `Existing Graphic Tee joins for ${id} stay complete`);
  }
});

test('source adapter reads real imported entries, includes cross-endpoint keys and rejects missing public promotion', () => {
  const base = join(process.cwd(), '.local', `reviewed-source-test-${randomUUID()}`);
  const garment = { id, name: 'Sand cargo joggers', category: 'bottom', model: 'cargo-jogger',
    family: 'sand', color: '#b09a7c', size: null, detail: 'Owned baggy cargo joggers' };
  const top = { id: 'black-oversized-hoodie', name: 'Black hoodie', category: 'top' };
  const shirt = { id: 'black-white-checked-collared-shirt', name: 'Checked collared shirt', category: 'top' };
  const graphic = { id: 'berserk-red-graphic-tee', name: 'Graphic tee', category: 'top' };
  const paths = {};
  const write = (path, bytes) => {
    mkdirSync(dirname(join(base, path)), { recursive: true });
    writeFileSync(join(base, path), bytes);
    paths[path] = sha256(bytes);
  };
  try {
    write('src/wardrobe.ts', `export const wardrobe = ${JSON.stringify([garment, top, shirt, graphic])};`);
    write('src/sand-assessments.json', JSON.stringify({ [key]: composition }));
    write(additions[id], `import compositions from './sand-assessments.json'; export const sandJoggerEntries = [{garment:${JSON.stringify(garment)},compositions}];`);
    const shirtKey = `${shirt.id}--${id}`;
    write(additions[shirt.id], `export const collaredShirtEntries = [{garment:${JSON.stringify(shirt)},compositions:${JSON.stringify({ [shirtKey]: composition })}}];`);
    for (const edition of ['opaque', 'transparent', 'outlined']) {
      write(`public/editorial/garments/${edition === 'opaque' ? '' : `${edition}/`}${id}.webp`, `fixture-${edition}`);
    }
    const productManifest = (piece, editions) => ({
      schemaVersion: 1, garments: [{ id: piece.id, editions: Object.fromEntries(editions.map(edition => {
        const path = `editorial/garments/${edition === 'opaque' ? '' : `${edition}/`}${piece.id}.webp`;
        const bytes = `fixture-${piece.id}-${edition}`;
        write(`public/${path}`, bytes);
        return [edition, { path, sha256: sha256(bytes) }];
      })) }],
    });
    const shirtProducts = productManifest(shirt, ['opaque', 'transparent', 'outlined']);
    write('src/collared-shirts-products.json', JSON.stringify(shirtProducts));
    const graphicProducts = productManifest(graphic, ['opaque', 'transparent', 'outlined', 'front', 'back']);
    write('src/graphic-tees-sticker-products.json', JSON.stringify(graphicProducts));
    write('src/garment-product-revisions.json', JSON.stringify({ assets: Object.fromEntries(
      [...shirtProducts.garments, ...graphicProducts.garments].flatMap(piece =>
        Object.entries(piece.editions).map(([edition, product]) =>
          [`garments/${edition === 'opaque' ? '' : `${edition}/`}${piece.id}`, product])),
    ) }));
    write(additions[graphic.id], `export const graphicTeeEntries = [{garment:${JSON.stringify(graphic)},compositions:${JSON.stringify({ [`${graphic.id}--${id}`]: composition })}}];`);
    const actual = snapshot([id], base, () => ({ ...paths }));
    assert.deepEqual(Object.keys(actual.garments[id].compositions).sort(), [key, shirtKey, `${graphic.id}--${id}`].sort());
    assert.equal(actual.garments[id].preview, 'existing-photographic-templates');
    const mixed = snapshot([id, shirt.id, graphic.id], base, () => ({ ...paths }));
    assert.equal(mixed.garments[shirt.id].preview, 'blocked-no-qualified-full-button-base');
    assert.equal(mixed.garments[graphic.id].preview, 'ready-masked-photographic-template');
    assert.equal(Object.keys(mixed.garments[graphic.id].products).length, 5);
    verifyProducts(mixed, join(base, 'public'));
    const previews = Object.fromEntries(['tucked', 'untucked'].map(hem => {
      const photo = `editorial/templates/${shirt.id}-${hem}.webp`;
      const mask = `editorial/templates/${shirt.id}-${hem}-bottom.png`;
      write(`public/${photo}`, `native-photo-${hem}`);
      write(`public/${mask}`, `native-mask-${hem}`);
      return [`${shirt.id}-${hem}`, { photo, sha256: paths[`public/${photo}`],
        masks: { bottom: mask }, maskSHA256: { bottom: paths[`public/${mask}`] } }];
    }));
    write('src/registered-shirt-construction.json', JSON.stringify(previews));
    assert.equal(snapshot([shirt.id], base, () => ({ ...paths })).garments[shirt.id].preview,
      'ready-masked-photographic-template');
    const mask = previews[`${shirt.id}-untucked`].masks.bottom;
    write(`public/${mask}`, 'changed mask bytes');
    assert.throws(() => snapshot([shirt.id], base, () => ({ ...paths })), /Reviewed preview differs/);
    write(`public/editorial/garments/back/${graphic.id}.webp`, 'changed built bytes');
    assert.throws(() => verifyProducts(mixed, join(base, 'public')), /Built product bytes differ/);
    graphicProducts.garments[0].editions.front.path = 'editorial/garments/front/another-garment.webp';
    write('src/graphic-tees-sticker-products.json', JSON.stringify(graphicProducts));
    assert.throws(() => snapshot([graphic.id], base, () => ({ ...paths })), /exact garment and edition identity/);
    const incomplete = { ...paths }; delete incomplete[`public/editorial/garments/${id}.webp`];
    assert.throws(() => snapshot([id], base, () => incomplete), /committed public-safe/);
    write('src/sand-assessments.json', JSON.stringify({ [`uninstalled-top--${id}`]: composition }));
    assert.throws(() => snapshot([id], base, () => ({ ...paths })), /uninstalled garment/);
  } finally { rmSync(base, { recursive: true, force: true }); }
});
