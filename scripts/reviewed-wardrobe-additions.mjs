import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import { readOwnedInventory } from './read-owned-inventory.mjs';
import { root, selectedIds, sha256 } from './qualification-action.mjs';

// These are preauthored integrations, not newly admitted original-pipeline enums.
export const additions = Object.freeze({
  'deep-black-straight-jeans': 'src/deep-black-straight-jeans-data.ts',
  'sand-cargo-joggers': 'src/sand-jogger-data.ts',
  'deep-black-carpenter-jeans': 'src/deep-black-carpenter-data.ts',
  'black-white-checked-collared-shirt': 'src/collared-shirts-data.ts',
  'washed-blue-snap-collared-shirt': 'src/collared-shirts-data.ts',
  'berserk-red-graphic-tee': 'src/graphic-tees-data.ts',
  'chainsaw-white-graphic-tee': 'src/graphic-tees-data.ts',
  'berserk-monochrome-graphic-tee': 'src/graphic-tees-data.ts',
  'green-red-lineart-graphic-tee': 'src/graphic-tees-data.ts',
  'van-gogh-skull-graphic-tee': 'src/graphic-tees-data.ts',
});
const hashPattern = /^[a-f0-9]{64}$/;
const manifestPattern = /^docs\/releases\/reviewed-additions\/[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;
const ordered = value => Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
const fields = (value, names, label) => assert.deepEqual(Object.keys(value ?? {}).sort(), [...names].sort(), `Unexpected or missing ${label} fields.`);
const text = (value, label) => assert.ok(typeof value === 'string' && value.trim().length >= 8, `Readable ${label} required.`);

export function manifestPath(value) {
  assert.match(value, manifestPattern, 'Use only a committed public-safe reviewed-additions manifest.');
  return value;
}

function readModule(base, entrypoint) {
  const sourceRoot = realpathSync(join(base, 'src'));
  const cache = new Map();
  function load(filename) {
    assert.ok(!lstatSync(filename).isSymbolicLink(), 'No reviewed source symlinks.');
    const filenameReal = realpathSync(filename);
    assert.ok(filenameReal.startsWith(`${sourceRoot}${sep}`), 'Reviewed data dependency escaped src.');
    if (cache.has(filenameReal)) return cache.get(filenameReal).exports;
    const module = { exports: {} };
    cache.set(filenameReal, module);
    if (extname(filenameReal) === '.json') {
      module.exports = JSON.parse(readFileSync(filenameReal, 'utf8'));
      return module.exports;
    }
    assert.equal(extname(filenameReal), '.ts');
    const require = specifier => {
      assert.ok(specifier.startsWith('.'), 'Reviewed data cannot import external modules.');
      const target = resolve(dirname(filenameReal), specifier);
      return load(existsSync(target) ? target : `${target}.ts`);
    };
    const compiled = ts.transpileModule(readFileSync(filenameReal, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
      fileName: filenameReal,
    }).outputText;
    compileFunction(compiled, ['exports', 'require', 'module', '__filename', '__dirname'], {
      filename: filenameReal,
    })(module.exports, require, module, filenameReal, dirname(filenameReal));
    return module.exports;
  }
  return load(join(base, entrypoint));
}

export function validateComposition(key, value) {
  assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9]+(?:-[a-z0-9]+)*)+$/.test(key), 'Invalid exact composition identity.');
  fields(value, ['recommendation', 'assessment'], key);
  const { recommendation, assessment } = value;
  fields(recommendation, ['title', 'mood', 'reason', 'score', 'status', 'principle', 'focalPoint'], 'recommendation');
  assert.ok(['everyday', 'minimal', 'statement'].includes(recommendation.mood));
  assert.ok(['recommended', 'held'].includes(recommendation.status));
  assert.ok(Number.isInteger(recommendation.score) && recommendation.score >= 0 && recommendation.score <= 100);
  for (const name of ['title', 'reason', 'principle', 'focalPoint']) text(recommendation[name], name);
  fields(assessment, ['points', 'note', 'version', 'reviewed', 'reviewer', 'evidence'], 'assessment');
  assert.ok(Array.isArray(assessment.points) && assessment.points.length === 5 &&
    assessment.points.every((point, index) => Number.isInteger(point) && point >= 0 && point <= [30, 20, 20, 15, 15][index]), 'Five bounded rubric components required.');
  assert.match(assessment.reviewed, /^\d{4}-\d{2}-\d{2}$/);
  for (const name of ['note', 'version', 'reviewer', 'evidence']) text(assessment[name], name);
}

