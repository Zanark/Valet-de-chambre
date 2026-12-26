import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflow = name => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('fast publication bypasses garment qualification but retains build, source and deployment safety', () => {
  const fast = workflow('fast-pages.yml');
  assert.match(fast, /branches: \[main\]/);
  assert.match(fast, /github\.repository == 'Zanark\/Valet-de-chambre' && github\.ref == 'refs\/heads\/main'/);
  assert.match(fast, /npx vitest run --dir tests theme-toggle\.test\.ts --maxWorkers=1/);
  assert.match(fast, /run: npm run build/);
  assert.doesNotMatch(fast, /npm test|test:action|test:onboarding|test:e2e|playwright/);
  assert.match(fast, /RELEASE_VERIFICATION: minimal/);
  assert.match(fast, /  deploy:\n    needs: build/);
  assert.match(fast, /if \[ "\$current_sha" != "\$GITHUB_SHA" \]; then[\s\S]*exit 1/);
  assert.match(fast, /permissions:\n      pages: write\n      id-token: write/);
  assert.match(fast, /path: dist/);
});

test('long qualification cannot own the shared Pages lock until it is ready to deploy', () => {
  const full = workflow('pages.yml'), fast = workflow('fast-pages.yml');
  assert.match(full, /^concurrency:\n  group: wardrobe-full-tests/m);
  assert.match(fast, /^concurrency:\n  group: wardrobe-fast-build/m);
  for (const value of [full, fast]) {
    const deploy = value.match(/^  deploy:\n([\s\S]*)/m)[1];
    assert.match(deploy, /    concurrency:\n      group: wardrobe-pages\n      cancel-in-progress: false/);
  }
  assert.match(full, /needs: \[build, browser, domain, validation\]/);
  assert.match(full, /RELEASE_VERIFICATION: full/);
});
