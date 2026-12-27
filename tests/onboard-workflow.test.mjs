import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

const workflow = readFileSync(new URL('../.github/workflows/onboard-garment.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
test('Website releases exclude only explicitly local visual audits', () => {
  const pages = readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(pages, /run: npm run build\n/);
  assert.match(pages, /run: npm run test:e2e -- --max-failures=0 --grep-invert '@local-visual-audit' --shard=/);
  assert.doesNotMatch(pages, /run: npx playwright test/);
  const glass = readFileSync(new URL('./browser/glass.spec.ts', import.meta.url), 'utf8');
  assert.match(glass, /painted wallpaper stays continuous during outfit changes/);
  assert.match(glass, /toBeGreaterThan\(80\)/);
  assert.match(glass, /Math\.max\(\.\.\.adjacent\)\)\.toBeLessThan\(12\)/);
  assert.match(glass, /tag: \['@onboarding-environment', '@local-visual-audit'\]/);
  assert.match(glass, /same material without extra opaque frames', \{ tag: '@local-visual-audit' \}/);
  const editorial = readFileSync(new URL('./browser/editorial-ui.spec.ts', import.meta.url), 'utf8');
  assert.match(editorial, /clear garment corners show the viewport wallpaper through opaque cards while cloth and labels stay intact @local-visual-audit/);
  assert.match(editorial, /wallpaper\[point\]!\[channel\]!\)\)\.toBeLessThanOrEqual\(3\)/);
  const scripts = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).scripts;
  assert.equal(scripts['test:e2e'], 'playwright test --max-failures=1');
  assert.equal(scripts['test:visual'], 'playwright test --max-failures=1 --grep @local-visual-audit');
});

test('Website selects all desktop sweatshirt journeys and leaves exactly four visual audits local', () => {
  const list = (...args) => JSON.parse(execFileSync(process.execPath, [
    join(process.cwd(), 'node_modules', '@playwright', 'test', 'cli.js'),
    'test', '--list', '--reporter=json', ...args,
  ], { encoding: 'utf8', env: { ...process.env, CI: 'true', LIVE_URL: 'http://collection.invalid/' } }));
  const specs = suites => suites.flatMap(suite => [...(suite.specs ?? []), ...specs(suite.suites ?? [])]);
  const local = list('--grep', '@local-visual-audit');
  assert.deepEqual(local.errors ?? [], []);
  assert.deepEqual(specs(local.suites).map(spec => spec.title).sort(), [
    'cards, controls and preview use the same material without extra opaque frames',
    'clear garment corners show the viewport wallpaper through opaque cards while cloth and labels stay intact @local-visual-audit',
    'painted wallpaper stays continuous during outfit changes at desktop recording size in dark',
    'painted wallpaper stays continuous during outfit changes at desktop recording size in light',
  ]);
  const sweatshirts = list('sweatshirts.spec.ts', '--grep-invert', '@local-visual-audit');
  assert.deepEqual(sweatshirts.errors ?? [], []);
  const style = JSON.parse(readFileSync(new URL('../src/sweatshirt-style.json', import.meta.url), 'utf8'));
  assert.deepEqual(specs(sweatshirts.suites).map(spec => spec.title).filter(title => title.includes('qualifies every original cargo bottom')).sort(),
    style.garmentIds.map(id => `${id} onboarding qualifies every original cargo bottom, masked photographic construction and exact export`).sort());
});
const job = name => {
  const value = workflow.match(new RegExp(`^  ${name}:\\n([\\s\\S]*?)(?=^  [a-z-]+:|$(?![\\s\\S]))`, 'm'));
  assert.ok(value, `Missing ${name} job`);
  return value[1];
};
const step = (body, name) => {
  const start = body.indexOf(`      - name: ${name}\n`);
  assert.notEqual(start, -1, `Missing ${name} step`);
  const end = body.indexOf('\n      - ', start + 1);
  return body.slice(start, end === -1 ? undefined : end);
};