export function mergeCompositions(entries) {
  const compositions = {};
  for (const entry of entries) {
    assert.ok(entry.garment?.id && Object.keys(entry.compositions ?? {}).length, 'Missing authored garment scope.');
    for (const [key, value] of Object.entries(entry.compositions)) {
      validateComposition(key, value);
      if (compositions[key]) assert.deepEqual(compositions[key], value, `Conflicting shared endpoint assessment: ${key}`);
      compositions[key] = value;
    }
  }
  return ordered(compositions);
}

function applicationFiles(base) {
  const scope = ['src', 'tests', 'scripts', 'public', '.github',
    'package.json', 'package-lock.json', 'index.html', 'tsconfig*', 'vite.config.*', 'playwright.config.*'];
  const clean = spawnSync('git', ['diff', '--quiet', 'HEAD', '--', ...scope], { cwd: base });
  if (clean.error) throw clean.error;
  assert.equal(clean.status, 0, 'Freeze and commit reviewed application inputs first; unpublished draft integration is not qualification source.');
  const pending = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z', '--', ...scope],
    { cwd: base, encoding: 'utf8' }).split('\0').filter(Boolean);
  assert.equal(pending.length, 0, 'Uncommitted application inputs cannot enter the reviewed source snapshot.');
  const records = execFileSync('git', ['ls-files', '--stage', '-z', '--', ...scope],
    { cwd: base, encoding: 'utf8' }).split('\0').filter(Boolean).sort();
  assert.ok(records.length, 'No committed application inputs.');
  const files = {};
  for (const record of records) {
    const match = /^(100644|100755) ([a-f0-9]{40}) 0\t(.+)$/.exec(record);
    assert.ok(match, 'Qualification inputs must be ordinary resolved Git files.');
    const [, , blob, path] = match;
    assert.ok(!lstatSync(join(base, path)).isSymbolicLink(), `No source symlinks: ${path}`);
    // Git blob identities bind committed text without mistaking CRLF checkout conversion for source drift.
    files[path] = blob;
  }
  return ordered(files);
}

export function compositionHasGarment(key, id) {
  return key.split('--').some(member => member === id || member === `owned-${id}`);
}

function collaredPreview(base, id, files) {
  const filename = join(base, 'src', 'registered-shirt-construction.json');
  if (!existsSync(filename)) return 'blocked-no-qualified-full-button-base';
  const registry = JSON.parse(readFileSync(filename, 'utf8'));
  const variants = ['tucked', 'untucked'].map(hem => registry[`${id}-${hem}`]);
  for (const variant of variants.filter(Boolean)) {
    for (const [path, digest] of [[variant.photo, variant.sha256], [variant.masks.bottom, variant.maskSHA256?.bottom]]) {
      assert.match(path, /^editorial\/templates\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:webp|png)$/);
      const file = `public/${path}`;
      assert.ok(files[file] && !lstatSync(join(base, file)).isSymbolicLink(), `Uncommitted preview asset: ${file}`);
      assert.match(digest, hashPattern);
      assert.equal(sha256(readFileSync(join(base, file))), digest, `Reviewed preview differs: ${file}`);
    }
  }
  if (variants.every(Boolean)) return 'ready-masked-photographic-template';
  return variants.some(Boolean) ? 'partial-registered-photographic-template' : 'blocked-no-qualified-full-button-base';
}

