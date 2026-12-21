import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

const workflow = readFileSync(new URL('../.github/workflows/onboard-garment.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const job = name => {
  const value = workflow.match(new RegExp(`^  ${name}:\\n([\\s\\S]*?)(?=^  [a-z]+:|$(?![\\s\\S]))`, 'm'));
  assert.ok(value, `Missing ${name} job`);
  return value[1];
};
const step = (body, name) => {
  const start = body.indexOf(`      - name: ${name}\n`);
  assert.notEqual(start, -1, `Missing ${name} step`);
  const end = body.indexOf('\n      - ', start + 1);
  return body.slice(start, end === -1 ? undefined : end);
};

test('only trusted main runs can reach parallel preparation and one scoped integration', () => {
  assert.match(workflow, /push:\n    branches: \[main\]\n    paths:\n      - onboarding\/requests\/\*\*/);
  assert.match(job('plan'), /if: github\.repository == 'Zanark\/Valet-de-chambre' && github\.ref == 'refs\/heads\/main'/);
  assert.match(job('prepare'), /needs: plan\n    if: needs\.plan\.outputs\.has_requests == 'true'/);
  assert.match(job('prepare'), /runs-on: windows-latest/);
  assert.match(job('prepare'), /python-version: '3\.12'/);
  assert.match(job('prepare'), /fail-fast: false\n      max-parallel: 4\n      matrix: \$\{\{ fromJSON\(needs\.plan\.outputs\.matrix\) \}\}/);
  assert.match(job('validate'), /needs: \[plan, prepare\]/);
  assert.match(job('validate'), /python -m pip install -r scripts\/requirements-onboarding\.txt[\s\S]*npm run test:action[\s\S]*python tests\/prepare-garment-package\.test\.py[\s\S]*mjs integrate/);
  assert.equal((workflow.match(/onboard-garment\.mjs integrate --prepared/g) ?? []).length, 1);
  assert.match(job('validate'), /npm run onboarding:action -- check --prepared \.local\/prepared/);
  assert.doesNotMatch(job('validate'), /node scripts\/onboard-garment\.mjs check/);
  assert.doesNotMatch(workflow, /--draft|--full|wallpaper|npm run test:e2e|npx playwright test/);
});

test('write permissions and token use are isolated from preparation and validation', () => {
  assert.match(workflow, /^permissions:\n  contents: read$/m);
  assert.equal((workflow.match(/contents: write/g) ?? []).length, 1);
  assert.match(job('publish'), /permissions:\n      contents: write/);
  for (const name of ['plan', 'prepare', 'validate']) assert.doesNotMatch(job(name), /permissions:|GH_TOKEN:|github\.token/);
  assert.equal((workflow.match(/pages: write/g) ?? []).length, 1);
  assert.equal((workflow.match(/id-token: write/g) ?? []).length, 1);
  assert.match(job('deploy'), /permissions:\n      pages: write\n      id-token: write/);
  assert.equal((workflow.match(/GH_TOKEN:/g) ?? []).length, 1);
  assert.match(step(job('publish'), 'Compare-and-swap publish source and verify the remote SHA'),
    /env:\n          GH_TOKEN: \$\{\{ github\.token \}\}\n        run: node scripts\/onboard-garment\.mjs publish --prepared \.local\/prepared/);
  assert.doesNotMatch(workflow, /persist-credentials: true|git config --global|--force|rebase|secrets\./);
  assert.equal((workflow.match(/uses: actions\/checkout@/g) ?? []).length, (workflow.match(/persist-credentials: false/g) ?? []).length);
});

test('rehearsals and manual dry runs cannot upload Pages, push source or deploy', () => {
  assert.match(workflow, /type: boolean\n        default: false/);
  const gates = [
    step(job('validate'), 'Upload only the qualified static site'),
    job('publish'),
    job('deploy'),
  ];
  for (const gate of gates) {
    assert.match(gate, /if: needs\.plan\.outputs\.rehearsal == 'false' &&/);
    assert.match(gate, /github\.event_name == 'push' \|\| inputs\.publish == true/);
  }
  assert.match(job('deploy'), /needs: \[plan, publish\]/);
  assert.match(job('deploy'), /needs\.publish\.outputs\.source_sha != ''/);
  assert.match(workflow, /concurrency:\n  group: wardrobe-pages\n  cancel-in-progress: false/);
});

test('publication restores the frozen qualified tree and deploys its dist without rebuilding', () => {
  const freeze = step(job('validate'), 'Freeze the validated source without rebuilding in the publisher');
  assert.match(freeze, /for \(const path of integration\.paths\)/);
  assert.match(freeze, /copyFileSync\(path, target\)/);
  assert.match(freeze, /git\('add', '--', \.\.\.integration\.paths\)/);
  assert.doesNotMatch(freeze, /git\('add', '--all'\)/);
  assert.match(freeze, /plannedSha: process\.env\.GITHUB_SHA, sourceTree: tree/);
  const restore = step(job('publish'), 'Restore and verify the exact validated source tree');
  assert.match(restore, /assert\.equal\(receipt\.plannedSha, process\.env\.GITHUB_SHA\)/);
  assert.match(restore, /assert\.deepEqual\(receipt\.ids, JSON\.parse\(process\.env\.PLANNED_IDS\)\)/);
  assert.match(restore, /JSON\.parse\(readFileSync\('\.local\/onboarding-integration\.json'/);
  assert.match(restore, /copyFileSync\(source, path\)/);
  assert.match(restore, /assert\.equal\(hash\(git\('diff', '--binary', 'HEAD'\)\), integration\.diff\)/);
  assert.match(restore, /assert\.equal\(git\('write-tree'\), receipt\.sourceTree\)/);
  assert.match(job('validate'), /uses: actions\/upload-pages-artifact@v3\n        with:\n          path: dist/);
  assert.match(job('deploy'), /uses: actions\/deploy-pages@v4/);
  assert.doesNotMatch(job('publish') + job('deploy'), /npm (?:run|test)|pip |playwright|prepare-garment-package|mjs integrate/);
  for (const name of ['plan', 'prepare', 'validate', 'publish']) {
    assert.match(job(name), /node-version: '22'/);
    assert.match(job(name), /npm ci --no-fund --no-audit/);
  }
});

test('request values stay in environment arguments and packages retain their ID directories', () => {
  assert.match(job('plan'), /REQUEST_ID: \$\{\{ inputs\.request \}\}/);
  assert.match(job('plan'), /args\+=\(--request "\$REQUEST_ID"\)/);
  assert.match(job('prepare'), /\$output = Join-Path '\.local\\prepared' \$env:REQUEST_ID/);
  assert.match(job('prepare'), /python scripts\\prepare-garment-package\.py --id \$env:REQUEST_ID --output \$output/);
  assert.match(job('prepare'), /name: garment-package-\$\{\{ matrix\.id \}\}\n          path: \.local\/prepared/);
  assert.match(job('validate'), /pattern: garment-package-\*\n          path: \.local\/prepared\n          merge-multiple: true/);
  assert.doesNotMatch(job('prepare') + job('validate'), /exclude:|!.*previews|Remove-Item|rm -/);
  for (const command of workflow.matchAll(/^\s+(?:run:.*\n|run: \|\n(?: {10,}.*\n|\n)*)/gm)) {
    assert.doesNotMatch(command[0], /\$\{\{\s*(?:inputs|matrix)\./);
  }
});

test('failure artifacts retain only scoped private staging and receipts for seven days', () => {
  assert.match(step(job('prepare'), "Retain this request's package, including partial preparation failures"), /if: always\(\)/);
  assert.match(step(job('validate'), 'Retain scoped validation evidence, including failures'), /if: always\(\)/);
  assert.match(step(job('publish'), 'Retain publication receipt even when source publication fails'), /if: always\(\)/);
  const uploads = [...workflow.matchAll(/uses: actions\/upload-artifact@v4\n([\s\S]*?)(?=\n      - |\n\n  [a-z]+:|$)/g)];
  assert.equal(uploads.length, 4);
  for (const [, upload] of uploads) {
    assert.match(upload, /include-hidden-files: true/);
    assert.match(upload, /retention-days: 7/);
    assert.doesNotMatch(upload, /path: \.local\s*$|^\s+\.local\/?\s*$|\.agent-context/m);
  }
  assert.match(workflow, /publicSiteVerified: false/);
  assert.match(job('deploy'), /Public-site verification: not performed/);
});

test('legacy Pages rejects stale deployments and ignores package-only publication inputs', () => {
  const pages = readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const ignored = [...pages.match(/    paths-ignore:\n((?:      - .*\n)+)/)[1]
    .matchAll(/^      - '([^']+)'$/gm)].map(match => match[1]);
  const ignores = path => ignored.some(pattern => pattern.endsWith('/**')
    ? path.startsWith(pattern.slice(0, -2)) : path === pattern);
  for (const path of [
    'onboarding/requests/deep-black-oversized-tee/manifest.json',
    'onboarding/requests/deep-black-oversized-tee/product.png',
    '.github/skills/onboard-garment-action/SKILL.md',
    'docs/journal/onboarding.md', 'TODO/01-onboarding.md', 'scripts/sync-tracking.py',
  ]) assert.ok(ignores(path), `${path} would unnecessarily trigger the legacy full audit`);
  assert.ok(!ignores('src/wardrobe.ts'), 'Runtime changes must retain legacy qualification');
  assert.match(pages, /concurrency:\n  group: wardrobe-pages\n  cancel-in-progress: false/);
  const deploy = pages.match(/^  deploy:\n([\s\S]*)/m)[1];
  const guard = step(deploy, 'Reject stale source before deployment');
  assert.match(guard, /git ls-remote https:\/\/github\.com\/Zanark\/Valet-de-chambre\.git refs\/heads\/main \| cut -f1/);
  assert.match(guard, /if \[ "\$current_sha" != "\$GITHUB_SHA" \]; then[\s\S]*exit 1/);
  assert.doesNotMatch(guard, /continue-on-error:|if:|exit 0/);
  assert.match(deploy, /exit 1\n          fi\n      - uses: actions\/deploy-pages@v4/);
});

test('frozen handoff preserves qualified tracked bytes and new binary assets, rejecting altered assets', () => {
  const local = resolve('.local');
  mkdirSync(local, { recursive: true });
  const fixture = mkdtempSync(join(local, 'onboarding-workflow-test-'));
  const git = (...args) => execFileSync('git', args, { cwd: fixture, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const save = (path, value) => {
    const target = join(fixture, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, value);
  };
  const hash = value => createHash('sha256').update(value).digest('hex');
  const freeze = step(job('validate'), 'Freeze the validated source without rebuilding in the publisher')
    .match(/@'\n([\s\S]*?)^          '@/m)[1].replace(/^          /gm, '');
  const restore = step(job('publish'), 'Restore and verify the exact validated source tree')
    .match(/@'\n([\s\S]*?)^          '@/m)[1].replace(/^          /gm, '');
  const run = (code, env) => spawnSync(process.execPath, ['--input-type=module'], {
    cwd: fixture, input: code, encoding: 'utf8', env: { ...process.env, ...env },
  });
  try {
    git('init', '--quiet');
    git('config', '--local', 'core.autocrlf', 'true');
    save('.gitignore', '.local/\n');
    save('onboarding/registry.json', '{"entries":[]}\n');
    git('add', '.');
    git('-c', 'user.name=Workflow fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'Fixture baseline');
    const baseSha = git('rev-parse', 'HEAD');
    const paths = ['onboarding/registry.json', 'src/onboarded-garments.generated.ts', 'public/editorial/garments/new-piece.webp'];
    const bytes = [
      Buffer.from('{\n  "entries": ["new-piece"]\n}\n'),
      Buffer.from('export const pieces = ["new-piece"];\n'),
      Buffer.from([0x52, 0x49, 0x46, 0x46, 0, 0xff, 0x0d, 0x0a, 0x0a]),
    ];
    paths.forEach((path, index) => save(path, bytes[index]));
    const ids = ['new-piece'];
    const integration = {
      baseSha, ids, paths, qualified: true, rehearsal: false,
      diff: hash(git('diff', '--binary', 'HEAD')),
      assets: Object.fromEntries(paths.map((path, index) => [path, hash(bytes[index])])),
    };
    save('.local/onboarding-integration.json', JSON.stringify(integration));
    const env = { GITHUB_SHA: baseSha, PLANNED_IDS: JSON.stringify(ids), GITHUB_OUTPUT: join(fixture, '.local', 'outputs') };
    const frozen = run(freeze, env);
    assert.equal(frozen.status, 0, frozen.stderr);
    const source = JSON.parse(readFileSync(join(fixture, '.local', 'onboarding-source.json'), 'utf8'));
    assert.equal(git('rev-parse', 'HEAD'), baseSha);
    assert.equal(hash(git('diff', '--binary', 'HEAD')), integration.diff);
    git('reset', '--hard', 'HEAD');
    paths.slice(1).forEach(path => rmSync(join(fixture, path)));
    const restored = run(restore, { ...env, EXPECTED_TREE: source.sourceTree });
    assert.equal(restored.status, 0, restored.stderr);
    assert.equal(git('rev-parse', 'HEAD'), baseSha);
    assert.equal(hash(git('diff', '--binary', 'HEAD')), integration.diff);
    paths.forEach((path, index) => assert.deepEqual(readFileSync(join(fixture, path)), bytes[index]));
    assert.match(git('status', '--porcelain', '--untracked-files=all'), /\?\? public\/editorial\/garments\/new-piece\.webp/);
    assert.equal(git('diff', '--cached'), '');
    save('.local/onboarding-source/public/editorial/garments/new-piece.webp', 'corrupted');
    const tampered = run(restore, { ...env, EXPECTED_TREE: source.sourceTree });
    assert.notEqual(tampered.status, 0);
    assert.match(tampered.stderr, /AssertionError/);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