test('Pages builds once, qualifies the domain independently and gates deployment on all enabled jobs', () => {
  const pages = readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const domain = pages.match(/^  domain:\n([\s\S]*?)(?=^  build:)/m)?.[1];
  const build = pages.match(/^  build:\n([\s\S]*?)(?=^  browser:)/m)?.[1];
  const browser = pages.match(/^  browser:\n([\s\S]*?)(?=^  deploy:)/m)?.[1];
  const deploy = pages.match(/^  deploy:\n([\s\S]*)/m)?.[1];
  assert.ok(domain && build && browser && deploy);
  assert.match(domain, /if: github\.repository == 'Zanark\/Valet-de-chambre' && github\.ref == 'refs\/heads\/main'/);
  assert.match(domain, /run: npm test\n        env:\n          VALET_DOMAIN_WORKERS: '1'/);
  assert.doesNotMatch(domain, /needs:|continue-on-error|timeout|npm run build|test:e2e/);
  assert.match(build, /run: npm run build\n/);
  assert.match(build, /uses: actions\/upload-pages-artifact@v3\n        with:\n          path: dist/);
  assert.doesNotMatch(build, /npm test|test:e2e|playwright install/);
  assert.match(browser, /needs: build/);
  assert.match(browser, /fail-fast: false\n      max-parallel: 8\n      matrix:\n        shard: \[1, 2, 3, 4, 5, 6, 7, 8\]/);
  assert.match(browser, /uses: actions\/download-artifact@v4\n        with:\n          name: github-pages/);
  assert.match(browser, /& "\$env:SystemRoot\\System32\\tar\.exe" -xf "\$env:RUNNER_TEMP\\website-dist\\artifact\.tar" -C dist/);
  assert.match(browser, /name: Browser tests \(\$\{\{ matrix\.shard \}\}\/8\)/);
  assert.match(browser, /npm run test:e2e -- --max-failures=0 --grep-invert '@local-visual-audit' --shard=\$\{\{ matrix\.shard \}\}\/8 --reporter=line,json/);
  assert.match(browser, /PLAYWRIGHT_JSON_OUTPUT_NAME: test-results\/shard-\$\{\{ matrix\.shard \}\}\.json/);
  assert.doesNotMatch(browser, /npm run build|continue-on-error|LIVE_URL|reuseExistingServer/);
  assert.match(browser, /if: always\(\)[\s\S]*name: browser-results-\$\{\{ matrix\.shard \}\}[\s\S]*path: test-results[\s\S]*retention-days: 7/);
  assert.match(deploy, /needs: \[build, browser, domain, validation\]/);
  assert.doesNotMatch(deploy, /if: always\(\)|continue-on-error/);
  const config = readFileSync(new URL('../playwright.config.ts', import.meta.url), 'utf8');
  assert.match(config, /fullyParallel: Boolean\(process\.env\.CI\)/);
  assert.match(config, /workers: 1/);
  assert.match(config, /retries: 0/);
  assert.match(config, /reuseExistingServer: false/);
});

