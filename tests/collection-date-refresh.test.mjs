import assert from 'node:assert/strict';
import test from 'node:test';
import { artifactSource, assertRefreshSafe, buildDateEvidence, firstLiveDates, needsBuildDateRefresh } from '../scripts/refresh-collection-added.mjs';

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

test('preparing another release dates the older batch and reserves pending for new IDs', () => {
  const previous = {
    garments: { legacy: { addedAt: '2026-12-26T00:00:03Z' } },
    unknownGarmentIds: ['unverified-legacy'],
  };
  const owned = ['legacy', 'unverified-legacy', 'already-online', 'new-in-build'];
  assert.equal(needsBuildDateRefresh(previous, owned.slice(0, 2)), false);
  assert.equal(needsBuildDateRefresh(previous, owned), true);

  const earlyDeploy = deployment(3, sha('a'), [status('SUCCESS', '03', 10)]);
  const firstBatch = deployment(4, sha('b'), [status('SUCCESS', '11', 11)]);
  const notLive = deployment(5, sha('c'), [status('IN_PROGRESS', '18', 12)]);
  const options = {
    resolveSource: row => row.triggerSha,
    inventoryAt: source => ({
      [sha('a')]: ['legacy'],
      [sha('b')]: ['legacy', 'already-online'],
      [sha('c')]: ['legacy', 'already-online', 'new-in-build'],
    })[source],
  };
  const audited = firstLiveDates(owned, [earlyDeploy, firstBatch, notLive], options);
  const firstBuild = buildDateEvidence(previous, audited, owned);
  assert.deepEqual(firstBuild.unknownGarmentIds, ['unverified-legacy']);
  assert.equal(firstBuild.garments['new-in-build'], undefined);
  assert.equal(firstBuild.garments['already-online'].addedAt, '2026-12-26T00:00:11Z');
  assert.equal(firstBuild.garments.legacy.addedAt, previous.garments.legacy.addedAt);
  assert.equal(needsBuildDateRefresh(firstBuild, owned), true);

  const success = deployment(5, sha('c'), [status('SUCCESS', '23', 12)]);
  const next = buildDateEvidence(firstBuild, firstLiveDates(owned, [earlyDeploy, firstBatch, success], options), owned);
  assert.equal(next.garments['new-in-build'].addedAt, '2026-12-26T00:00:23Z');
  assert.deepEqual(next.garments['already-online'], firstBuild.garments['already-online']);
  assert.equal(needsBuildDateRefresh(next, owned), false);
  assert.throws(() => buildDateEvidence(firstBuild, { ...audited, skipped: [{ deploymentId: 4 }] }, owned), /incomplete historical evidence/);
});
