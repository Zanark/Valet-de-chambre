import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { artifactFiles, selectedIds, trustedSource, verifyFrozen } from '../scripts/qualification-action.mjs';
import { browserArgs, plan, verifyReport } from '../scripts/check-garment-onboarding.mjs';
import { additions } from '../scripts/reviewed-wardrobe-additions.mjs';

const current = 'a'.repeat(40), previous = 'b'.repeat(40);
const env = { GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'Zanark/Valet-de-chambre',
  GITHUB_REF: 'refs/heads/main', GITHUB_SHA: current, SOURCE_SHA: previous };
const git = (_base, ...args) => args[0] === 'remote' ? 'https://github.com/Zanark/Valet-de-chambre.git'
  : args[0] === 'merge-base' ? args[1] : current;

test('manual scope admits a meaningful batch without accepting regex, empty, duplicated or excessive IDs', () => {
  assert.deepEqual(selectedIds('deep-black-straight-jeans, sand-cargo-joggers'), ['deep-black-straight-jeans', 'sand-cargo-joggers']);
  for (const value of ['', 'a,', ',a', 'a,a', 'a|b', '../a', 'a b', undefined,
    Array.from({ length: 33 }, (_, index) => `garment-${index}`).join(',')]) {
    assert.throws(() => selectedIds(value));
  }
});

test('test-only may pin trusted historical main but publishing requires the exact unchanged dispatch source', () => {
  assert.equal(trustedSource(env, '.', current, git), previous);
  assert.equal(trustedSource({ ...env, SOURCE_SHA: '' }, '.', current, git), current);
  assert.throws(() => trustedSource({ ...env, PUBLISH: 'true' }, '.', current, git), /historical/);
  assert.equal(trustedSource({ ...env, SOURCE_SHA: current, PUBLISH: 'true' }, '.', current, git), current);
  assert.throws(() => trustedSource({ ...env, SOURCE_SHA: current, PUBLISH: 'true' }, '.', previous, git), /advanced/);
  for (const change of [{ GITHUB_ACTIONS: 'false' }, { GITHUB_REPOSITORY: 'other/repo' },
    { GITHUB_REF: 'refs/heads/feature' }, { SOURCE_SHA: 'main' }, { PUBLISH: 'yes' }]) {
    assert.throws(() => trustedSource({ ...env, ...change }, '.', current, git));
  }
  assert.throws(() => trustedSource(env, '.', current, (_base, ...args) =>
    args[0] === 'merge-base' ? current : git(_base, ...args)), /history/);
});

test('batch qualification reuses exactly one build/domain and unchanged isolated browser/report guards', () => {
  const ids = selectedIds('deep-black-straight-jeans,sand-cargo-joggers');
  const stages = plan({ garment: ids });
  assert.deepEqual(stages.map(stage => stage.name), ['build', 'domain', 'environment', 'garment', 'tools']);
  assert.deepEqual(stages[0].npm, ['run', 'build']);
  assert.deepEqual(stages[1].npm, ['test']);
  assert.ok(browserArgs(stages[3], '.local').includes('--max-failures=1'));
  const report = { suites: [{ specs: ids.map(id => ({ title: `${id} onboarding exact export at 390px`,
    tests: [{ expectedStatus: 'passed', results: [{ status: 'passed', retry: 0 }] }] })) }] };
  assert.equal(verifyReport(report, ids), 2);
  report.suites[0].specs.pop();
  assert.throws(() => verifyReport(report, ids), /No exact sand-cargo-joggers/);
});

test('actual no-host browser collection keeps legacy registry goldens separate from every preauthored exact-ID case', () => {
  const ids = Object.keys(additions);
  const legacy = 'deep-black-oversized-tee';
  const selected = [...ids, legacy];
  const result = spawnSync(process.execPath, [
    join(process.cwd(), 'node_modules', '@playwright', 'test', 'cli.js'),
    'test', '--list', '--reporter=json', '--grep', `(?:^|\\s)(?:${selected.join('|')}) onboarding\\b`,
  ], {
    cwd: process.cwd(), encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
    env: { ...process.env, CI: 'true', VALET_ONBOARDING_IDS: selected.join(','),
      LIVE_URL: 'http://collection.invalid/', VALET_TEST_BUILD: '1' },
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.errors ?? [], []);
  const specs = suite => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(specs)];
  const collected = specs(report);
  const generic = spec => /(?:^|[\\/])action-onboarding\.spec\.ts$/.test(spec.file);
  const matches = (spec, id) => spec.title.startsWith(`${id} onboarding `);
  assert.equal(collected.filter(spec => generic(spec) && matches(spec, legacy)).length, 2);
  assert.equal(collected.filter(spec => generic(spec) && ids.some(id => matches(spec, id))).length, 0);
  const dedicated = collected.filter(spec => !generic(spec) && ids.some(id => matches(spec, id)));
  assert.deepEqual(Object.fromEntries(ids.map(id => [id, dedicated.filter(spec => matches(spec, id)).length])), {
    'deep-black-straight-jeans': 2,
    'sand-cargo-joggers': 14,
    'deep-black-carpenter-jeans': 4,
    'black-white-checked-collared-shirt': 3,
    'washed-blue-snap-collared-shirt': 3,
    'berserk-red-graphic-tee': 5,
    'chainsaw-white-graphic-tee': 5,
    'berserk-monochrome-graphic-tee': 5,
    'green-red-lineart-graphic-tee': 5,
    'van-gogh-skull-graphic-tee': 5,
  });
});

