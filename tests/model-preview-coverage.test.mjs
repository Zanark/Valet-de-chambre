import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { assertFullModelPreviewCoverage, checkModelPreviews, modelPreviewMarkdown } from '../scripts/check-model-preview-coverage.mjs';

const sha = '1'.repeat(40), hash = '2'.repeat(64), photo = 'editorial/model.webp', mask = 'editorial/mask.png';
const paired = ['shirt', 'trousers'];
const variants = [
  { key: 'shirt--trousers--tucked', outfit: { id: 'default' }, garmentIds: paired, hem: 'tucked', supportedByApp: true, privateOutfitKeys: ['default'] },
  { key: 'shirt--trousers--untucked', outfit: { id: 'free' }, garmentIds: paired, hem: 'untucked', supportedByApp: true, privateOutfitKeys: ['free'] },
  { key: 'shirt--outer--trousers--layered', outfit: null, garmentIds: ['shirt', 'outer', 'trousers'], hem: null, supportedByApp: false, privateOutfitKeys: [] },
];

function fixture({ pending = false, broken = false, catalogue = variants, absentKey } = {}) {
  const base = { photo, sha256: hash, masks: { bottom: mask }, availableSleeves: ['straight', 'rolled'] };
  const modules = {
    'outfit-catalogue.ts': {
      outfitCatalogue: () => [{ key: paired.join('--'), variants: catalogue.slice(0, 2) }, { key: 'shirt--outer--trousers', variants: [catalogue[2]] }],
      outfitComposition: () => 'fixture', suppliedWornPreview: () => undefined,
    },
    'wardrobe.ts': {
      outfitCombinations: () => [{ id: 'default' }, { id: 'free' }, { id: 'unowned', reference: true }, ...(absentKey ? [{ id: absentKey }] : [])],
      outfitKey: outfit => outfit.id, validOutfit: () => true, outfitUsesReference: outfit => !!outfit.reference,
    },
    'outfit-template.ts': {
      photoTemplateFor: () => base, photographicPreviewPending: recipe => pending && recipe.hem === 'untucked',
      outfitQuickLook: (recipe, sleeves) => `<span data-template-key="${recipe.key}" data-template-sleeves="${sleeves}"><canvas></canvas></span>`,
      missingOliveCheckTemplate: () => undefined,
    },
    'outfit-preview.ts': {
      outfitPreviewFor: outfit => ({ kind: 'template', recipe: catalogue.find(row => row.outfit === outfit) }),
    },
    'graphic-tees-preview.ts': { graphicTeeArtwork: () => [], graphicTeeTemplateRoute: () => null },
  };
  return checkModelPreviews('.', sha, {
    load: name => modules[name],
    inspect: (_, paths, pairs) => {
      assert.deepEqual(paths, [mask, photo]);
      assert.equal(pairs.length, 1);
      return { assets: { [photo]: { width: 600, height: 800, sha256: hash }, [mask]: broken ? { error: 'cannot decode' }
        : { width: 600, height: 800, sha256: hash } }, maskChecks: {} };
    },
  });
}

test('all selectable hems and prospective recipes count; shared assets are checked once', () => {
  const report = fixture();
  assert.equal(report.summary.completeCombinations, 2);
  assert.equal(report.summary.coveredVariants, 3);
  assert.equal(report.summary.selectableVariants, 2);
  assert.deepEqual(report.rows[0].presentations, ['straight', 'rolled']);
  assert.doesNotThrow(() => assertFullModelPreviewCoverage(report, sha));
  assert.throws(() => assertFullModelPreviewCoverage(report, '3'.repeat(40)), /incomplete/);
});

test('missing routes and shared file failures keep every affected key in the report before the gate fails', () => {
  const report = fixture({ pending: true, broken: true });
  assert.equal(report.summary.completeCombinations, 0);
  assert.equal(report.summary.missingVariants, 3);
  assert.equal(report.rows.find(row => row.hem === 'untucked').issues[0].code, 'preview-unavailable');
  for (const row of report.rows) assert.ok(modelPreviewMarkdown(report).includes(row.key));
  assert.match(modelPreviewMarkdown(report, 1), /2 more rows/);
  assert.throws(() => assertFullModelPreviewCoverage(report, sha), /3 model preview variant/);
});

test('an omitted owned identity can never pass as full coverage', () => {
  const report = fixture({ absentKey: 'another-owned-key' });
  assert.equal(report.summary.missingVariants, 0);
  assert.match(modelPreviewMarkdown(report), /Current owned outfit missing from catalogue: another-owned-key/);
  assert.throws(() => assertFullModelPreviewCoverage(report, sha), /incomplete/);
});

test('the workflow publishes diagnostics before its only coverage failure gate', () => {
  const workflow = readFileSync(new URL('../.github/workflows/model-preview-coverage.yml', import.meta.url), 'utf8');
  assert.match(workflow, /permissions:\s+contents: read/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /scan "\$COVERAGE_REPORT"[\s\S]+GITHUB_STEP_SUMMARY[\s\S]+actions\/upload-artifact@v4[\s\S]+gate "\$COVERAGE_REPORT"\s*$/);
  assert.doesNotMatch(workflow, /continue-on-error|pages: write|secrets\./);
});
