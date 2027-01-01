import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { sourceLoader } from './read-owned-inventory.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const reviewFile = 'config/collection-product-reviews.json';
const transitionFile = 'scripts/collection-product-transition.json';
const transitionCommit = 'ad2446b7dc632b7c25af002c0858c73dd73bcb0e';
const transitionOriginalsHash = '6389aa03e616a17258f83029a7930b2216033f29d909bfbacd4d3913150ec134';
const manifestFile = 'public/editorial/garments/outlined/manifest.json';
const scope = /^public\/editorial\/garments\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:png|webp)$/;
const accessoryScope = /^public\/editorial\/accessories\/products\/([a-z0-9]+(?:-[a-z0-9]+)*)-sticker-v[1-9][0-9]*\.webp$/;
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hashPattern = /^[a-f0-9]{64}$/;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const knownCriteria = ['garmentOnly', 'wellPressed', 'smoothWhiteStickerEdge'];
const accessoryCriteria = ['accessoryOnly', 'smoothWhiteStickerEdge'];
const accessorySticker = (id, path) => accessoryScope.exec(path)?.[1] === id;
const originalWrinklesException = Object.freeze({
  garmentId: 'cyan-silver-dupatta-kurta',
  path: 'public/editorial/garments/traditional-sticker-v3/cyan-silver-dupatta-kurta-outlined.webp',
  sha256: '529eb3890fc3853c9f0c3aece50d9e12fe0b8a17e3bd95cafa88536d66ad40b6',
});

function readFrom(base, path) {
  const filename = join(base, path);
  assert.ok(lstatSync(filename).isFile() && realpathSync(filename) === filename,
    `Not a regular file at the exact path: ${path}`);
  return readFileSync(filename);
}

function readJson(base, path) {
  try { return JSON.parse(readFrom(base, path)); }
  catch (error) { throw new Error(`Cannot read ${path}: ${error.message}`); }
}

function fields(value, expected, label) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === expected.length && expected.every(key => Object.hasOwn(value, key)),
  `Missing or unexpected ${label} fields.`);
}

function timestamp(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(`${value.slice(0, 10)}T00:00:00Z`).toISOString().slice(0, 10) === value.slice(0, 10);
}

function reviewsFor(base) {
  const ledger = readJson(base, reviewFile);
  fields(ledger, ['schemaVersion', 'reviews'], 'Collection review ledger');
  assert.ok(ledger.schemaVersion === 1 && Array.isArray(ledger.reviews), 'Invalid Collection review ledger.');
  const reviews = new Map();
  for (const review of ledger.reviews) {
    fields(review, ['garmentId', 'path', 'sha256', 'reviewer', 'reviewedAt', 'criteria'], 'visual review');
    const { garmentId: id, path, sha256, reviewer, reviewedAt, criteria } = review;
    assert.ok(typeof id === 'string' && idPattern.test(id) && !reviews.has(id), `Invalid or duplicate Collection review garment: ${id}`);
    assert.ok(typeof path === 'string' && (scope.test(path) || accessorySticker(id, path)) &&
      typeof sha256 === 'string' && hashPattern.test(sha256),
      `${id}: visual receipt must name a canonical product path and full lowercase SHA-256.`);
    assert.ok(typeof reviewer === 'string' && reviewer === reviewer.trim() && reviewer.length >= 2 && reviewer.length <= 100 &&
      !/[\x00-\x1f]/.test(reviewer) && timestamp(reviewedAt), `${id}: actual reviewer and ISO review timestamp required.`);
    const requiredCriteria = accessorySticker(id, path) ? accessoryCriteria : knownCriteria;
    fields(criteria, requiredCriteria, 'visual criteria');
    const keepsOriginalWrinkles = Object.entries(originalWrinklesException).every(([key, value]) => review[key] === value);
    assert.ok(requiredCriteria.every(key => criteria[key] === (key === 'wellPressed' ? !keepsOriginalWrinkles : true)),
      keepsOriginalWrinkles
        ? `${id}: the owner-authorized cutout requires garmentOnly and smoothWhiteStickerEdge to be true and wellPressed to be false.`
        : `${id}: all visual criteria must be explicitly attested.`);
    reviews.set(id, review);
  }
  return reviews;
}

function retainedProducts(base) {
  const transition = readJson(base, transitionFile);
  fields(transition, ['sourceCommit', 'originals', 'retired'], 'Collection transition');
  assert.equal(transition.sourceCommit, transitionCommit, 'The Collection transition source is fixed.');
  assert.ok(transition.originals && typeof transition.originals === 'object' && !Array.isArray(transition.originals) &&
    Array.isArray(transition.retired),
    'Invalid Collection transition list.');
  const originals = Object.entries(transition.originals).sort(([a], [b]) => a < b ? -1 : Number(a > b));
  assert.equal(hash(JSON.stringify(originals)), transitionOriginalsHash, 'The original Collection transition tuples are frozen.');
  const retained = new Map(originals);
  for (const id of transition.retired) assert.ok(retained.delete(id), `Invalid or duplicate retired transition garment: ${id}`);
  return retained;
}

