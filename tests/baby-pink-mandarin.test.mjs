import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { inventory, recipes, validateManifest } from '../scripts/onboard-garment.mjs';

const manifest = JSON.parse(readFileSync(new URL('../onboarding/requests/baby-pink-textured-mandarin-shirt/manifest.json', import.meta.url), 'utf8'));
const registered = JSON.parse(readFileSync(new URL('../src/outfit-photo-templates.json', import.meta.url), 'utf8'));
const laterDenim = ['deep-black-straight-jeans', 'deep-black-carpenter-jeans', 'brown-straight-fit-jeans'];
const current = inventory().filter(garment => garment.id !== manifest.garment.id);
const owned = current.filter(garment => !laterDenim.includes(garment.id));

test('baby pink admits only its fine basketweave full-button construction and real installed partners', () => {
  const expected = recipes(manifest.garment, owned);
  assert.equal(validateManifest(manifest, owned).length, 15);
  assert.deepEqual(expected.map(recipe => recipe.key).sort(), Object.keys(manifest.compositions).sort());
  for (const recipe of expected) {
    assert.equal(recipe.hem, 'untucked');
    assert.equal(recipe.garmentIds.length, 2);
    assert.match(recipe.template, /^mandarin-basketweave-button-through-(jeans|pleated)$/);
    assert.equal(registered[recipe.template].retainTopPhotograph, true);
    assert.match(registered[recipe.template].limits, /fine small basket/);
    assert.equal(owned.find(garment => garment.id === recipe.garmentIds[1]).model === 'cargo-jogger', false);
  }
  for (const texture of [undefined, 'waffle', 'vertical-rib', 'corduroy']) {
    assert.throws(() => validateManifest({ ...manifest, garment: { ...manifest.garment, texture } }, owned), /Unsupported/);
  }
  assert.throws(() => validateManifest({ ...manifest, garment: { ...manifest.garment, id: 'baby-pink-long-sleeve' } }, owned), /Unsupported/);
});

test('the historical baby pink packet cannot qualify newly installed denim without exact assessments', () => {
  const additions = recipes(manifest.garment, current).filter(recipe => !Object.hasOwn(manifest.compositions, recipe.key));
  assert.deepEqual(additions.map(recipe => recipe.key).sort(),
    laterDenim.map(id => `${manifest.garment.id}--${id}`).sort());
  assert.throws(() => validateManifest(manifest, current), /Missing exact hem\/inner\/outer\/bottom assessments/);
});
