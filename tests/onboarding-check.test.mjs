import assert from 'node:assert/strict';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { browserArgs, createReceipt, options, plan, runDirectory, runStages, toolsTitles, verifyReport } from '../scripts/check-garment-onboarding.mjs';
import { domainArgs } from '../scripts/test-domain.mjs';

function report(title = 'navy-half-sleeve onboarding exact export at 390px') {
  return { errors: [], suites: [{ specs: [{
    title, tests: [{ expectedStatus: 'passed', results: [{ status: 'passed', retry: 0 }] }],
  }] }] };
}

test('optional full audit follows local integration without filtering the complete invocation', () => {
  const stages = plan(options(['--garment', 'navy-half-sleeve', '--full']));
  assert.deepEqual(stages.map(stage => stage.name), ['build', 'domain', 'environment', 'garment', 'tools', 'complete']);
  assert.equal(stages.at(-1).grep, undefined);
  assert.equal(plan(options(['--garment', 'navy-half-sleeve'])).length, 5);
});

test('bad IDs and unknown options cannot silently qualify the wrong scope', () => {
  for (const args of [[], ['--garment', '../other'], ['--garment', 'navy', '--skip-environment'],
    ['--garment', 'black-henley', '--garment', '../bad'],
    ['--garment', 'black-henley', '--garment', 'black-henley']]) {
    assert.throws(() => options(args));
  }
});

test('bounded domain concurrency preserves every stage, assertion selection and receipt scope', () => {
  const normal = options(['--garment', 'konoha-leaf-long-sleeve']);
  const serial = options(['--garment', 'konoha-leaf-long-sleeve', '--domain-workers', '1']);
  assert.deepEqual(plan(serial), plan(normal));
  assert.equal(createReceipt(serial, 'hash').domainWorkers, 1);
  assert.deepEqual(plan(normal)[1].npm, ['test']);
  const normalArgs = domainArgs();
  normalArgs[1] = '--maxWorkers=1';
  assert.deepEqual(domainArgs('1'), normalArgs);
  assert.deepEqual(domainArgs().slice(2), ['--dir', 'tests', 'wardrobe.test.ts', 'life.test.ts', 'wardrobe-insights.test.ts', 'spending.test.ts',
    'graphic-tees.test.ts', 'graphic-tees-integration.test.ts', 'deep-black-straight-jeans.test.ts', 'sand-jogger-data.test.ts', 'deep-black-carpenter.test.ts', 'collared-shirts-data.test.ts', 'collared-shirts.test.ts',
    'carpenter-extension.test.ts', 'mandarin-style.test.ts', 'colored-shirts.test.ts', 'olive-check-style.test.ts', 'outfit-preview.test.ts', 'style-selection.test.ts', 'solid-oversized-tees.test.ts', 'polo-wardrobe.test.ts', 'traditional-wear.test.ts', 'supplied-traditional-preview.test.ts', 'business-casual-braces.test.ts', 'collection-filter-wardrobe.test.ts',
    'inventory-only-wardrobe.test.ts', 'sweatpants.test.ts']);
  assert.throws(() => domainArgs('3'));
  for (const workers of ['0', '3', '1.5', 'many']) {
    assert.throws(() => options(['--garment', 'konoha-leaf-long-sleeve', '--domain-workers', workers]));
  }
});

test('browser commands retain stage-specific failure artifacts without filtering the full invocation', () => {
  const run = join(process.cwd(), '.local', 'example-run');
  const full = browserArgs({ name: 'complete' }, run);
  assert.deepEqual(full.slice(0, 3), ['run', 'test:e2e', '--']);
  assert.ok(full.includes('--max-failures=1'));
  assert.ok(!full.includes('--grep'));
  assert.ok(!full.includes('--grep-invert'));
  assert.equal(full[full.indexOf('--output') + 1], join(run, 'complete-artifacts'));
  const focused = browserArgs({ name: 'garment', grep: '@onboarding-inventory' }, run);
  assert.equal(focused[focused.indexOf('--grep') + 1], '@onboarding-inventory');
  assert.equal(focused[focused.indexOf('--output') + 1], join(run, 'garment-artifacts'));
});

