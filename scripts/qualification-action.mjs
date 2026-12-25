import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { options } from './check-garment-onboarding.mjs';
import { readOwnedInventory } from './read-owned-inventory.mjs';

export const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const sha256 = value => createHash('sha256').update(value).digest('hex');
const git = (base, ...args) => execFileSync('git', args, { cwd: base, encoding: 'utf8' }).trim();
const sha = /^[a-f0-9]{40}$/;
const repository = 'Zanark/Valet-de-chambre';

export function selectedIds(value) {
  assert.equal(typeof value, 'string', 'Select an explicit comma-separated garment scope.');
  const ids = value.split(',').map(id => id.trim());
  assert.ok(ids.length <= 32, 'Select at most 32 stable IDs in one immutable scope.');
  return options(ids.flatMap(id => ['--garment', id])).garment;
}

export function trustedSource(env, base, remoteSha, readGit = git) {
  assert.equal(env.GITHUB_ACTIONS, 'true');
  assert.equal(env.GITHUB_REPOSITORY, repository);
  assert.equal(env.GITHUB_REF, 'refs/heads/main', 'Dispatch only the trusted main workflow.');
  assert.match(env.GITHUB_SHA, sha);
  const source = env.SOURCE_SHA || env.GITHUB_SHA;
  assert.match(source, sha, 'Source must be a full lowercase commit SHA, never a movable ref.');
  assert.equal(readGit(base, 'rev-parse', 'HEAD'), env.GITHUB_SHA, 'Run admission from the trusted workflow checkout.');
  assert.equal(readGit(base, 'remote', 'get-url', 'origin').replace(/\.git$/, ''), `https://github.com/${repository}`, 'Unexpected checkout origin.');
  assert.equal(readGit(base, 'merge-base', source, env.GITHUB_SHA), source, 'Selected source must already belong to trusted main history.');
  if (env.PUBLISH === 'true') {
    assert.equal(source, env.GITHUB_SHA, 'Publication cannot select historical source.');
    assert.equal(remoteSha, source, 'main advanced; qualify current main again. Never deploy stale source.');
  } else assert.ok(env.PUBLISH === undefined || env.PUBLISH === '' || env.PUBLISH === 'false');
  return source;
}

export function artifactFiles(directory) {
  const result = {};
  function collect(path) {
    assert.ok(!lstatSync(path).isSymbolicLink(), 'No artifact symlinks.');
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const next = join(path, entry.name);
      assert.ok(!entry.isSymbolicLink(), 'No artifact symlinks.');
      if (entry.isDirectory()) collect(next);
      else {
        assert.ok(entry.isFile(), 'Artifacts must be regular files.');
        const name = relative(directory, next).split(sep).join('/');
        assert.ok(!/(^|\/)(?:\.local|\.agent-context|\.git)(\/|$)/.test(name), 'Private artifact path.');
        result[name] = sha256(readFileSync(next));
      }
    }
  }
  collect(directory);
  assert.ok(result['index.html'], 'Missing built application.');
  return Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
}

export function verifyFrozen(receipt, files, expected) {
  assert.equal(receipt.schemaVersion, 1);
  assert.equal(receipt.qualified, true);
  assert.equal(receipt.sourceSha, expected.sourceSha);
  assert.equal(receipt.sourceTree, expected.sourceTree);
  assert.deepEqual(receipt.garments, expected.garments);
  assert.deepEqual(receipt.artifactFiles, files, 'Qualified distribution changed; never rebuild to disguise drift.');
  assert.equal(receipt.publicSiteVerified, false);
}

async function main(command) {
  const env = process.env;
  const ids = selectedIds(env.GARMENTS);
  if (command === 'admit') {
    const remote = git(root, 'ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0];
    const source = trustedSource(env, root, remote);
    const output = { source_sha: source, garments: ids.join(',') };
    if (env.GITHUB_OUTPUT) for (const [key, value] of Object.entries(output)) appendFileSync(env.GITHUB_OUTPUT, `${key}=${value}\n`);
    console.log(JSON.stringify(output));
    return;
  }
  assert.match(env.SOURCE_SHA, sha);
  assert.equal(git(root, 'rev-parse', 'HEAD'), env.SOURCE_SHA, 'Qualification checkout drifted.');
  assert.equal(git(root, 'diff', 'HEAD', '--', 'src', 'tests', 'scripts', 'public', '.github', 'package.json', 'package-lock.json'), '',
    'Qualification must start from unchanged committed application inputs.');
  const owned = readOwnedInventory(root);
  for (const id of ids) assert.ok(owned.some(garment => garment.id === id), `Selected garment is not installed in this commit: ${id}`);
  if (command === 'run') {
    assert.ok(env.npm_execpath, 'Invoke through npm exec --no --package=typescript -- node scripts/qualification-action.mjs run.');
    const args = [join(root, 'scripts/check-garment-onboarding.mjs'), ...ids.flatMap(id => ['--garment', id])];
    const result = spawnSync(process.execPath, args, {
      cwd: root, stdio: 'inherit',
      env: { ...env, LIVE_URL: '', VALET_TEST_BUILD: '1', VALET_ONBOARDING_IDS: ids.join(',') },
    });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, 'Scoped qualification failed; later publication is blocked.');
    if (env.REVIEW_MANIFEST) {
      const { manifestPath, snapshot, validateReview, verifyProducts } = await import('./reviewed-wardrobe-additions.mjs');
      const manifest = JSON.parse(readFileSync(manifestPath(env.REVIEW_MANIFEST), 'utf8'));
      const actual = snapshot(ids);
      validateReview(manifest, actual, ids);
      verifyProducts(actual, join(root, 'dist'));
    }
    const receipt = {
      schemaVersion: 1, qualified: true, sourceSha: env.SOURCE_SHA,
      sourceTree: git(root, 'rev-parse', 'HEAD^{tree}'), garments: ids,
      artifactFiles: artifactFiles(join(root, 'dist')),
      reviewManifestSha256: env.REVIEW_MANIFEST ? sha256(readFileSync(env.REVIEW_MANIFEST)) : null,
      runId: env.GITHUB_RUN_ID, publicSiteVerified: false,
    };
    assert.equal(git(root, 'diff', 'HEAD', '--', 'src', 'tests', 'scripts', 'public', '.github', 'package.json', 'package-lock.json'), '', 'Tracked qualification source changed.');
    mkdirSync(join(root, '.local', 'action-qualification'), { recursive: true });
    writeFileSync(join(root, '.local', 'action-qualification', 'frozen.json'), `${JSON.stringify(receipt, null, 2)}\n`);
    console.log(`Qualified ${env.SOURCE_SHA}; source publication and public-site verification are not claimed.`);
    return;
  }
  if (command === 'verify-artifact') {
    const receipt = JSON.parse(readFileSync(join(root, '.local', 'action-qualification', 'frozen.json'), 'utf8'));
    verifyFrozen(receipt, artifactFiles(join(root, 'dist')), {
      sourceSha: env.SOURCE_SHA, sourceTree: git(root, 'rev-parse', 'HEAD^{tree}'), garments: ids,
    });
    assert.ok(env.REVIEW_MANIFEST, 'Publication requires a reviewed-additions manifest.');
    assert.equal(receipt.reviewManifestSha256, sha256(readFileSync(env.REVIEW_MANIFEST)));
    return;
  }
  throw new Error(`Unknown qualification command: ${command}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
}
