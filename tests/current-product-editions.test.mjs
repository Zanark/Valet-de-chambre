import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { registerCurrentProducts } from '../scripts/register-current-product-editions.mjs';

function fixture() {
  const root = join(process.cwd(), '.local', `current-products-test-${randomUUID()}`);
  const bytes = Buffer.from('synthetic fixture product');
  const edition = { path: 'editorial/garments/current.webp',
    sha256: createHash('sha256').update(bytes).digest('hex'), width: 600, height: 800 };
  const previous = { id: 'test-tee', path: 'old.webp', sha256: 'b'.repeat(64) };
  const files = ['', 'transparent', 'outlined'].map(kind => {
    const directory = join(root, 'public', 'editorial', 'garments', kind);
    mkdirSync(directory, { recursive: true });
    const filename = join(directory, 'manifest.json');
    writeFileSync(filename, JSON.stringify({ garments: [previous], sources: [] }));
    return filename;
  });
  writeFileSync(join(root, 'public', edition.path), bytes);
  const revisions = Object.fromEntries(['', 'transparent/', 'outlined/'].map(kind =>
    [`garments/${kind}test-tee`, edition]));
  return { root, edition, previous, files, revisions, garments: [{ id: 'test-tee', editions: { product: edition } }] };
}

test('current product registration preserves historical rows and is repeatable across all three editions', () => {
  const input = fixture();
  try {
    registerCurrentProducts(input.root, input.garments, input.revisions);
    const first = input.files.map(filename => readFileSync(filename, 'utf8'));
    for (const text of first) {
      const manifest = JSON.parse(text);
      assert.equal(manifest.garments.length, 1);
      assert.equal(manifest.garments[0].sha256, input.edition.sha256);
      assert.deepEqual(manifest.historicalEditions, [input.previous]);
      assert.equal(manifest.sources[0].sha256, input.edition.sha256);
    }
    registerCurrentProducts(input.root, input.garments, input.revisions);
    assert.deepEqual(input.files.map(filename => readFileSync(filename, 'utf8')), first);
  } finally { rmSync(input.root, { recursive: true }); }
});

test('a private panel is attributed only on its outline without registering the former product as its source', () => {
  const input = fixture();
  const sourceReference = { panel: 'right', sha256: 'c'.repeat(64) };
  input.garments[0].editions.outlined = {
    ...input.edition, path: 'editorial/garments/panel-outlined.webp', sourceReference,
  };
  const outline = input.garments[0].editions.outlined;
  writeFileSync(join(input.root, 'public', outline.path), readFileSync(join(input.root, 'public', input.edition.path)));
  input.revisions['garments/outlined/test-tee'] = outline;
  try {
    registerCurrentProducts(input.root, input.garments, input.revisions);
    const [opaque, cutout, sticker] = input.files.map(filename => JSON.parse(readFileSync(filename, 'utf8')));
    for (const manifest of [opaque, cutout]) {
      assert.equal(manifest.garments[0].sourceReference, undefined);
      assert.equal(manifest.garments[0].sourceSHA256, input.edition.sha256);
    }
    assert.deepEqual(sticker.garments[0].sourceReference, sourceReference);
    assert.equal(sticker.garments[0].source, undefined);
    assert.equal(sticker.garments[0].sourceSHA256, undefined);
    assert.deepEqual(sticker.sources, []);
    assert.deepEqual(sticker.historicalEditions, [input.previous]);
  } finally { rmSync(input.root, { recursive: true }); }
});

test('asset drift or an unknown edition rejects registration before any manifest is written', () => {
  const input = fixture();
  try {
    const original = input.files.map(filename => readFileSync(filename, 'utf8'));
    assert.throws(() => registerCurrentProducts(input.root, input.garments,
      { ...input.revisions, 'garments/outlined/test-tee': { ...input.edition, path: 'unknown.webp' } }), /Unknown/);
    writeFileSync(join(input.root, 'public', input.edition.path), 'changed bytes');
    assert.throws(() => registerCurrentProducts(input.root, input.garments, input.revisions), /Invalid/);
    assert.deepEqual(input.files.map(filename => readFileSync(filename, 'utf8')), original);
  } finally { rmSync(input.root, { recursive: true }); }
});

test('an explicitly admitted new garment is added once while an unknown replacement is refused', () => {
  const input = fixture();
  try {
    const garments = [{ id: 'new-tee', editions: { product: input.edition } }];
    const revisions = Object.fromEntries(['', 'transparent/', 'outlined/'].map(kind => [`garments/${kind}new-tee`, input.edition]));
    assert.throws(() => registerCurrentProducts(input.root, garments, revisions), /Missing/);
    for (let attempt = 0; attempt < 2; attempt++) {
      registerCurrentProducts(input.root, garments, revisions, new Set(['new-tee']));
      for (const filename of input.files) {
        const manifest = JSON.parse(readFileSync(filename, 'utf8'));
        assert.deepEqual(manifest.garments.map(garment => garment.id), ['test-tee', 'new-tee']);
        assert.deepEqual(manifest.historicalEditions, []);
      }
    }
  } finally { rmSync(input.root, { recursive: true }); }
});