const batch = ['black-henley', 'maroon-henley', 'green-henley', 'white-henley'];

test('batch integrates every requested exact ID with one build/domain/browser stage each', () => {
  const settings = options(batch.flatMap(id => ['--garment', id]));
  assert.deepEqual(settings.garment, batch);
  const stages = plan(settings);
  assert.deepEqual(stages.map(stage => stage.name), ['build', 'domain', 'environment', 'garment', 'tools']);
  const grep = new RegExp(stages.find(stage => stage.name === 'garment').grep);
  for (const id of batch) {
    assert.ok(grep.test(`${id} onboarding exact export`));
    assert.ok(!grep.test(`dark-${id} onboarding exact export`));
    assert.ok(!grep.test(`${id}-other onboarding exact export`));
  }
  assert.ok(grep.test('inventory @onboarding-inventory'));
  const environment = new RegExp(stages[2].grep);
  assert.ok(environment.test('missing raster assets and blocked legacy storage remain explicit and usable'));
  assert.ok(!environment.test('painted wallpaper stays continuous @onboarding-environment'));
});

test('Tools inventory moves exclusively into its own required fresh-process stage without lost coverage', () => {
  const stages = plan({ garment: batch });
  const garment = stages.find(stage => stage.name === 'garment');
  const tools = stages.find(stage => stage.name === 'tools');
  const selected = (stage, title) => new RegExp(stage.grep).test(title) &&
    !(stage.grepInvert && new RegExp(stage.grepInvert).test(title));
  const cases = [
    ...Array.from({ length: 8 }, (_, index) => `inventory ${index} @onboarding-inventory`),
    ...batch.flatMap(id => [390, 1280].map(width => `${id} onboarding at ${width}px`)),
    ...toolsTitles.map(title => `${title} @onboarding-inventory`),
  ];
  assert.equal(cases.filter(title => selected(garment, title)).length, 16);
  assert.equal(cases.filter(title => selected(tools, title)).length, 3);
  for (const title of cases) assert.equal(Number(!!selected(garment, title)) + Number(!!selected(tools, title)), 1);
  assert.deepEqual(tools.requiredTitles, toolsTitles);
  const complete = { errors: [], suites: toolsTitles.flatMap(title => report(title).suites) };
  assert.equal(verifyReport(complete, undefined, tools.requiredTitles), 3);
  for (const title of toolsTitles) {
    const incomplete = { errors: [], suites: toolsTitles.filter(value => value !== title).flatMap(value => report(value).suites) };
    assert.throws(() => verifyReport(incomplete, undefined, tools.requiredTitles), /Required browser case/);
  }
  const args = browserArgs(garment, process.cwd());
  assert.equal(args[args.indexOf('--grep-invert') + 1], garment.grepInvert);
  assert.ok(!browserArgs(tools, process.cwd()).includes('--grep-invert'));
});

test('every batched ID needs an actual passed exact-ID case, not a matching inventory tag', () => {
  const value = report('inventory @onboarding-inventory');
  for (const id of batch) {
    assert.throws(() => verifyReport(value, batch), /No exact/);
    value.suites[0].specs.push(...report(`${id} onboarding exact export`).suites[0].specs);
  }
  assert.equal(verifyReport(value, batch), 5);
  const missing = structuredClone(value);
  missing.suites[0].specs[1].tests = [];
  assert.throws(() => verifyReport(missing, batch), /incomplete/);
});

test('receipt distinguishes local scope, batch identity, optional audit and unverified publication', () => {
  const settings = options(batch.flatMap(id => ['--garment', id]));
  const receipt = createReceipt(settings, 'input-hash', '2026-12-21T15:23:03Z');
  assert.equal(receipt.schemaVersion, 2);
  assert.equal(receipt.garment, null);
  assert.deepEqual(receipt.garments, batch);
  assert.equal(receipt.scope, 'garment-integration');
  assert.equal(receipt.mode, 'local');
  assert.equal(receipt.inputSha256, 'input-hash');
  for (const field of ['localIntegrationPassed', 'fullSuitePassed', 'deliveryVerified',
    'sourcePublished', 'deploymentTriggered', 'publicSiteVerified']) assert.equal(receipt[field], false);
  assert.ok(receipt.stages.every(stage => stage.status === 'not-run'));
  const single = createReceipt(options(['--garment', 'black-henley', '--full']), 'hash');
  assert.equal(single.garment, 'black-henley');
  assert.equal(single.mode, 'full-audit');
  assert.equal(single.stages.at(-1).grep, undefined);
});