function collectionRoutes(base) {
  const { load } = sourceLoader(base);
  const { wardrobe } = load('wardrobe.ts');
  const { garmentCollectionPhoto } = load('garment-art.ts');
  const { editorialAsset } = load('editorial-assets.ts');
  assert.ok(Array.isArray(wardrobe) && wardrobe.length, 'Collection has no owned inventory to verify.');
  const routes = new Map();
  for (const { id, category } of wardrobe) {
    assert.ok(typeof id === 'string' && idPattern.test(id) && !routes.has(id), `Invalid or duplicate owned garment: ${id}`);
    // Use the same owned-image and cache-busted public URL functions as the Collection.
    const route = /^\/Valet-de-chambre\/(.+)\?v=([a-f0-9]{12})$/.exec(editorialAsset(garmentCollectionPhoto(id).name));
    assert.ok(route && (category === 'accessories' ? accessorySticker(id, `public/${route[1]}`) : scope.test(`public/${route[1]}`)),
      `${id}: Collection must use a revisioned repository product PNG or WebP.`);
    routes.set(id, { path: `public/${route[1]}`, revision: route[2] });
  }
  return routes;
}

function checkRasters(candidates) {
  if (!candidates.length) return;
  const checked = spawnSync('python', [join(root, 'scripts', 'check-collection-product-raster.py')], {
    input: JSON.stringify(candidates), encoding: 'utf8',
  });
  if (checked.error) throw checked.error;
  if (checked.status !== 0) throw new Error(checked.stderr.trim() || `Raster inspection failed: ${checked.signal ?? checked.status}.`);
}

export function validateCollectionProducts(checkout, distribution) {
  const base = realpathSync(checkout);
  const dist = distribution === undefined ? null : realpathSync(distribution);
  const reviews = reviewsFor(base);
  const retained = retainedProducts(base);
  const routes = collectionRoutes(base);
  const { garments, collectionEditions = [] } = readJson(base, manifestFile);
  assert.ok(Array.isArray(garments) && Array.isArray(collectionEditions), 'Invalid current outlined product manifest.');
  const registered = new Map();
  for (const entry of garments) {
    if (!routes.has(entry?.id)) continue;
    assert.ok(!registered.has(entry.id), `${entry.id}: duplicated current outlined manifest entry.`);
    registered.set(entry.id, entry);
  }
  const collectionIds = new Set();
  for (const entry of collectionEditions) {
    assert.ok(registered.has(entry?.id) && !collectionIds.has(entry.id),
      `${entry?.id}: unregistered or duplicated Collection-only edition.`);
    collectionIds.add(entry.id);
    registered.set(entry.id, entry);
  }

  const candidates = [];
  const errors = [];
  let legacy = 0;
  for (const id of retained.keys()) {
    if (!routes.has(id)) errors.push(`${id}: retire the inactive garment in ${transitionFile}.`);
  }
  for (const [id, { path, revision }] of routes) {
    try {
      const record = registered.get(id);
      assert.ok(typeof record?.path === 'string' && !record.path.startsWith('/') && !record.path.includes('\\') &&
        posix.join(posix.dirname(manifestFile), record.path) === path &&
        Number.isSafeInteger(record.width) && record.width > 0 && Number.isSafeInteger(record.height) && record.height > 0,
      `${id}: current outlined manifest is missing or does not describe ${path}.`);
      const sha256 = hash(readFrom(base, path));
      assert.equal(sha256, record.sha256, `${id}: current outlined manifest SHA-256 differs from ${path}.`);
      assert.equal(sha256.slice(0, 12), revision, `${id}: public cache revision does not match ${path}.`);
      if (dist) assert.equal(hash(readFrom(dist, path.slice('public/'.length))), sha256,
        `${id}: built thumbnail differs from the verified source: ${path}.`);
      const review = reviews.get(id);
      if (retained.has(id)) {
        assert.ok(retained.get(id)[0] === path && retained.get(id)[1] === sha256 && !review,
          `${id}: retire its transition entry and record an exact visual review for the current edition.`);
        legacy++;
      } else {
        assert.ok(review && review.path === path && review.sha256 === sha256,
          `${id}: missing or stale visual receipt in ${reviewFile} for ${path} (sha256 ${sha256}).`);
        candidates.push({ label: `${id}: ${path}`, path: join(base, path), width: record.width, height: record.height });
      }
    } catch (error) {
      errors.push(error.message);
    }
  }
  try { checkRasters(candidates); }
  catch (error) { errors.push(error.message); }
  if (errors.length) throw new Error(errors.join('\n'));
  return { reviewed: candidates.length, retained: legacy };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const { values } = parseArgs({ options: { dist: { type: 'string' } } });
    const { reviewed, retained } = validateCollectionProducts(root, values.dist === undefined ? undefined : resolve(root, values.dist));
    console.log(`Collection products: ${reviewed} passed pixel checks and have exact visual attestations; ${retained} unchanged transition editions.`);
  } catch (error) {
    console.error(`Collection product gate failed:\n${error.message}`);
    process.exitCode = 1;
  }
}
