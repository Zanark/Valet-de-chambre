import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflow = name => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('config sync runs on its own or in Website updates without receiving a key or raw export', () => {
  const config = workflow('config-sync.yml'), full = workflow('pages.yml'), fast = workflow('fast-pages.yml');
  assert.match(config, /workflow_dispatch:/);
  assert.match(config, /workflow_call:/);
  assert.match(config, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(config, /run: node scripts\/sync-website-config\.mjs sync/);
  assert.match(config, /github\.event_name == 'workflow_dispatch' && inputs\.publish == true/);
  assert.match(config, /gh workflow run fast-pages\.yml .*source_sha="\$GITHUB_SHA"/);
  assert.doesNotMatch(config, /contents: write|secrets\.|upload-artifact|git push|deploy-pages|\.key/);
  assert.match(full, /config_sync:\n    uses: \.\/\.github\/workflows\/config-sync\.yml\n  validation:\n    if:/);
  assert.match(full, /build:\n    needs: config_sync/);
  assert.match(full, /VALET_OWNER_PROFILE_SHA256: \$\{\{ needs\.config_sync\.outputs\.sha256 \}\}/);
  assert.match(fast, /VALET_OWNER_PROFILE_SHA256: \$\{\{ steps\.config\.outputs\.sha256 \}\}/);
  assert.match(full, /needs: \[build, browser, validation\]/);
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