test('single and batch run directories remain private and unique without overwriting failures', () => {
  const first = runDirectory(batch), second = runDirectory(batch);
  assert.notEqual(first, second);
  assert.ok(first.includes(join('.local', 'garment-onboarding', `batch-${batch.join('-')}`, 'checks')));
  assert.ok(runDirectory(['black-henley']).includes(join('.local', 'garment-onboarding', 'black-henley', 'checks')));
});

test('the garment selector distinguishes exact stable IDs', () => {
  const grep = new RegExp(plan({ garment: 'navy-half-sleeve' }).find(stage => stage.name === 'garment').grep);
  assert.ok(grep.test('garment-onboarding.spec.ts navy-half-sleeve onboarding at 390px'));
  assert.ok(grep.test('other.spec.ts export @onboarding-inventory'));
  assert.ok(!grep.test('garment-onboarding.spec.ts dark-navy-half-sleeve onboarding at 390px'));
  assert.ok(!grep.test('garment-onboarding.spec.ts navy-half-sleeve-other onboarding at 390px'));
});

test('large exact-ID batches use bounded private path components without losing receipt scope', () => {
  const ids = Array.from({ length: 10 }, (_, index) => `owned-garment-with-a-long-descriptive-stable-name-${index}`);
  const scope = (values) => basename(dirname(dirname(runDirectory(values))));
  assert.match(scope(ids), /^batch-10-[a-f0-9]{16}$/);
  assert.equal(scope(ids), scope([...ids]));
  assert.notEqual(scope(ids), scope([...ids.slice(0, -1), 'another-owned-garment']));
  assert.deepEqual(createReceipt(options(ids.flatMap(id => ['--garment', id])), 'hash').garments, ids);
});

test('missing target, skips, expected failures, retries and runner errors never count as a pass', () => {
  assert.equal(verifyReport(report(), 'navy-half-sleeve'), 1);
  assert.throws(() => verifyReport({ suites: [] }));
  assert.throws(() => verifyReport(report('another garment onboarding'), 'navy-half-sleeve'));
  const variants = [
    value => { value.errors.push({ message: 'server stopped' }); },
    value => { value.suites[0].specs[0].tests[0].expectedStatus = 'failed'; },
    value => { value.suites[0].specs[0].tests[0].results[0].status = 'skipped'; },
    value => { value.suites[0].specs[0].tests[0].results.push({ status: 'passed', retry: 1 }); },
    value => { value.suites[0].specs[0].tests[0].results[0].retry = 1; },
  ];
  for (const change of variants) {
    const value = report(); change(value);
    assert.throws(() => verifyReport(value));
  }
});

test('a failed relevant storage/raster run prevents later work and retains the failure', () => {
  const stages = plan({ garment: 'navy-half-sleeve', full: true })
    .map(stage => ({ ...stage, status: 'not-run' }));
  const visited = [], snapshots = [];
  assert.throws(() => runStages(stages, stage => {
    visited.push(stage.name);
    if (stage.name === 'environment') throw new Error('storage/raster check failed');
  }, () => snapshots.push(structuredClone(stages))), /storage\/raster check failed/);
  assert.deepEqual(visited, ['build', 'domain', 'environment']);
  assert.deepEqual(stages.map(stage => stage.status), ['passed', 'passed', 'failed', 'not-run', 'not-run', 'not-run']);
  assert.match(stages[2].error, /storage\/raster check failed/);
  assert.ok(stages[2].durationMs >= 0);
  assert.equal(snapshots.at(-1)[2].status, 'failed');
});