test('full Website shards use checked sleeve source masks without rebuilding retired studio goldens or filtering their journeys', () => {
  const pages = readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const build = pages.match(/^  build:\n([\s\S]*?)(?=^  browser:)/m)?.[1];
  const browser = pages.match(/^  browser:\n([\s\S]*?)(?=^  deploy:)/m)?.[1];
  assert.ok(build && browser);
  assert.doesNotMatch(build + browser, /website-blue-ivory-previews|blue_fixture|prepare-garment-package/);
  const blue = readFileSync(new URL('./browser/blue-ivory-check-onboarding.spec.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(blue, /\.local|golden/);
  assert.match(blue, /await expectPhotographicMasks\(template, photoTemplateFor\(variant, 'straight'\)\)/);
  assert.match(blue, /availableSleeves: \['straight', 'rolled'\]/);
  assert.match(browser, /npm run test:e2e -- --max-failures=0 --grep-invert '@local-visual-audit' --shard=/);
  assert.doesNotMatch(browser, /prepare-garment-package|VALET_ONBOARDING_IDS|continue-on-error/);
});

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
  assert.equal((workflow.match(/GH_TOKEN:/g) ?? []).length, 2);
  assert.match(step(job('publish'), 'Compare-and-swap publish source and verify the remote SHA'),
    /env:\n          GH_TOKEN: \$\{\{ github\.token \}\}\n        run: node scripts\/onboard-garment\.mjs publish --prepared \.local\/prepared/);
  const scoring = job('request-scoring');
  assert.match(scoring, /needs: \[plan, publish, deploy\]/);
  assert.match(scoring, /permissions:\n      actions: write/);
  assert.match(scoring, /gh workflow run fashion-scoring\.yml .*source_sha="\$SOURCE_SHA"/);
  assert.doesNotMatch(scoring, /contents: write|pages: write|copilot-requests/);
  assert.doesNotMatch(workflow, /persist-credentials: true|git config --global|--force|rebase|secrets\./);
  assert.equal((workflow.match(/uses: actions\/checkout@/g) ?? []).length, (workflow.match(/persist-credentials: false/g) ?? []).length);
});

test('rehearsals and manual dry runs cannot upload Pages, push source or deploy', () => {
  assert.match(workflow, /type: boolean\n        default: false/);
  const gates = [
    step(job('validate'), 'Upload only the qualified static site'),
    job('publish'),
  ];
  for (const gate of gates) {
    assert.match(gate, /if: needs\.plan\.outputs\.rehearsal == 'false' &&/);
    assert.match(gate, /github\.event_name == 'push' \|\| inputs\.publish == true/);
  }
  assert.match(job('deploy'), /needs: \[plan, publish, recover\]/);
  assert.match(job('deploy'), /needs\.publish\.result == 'success' && needs\.plan\.outputs\.rehearsal == 'false'/);
  assert.match(job('deploy'), /needs\.publish\.outputs\.source_sha != ''/);
  assert.ok(workflow.includes("concurrency:\n  group: ${{ (github.event_name == 'push' || inputs.publish == true) && 'wardrobe-pages' || format('clothing-qualification-{0}', github.run_id) }}\n  cancel-in-progress: false"),
    'Only potentially publishing runs may share the Pages group.');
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
  assert.match(pages, /concurrency:\n  group: wardrobe-full-tests\n  cancel-in-progress: false/);
  const deploy = pages.match(/^  deploy:\n([\s\S]*)/m)[1];
  assert.match(deploy, /    concurrency:\n      group: wardrobe-pages\n      cancel-in-progress: false/);
  const guard = step(deploy, 'Reject stale source before deployment');
  assert.match(guard, /git ls-remote https:\/\/github\.com\/Zanark\/Valet-de-chambre\.git refs\/heads\/main \| cut -f1/);
  assert.match(guard, /if \[ "\$current_sha" != "\$GITHUB_SHA" \]; then[\s\S]*exit 1/);
  assert.doesNotMatch(guard, /continue-on-error:|if:|exit 0/);
  assert.match(deploy, /exit 1\n          fi\n      - uses: actions\/deploy-pages@v4/);
});

