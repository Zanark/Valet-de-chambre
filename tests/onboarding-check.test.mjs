import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { browserArgs, options, plan, runStages, verifyReport } from '../scripts/check-garment-onboarding.mjs';

function report(title = 'navy-half-sleeve onboarding exact export at 390px') {
  return { errors: [], suites: [{ specs: [{
    title, tests: [{ expectedStatus: 'passed', results: [{ status: 'passed', retry: 0 }] }],
  }] }] };
}

test('full qualification follows preflight without filtering the complete invocation', () => {
  const stages = plan(options(['--garment', 'navy-half-sleeve', '--full']));
  assert.deepEqual(stages.map(stage => stage.name), ['build', 'domain', 'environment', 'garment', 'complete']);
  assert.equal(stages.at(-1).grep, undefined);
  assert.equal(plan(options(['--garment', 'navy-half-sleeve'])).length, 4);
});

test('bad IDs and unknown options cannot silently qualify the wrong scope', () => {
  for (const args of [[], ['--garment', '../other'], ['--garment', 'navy', '--skip-environment']]) {
    assert.throws(() => options(args));
  }
});

test('browser commands retain stage-specific failure artifacts without filtering the full invocation', () => {
  const run = join(process.cwd(), '.local', 'example-run');
  const full = browserArgs({ name: 'complete' }, run);
  assert.ok(full.includes('--max-failures=1'));
  assert.ok(!full.includes('--grep'));
  assert.equal(full[full.indexOf('--output') + 1], join(run, 'complete-artifacts'));
  const focused = browserArgs({ name: 'garment', grep: '@onboarding-inventory' }, run);
  assert.equal(focused[focused.indexOf('--grep') + 1], '@onboarding-inventory');
  assert.equal(focused[focused.indexOf('--output') + 1], join(run, 'garment-artifacts'));
});

test('the garment selector distinguishes exact stable IDs', () => {
  const grep = new RegExp(plan({ garment: 'navy-half-sleeve' }).at(-1).grep);
  assert.ok(grep.test('garment-onboarding.spec.ts navy-half-sleeve onboarding at 390px'));
  assert.ok(grep.test('other.spec.ts export @onboarding-inventory'));
  assert.ok(!grep.test('garment-onboarding.spec.ts dark-navy-half-sleeve onboarding at 390px'));
  assert.ok(!grep.test('garment-onboarding.spec.ts navy-half-sleeve-other onboarding at 390px'));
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

test('a failed environment run prevents all later expensive work and retains the failure', () => {
  const stages = plan({ garment: 'navy-half-sleeve', full: true })
    .map(stage => ({ ...stage, status: 'not-run' }));
  const visited = [], snapshots = [];
  assert.throws(() => runStages(stages, stage => {
    visited.push(stage.name);
    if (stage.name === 'environment') throw new Error('native capture failed');
  }, () => snapshots.push(structuredClone(stages))), /native capture failed/);
  assert.deepEqual(visited, ['build', 'domain', 'environment']);
  assert.deepEqual(stages.map(stage => stage.status), ['passed', 'passed', 'failed', 'not-run', 'not-run']);
  assert.match(stages[2].error, /native capture failed/);
  assert.ok(stages[2].durationMs >= 0);
  assert.equal(snapshots.at(-1)[2].status, 'failed');
});