export function snapshot(ids, base = root, readFiles = applicationFiles) {
  const files = readFiles(base);
  const owned = readOwnedInventory(base);
  for (const id of ids) assert.ok(additions[id], `No deliberately implemented reviewed-additions adapter for ${id}.`);
  const entries = [];
  // Read all installed closed modules, so new cross-endpoint assessments are not lost.
  for (const path of new Set(Object.values(additions))) {
    if (!existsSync(join(base, path))) continue;
    const values = Object.values(readModule(base, path));
    const arrays = values.filter(value => Array.isArray(value) && value.length &&
      value.every(entry => entry?.garment && entry?.compositions));
    assert.equal(arrays.length, 1, `Expected exactly one authored entries export: ${path}`);
    entries.push(...arrays[0].filter(entry => additions[entry.garment.id] === path
      && owned.some(item => item.id === entry.garment.id)));
  }
  const compositions = mergeCompositions(entries);
  for (const key of Object.keys(compositions)) {
    for (const id of key.split('--').slice(0, 2)) assert.ok(owned.some(item => item.id === id), `Recipe references an uninstalled garment: ${key}`);
  }
  const garments = {};
  for (const id of ids) {
    const garment = owned.find(item => item.id === id);
    assert.ok(garment, `Reviewed addition is not installed in this commit: ${id}`);
    const authored = entries.find(entry => entry.garment.id === id);
    assert.ok(authored, `Missing authored entries for ${id}`);
    assert.deepEqual(authored.garment, garment, `Installed garment differs from reviewed data: ${id}`);
    const exact = ordered(Object.fromEntries(Object.entries(compositions).filter(([key]) => compositionHasGarment(key, id))));
    assert.ok(Object.keys(exact).length, `Missing exact compositions for ${id}`);
    for (const key of Object.keys(authored.compositions)) {
      assert.ok(Object.hasOwn(exact, key), `Missing authored composition for ${id}: ${key}`);
    }
    const products = {};
    const graphic = additions[id] === 'src/graphic-tees-data.ts';
    const collared = additions[id] === 'src/collared-shirts-data.ts';
    const revisions = graphic || collared
      ? JSON.parse(readFileSync(join(base, 'src/garment-product-revisions.json'), 'utf8')).assets : {};
    if (graphic || collared) {
      const productData = JSON.parse(readFileSync(join(base, `src/${graphic ? 'graphic-tees-sticker' : 'collared-shirts'}-products.json`), 'utf8'));
      const editions = productData.garments.find(item => item.id === id)?.editions;
      assert.ok(editions, `Missing public product manifest for ${id}`);
      for (const [edition, product] of Object.entries(editions)) {
        if (edition === 'native') continue;
        assert.ok(['opaque', 'transparent', 'outlined', ...(graphic ? ['front', 'back'] : [])].includes(edition));
        assert.ok(typeof product.path === 'string');
        const path = product.path.replace(/^\/Valet-de-chambre\//, '').replace(/^\//, '');
        products[edition] = { path: path.startsWith('public/') ? path : `public/${path}`, sha256: product.sha256 };
      }
    } else {
      for (const edition of ['opaque', 'transparent', 'outlined']) {
        const path = `public/editorial/garments/${edition === 'opaque' ? '' : `${edition}/`}${id}.webp`;
        products[edition] = { path, sha256: sha256(readFileSync(join(base, path))) };
      }
    }
    assert.deepEqual(Object.keys(products).sort(), (graphic ? ['opaque', 'transparent', 'outlined', 'front', 'back'] : ['opaque', 'transparent', 'outlined']).sort());
    for (const [edition, product] of Object.entries(products)) {
      const stem = `garments/${edition === 'opaque' ? '' : `${edition}/`}${id}`;
      const revision = revisions[stem];
      const expected = graphic || collared ? revision?.path : `editorial/${stem}.webp`;
      assert.equal(product.path, `public/${expected}`,
        `Product must retain the exact garment and edition identity: ${id}/${edition}`);
      if (graphic || collared) assert.equal(product.sha256, revision?.sha256, `Current edition hash differs: ${id}/${edition}`);
      assert.match(product.sha256, hashPattern);
      assert.ok(!lstatSync(join(base, product.path)).isSymbolicLink());
      assert.equal(sha256(readFileSync(join(base, product.path))), product.sha256, `Reviewed product differs: ${product.path}`);
    }
    garments[id] = { garment, module: additions[id], compositions: exact, products,
      preview: collared ? collaredPreview(base, id, files)
        : graphic ? 'ready-masked-photographic-template' : 'existing-photographic-templates' };
  }
  for (const item of Object.values(garments)) {
    assert.ok(files[item.module], 'Reviewed module must be committed before Actions can qualify it.');
    for (const product of Object.values(item.products)) assert.ok(files[product.path], 'Reviewed products must be committed public-safe inputs.');
  }
  return { files, garments };
}

export function validateReview(manifest, actual, ids) {
  fields(manifest, ['schemaVersion', 'mode', 'publicSafe', 'sessionId', 'ownership', 'review', 'files', 'garments'], 'reviewed-additions manifest');
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.mode, 'qualify-preauthored');
  assert.equal(manifest.publicSafe, true);
  assert.match(manifest.sessionId, /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i);
  fields(manifest.ownership, ids, 'selected ownership');
  for (const id of ids) {
    fields(manifest.ownership[id], ['confirmed', 'evidence'], 'explicit ownership');
    assert.equal(manifest.ownership[id].confirmed, true);
    text(manifest.ownership[id].evidence, 'explicit owner confirmation');
  }
  fields(manifest.review, ['reviewer', 'reviewed', 'notes', 'outputSha256'], 'actual review');
  text(manifest.review.reviewer, 'actual reviewer');
  text(manifest.review.notes, 'actual garment-only/native product findings and preview limitations');
  assert.match(manifest.review.reviewed, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(manifest.review.outputSha256, sha256(JSON.stringify(actual)), 'Review does not bind the actual complete output snapshot.');
  assert.deepEqual(manifest.files, actual.files, 'Source, tests, workflow or public assets changed since review.');
  assert.deepEqual(Object.keys(manifest.garments), ids, 'Selected batch differs from reviewed scope.');
  assert.deepEqual(manifest.garments, actual.garments, 'Recipe/assessment/product/preview scope changed since review.');
}

export function verifyProducts(actual, distribution) {
  for (const item of Object.values(actual.garments)) for (const product of Object.values(item.products)) {
    assert.equal(sha256(readFileSync(join(distribution, product.path.slice('public/'.length)))), product.sha256,
      `Built product bytes differ from reviewed source: ${product.path}`);
  }
}

function main(command) {
  const ids = selectedIds(process.env.GARMENTS);
  const actual = snapshot(ids);
  if (command === 'describe') {
    const output = process.env.DRAFT_OUTPUT || '.local/reviewed-additions-draft.json';
    assert.ok(/^\.local[\\/][a-z0-9-]+\.json$/.test(output), 'Drafts stay in ignored .local.');
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, `${JSON.stringify({
      schemaVersion: 1, mode: 'qualify-preauthored', publicSafe: true, sessionId: null,
      ownership: Object.fromEntries(ids.map(id => [id, { confirmed: null, evidence: null }])), review: {
        reviewer: null, reviewed: null, notes: null, outputSha256: sha256(JSON.stringify(actual)),
      }, ...actual,
    }, null, 2)}\n`);
    console.log(`Unreviewed draft: ${output}. Null review fields deliberately block qualification.`);
    return;
  }
  assert.ok(['verify', 'verify-dist'].includes(command), 'Unknown reviewed-additions command.');
  const path = manifestPath(process.env.REVIEW_MANIFEST);
  validateReview(JSON.parse(readFileSync(path, 'utf8')), actual, ids);
  if (command === 'verify-dist') verifyProducts(actual, join(root, 'dist'));
  console.log(JSON.stringify({ garments: ids, exactCompositions: Object.fromEntries(ids.map(id =>
    [id, Object.keys(actual.garments[id].compositions).length])), reviewedManifestSha256: sha256(readFileSync(path)),
  publication: false, newEditorials: false }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv[2]); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
