import assert from 'node:assert/strict';
import test from 'node:test';
import { artifactSource, assertRefreshSafe, firstLiveDates } from '../scripts/refresh-collection-added.mjs';

const sha = char => char.repeat(40);
const status = (state, second, run, environmentUrl = 'https://zanark.github.io/Valet-de-chambre/') => ({
  state, createdAt: `2026-12-26T00:00:${second}Z`, environmentUrl,
  logUrl: `https://github.com/Zanark/Valet-de-chambre/actions/runs/${run}/job/1`,
});
const deployment = (id, oid, nodes, hasNextPage = false) => ({
  databaseId: id, commit: { oid }, statuses: { nodes, pageInfo: { hasNextPage } },
});

test('uses first successful Pages completion, not creation order, repeated successes or later revisions', () => {
  const inventories = new Map([
    [sha('a'), ['new-top', 'new-bottom', 'legacy']],
    [sha('b'), ['legacy']],
    [sha('c'), ['legacy', 'failed-only']],
    [sha('d'), ['legacy', 'new-top', 'new-bottom', 'retired']],
  ]);
  const result = firstLiveDates(['legacy', 'new-top', 'new-bottom', 'failed-only'], [
    deployment(1, sha('a'), [status('SUCCESS', '10', 10), status('SUCCESS', '07', 10)]),
    deployment(2, sha('b'), [status('SUCCESS', '05', 11)]),
    deployment(3, sha('c'), [status('FAILURE', '02', 12)]),
    deployment(4, sha('d'), [status('SUCCESS', '15', 13)]),
  ], { resolveSource: row => row.triggerSha, inventoryAt: source => inventories.get(source) });
  assert.equal(result.garments.legacy.addedAt, '2026-12-26T00:00:05Z');
  assert.equal(result.garments['new-top'].sourceCommit, sha('a'));
  assert.equal(result.garments['new-top'].addedAt, '2026-12-26T00:00:07Z');
  assert.deepEqual(result.garments['new-top'], result.garments['new-bottom']);
  assert.match(result.garments['new-top'].deploymentUrl, /\/1$/);
  assert.equal(result.garments.retired, undefined);
  assert.deepEqual(result.unknownGarmentIds, ['failed-only']);
  assert.deepEqual(result.skipped, []);
});

test('joins the exact Clothing publisher or frozen recovery source and refuses an unbound Clothing success', () => {
  const options = {
    clothingRuns: new Map([['10', sha('a')], ['11', sha('b')], ['12', sha('c')]]),
    pinnedRuns: new Map([['13', sha('d')]]),
    publishers: new Map([['10', { sha: sha('f'), parent: sha('a') }]]),
    recoveryRuns: new Map([['11', '10']]),
    readPin: trigger => trigger === sha('d') && sha('e'),
  };
  const resolve = (runId, triggerSha) => artifactSource({ runId, triggerSha }, options);
  assert.equal(resolve('10', sha('a')), sha('f'));
  assert.equal(resolve('11', sha('b')), sha('f'));
  assert.equal(resolve('13', sha('d')), sha('e'));
  assert.equal(resolve('14', sha('c')), sha('c'));
  assert.throws(() => resolve('10', sha('b')), /not bound/);
  assert.throws(() => resolve('12', sha('c')), /not bound/);
  assert.throws(() => resolve('13', sha('c')), /does not match/);
});

test('refuses a refresh that could erase or advance a recorded date when history is incomplete', () => {
  const previous = { garments: { legacy: { addedAt: '2026-12-26T00:00:03Z' } } };
  const result = firstLiveDates(['legacy'], [
    deployment(1, sha('a'), [status('IN_PROGRESS', '02', 10)], true),
    deployment(2, sha('b'), [status('SUCCESS', '04', 11, 'https://example.com/')]),
    deployment(3, sha('c'), [status('SUCCESS', '05', 12)]),
  ], { resolveSource: row => row.triggerSha, inventoryAt: () => ['legacy'] });
  assert.equal(result.skipped.length, 2);
  assert.throws(() => assertRefreshSafe(previous, result, ['legacy']), /incomplete historical evidence/);
  assert.throws(() => assertRefreshSafe(previous, { ...result, skipped: [] }, ['legacy']), /advance.+legacy/);
  assert.throws(() => assertRefreshSafe(previous, { ...result, skipped: [], garments: {} }, ['legacy']), /erase.+legacy/);
  assert.doesNotThrow(() => assertRefreshSafe(previous, { ...result, skipped: [], garments: previous.garments }, ['legacy']));
});
