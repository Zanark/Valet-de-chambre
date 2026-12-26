import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readOwnedInventory } from '../scripts/read-owned-inventory.mjs';
import { generatedEntriesSource, inventory, qualificationArgs, recipes, request, validateBatch, validateManifest } from '../scripts/onboard-garment.mjs';

const manifest = JSON.parse(readFileSync(new URL('../onboarding/requests/deep-black-oversized-tee/manifest.json', import.meta.url), 'utf8'));
const registered = new Set(JSON.parse(readFileSync(new URL('../onboarding/registry.json', import.meta.url), 'utf8')).entries.map(entry => entry.garment.id));
const newDenimIds = ['deep-black-straight-jeans', 'deep-black-carpenter-jeans', 'brown-straight-fit-jeans'];
// Historical request fixtures retain their original denim scope, not a new qualification.
const preNewDenimInventory = () => inventory().filter(item => !newDenimIds.includes(item.id));
const owned = preNewDenimInventory().filter(item => !registered.has(item.id) && item.id !== manifest.garment.id);
const copy = () => structuredClone(manifest);
const shacket = {
  id: 'navy-corduroy-shacket', name: 'Navy corduroy shacket', category: 'outerwear',
  color: '#161827', family: 'navy', model: 'shacket', texture: 'corduroy', neckline: 'spread',
  detail: 'Open oversized corduroy outer with two flap pockets. Size and fit unknown.', size: null,
};
const hoodieStyle = {
  garmentIds: ['black-oversized-hoodie', 'pink-oversized-hoodie', 'green-oversized-hoodie', 'light-blue-oversized-hoodie'],
  bottomIds: ['black-cargo-joggers', 'grey-cargo-joggers', 'beige-cargo-joggers', 'brown-cargo-joggers'],
};
const hoodieRequests = [...hoodieStyle.garmentIds, ...hoodieStyle.bottomIds].map(id =>
  JSON.parse(readFileSync(new URL(`../onboarding/requests/${id}/manifest.json`, import.meta.url), 'utf8')));
const preHoodieInventory = inventory().filter(item =>
  ![...hoodieStyle.garmentIds, ...hoodieStyle.bottomIds].includes(item.id));
const carpenter = JSON.parse(readFileSync(new URL('../src/carpenter-jeans-contract.json', import.meta.url), 'utf8'));
const mandarin = JSON.parse(readFileSync(new URL('../src/mandarin-style.json', import.meta.url), 'utf8'));
const oliveCheck = JSON.parse(readFileSync(new URL('../src/olive-check-style.json', import.meta.url), 'utf8'));

test('olive-check admits only the owner-selected tucked closed look and all nine qualified-crew black-cargo open recipes', () => {
  const garment = { ...oliveCheck.garment, name: 'Owned olive and black checked shacket',
    detail: 'Full-button spread collar, single wearer-left patch chest pocket, cuffs and curved hem. Unknown fibre and fit.' };
  const current = inventory().filter(item => item.id !== garment.id);
  const expected = recipes(garment, current);
  const inners = oliveCheck.innerIds.filter(id => current.some(item => item.id === id));
  assert.deepEqual(expected.map(recipe => recipe.key).sort(), [
    `${garment.id}--black-cargos`,
    ...inners.map(id => `${id}--black-cargos--outer-${garment.id}`),
  ].sort());
  assert(expected.every(recipe => recipe.garmentIds.at(-1) === 'black-cargos'));
  assert.deepEqual(expected.filter(recipe => recipe.hem).map(recipe => recipe.template),
    ['olive-check-closed-tucked']);
  assert.equal(inners.length, 9);
  assert(inners.includes('konoha-leaf-long-sleeve'));
  assert.equal(expected.length, 10);
  assert(expected.filter(recipe => !recipe.hem).every(recipe => recipe.template === `olive-check-open${recipe.garmentIds[0] === oliveCheck.retainedInnerId ? '-konoha' : ''}`
    && recipe.garmentIds[1] === garment.id && recipe.outfit.tuck === undefined));
  const value = copy();
  value.garment = garment;
  value.product.path = `onboarding/requests/${garment.id}/product.png`;
  value.compositions = Object.fromEntries(expected.map(recipe => [recipe.key, structuredClone(Object.values(manifest.compositions)[0])]));
  assert.equal(validateManifest(value, current).length, expected.length);
  assert.throws(() => validateManifest({ ...value, compositions: {
    ...value.compositions, [`${garment.id}--black-cargos--untucked`]: Object.values(value.compositions)[0],
  } }, current), /Invalid exact composition/);
  for (const change of [{ color: '#ffffff' }, { texture: 'corduroy' }, { neckline: 'crew' },
    { category: 'top' }, { size: 'L' }, { model: 'long-sleeve' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...garment, ...change } }, current), /Unsupported/);
  }
  value.compositions[`${garment.id}--blue-jeans`] = Object.values(value.compositions)[0];
  assert.throws(() => validateManifest(value, current), /Invalid exact composition/);
});