test('frozen site rejects changed bytes, missing files, wrong source, wrong scope and private output', () => {
  const directory = join(process.cwd(), '.local', `qualification-test-${randomUUID()}`);
  mkdirSync(directory, { recursive: true });
  try {
    writeFileSync(join(directory, 'index.html'), '<!doctype html>');
    const files = artifactFiles(directory);
    const receipt = { schemaVersion: 1, qualified: true, sourceSha: current, sourceTree: previous,
      garments: ['sand-cargo-joggers'], artifactFiles: files, publicSiteVerified: false };
    const expected = { sourceSha: current, sourceTree: previous, garments: ['sand-cargo-joggers'] };
    verifyFrozen(receipt, files, expected);
    for (const change of [{ sourceSha: previous }, { sourceTree: current }, { garments: ['another'] }]) {
      assert.throws(() => verifyFrozen(receipt, files, { ...expected, ...change }));
    }
    writeFileSync(join(directory, 'index.html'), 'changed');
    assert.throws(() => verifyFrozen(receipt, artifactFiles(directory), expected), /changed/);
    mkdirSync(join(directory, '.agent-context'));
    writeFileSync(join(directory, '.agent-context', 'STATE.md'), 'private');
    assert.throws(() => artifactFiles(directory), /Private/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('test-only dispatch and shared job have no Pages, source-write, secrets or duplicate build machinery', () => {
  const workflow = name => readFileSync(join(process.cwd(), '.github', 'workflows', name), 'utf8');
  const testing = workflow('test-garments.yml'), shared = workflow('garment-test-job.yml');
  for (const value of [testing, shared]) {
    assert.ok(!/pages:|id-token:|contents: write|deploy-pages|upload-pages|secrets:|secrets\./.test(value));
    assert.match(value, /contents: read/);
    assert.match(value, /persist-credentials: false/);
  }
  assert.match(testing, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(testing, /qualification-action\.mjs admit/);
  assert.match(shared, /ref: \$\{\{ inputs\.source_sha \}\}/);
  assert.match(shared, /npm exec --no --package=typescript -- node scripts\/qualification-action\.mjs run/);
  assert.ok(!/npm run build|npm test/.test(shared));
  assert.match(shared, /playwright install --with-deps chromium/);
  assert.match(shared, /timeout-minutes: 90/);
  assert.match(shared, /if: always\(\)/);
  assert.match(shared, /include-hidden-files: true/);
});

test('reviewed publication is explicit, serialized and uses the source-bound artifact without rebuilding or pushing', () => {
  const value = readFileSync(join(process.cwd(), '.github', 'workflows', 'qualify-reviewed-additions.yml'), 'utf8').replace(/\r\n/g, '\n');
  assert.match(value, /default: false/);
  assert.ok(value.includes("concurrency:\n  group: ${{ inputs.publish == true && 'wardrobe-pages' || format('reviewed-additions-{0}', github.run_id) }}\n  cancel-in-progress: false"),
    'Only publishing requests may share the Pages group.');
  assert.match(value, /uses: \.\/\.github\/workflows\/garment-test-job\.yml/);
  assert.match(value, /needs: \[plan, qualify\]/);
  assert.match(value, /needs: \[plan, artifact\]/);
  assert.equal((value.match(/if: inputs\.publish == true/g) ?? []).length, 2);
  assert.match(value, /qualification-action\.mjs verify-artifact/);
  assert.match(value, /garment-qualification-frozen/);
  assert.equal((value.match(/git ls-remote/g) ?? []).length, 2);
  assert.ok(!/npm run build|npm test|git push|git commit|contents: write/.test(value));
  assert.match(value, /docs\/releases\/reviewed-additions\/<batch>\.json/);
  const website = readFileSync(join(process.cwd(), '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.match(website, /'docs\/\*\*'/, 'A review-packet-only commit should not rerun Website builds.');
});
