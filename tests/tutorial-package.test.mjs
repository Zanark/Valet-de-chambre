import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import navigation from '../src/navigation.json' with { type: 'json' };
import { tutorialSteps } from '../src/tutorial-data.ts';
import { tutorialPackage } from '../scripts/prepare-tutorial.mjs';

test('the prepared guide covers every live navigation route with the runtime copy', () => {
  const result = tutorialPackage(navigation, tutorialSteps, 'test-source');
  assert.equal(result.sourceRevision, 'test-source');
  assert.deepEqual(result.steps, tutorialSteps);
  assert.ok(result.steps.some(step => step.id === 'ratings'));
  assert.ok(result.steps.some(step => step.id === 'exports'));
});

test('an added tool or unreviewed route cannot silently receive invented instructions', () => {
  const extended = structuredClone(navigation);
  extended.tools.newTool = { label: 'New tool', guide: '' };
  assert.throws(() => tutorialPackage(extended, tutorialSteps, 'source'), /tools\/newTool/);
  assert.throws(() => tutorialPackage(navigation, tutorialSteps.filter(step => step.tool !== 'backup'), 'source'), /tools\/backup/);
  assert.throws(() => tutorialPackage(navigation, [...tutorialSteps, tutorialSteps[0]], 'source'), /Duplicate/);
});

test('the separate Action prepares and tests a source-bound artifact without publication authority', () => {
  const workflow = readFileSync(new URL('../.github/workflows/tutorial.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  for (const command of ['npm run test:tutorial', 'npm run tutorial:prepare', 'npm run build', 'npm run test:e2e -- tutorial.spec.ts']) assert.ok(workflow.includes(command));
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /^on:\n  workflow_dispatch:\n\npermissions:/m);
  assert.match(workflow, /if: always\(\) && steps\.guide\.outcome == 'success'/);
  assert.match(workflow, /path: \|\n\s+\.local\/tutorial-package\/tutorial\.json\n\s+\.local\/tutorial-package\/tutorial\.html\n\s+test-results\n\s+include-hidden-files: true\n\s+if-no-files-found: error/);
  assert.doesNotMatch(workflow, /pull_request_target|contents: write|secrets\.|deploy-pages|git push|continue-on-error/);
});