test('Action qualification forwards only bounded domain concurrency without changing exact IDs or stages', () => {
  const ids = ['deep-black-collared-popover-shirt'];
  const defaults = qualificationArgs(ids);
  assert.deepEqual(defaults.slice(1), ['--garment', ids[0]]);
  for (const workers of ['1', '2']) {
    assert.deepEqual(qualificationArgs(ids, workers), [...defaults, '--domain-workers', workers]);
  }
  for (const invalid of ['0', '3', '1 --full', '']) {
    assert.throws(() => qualificationArgs(ids, invalid), /only domain-test concurrency/);
  }
});

test('Colored Shirts admits only the named collared popover with both exact hems and no joggers', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/deep-black-collared-popover-shirt/manifest.json', import.meta.url), 'utf8'));
  const current = preNewDenimInventory().filter(item => item.id !== value.garment.id);
  const expected = validateManifest(value, current);
  assert.equal(expected.length, 18);
  assert.equal(new Set(expected.map(recipe => recipe.garmentIds.join('--'))).size, 9);
  assert.deepEqual(new Set(expected.map(recipe => recipe.hem)), new Set(['tucked', 'untucked']));
  assert(!expected.some(recipe => recipe.garmentIds.some(id => id.includes('jogger'))));
  assert(expected.some(recipe => recipe.garmentIds.at(-1) === 'blue-grey-carpenter-jeans'));
  for (const change of [{ id: 'another-collared-shirt' }, { model: 'mandarin-shirt' }, { neckline: 'mandarin' },
    { texture: 'waffle' }, { color: '#808080' }, { size: 'L' }, { category: 'outerwear' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
  const missingHem = structuredClone(value);
  delete missingHem.compositions[`${value.garment.id}--blue-jeans--untucked`];
  assert.throws(() => validateManifest(missingHem, current), /Missing exact/);
  const extraJogger = structuredClone(value);
  extraJogger.compositions[`${value.garment.id}--black-pleated-joggers`] = Object.values(value.compositions)[0];
  assert.throws(() => validateManifest(extraJogger, current), /Invalid exact composition/);
});

test('historical collared assessments cannot qualify newly installed denim without every new exact hem', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/deep-black-collared-popover-shirt/manifest.json', import.meta.url), 'utf8'));
  const previous = preNewDenimInventory().filter(item => item.id !== value.garment.id);
  const current = inventory().filter(item => item.id !== value.garment.id);
  const oldKeys = new Set(validateManifest(value, previous).map(recipe => recipe.key));
  const additions = recipes(value.garment, current).filter(recipe => !oldKeys.has(recipe.key));
  assert.deepEqual(additions.map(recipe => recipe.key).sort(), newDenimIds.flatMap(id => [
    `${value.garment.id}--${id}`, `${value.garment.id}--${id}--untucked`,
  ]).sort());
  assert.equal(current.filter(item => newDenimIds.includes(item.id)).length, 3);
  assert.throws(() => validateManifest(value, current), /Missing exact hem\/inner\/outer\/bottom assessments/);
});

test('independent mandarin requests bind their real construction and only installed untucked denim or pleated partners', () => {
  for (const descriptor of mandarin.garments) {
    const garment = { id: descriptor.id, name: 'Owned band-collar shirt', detail: 'Owned woven construction; measurements unknown.',
      category: 'top', model: mandarin.model, neckline: mandarin.neckline, size: null,
      color: descriptor.color, family: descriptor.family, ...(descriptor.texture ? { texture: descriptor.texture } : {}) };
    const current = preNewDenimInventory().filter(item => item.id !== garment.id && item.id !== carpenter.pendingGarment.id);
    const expected = recipes(garment, current);
    assert.equal(expected.length, 14);
    assert(expected.every(recipe => recipe.key === recipe.garmentIds.join('--') && recipe.hem === 'untucked'
      && recipe.garmentIds.length === 2 && recipe.template.startsWith(`${descriptor.templatePrefix ?? `mandarin-${descriptor.construction}`}-`)));
    assert(!expected.some(recipe => recipe.garmentIds.at(-1).endsWith('-cargo-joggers')));
    const expanded = recipes(garment, [...current, carpenter.pendingGarment]);
    assert.equal(expanded.length, 15);
    assert(expanded.some(recipe => recipe.key === `${garment.id}--${carpenter.pendingGarment.id}`));
    const value = copy();
    value.garment = garment;
    value.product.path = `onboarding/requests/${garment.id}/product.png`;
    value.compositions = Object.fromEntries(expected.map(recipe => [recipe.key, structuredClone(Object.values(manifest.compositions)[0])]));
    assert.equal(validateManifest(value, current).length, 14);
    for (const change of [{ id: 'invented-mandarin-shirt' }, { color: '#ffffff' }, { family: 'white' },
      { texture: 'waffle' }, { neckline: 'crew' }, { category: 'outerwear' }, { size: 'L' }]) {
      assert.throws(() => validateManifest({ ...value, garment: { ...garment, ...change } }, current), /Unsupported/);
    }
    if (descriptor.texture === 'slub') {
      assert.throws(() => validateManifest({ ...value, garment: { ...garment, texture: undefined } }, current), /Unsupported/);
      assert(expected.every(recipe => recipe.template.startsWith('mandarin-short-slub-popover-')));
    }
    value.compositions[`${garment.id}--black-cargos--tucked`] = Object.values(value.compositions)[0];
    assert.throws(() => validateManifest(value, current), /Invalid exact composition/);
  }
});

test('blue-grey carpenter admission closes the exact half-sleeve, crew-layer and sweatshirt scope', () => {
  const current = inventory().filter(item => item.id !== carpenter.pendingGarment.id);
  const expected = recipes(carpenter.pendingGarment, current);
  const sweatshirtCount = carpenter.recipes.sweatshirt.topIds.length;
  assert.equal(expected.length, 110 + sweatshirtCount);
  assert.equal(new Set(expected.map(recipe => recipe.key)).size, 110 + sweatshirtCount);
  assert.equal(expected.filter(recipe => recipe.garmentIds.length === 3).length, 96);
  assert.equal(expected.filter(recipe => recipe.template.startsWith('sweatshirt-')).length, sweatshirtCount);
  assert(expected.every(recipe => !recipe.template.includes('carpenter-wide') && recipe.garmentIds.at(-1) === carpenter.pendingGarment.id));
  assert(!expected.some(recipe => recipe.garmentIds.some(id => /henley|konoha|jacket|shacket/.test(id))));
  for (const inner of carpenter.innerIds) for (const suffix of ['reference', 'charcoal']) {
    assert(expected.some(recipe => recipe.key === `${inner}--${carpenter.pendingGarment.id}--${suffix}`));
  }
  const value = copy();
  value.garment = carpenter.pendingGarment;
  value.product.path = `onboarding/requests/${value.garment.id}/product.png`;
  value.compositions = Object.fromEntries(expected.map(recipe => [recipe.key, structuredClone(Object.values(manifest.compositions)[0])]));
  assert.equal(validateManifest(value, current).length, 110 + sweatshirtCount);
  for (const change of [{ id: 'invented-carpenter-jeans' }, { color: '#0000ff' }, { family: 'blue' },
    { texture: undefined }, { neckline: 'crew' }, { size: 'L' }, { category: 'top' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
});

test('owned inventory follows authored spreads and refreshes changed dependencies without exposing mutable cached records', () => {
  const scratch = new URL('../.local/', import.meta.url);
  mkdirSync(scratch, { recursive: true });
  const temporary = mkdtempSync(new URL('inventory-regression-', scratch));
  try {
    mkdirSync(join(temporary, 'src'));
    const source = join(temporary, 'src', 'wardrobe.ts');
    const data = join(temporary, 'src', 'authored.json');
    writeFileSync(source, "import authored from './authored.json'; export const wardrobe = [{ id: 'literal' }, ...authored];");
    writeFileSync(data, '[{"id":"authored"}]');
    const first = readOwnedInventory(temporary);
    assert.deepEqual(first.map(item => item.id), ['literal', 'authored']);
    first[0].id = 'caller-mutated';
    assert.equal(readOwnedInventory(temporary)[0].id, 'literal');
    writeFileSync(data, '[{"id":"new-authored-record"}]');
    assert.deepEqual(readOwnedInventory(temporary).map(item => item.id), ['literal', 'new-authored-record']);
    writeFileSync(data, '[{"id":"literal"}]');
    assert.throws(() => readOwnedInventory(temporary), /unique installed garment/);
    writeFileSync(join(temporary, 'outside.json'), '[]');
    writeFileSync(source, "import outside from '../outside.json'; export const wardrobe = outside;");
    assert.throws(() => readOwnedInventory(temporary), /escaped the trusted source/);
  } finally { rmSync(temporary, { recursive: true, force: true }); }
  const current = inventory();
  assert(current.some(item => item.model === 'carpenter-jeans'));
  assert(current.some(item => item.model === 'sweatshirt'));
});

test('regenerating package inventory preserves authored imports, spreads and singletons but rejects unknown entries', () => {
  const previous = `import type { OnboardedEntry } from './garment-onboarding';
import { namedEntries, namedEntry as authoredEntry } from './named-data';
export const onboardedEntries: OnboardedEntry[] = [
  ...namedEntries,
  { garment: { id: 'old-package' }, compositions: {} },
  authoredEntry,
];`;
  const result = generatedEntriesSource([{ garment: { id: 'new-package' }, compositions: {} }], previous);
  assert.match(result, /import \{ namedEntries, namedEntry as authoredEntry \} from '\.\/named-data';/);
  assert.match(result, /^  \.\.\.namedEntries,/m);
  assert.match(result, /"id": "new-package"/);
  assert.match(result, /\n  authoredEntry,\n\];/);
  assert.doesNotMatch(result, /old-package/);
  assert.throws(() => generatedEntriesSource([], 'export const onboardedEntries = loadEntries();'),
    /refusing to discard authored entries/);
  for (const entry of ['...unknownEntries', '...namedEntries.slice()', '...OnboardedEntry', 'unknownEntry']) {
    assert.throws(() => generatedEntriesSource([], previous.replace('...namedEntries', entry)),
      /Unsupported generated inventory element; refusing to discard authored entries/, entry);
  }
});

test('Hoodie Fever closes the eight-request dependency set and agrees on all sixteen exact pairs', () => {
  const garments = hoodieRequests.map(value => value.garment);
  const pairs = new Set();
  for (const value of hoodieRequests) {
    const expected = validateManifest(value, [...preHoodieInventory, ...garments.filter(item => item.id !== value.garment.id)]);
    assert.equal(expected.length, 4);
    for (const recipe of expected) {
      pairs.add(recipe.key);
      assert.equal(recipe.hem, 'untucked');
      assert.equal(recipe.template, 'hoodie-untucked-cargo-jogger');
      assert.deepEqual(recipe.garmentIds, recipe.key.split('--'));
      assert.equal(recipe.outfit.tuck, undefined);
      assert.equal(recipe.outfit.outerId, undefined);
    }
  }
  assert.deepEqual([...pairs].sort(), hoodieStyle.garmentIds.flatMap(top =>
    hoodieStyle.bottomIds.map(bottom => `${top}--${bottom}`)).sort());
  const packages = hoodieRequests.map(manifest => ({ manifest }));
  assert.doesNotThrow(() => validateBatch(packages, preHoodieInventory));
  assert.throws(() => validateBatch(packages.slice(1), preHoodieInventory), /Incomplete Hoodie Fever batch/);
  assert.doesNotThrow(() => validateBatch(packages.slice(1), [...preHoodieInventory, ...garments]));
  const conflict = structuredClone(packages);
  Object.values(conflict[0].manifest.compositions)[0].assessment.points[0]--;
  assert.throws(() => validateBatch(conflict, preHoodieInventory), /Conflicting shared/);
});

test('a later manual hoodie neither expands the reviewed Actions batch nor disappears on regeneration', () => {
  const manual = inventory().find(garment => garment.id === 'dark-brown-oversized-hoodie');
  assert(manual);
  assert.throws(() => recipes(manual, inventory()), /Unsupported Hoodie Fever construction/);
  const original = hoodieRequests.map(manifest => ({ manifest }));
  assert.doesNotThrow(() => validateBatch(original, preHoodieInventory.filter(garment => garment.id !== manual.id)));
  const source = readFileSync(new URL('../src/onboarded-garments.generated.ts', import.meta.url), 'utf8');
  const regenerated = generatedEntriesSource([], source);
  const lines = regenerated.split('\n');
  for (const [entry, module] of [
    ['...darkBrownHoodieEntries', 'dark-brown-hoodie-data'],
    ['...poloEntries', 'polo-data'],
    ['...traditionalEntries', 'traditional-wear-data'],
    ['...businessCasualBracesEntries', 'business-casual-braces-data'],
    ['oliveRibbedShacketEntry', 'olive-ribbed-shacket-data'],
  ]) {
    const binding = entry.replace(/^\.\.\./, '');
    assert(lines.includes(`import { ${binding} } from './${module}';`), binding);
    assert.equal(lines.filter(line => line === `  ${entry},`).length, 1, entry);
  }
});

test('Hoodie Fever rejects construction aliases, missing partners and invented colours without expanding legacy recipes', () => {
  const garments = hoodieRequests.map(value => value.garment);
  const value = hoodieRequests[0];
  const current = [...preHoodieInventory, ...garments.filter(item => item.id !== value.garment.id)];
  for (const change of [{ id: 'invented-hoodie' }, { color: '#ffffff' }, { family: 'white' },
    { texture: 'vertical-rib' }, { neckline: 'crew' }, { category: 'bottom' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
  assert.throws(() => validateManifest(value, preHoodieInventory), /every explicitly owned partner/);
  for (const garment of inventory().filter(item => ['long-sleeve', 'short-sleeve', 'shacket'].includes(item.model))) {
    assert.deepEqual(recipes(garment, [...inventory(), ...garments]), recipes(garment, inventory()));
  }
});

test('shacket recipes preserve explicit outer order and exclude joggers, ribs and Henleys', () => {
  const current = preNewDenimInventory().filter(item => item.id !== shacket.id && item.id !== 'indigo-cargo-jeans');
  const partners = [...current, { ...current.find(item => item.model === 'cargo'), id: 'test-joggers', model: 'jogger' }];
  const expected = recipes(shacket, partners);
  assert.equal(expected.length, 40);
  assert.equal(new Set(expected.map(recipe => recipe.key)).size, 40);
  assert(expected.every(recipe => recipe.outfit.outerId === shacket.id && recipe.hem === null
    && recipe.garmentIds[1] === shacket.id && recipe.template.startsWith('shacket-')
    && recipe.key.endsWith(`--outer-${shacket.id}`)));
  assert(!expected.some(recipe => recipe.garmentIds.includes('test-joggers')
    || /henley|ribbed/.test(recipe.garmentIds[0])));
  const inner = current.find(item => item.id === 'white-tee');
  const reverse = recipes(inner, [...current.filter(item => item.id !== inner.id), shacket]);
  assert.equal(reverse.filter(recipe => recipe.outfit.outerId === shacket.id).length, 5);
  assert.equal(new Set(reverse.map(recipe => recipe.key)).size, reverse.length);
});

test('shacket admission requires the qualified navy corduroy spread-collar construction', () => {
  const current = preNewDenimInventory().filter(item => item.id !== shacket.id && item.id !== 'indigo-cargo-jeans');
  const value = copy();
  value.garment = shacket;
  value.product.path = `onboarding/requests/${shacket.id}/product.png`;
  value.compositions = Object.fromEntries(recipes(shacket, current).map(recipe =>
    [recipe.key, structuredClone(Object.values(manifest.compositions)[0])]));
  assert.equal(validateManifest(value, current).length, 40);
  for (const change of [{ category: 'top' }, { texture: 'vertical-rib' }, { neckline: 'crew' },
    { id: 'red-shacket', color: '#aa2233' }, { color: '#aa2233' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...shacket, ...change } }, current), /Unsupported/);
  }
});

test('checked cotton outers retain their own forty exact three-piece assessments and palette admission', () => {
  const keys = new Set();
  for (const id of ['red-grey-checked-shacket', 'grey-red-checked-shirt']) {
    const value = JSON.parse(readFileSync(new URL(`../onboarding/requests/${id}/manifest.json`, import.meta.url), 'utf8'));
    const current = preNewDenimInventory().filter(item => item.id !== id && item.id !== 'indigo-cargo-jeans');
    const expected = validateManifest(value, current);
    assert.equal(expected.length, 40);
    assert.equal(value.garment.texture, 'checks');
    assert.equal(value.garment.size, null);
    assert.match(value.garment.detail, /100% cotton/);
    assert.match(value.garment.detail, /physical pocket layout remains unverified/);
    for (const recipe of expected) {
      assert(!keys.has(recipe.key));
      keys.add(recipe.key);
      assert.equal(recipe.outfit.outerId, id);
      assert.equal(recipe.garmentIds[1], id);
      assert.equal(recipe.hem, null);
      assert.match(recipe.template, /^shacket-checks-/);
      assert.equal(value.compositions[recipe.key].assessment.version, 'valet-fashion-v22-checked-cotton-outers');
    }
    for (const change of [{ color: '#ffffff' }, { texture: 'corduroy' }, { neckline: 'crew' }, { category: 'top' }]) {
      assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
    }
  }
  assert.equal(keys.size, 80);
});

test('deep-black corduroy admits its own palette and all48 exact open layers', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/black-corduroy-shacket/manifest.json', import.meta.url), 'utf8'));
  const current = preNewDenimInventory().filter(item => item.id !== value.garment.id);
  const expected = validateManifest(value, current);
  assert.equal(expected.length, 48);
  assert(expected.every(recipe => recipe.template.startsWith('shacket-corduroy-') && recipe.hem === null));
  const inner = current.find(garment => garment.id === 'white-tee');
  assert.deepEqual(recipes(inner, [...current.filter(garment => garment.id !== inner.id), value.garment])
    .filter(recipe => recipe.outfit.outerId === value.garment.id), expected.filter(recipe => recipe.outfit.topId === inner.id));
  const cargo = current.find(garment => garment.id === 'indigo-cargo-jeans');
  assert.deepEqual(recipes(cargo, [...current.filter(garment => garment.id !== cargo.id), value.garment])
    .filter(recipe => recipe.outfit.outerId === value.garment.id), expected.filter(recipe => recipe.outfit.bottomId === cargo.id));
  for (const change of [{ color: '#161827' }, { family: 'navy' }, { texture: 'denim' }, { neckline: 'crew' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
});

test('blue denim shacket admits only its exact construction and agrees on reverse-inner preview routes', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/blue-denim-shacket/manifest.json', import.meta.url), 'utf8'));
  const current = preNewDenimInventory().filter(item => item.id !== value.garment.id && item.id !== 'indigo-cargo-jeans');
  const expected = validateManifest(value, current);
  assert.equal(expected.length, 40);
  assert.equal(value.garment.texture, 'denim');
  assert.equal(value.garment.size, null);
  assert.match(value.garment.detail, /60% polyester \/ 40% cotton per listing/);
  assert.match(value.garment.detail, /opposite lower patch pocket/);
  assert(expected.every(recipe => recipe.garmentIds[1] === value.garment.id
    && recipe.template.startsWith('shacket-denim-') && recipe.hem === null));
  const inner = current.find(garment => garment.id === 'white-tee');
  const reverse = recipes(inner, [...current.filter(garment => garment.id !== inner.id), value.garment])
    .filter(recipe => recipe.outfit.outerId === value.garment.id);
  assert.deepEqual(reverse, expected.filter(recipe => recipe.outfit.topId === inner.id));
  for (const change of [{ id: 'invented-denim-shacket' }, { texture: 'corduroy' }, { texture: 'checks' },
    { family: 'navy' }, { color: '#ffffff' }, { neckline: 'crew' }, { category: 'top' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
});

test('blue/ivory checked request binds one dual-role identity to six real jeans and nine qualified crew inners', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/blue-ivory-checked-shacket/manifest.json', import.meta.url), 'utf8'));
  const current = inventory().filter(item => item.id !== value.garment.id);
  const expected = validateManifest(value, current);
  assert.equal(expected.length, 60);
  assert.equal(expected.filter(recipe => recipe.garmentIds.length === 2).length, 6);
  assert.equal(new Set(expected.map(recipe => recipe.key)).size, 60);
  assert.equal(new Set(expected.map(recipe => recipe.template)).size, 9);
  assert(expected.every(recipe => recipe.garmentIds.length === 2
    ? recipe.outfit.topId === value.garment.id && recipe.hem === 'untucked'
    : recipe.outfit.outerId === value.garment.id && recipe.hem === null));
  assert(expected.every(recipe => !/jogger|olive|red/.test(recipe.outfit.bottomId)));
  assert.equal(expected.filter(recipe => recipe.outfit.bottomId === 'blue-grey-carpenter-jeans').length, 10);
  assert.equal(expected.filter(recipe => recipe.outfit.bottomId === 'indigo-cargo-jeans').length, 10);
  for (const change of [{ id: 'invented-check-shacket' }, { texture: 'corduroy' }, { color: '#ffffff' },
    { family: 'white' }, { neckline: 'crew' }, { category: 'top' }, { size: 'L' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
  const incomplete = structuredClone(value);
  delete incomplete.compositions[expected[0].key];
  assert.throws(() => validateManifest(incomplete, current), /Missing exact/);
});

test('cargo denim preserves its original admission scope and every original reverse recipe', () => {
  const value = JSON.parse(readFileSync(new URL('../onboarding/requests/indigo-cargo-jeans/manifest.json', import.meta.url), 'utf8'));
  // Later outer recipes are not part of the 184-look reviewed cargo denim packet.
  const laterOuters = ['black-corduroy-shacket', 'blue-ivory-checked-shacket', 'olive-ribbed-shacket'];
  const current = inventory().filter(item => item.id !== value.garment.id && !laterOuters.includes(item.id));
  if (!current.some(item => item.id === 'blue-denim-shacket')) {
    current.push(JSON.parse(readFileSync(new URL('../onboarding/requests/blue-denim-shacket/manifest.json', import.meta.url), 'utf8')).garment);
  }
  const expected = validateManifest(value, current);
  assert.equal(expected.length, 184);
  for (const garment of current.filter(item => ['long-sleeve', 'short-sleeve', 'shacket'].includes(item.model))) {
    const reverse = recipes(garment, [...current.filter(item => item.id !== garment.id), value.garment])
      .filter(recipe => recipe.outfit.bottomId === value.garment.id);
    const direct = expected.filter(recipe => recipe.garmentIds.includes(garment.id));
    const byKey = rows => Object.fromEntries(rows.map(row => [row.key, row]));
    assert.deepEqual(byKey(reverse), byKey(direct), garment.id);
  }
  for (const change of [{ id: 'invented-cargo-denim' }, { model: 'jeans' }, { model: 'cargo-jogger' },
    { texture: 'waffle' }, { family: 'navy' }, { color: '#ffffff' }, { category: 'top' }, { neckline: 'crew' }]) {
    assert.throws(() => validateManifest({ ...value, garment: { ...value.garment, ...change } }, current), /Unsupported/);
  }
  const missing = structuredClone(value);
  delete missing.compositions[expected[0].key];
  assert.throws(() => validateManifest(missing, current), /Missing exact/);
});

test('later olive ribbed shacket recipes stay exact outside the reviewed cargo denim packet', () => {
  const current = inventory();
  const bottomId = 'indigo-cargo-jeans';
  const outerId = 'olive-ribbed-shacket';
  const cargo = current.find(garment => garment.id === bottomId);
  const outer = current.find(garment => garment.id === outerId);
  assert(cargo && outer);
  const expected = [
    'charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee',
    'light-blue-long-sleeve', 'baby-pink-long-sleeve', 'navy-blue-long-sleeve',
  ].map(topId => ({
    key: `${topId}--${bottomId}--outer-${outerId}`,
    outfit: { topId, bottomId, outerId },
    hem: null, template: 'shacket-cargo', garmentIds: [topId, outerId, bottomId], smoothHenley: false,
  }));
  const cargoLayers = rows => rows.filter(row => row.outfit.outerId === outerId && row.outfit.bottomId === bottomId)
    .sort((a, b) => a.key.localeCompare(b.key));
  assert.deepEqual(cargoLayers(recipes(outer, current)), cargoLayers(expected));
  const reverse = current.filter(garment => garment.model === 'long-sleeve').flatMap(garment => recipes(garment, current));
  assert.deepEqual(cargoLayers(reverse), cargoLayers(expected));
  assert.deepEqual(cargoLayers(recipes(cargo, current)), []);
});

test('mixed new sleeve constructions fail before integration instead of omitting cross-layer reviews', () => {
  const short = { manifest };
  const long = { manifest: { ...manifest, garment: { ...manifest.garment, model: 'long-sleeve' } } };
  assert.throws(() => validateBatch([short, long]), /separate runs/);
  assert.doesNotThrow(() => validateBatch([short, { ...long, registered: true }]));
  assert.doesNotThrow(() => validateBatch([short, short]));
});

test('one reviewed four-garment batch retains every independent recipe, including the ten-look olive shacket', () => {
  const ids = ['light-brown-slub-mandarin-shirt', 'deep-black-collared-popover-shirt', 'blue-ivory-checked-shacket', 'olive-black-checked-shacket'];
  const packages = ids.map(id => ({
    manifest: JSON.parse(readFileSync(new URL(`../onboarding/requests/${id}/manifest.json`, import.meta.url), 'utf8')),
  }));
  const current = preNewDenimInventory().filter(item => !ids.includes(item.id));
  assert.doesNotThrow(() => validateBatch(packages, current));
  const combined = [...current, ...packages.map(entry => entry.manifest.garment)];
  for (const { manifest: value } of packages) {
    assert.deepEqual(recipes(value.garment, combined), recipes(value.garment, current));
  }
  const incomplete = structuredClone(packages);
  delete incomplete[0].manifest.compositions[Object.keys(incomplete[0].manifest.compositions)[0]];
  assert.throws(() => validateBatch(incomplete, current), /Missing exact/);
  const unsupported = structuredClone(packages);
  unsupported[1].manifest.garment.neckline = 'crew';
  assert.throws(() => validateBatch(unsupported, current), /separate runs/);
});

test('explicit comma-separated planning produces one complete deterministic matrix and rejects malformed selections', () => {
  const ids = ['light-brown-slub-mandarin-shirt', 'deep-black-collared-popover-shirt', 'blue-ivory-checked-shacket', 'olive-black-checked-shacket'];
  const script = fileURLToPath(new URL('../scripts/onboard-garment.mjs', import.meta.url));
  const plan = JSON.parse(execFileSync(process.execPath, [script, 'plan', '--request', ids.join(', ')], { encoding: 'utf8' }));
  assert.deepEqual(plan.ids, ids.filter(id => !registered.has(id)).sort());
  assert.equal(plan.rehearsal, false);
  for (const selection of ['../private,light-brown-slub-mandarin-shirt', `${ids[0]},${ids[0]}`, `${ids[0]},`]) {
    const result = spawnSync(process.execPath, [script, 'plan', '--request', selection], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /unique request IDs/);
  }
});

test('new oversized outer retains both hems and its qualified long-inner/trouser identities, not restricted Konoha layers', () => {
  const expected = validateManifest(manifest, owned);
  assert.equal(expected.length, 65);
  assert(!expected.some(recipe => recipe.garmentIds.includes('konoha-leaf-long-sleeve')));
  assert.equal(new Set(expected.map(recipe => recipe.key)).size, expected.length);
  assert.equal(expected.filter(recipe => recipe.hem === 'untucked').length, 5);
  assert.equal(expected.filter(recipe => recipe.hem === 'tucked').length, 5);
  assert(expected.every(recipe => recipe.garmentIds.includes(manifest.garment.id)));
});
test('rejects duplicate ownership, partial scores, path traversal and unsupported constructions', () => {
  assert.throws(() => validateManifest(manifest, [...owned, manifest.garment]), /Duplicate/);
  const missing = copy(); delete missing.compositions[Object.keys(missing.compositions)[0]];
  assert.throws(() => validateManifest(missing, owned), /Missing exact/);
  const points = copy(); Object.values(points.compositions)[0].assessment.points[0] = 31;
  assert.throws(() => validateManifest(points, owned), /rubric/);
  const path = copy(); path.product.path = '../../private.png';
  assert.throws(() => validateManifest(path, owned), /exact local/);
  const type = copy(); type.garment.model = 'jacket';
  assert.throws(() => validateManifest(type, owned), /Unsupported/);
  const unowned = copy(); unowned.ownership.confirmed = false;
  assert.throws(() => validateManifest(unowned, owned), /ownership/);
});
test('only v2 add packets may defer scores, and they must retain exact held recipes', () => {
  const deferred = copy();
  deferred.schemaVersion = 2;
  for (const row of Object.values(deferred.compositions)) {
    row.assessment = null;
    row.recommendation.status = 'held';
    row.recommendation.score = 0;
  }
  assert.deepEqual(validateManifest(deferred, owned), validateManifest(manifest, owned));
  const generated = generatedEntriesSource([{ garment: deferred.garment, compositions: deferred.compositions }],
    'export const onboardedEntries: OnboardedEntry[] = [];');
  assert.match(generated, /"compositions": \{\},\n +?"pendingRecommendations"/);
  assert.doesNotMatch(generated, /"assessment": null/);
  assert.throws(() => validateManifest({ ...deferred, schemaVersion: 1 }, owned), /assessment/);
  Object.values(deferred.compositions)[0].recommendation.status = 'recommended';
  assert.throws(() => validateManifest(deferred, owned), /assessment/);
  delete deferred.compositions[Object.keys(deferred.compositions)[0]];
  assert.throws(() => validateManifest(deferred, owned), /Missing exact/);
});
test('light blue and pink are supported colour families without accepting arbitrary palette values', () => {
  const blue = copy();
  blue.garment.color = '#9bc6dc';
  blue.garment.family = 'blue';
  assert.doesNotThrow(() => validateManifest(blue, owned));
  blue.garment.color = '#d99dac';
  blue.garment.family = 'pink';
  assert.doesNotThrow(() => validateManifest(blue, owned));
  blue.garment.family = 'unregistered-colour';
  assert.throws(() => validateManifest(blue, owned), /palette/);
});
test('current oversized crew details preserve sizes and the published blue request and registry', () => {
  const current = inventory();
  for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee']) {
    const garment = current.find(item => item.id === id);
    assert.equal(garment.size, 'L');
    assert.match(garment.detail, /Oversized design · Smooth fabric/);
  }
  const path = new URL('../onboarding/requests/light-blue-long-sleeve/manifest.json', import.meta.url);
  const registryPath = new URL('../onboarding/registry.json', import.meta.url);
  const originalRequest = readFileSync(path, 'utf8');
  const originalRegistry = readFileSync(registryPath, 'utf8');
  const archived = JSON.parse(originalRequest).garment;
  const corrections = JSON.parse(readFileSync(new URL('../src/garment-detail-corrections.json', import.meta.url), 'utf8'));
  const blue = current.find(item => item.id === archived.id);
  assert.deepEqual(blue, { ...archived, detail: corrections[archived.id] });
  assert.match(blue.detail, /Oversized design/);
  assert.match(blue.detail, /Size, exact dimensions and personal fit unknown/);
  assert.deepEqual(request(archived.id).manifest.garment, archived);
  assert.deepEqual(JSON.parse(originalRegistry).entries.find(entry => entry.garment.id === archived.id).garment, archived);
  assert.equal(readFileSync(path, 'utf8'), originalRequest);
  assert.equal(readFileSync(registryPath, 'utf8'), originalRegistry);
});
test('plain and Henley full sleeves receive owned layers only, including the new owned outer', () => {
  for (const neckline of ['crew', 'henley']) {
    const garment = { ...owned[0], id: `test-${neckline}`, neckline };
    const expected = recipes(garment, [...owned, manifest.garment]);
    assert.equal(expected.length, 35);
    assert.equal(expected.filter(recipe => recipe.outfit.shortSleeveColor === `owned-${manifest.garment.id}`).length, 5);
    assert(!expected.some(recipe => ['white', 'sand', 'red', 'olive', 'grey'].includes(recipe.outfit.shortSleeveColor)));
  }
});
test('markup and executable request fields are rejected, not inserted into browser HTML', () => {
  const markup = copy(); markup.garment.name = '<script>alert(1)</script>';
  assert.throws(() => validateManifest(markup, owned), /public-safe/);
  const command = copy(); command.run = 'arbitrary script';
  assert.throws(() => validateManifest(command, owned), /manifest fields/);
  const unknown = copy(); unknown.compositions['unrelated--outfit'] = Object.values(unknown.compositions)[0];
  assert.throws(() => validateManifest(unknown, owned), /composition/);
});