test('explicit recovery validates original qualification and cannot mutate or rebuild source', () => {
  for (const input of ['recover_run_id', 'published_sha']) {
    assert.match(workflow, new RegExp(`^      ${input}:\\n[\\s\\S]*?required: false\\n        type: string`, 'm'));
  }
  assert.match(job('plan'), /!inputs\.recover_run_id && !inputs\.published_sha/);
  const recovery = job('recover');
  assert.match(recovery, /github\.repository == 'Zanark\/Valet-de-chambre' && github\.ref == 'refs\/heads\/main' && github\.event_name == 'workflow_dispatch'/);
  assert.match(recovery, /github\.event_name == 'workflow_dispatch' && inputs\.publish == true &&/);
  assert.match(recovery, /permissions:\n      contents: read\n      actions: read/);
  assert.match(recovery, /assert\.match\(process\.env\.PUBLISHED_SHA, \/\^\[a-f0-9\]\{40\}\$\/\)/);
  assert.match(recovery, /assert\.equal\(run\.workflow_id, workflow\.id\)/);
  assert.match(recovery, /assert\.equal\(run\.head_branch, 'main'\)/);
  assert.match(recovery, /job\.name === 'validate' && job\.status === 'completed' && job\.conclusion === 'success'/);
  assert.match(recovery, /job\.name === 'publish' && job\.conclusion === 'failure'/);
  assert.match(recovery, /ref: \$\{\{ github\.sha \}\}\n          fetch-depth: 1/);
  assert.doesNotMatch(recovery, /fetch-depth: 0|--unshallow/);
  for (const name of ['onboarding-publication-inputs', 'github-pages']) {
    assert.match(recovery, new RegExp(`name: ${name}\\n[\\s\\S]*?run-id: \\$\\{\\{ steps\\.origin\\.outputs\\.run_id \\}\\}`));
  }
  assert.match(recovery, /assert\.equal\(source\.sourceTree, git\('rev-parse', `\$\{published\}\^\{tree\}`\)\)/);
  assert.match(recovery, /Onboarding-Run: https:\/\/github\.com\/Zanark\/Valet-de-chambre\/actions\/runs\/\$\{process\.env\.ORIGIN_RUN_ID\}/);
  assert.match(recovery, /compareCommitsWithBasehead/);
  assert.match(recovery, /assert\.equal\(comparison\.merge_base_commit\.sha, process\.env\.PUBLISHED_SHA\)/);
  assert.match(recovery, /git\('fetch', '--no-tags', '--depth=1', 'origin', published\)/);
  assert.match(recovery, /assert\.deepEqual\(parents, \[process\.env\.PLANNED_SHA\]\)/);
  assert.match(recovery, /\['diff', '--no-renames', '--name-only', '-z', published, main\]/);
  assert.match(recovery, /delete original\.scripts\['test:action'\]/);
  assert.match(recovery, /delete current\.scripts\['test:action'\]/);
  assert.match(recovery, /assert\.deepEqual\(current, original,/);
  assert.match(recovery, /changed\.every\(allowed\)/);
  assert.match(recovery, /archive\.extractall\(target, members=members, filter='data'\)/);
  assert.match(recovery, /uses: actions\/upload-pages-artifact@v3\n        with:\n          path: \.local\/recovered-dist/);
  assert.doesNotMatch(recovery, /contents: write|pages: write|id-token: write|npm |pip |playwright|onboard-garment\.mjs (?:check|integrate|publish)|git\('(?:add|commit|push|reset)'/);
  assert.match(job('deploy'), /needs\.recover\.result == 'success' && inputs\.publish == true/);
  const drift = step(job('deploy'), 'Reject main drift after recovery verification');
  assert.match(drift, /EXPECTED_MAIN: \$\{\{ needs\.recover\.outputs\.main_sha \}\}/);
  assert.match(drift, /if \[ "\$current_sha" != "\$EXPECTED_MAIN" \]; then[\s\S]*exit 1/);
});

test('recovery tree verification accepts controller-only descendants and rejects unrelated or changed runtime', () => {
  const local = resolve('.local');
  mkdirSync(local, { recursive: true });
  const fixture = mkdtempSync(join(local, 'onboarding-recovery-test-'));
  const work = join(fixture, 'work');
  const remote = join(fixture, 'origin.git');
  mkdirSync(work);
  const git = (...args) => execFileSync('git', args, { cwd: work, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const save = (path, value) => {
    const target = join(work, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, value);
  };
  const commit = message => {
    git('add', '--all');
    git('-c', 'user.name=Workflow fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', message);
    return git('rev-parse', 'HEAD');
  };
  const code = step(job('recover'), 'Verify published tree, originating receipt and safe descendant main')
    .match(/node --input-type=module <<'JS'\n([\s\S]*?)^          JS/m)[1].replace(/^          /gm, '');
  const execute = env => spawnSync(process.execPath, ['--input-type=module'], {
    cwd: work, input: code, encoding: 'utf8', env: { ...process.env, ...env },
  });
  try {
    git('init', '--quiet');
    git('init', '--bare', '--quiet', remote);
    git('config', '--local', 'core.autocrlf', 'false');
    save('.gitignore', '.local/\n');
    save('src/wardrobe.ts', 'export const piece = "before";\n');
    const manifest = { scripts: { build: 'vite build', 'test:action': 'node --test tests/onboard-package.test.mjs' }, dependencies: { three: '0.180.0' } };
    save('package.json', JSON.stringify(manifest));
    const base = commit('Baseline');
    save('src/wardrobe.ts', 'export const piece = "qualified";\n');
    const published = commit('Qualified garment\n\nOnboarding-Run: https://github.com/Zanark/Valet-de-chambre/actions/runs/777');
    const source = { sourceTree: git('rev-parse', 'HEAD^{tree}'), plannedSha: base, ids: ['new-piece'] };
    save('.local/recovery-source/onboarding-source.json', JSON.stringify(source));
    save('.local/recovery-source/onboarding-integration.json', JSON.stringify({
      qualified: true, rehearsal: false, baseSha: base, ids: source.ids,
    }));
    save('scripts/onboard-garment.mjs', '// Receipt-only controller repair.\n');
    const regressionManifest = structuredClone(manifest);
    regressionManifest.scripts['test:action'] += ' tests/onboard-publish.test.mjs';
    save('package.json', JSON.stringify(regressionManifest));
    const repaired = commit('Controller repair');
    git('remote', 'add', 'origin', remote);
    git('push', '--quiet', 'origin', 'HEAD:refs/heads/main');
    const env = {
      PUBLISHED_SHA: published, ORIGIN_RUN_ID: '777', PLANNED_SHA: base,
      GITHUB_SHA: repaired,
      GITHUB_OUTPUT: join(work, '.local', 'outputs'),
    };
    const accepted = execute(env);
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(readFileSync(env.GITHUB_OUTPUT, 'utf8'), new RegExp(`main_sha=${repaired}`));
    assert.equal(git('rev-parse', 'HEAD'), repaired);
    assert.equal(git('status', '--porcelain'), '');
    const unrelated = execute({ ...env, ORIGIN_RUN_ID: '778' });
    assert.notEqual(unrelated.status, 0, 'Another run cannot claim this published commit');
    save('.local/recovery-source/onboarding-source.json', JSON.stringify({ ...source, sourceTree: 'f'.repeat(40) }));
    assert.notEqual(execute(env).status, 0, 'A different source tree must fail recovery');
    save('.local/recovery-source/onboarding-source.json', JSON.stringify(source));
    git('checkout', '--quiet', '--detach', repaired);
    const dependencyChange = structuredClone(regressionManifest);
    dependencyChange.dependencies.three = '0.181.0';
    save('package.json', JSON.stringify(dependencyChange));
    const changedDependency = commit('Unqualified dependency update');
    git('push', '--quiet', 'origin', 'HEAD:refs/heads/main');
    const dependencyResult = execute({ ...env, GITHUB_SHA: changedDependency });
    assert.notEqual(dependencyResult.status, 0);
    assert.match(dependencyResult.stderr, /Recovery may change only package.json scripts.test:action/);
    save('package.json', JSON.stringify(regressionManifest));
    save('src/wardrobe.ts', 'export const piece = "unqualified";\n');
    const changedMain = commit('Later runtime change');
    git('push', '--quiet', 'origin', 'HEAD:refs/heads/main');
    const changed = execute({ ...env, GITHUB_SHA: changedMain });
    assert.notEqual(changed.status, 0);
    assert.match(changed.stderr, /Unqualified runtime or asset changes on main/);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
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
