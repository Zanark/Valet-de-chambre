import { spawnSync, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceLoader } from './read-owned-inventory.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const format = 'valet-model-preview-coverage-v1';
const reason = error => error instanceof Error ? error.message : String(error);
const pairId = (photo, mask) => `${photo}|${mask}`;
const issue = (code, detail) => ({ code, detail });
const sortKeys = (a, b) => a.key.localeCompare(b.key, 'en');

function publicPath(path) {
  if (typeof path !== 'string' || !/^editorial\/[\w./-]+\.(webp|png|jpeg|jpg|avif)$/i.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Invalid model preview raster path: ${path}`);
  }
  return path;
}

function asset(path, role, sha, geometry, photo) {
  if (geometry && !geometry.every(dimension => Number.isInteger(dimension) && dimension > 0)) {
    throw new Error(`Invalid model preview geometry: ${path}`);
  }
  if (sha !== undefined && !/^(?:[a-f0-9]{12}|[a-f0-9]{64})$/.test(sha)) throw new Error(`Invalid raster revision: ${path}`);
  return { path: publicPath(path), role, ...(sha ? { sha } : {}), ...(geometry ? { geometry } : {}), ...(photo ? { photo } : {}) };
}

function editorialAsset(reference, role) {
  if (!reference?.revision || reference.repositoryPath !== `public/${reference.webPath}`) {
    throw new Error(`Missing revisioned ${role}: ${reference?.repositoryPath}`);
  }
  return asset(reference.webPath, role, reference.revision);
}

function templateAssets(base, print, layered) {
  const { width = 600, height = 800 } = base.crop ?? base;
  const size = [width, height];
  const masks = Object.entries(base.masks);
  if (base.fixedPhotograph ? masks.length : !base.masks.bottom) throw new Error('Invalid fixed photograph or missing bottom mask.');
  if (print.length && !base.masks[layered ? 'outer' : 'top']) throw new Error('Graphic print is missing a tee mask.');
  const result = [asset(base.photo, 'model base', base.sha256, size)];
  for (const [role, path] of masks) result.push(asset(path, `${role} mask`, base.maskSHA256?.[role], size, base.photo));
  if (base.contrastTrim) result.push(asset(base.contrastTrim.path, 'trim mask', base.contrastTrim.sha256, size));
  if (base.accessoryOverlay) result.push(asset(base.accessoryOverlay.path, 'accessory photo overlay', base.accessoryOverlay.sha256, size));
  for (const fragment of print) {
    const [x, y, w, h] = fragment.box;
    if (fragment.box.length !== 4 || !fragment.box.every(Number.isFinite) || x < 0 || y < 0
      || w <= 0 || h <= 0 || x + w > width || y + h > height) throw new Error(`Graphic print goes outside its base: ${fragment.path}`);
    result.push(asset(fragment.path, 'front print', fragment.sha256));
  }
  return result;
}

function inspectRasters(root, paths, maskPairs) {
  if (!paths.length) return { assets: {}, maskChecks: {} };
  const input = JSON.stringify({ root: join(root, 'public'), paths, maskPairs });
  const request = spawnSync(process.env.PYTHON || 'python', [join(scriptDir, 'inspect-preview-rasters.py')], {
    input, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
  });
  if (request.error || request.status !== 0) throw new Error(`Raster inspection failed: ${request.error?.message ?? request.stderr.trim()}`);
  return JSON.parse(request.stdout);
}

export function collectModelPreviewRows(load) {
  const { outfitCatalogue, outfitComposition, suppliedWornPreview } = load('outfit-catalogue.ts');
  const { outfitCombinations, outfitKey, outfitUsesReference, validOutfit } = load('wardrobe.ts');
  const { outfitQuickLook, photoTemplateFor, photographicPreviewPending, missingOliveCheckTemplate } = load('outfit-template.ts');
  const { outfitPreviewFor } = load('outfit-preview.ts');
  const { graphicTeeArtwork, graphicTeeTemplateRoute, graphicTeePreviewIssue } = load('graphic-tees-preview.ts');
  const rows = [], byKey = new Set(), selectableKeys = new Set(), errors = [];
  for (const group of outfitCatalogue()) for (const recipe of group.variants) {
    if (byKey.has(recipe.key)) errors.push(`Duplicate catalogue variant: ${recipe.key}`);
    byKey.add(recipe.key);
    if (group.key !== recipe.garmentIds.join('--')
      || recipe.key !== `${group.key}--${recipe.hem ?? 'layered'}`) {
      errors.push(`Incorrect garment or hem identity: ${recipe.key}`);
    }
    for (const key of recipe.privateOutfitKeys) selectableKeys.add(key);
    const row = {
      key: recipe.key, combination: group.key, garmentIds: recipe.garmentIds,
      hem: recipe.hem, family: outfitComposition(recipe), selectable: recipe.supportedByApp,
      kind: 'unavailable', presentations: [], assets: [], issues: [],
    };
    rows.push(row);
    try {
      const supplied = suppliedWornPreview(recipe);
      const retired = missingOliveCheckTemplate(recipe);
      if (retired || photographicPreviewPending(recipe)) {
        row.issues.push(issue(recipe.modelPreview?.status ?? 'preview-unavailable',
          retired ?? recipe.modelPreview?.limits ?? (graphicTeeTemplateRoute(recipe) && graphicTeePreviewIssue(recipe))
          ?? 'This styling has no registered model preview.'));
        continue;
      }
      const preview = recipe.outfit && outfitPreviewFor(recipe.outfit);
      const markup = outfitQuickLook(recipe);
      if (supplied) {
        row.kind = 'supplied';
        if (!markup.includes(`data-supplied-worn-key="${recipe.key}"`) || preview?.kind !== 'supplied-reference') throw new Error('Supplied worn photo is not routed to both preview surfaces.');
        row.assets.push(asset(supplied.image.webPath, 'supplied worn photo', supplied.sourceSHA256, [supplied.width, supplied.height]));
      } else if (recipe.images) {
        row.kind = 'editorial';
        if (!markup.includes(`data-editorial-key="${recipe.key}"`) || preview?.kind !== 'editorial') throw new Error('Existing editorial is not routed to both preview surfaces.');
        row.assets.push(editorialAsset(recipe.images.clean, 'editorial photograph'), editorialAsset(recipe.images.cover, 'editorial cover'));
      } else {
        const base = photoTemplateFor(recipe);
        row.kind = base.fixedPhotograph ? 'fixed-photo' : 'photographic-template';
        if (!markup.includes('<canvas') || !markup.includes(`data-template-key="${recipe.key}"`)
          || (recipe.supportedByApp && (preview?.kind !== 'template' || preview.recipe.key !== recipe.key))) {
          throw new Error('Model canvas is not routed to the exact recipe.');
        }
        const print = graphicTeeTemplateRoute(recipe) ? graphicTeeArtwork(recipe) : [];
        const presentations = base.availableSleeves?.length ? base.availableSleeves : [undefined];
        for (const sleeves of presentations) {
          const shown = sleeves ? photoTemplateFor(recipe, sleeves) : base;
          if (sleeves && !outfitQuickLook(recipe, sleeves).includes(`data-template-sleeves="${sleeves}"`)) {
            throw new Error(`Model canvas is not routed for ${sleeves} sleeves.`);
          }
          row.presentations.push(sleeves ?? 'default');
          row.assets.push(...templateAssets(shown, print, recipe.garmentIds.length === 3));
        }
      }
    } catch (error) {
      row.issues.push(issue('preview-route', reason(error)));
    }
  }
  const current = new Set();
  for (const outfit of outfitCombinations()) if (validOutfit(outfit) && !outfitUsesReference(outfit)) current.add(outfitKey(outfit));
  for (const key of current) if (!selectableKeys.has(key)) errors.push(`Current owned outfit missing from catalogue: ${key}`);
  for (const key of selectableKeys) if (!current.has(key)) errors.push(`Invalid active catalogue outfit identity: ${key}`);
  if (!rows.length) errors.push('The owned preview catalogue is empty.');
  return { rows: rows.sort(sortKeys), errors: errors.sort() };
}

export function checkModelPreviews(root, sourceSha, { load = sourceLoader(root).load, inspect = inspectRasters } = {}) {
  const { rows, errors } = collectModelPreviewRows(load);
  const paths = new Set(), pairs = new Map();
  for (const row of rows) for (const item of row.assets) {
    paths.add(item.path);
    if (item.photo) {
      const id = pairId(item.photo, item.path);
      pairs.set(id, { id, photo: item.photo, mask: item.path });
    }
  }
  const { assets, maskChecks } = inspect(root, [...paths].sort(), [...pairs.values()]);
  for (const row of rows) {
    for (const item of row.assets) {
      const actual = Object.hasOwn(assets, item.path) ? assets[item.path] : undefined;
      const detail = `${item.role}: ${item.path}`;
      if (!actual || actual.error) row.issues.push(issue('missing-or-broken-raster', `${detail} (${actual?.error ?? 'not inspected'})`));
      else if (item.sha && !actual.sha256.startsWith(item.sha)) row.issues.push(issue('raster-hash', `${detail} has the wrong bytes`));
      else if (actual.transparentOnly) {
        row.issues.push(issue('empty-raster', `${detail} is fully transparent`));
      }
      else if (item.geometry && (actual.width !== item.geometry[0] || actual.height !== item.geometry[1])) {
        row.issues.push(issue('raster-dimensions', `${detail} is ${actual.width}x${actual.height}, expected ${item.geometry.join('x')}`));
      } else if (item.photo && maskChecks[pairId(item.photo, item.path)]) {
        row.issues.push(issue('unusable-mask', `${detail}: ${maskChecks[pairId(item.photo, item.path)]}`));
      }
    }
    row.assets = [...new Set(row.assets.map(item => item.path))];
    row.issues = [...new Map(row.issues.map(entry => [`${entry.code}:${entry.detail}`, entry])).values()];
    row.covered = !row.issues.length && row.kind !== 'unavailable' && row.assets.length > 0;
  }
  const groups = new Set(rows.map(row => row.combination));
  const gaps = rows.filter(row => !row.covered);
  const affectedGroups = new Set(gaps.map(row => row.combination));
  return {
    format, sourceSha,
    scope: 'All current owned catalogue recipes, including each hem, preview-only board recipe and registered checked-sleeve presentation. Historical/unowned references and retired private records are not current owned recipes.',
    summary: {
      combinations: groups.size, completeCombinations: groups.size - affectedGroups.size,
      variants: rows.length, coveredVariants: rows.length - gaps.length, missingVariants: gaps.length,
      selectableVariants: rows.filter(row => row.selectable).length, assetsInspected: paths.size,
      kinds: Object.fromEntries(['editorial', 'supplied', 'fixed-photo', 'photographic-template'].map(kind => [
        kind, rows.filter(row => row.covered && row.kind === kind).length,
      ])),
    },
    errors, assets, rows,
  };
}

const md = value => String(value).replace(/[\\|`<>]/g, '\\$&').replace(/\r?\n/g, ' ');
export function modelPreviewMarkdown(report, limit = Infinity) {
  const { summary, errors, rows } = report;
  const gaps = rows.filter(row => !row.covered);
  const stats = summary && [
    `- **${summary.coveredVariants} / ${summary.variants}** styling variants covered; **${summary.missingVariants} missing**.`,
    `- **${summary.completeCombinations} / ${summary.combinations}** ordered combinations covered in every variant.`,
    `- **${summary.assetsInspected}** unique photo, print and mask files inspected. **${summary.variants - summary.selectableVariants}** preview-only variants included.`,
    `- Routes: ${summary.kinds.editorial} editorials, ${summary.kinds.supplied} supplied worn photos, ${summary.kinds['fixed-photo']} fixed photos, ${summary.kinds['photographic-template']} photographic templates.`,
  ];
  const reasons = new Map();
  for (const { issues } of gaps) for (const code of new Set(issues.map(entry => entry.code))) {
    reasons.set(code, (reasons.get(code) ?? 0) + 1);
  }
  return [
    '## Model preview coverage', '', `Source: \`${report.sourceSha}\``, '', report.scope, '', ...(stats ?? []), '',
    ...errors.slice(0, limit).map(error => `- **Audit error:** ${md(error)}`),
    ...(errors.length > limit ? [`${errors.length - limit} more integrity errors in the artifact.`] : []),
    ...(gaps.length ? ['', '### Missing or broken previews', '',
      ...[...reasons].sort().map(([code, count]) => `- ${count} variant(s): \`${md(code)}\``), '', '| Exact recipe | Reason |', '| --- | --- |',
      ...gaps.slice(0, limit).map(row => `| \`${md(row.key)}\` | ${row.issues.map(entry => md(entry.detail)).join('; ') || 'No active photographic route.'} |`),
      ...(gaps.length > limit ? ['', `${gaps.length - limit} more rows in the full Markdown and JSON artifact.`] : [])]
      : errors.length ? [] : ['No missing previews.']), '',
    'This is a route and media check, not an assessment of fit, visual acceptance, separate outfit editorials or pose uniqueness.', '',
  ].join('\n');
}

