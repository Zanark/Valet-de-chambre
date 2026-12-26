import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { digest, root } from '../scripts/onboard-garment.mjs';

function fixture() {
  const scratch = join(root, '.local');
  mkdirSync(scratch, { recursive: true });
  const temporary = mkdtempSync(join(scratch, 'publish-regression-'));
  const work = join(temporary, 'work');
  const remote = join(temporary, 'remote.git');
  const git = (...args) => execFileSync('git', args, { cwd: work, encoding: 'utf8' }).trimEnd();
  const put = (path, contents) => {
    mkdirSync(dirname(join(work, path)), { recursive: true });
    writeFileSync(join(work, path), contents);
  };
  mkdirSync(work);
  cpSync(join(root, 'src'), join(work, 'src'), { recursive: true });
  for (const path of ['scripts/onboard-garment.mjs', 'scripts/read-owned-inventory.mjs',
    'onboarding/requests/deep-black-oversized-tee/manifest.json']) put(path, readFileSync(join(root, path)));
  const ledger = JSON.parse(readFileSync(join(root, 'onboarding/registry.json'), 'utf8'));
  put('onboarding/registry.json', JSON.stringify({ schemaVersion: 1,
    entries: ledger.entries.filter(entry => entry.garment.id === 'deep-black-oversized-tee') }));
  put('.gitignore', '.local/\n');
  put('.gitattributes', '* -text\n');
  put('marker.txt', 'before\n');
  git('init', '--initial-branch=main');
  git('add', '.');
  git('-c', 'user.name=Zanark', '-c', 'user.email=zanarkdev@gmail.com', 'commit', '-qm', 'Isolated publication fixture');
  execFileSync('git', ['init', '--bare', '--initial-branch=main', remote], { stdio: 'pipe' });
  git('remote', 'add', 'origin', remote);
  git('push', '-q', 'origin', 'main');
  const baseSha = git('rev-parse', 'HEAD');
  put('marker.txt', 'qualified\n');
  const prepared = join(work, '.local', 'prepared', 'deep-black-oversized-tee');
  mkdirSync(prepared, { recursive: true });
  const manifest = readFileSync(join(root, 'onboarding/requests/deep-black-oversized-tee/manifest.json'));
  for (const kind of ['opaque', 'transparent', 'outlined']) copyFileSync(
    join(root, 'public/editorial/garments', kind === 'opaque' ? '' : kind, 'deep-black-oversized-tee.webp'),
    join(prepared, `${kind}.webp`));
  copyFileSync(join(root, 'public/editorial/garments/sources/deep-black-oversized-tee-templates.json'), join(prepared, 'templates.json'));
  writeFileSync(join(prepared, 'prepared.json'), JSON.stringify({ status: 'reviewed', manifestSha256: digest(manifest) }));
  const integration = { qualified: true, baseSha, ids: ['deep-black-oversized-tee'], paths: ['marker.txt'],
    diff: digest(git('diff', '--binary', 'HEAD')), assets: { 'marker.txt': digest(Buffer.from('qualified\n')) },
    artifactFiles: { 'index.html': digest(Buffer.from('Frozen validated distribution, transferred separately')) } };
  const run = receipt => {
    put('.local/onboarding-integration.json', JSON.stringify(receipt));
    return spawnSync(process.execPath, ['scripts/onboard-garment.mjs', 'publish', '--prepared', '.local/prepared'], {
      cwd: work, encoding: 'utf8', env: { ...process.env, GH_TOKEN: '', GITHUB_ACTIONS: 'true',
        GITHUB_REPOSITORY: 'Zanark/Valet-de-chambre', GITHUB_REF: 'refs/heads/main', GITHUB_RUN_ID: 'fixture' },
    });
  };
  return { temporary, work, git, integration, run, baseSha };
}

test('publication succeeds without local dist using its qualified manifest, including actual isolated push/readback', () => {
  const f = fixture();
  try {
    assert.equal(existsSync(join(f.work, 'dist')), false);
    const result = f.run(f.integration);
    assert.equal(result.status, 0, result.stderr);
    const receipt = JSON.parse(readFileSync(join(f.work, '.local/onboarding-publication.json')));
    assert.deepEqual(receipt.artifactFiles, f.integration.artifactFiles);
    assert.equal(receipt.sourcePublished, true);
    assert.equal(f.git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0], receipt.sourceSha);
  } finally { rmSync(f.temporary, { recursive: true, force: true }); }
});

test('missing distribution manifest fails before committing or pushing source', () => {
  const f = fixture();
  try {
    const { artifactFiles, ...missing } = f.integration;
    const result = f.run(missing);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /qualified distribution manifest/);
    assert.equal(f.git('rev-parse', 'HEAD'), f.baseSha);
    assert.equal(f.git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0], f.baseSha);
  } finally { rmSync(f.temporary, { recursive: true, force: true }); }
});
