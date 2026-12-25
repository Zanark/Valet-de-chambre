import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { needsConfigDeploy } from '../scripts/config-sync-route.mjs';

const workflow = name => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('config sync runs on its own or in Website updates without receiving a key or raw export', () => {
  const config = workflow('config-sync.yml'), full = workflow('pages.yml'), fast = workflow('fast-pages.yml');
  assert.match(config, /workflow_dispatch:/);
  assert.match(config, /workflow_call:/);
  assert.match(config, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(config, /run: node scripts\/sync-website-config\.mjs sync/);
  assert.match(config, /push:\n    branches: \[main\]\n    paths:\n      - 'config\/owner-profile\.json'/);
  assert.ok(config.includes(`github.workflow == '${JSON.parse(config.split('\n')[0].slice(6))}'`));
  assert.match(config, /github\.event_name == 'push' \|\| inputs\.publish == true/);
  assert.match(config, /\[\[ "\$current" != "\$GITHUB_SHA" \]\]/);
  assert.match(config, /gh workflow run fast-pages\.yml .*source_sha="\$GITHUB_SHA"/);
  assert.doesNotMatch(config, /contents: write|secrets\.|upload-artifact|git push|deploy-pages|\.key/);
  assert.match(full, /config_sync:\n    permissions:\n      contents: read\n      actions: write\n    uses: \.\/\.github\/workflows\/config-sync\.yml\n  validation:\n    if:/);
  assert.match(full, /build:\n    needs: config_sync/);
  assert.match(full, /VALET_OWNER_PROFILE_SHA256: \$\{\{ needs\.config_sync\.outputs\.sha256 \}\}/);
  assert.match(fast, /VALET_OWNER_PROFILE_SHA256: \$\{\{ steps\.config\.outputs\.sha256 \}\}/);
  for (const site of [fast, full]) assert.match(site, /paths-ignore:\n\s*- 'config\/owner-profile\.json'/);
  assert.match(full, /needs: \[build, browser, validation\]/);
  const changes = paths => paths.map(filename => ({ filename }));
  assert.equal(needsConfigDeploy(changes(['config/owner-profile.json', 'docs/WEBSITE-AUTOMATION.md'])), true);
  assert.equal(needsConfigDeploy(changes(['config/owner-profile.json', 'src/fashion.ts'])), false);
  assert.equal(needsConfigDeploy(changes([...Array.from({ length: 300 }, (_, i) => `docs/${i}.md`), 'src/fashion.ts'])), true);
  assert.equal(needsConfigDeploy([{ filename: 'docs/new.ts', previous_filename: 'src/old.ts' }]), false);
});

test('fashion scoring is independent and scoped; only a separate publisher can write the generated file', () => {
  const fashion = workflow('fashion-scoring.yml'), full = workflow('pages.yml');
  const [score, publish] = fashion.split(/^  publish:\n/m);
  assert.match(score, /workflow_dispatch:/);
  assert.ok(score.includes(`workflows: [${full.split('\n')[0].slice(6)}]`));
  assert.match(score, /types: \[completed\]/);
  assert.match(score, /github\.event\.workflow_run\.conclusion == 'success'/);
  assert.match(score, /copilot-requests: write/);
  assert.doesNotMatch(score, /contents: write|actions: write|git push/);
  assert.match(publish, /if: needs\.score\.outputs\.count != ''/);
  assert.match(publish, /run: node scripts\/score-fashion\.mjs apply/);
  assert.match(publish, /test "\$current" = "\$SOURCE_SHA"/);
  assert.match(publish, /git add -- src\/fashion-scores\.generated\.json/);
  assert.match(publish, /gh workflow run fast-pages\.yml .*source_sha="\$published"/);
  assert.doesNotMatch(publish, /secrets\.VALET_COPILOT_TOKEN|copilot-requests|workflow run pages\.yml|--force/);
  const program = readFileSync(new URL('../scripts/score-fashion.mjs', import.meta.url), 'utf8');
  assert.match(program, /--available-tools=valet_no_tools/);
  assert.match(program, /cwd: scratch/);
  assert.doesNotMatch(program, /--allow-all|readLife|privateTools|garmentSpending/);
});

test('every workflow title explains its trigger and deployment role in the requested three-part form', () => {
  const folder = new URL('../.github/workflows/', import.meta.url);
  const names = readdirSync(folder).filter(name => /\.ya?ml$/.test(name));
  const titles = new Set();
  for (const file of names) {
    const title = JSON.parse(workflow(file).split('\n')[0].slice('name: '.length));
    assert.match(title, /^\w+ \| \w+ \w+ \w+ \| .+$/);
    assert.ok(!titles.has(title), `Duplicate workflow title: ${file}`);
    titles.add(title);
  }
  const tutorial = workflow('tutorial.yml');
  assert.match(tutorial, /workflow_dispatch:/);
  assert.doesNotMatch(tutorial, /^  push:/m);
  const rollback = workflow('deploy-qualified.yml');
  assert.match(rollback, /Disabled \/ Emergency only/);
  assert.match(rollback, /inputs\.confirm == 'RESTORE HENLEY'/);
});