export function assertFullModelPreviewCoverage(report, sha) {
  if (report.format !== format || report.sourceSha !== sha || report.errors.length || !report.summary?.variants
    || report.rows.length !== report.summary.variants) throw new Error('Coverage audit incomplete; see the published report.');
  if (report.summary.missingVariants || report.rows.some(row => !row.covered)
    || report.summary.completeCombinations !== report.summary.combinations) {
    throw new Error(`${report.summary.missingVariants} model preview variant(s) missing or broken. See the complete coverage artifact.`);
  }
}

function main([command = 'scan', output = '.local/model-preview-coverage/report']) {
  const root = process.cwd(), dir = resolve(output);
  const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const json = join(dir, 'model-preview-coverage.json');
  if (process.env.GITHUB_SHA && process.env.GITHUB_SHA !== sourceSha) throw new Error('Checkout does not match the Actions source.');
  if (command === 'gate') {
    assertFullModelPreviewCoverage(JSON.parse(readFileSync(json, 'utf8')), sourceSha);
    console.log(`Full model preview coverage verified at ${sourceSha}.`);
    return;
  }
  if (command !== 'scan') throw new Error('Use scan or gate, followed by the report directory.');
  mkdirSync(dir, { recursive: true });
  for (const file of [json, join(dir, 'model-preview-coverage.md'), join(dir, 'job-summary.md')]) rmSync(file, { force: true });
  let report;
  try { report = checkModelPreviews(root, sourceSha); }
  catch (error) {
    report = { format, sourceSha, scope: 'Current owned catalogue', summary: null, errors: [reason(error)], rows: [] };
  }
  writeFileSync(json, JSON.stringify(report, null, 2) + '\n');
  writeFileSync(join(dir, 'model-preview-coverage.md'), modelPreviewMarkdown(report));
  writeFileSync(join(dir, 'job-summary.md'), modelPreviewMarkdown(report, 200));
  console.log(report.summary ?? report.errors);
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(reason(error)); process.exitCode = 1; }
}
