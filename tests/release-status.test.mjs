import assert from 'node:assert/strict';
import { test } from 'node:test';
import { releaseStatus } from '../scripts/write-release-status.mjs';

const source = { GITHUB_REPOSITORY: 'Zanark/Valet-de-chambre', GITHUB_REF: 'refs/heads/main',
  GITHUB_SHA: 'a'.repeat(40), GITHUB_RUN_ID: '123', RELEASE_VERIFICATION: 'minimal' };

test('a fast snapshot records its exact source without claiming full qualification', () => {
  const snapshot = releaseStatus(source);
  assert.equal(snapshot.sourceSha, source.GITHUB_SHA);
  assert.equal(snapshot.verification, 'minimal-tests');
  assert.match(snapshot.qualification, /Collection thumbnail gate/);
  assert.match(snapshot.qualification, /not a publication gate/);
  assert.equal(snapshot.workflowUrl, 'https://github.com/Zanark/Valet-de-chambre/actions/runs/123');
  const full = releaseStatus({ ...source, RELEASE_VERIFICATION: 'full' });
  assert.equal(full.verification, 'full-suite');
  assert.match(full.qualification, /Only the explicitly local visual audits are excluded/);
});

test('release metadata rejects other repositories, branches, mutable refs and ambiguous qualification', () => {
  for (const change of [{ GITHUB_REPOSITORY: 'other/site' }, { GITHUB_REF: 'refs/heads/feature' },
    { GITHUB_SHA: 'main' }, { GITHUB_RUN_ID: 'invalid' }, { RELEASE_VERIFICATION: 'passed' }]) {
    assert.throws(() => releaseStatus({ ...source, ...change }), /trusted-main/);
  }
});
