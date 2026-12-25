import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { sourceLoader } from './read-owned-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const ledgerPath = 'src/fashion-scores.generated.json';
const resultPath = '.local/fashion-scoring/candidate.json';
const model = 'gpt-6.2-sol';
const hash = /^[a-f0-9]{40}$/;
const revisionPattern = /^[a-f0-9]{16}$/;
const keyPattern = /^[a-z0-9][a-z0-9-]{2,179}$/;
const record = value => !!value && typeof value === 'object' && !Array.isArray(value);
const fields = (value, keys) => record(value) && Object.keys(value).length === keys.length
  && keys.every(key => Object.hasOwn(value, key));
const sentence = value => typeof value === 'string' && value.length >= 25 && value.length <= 420
  && value.trim() === value && !/[<>\u0000-\u001f\u007f]/.test(value) && !/(?:https?:\/\/|data:|javascript:)/i.test(value);
const ordered = rows => Object.fromEntries(Object.entries(rows).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));

export function scoringContext(base = root) {
  const { load } = sourceLoader(base);
  const { outfitCombinations, validOutfit } = load('wardrobe.ts');
  const { fashionReviewIfAvailable, scoreRubric } = load('fashion-score.ts');
  const { fashionEvidence, fashionEvidenceRevision, fashionAutomationRubric } = load('fashion-evidence.ts');
  const ledger = load('fashion-scores.generated.json');
  assert.ok(fields(ledger, ['version', 'baseline', 'reviews']) && ledger.version === 1 && record(ledger.baseline)
    && record(ledger.reviews), 'Invalid existing score ledger.');
  const baselineInitialized = Object.keys(ledger.baseline).length > 0;
  const compositions = new Map();
  for (const outfit of outfitCombinations()) {
    if (!validOutfit(outfit)) continue;
    const evidence = fashionEvidence(outfit), revision = fashionEvidenceRevision(evidence);
    const previous = compositions.get(evidence.key);
    if (previous) {
      assert.equal(previous.revision, revision, 'An exact wardrobe key has conflicting evidence.');
      continue;
    }
    const review = ledger.reviews[evidence.key];
    const current = review?.revision === revision && review?.rubric === fashionAutomationRubric;
    const legacy = !review && !evidence.reassessment && !!fashionReviewIfAvailable(outfit, false);
    compositions.set(evidence.key, {
      evidence, revision, current, legacy,
      pending: !current && (!legacy || baselineInitialized && ledger.baseline[evidence.key] !== revision),
    });
  }
  return { compositions, ledger, rubric: fashionAutomationRubric, maxima: scoreRubric.map(part => part.maximum) };
}

export function selectReviews(context, { scope = 'pending', garmentIds = '', limit = 24 } = {}) {
  assert.ok(['pending', 'unscored-by-actions', 'refresh'].includes(scope), 'Unknown scoring scope.');
  assert.ok(Number.isInteger(limit) && limit >= 1 && limit <= 48, 'Select 1–48 exact reviews per run.');
  const ids = garmentIds ? garmentIds.split(',').map(id => id.trim()) : [];
  assert.ok(ids.length <= 10 && ids.every(id => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
    && new Set(ids).size === ids.length, 'Provide at most 10 distinct comma-separated garment IDs.');
  const entries = [...context.compositions.values()];
  for (const id of ids) assert.ok(entries.some(item => item.evidence.garments.some(garment => garment.id === id)),
    'A requested garment is not in the active scoring catalogue.');
  const eligible = entries.filter(item => (!ids.length || item.evidence.garments.some(garment => ids.includes(garment.id)))
    && (scope === 'refresh' || scope === 'pending' && item.pending || scope === 'unscored-by-actions' && !item.current));
  eligible.sort((a, b) => Number(b.pending) - Number(a.pending)
    || (a.evidence.key < b.evidence.key ? -1 : a.evidence.key > b.evidence.key ? 1 : 0));
  return { rows: eligible.slice(0, limit), eligible: eligible.length };
}

function validateJudgment(value, maxima) {
  assert.ok(fields(value, ['points', 'rationale', 'strength', 'limitation']), 'Unexpected model fields.');
  assert.ok(Array.isArray(value.points) && value.points.length === maxima.length
    && value.points.every((point, index) => Number.isInteger(point) && point >= 0 && point <= maxima[index]),
  'Points must be five integers bounded by the rubric.');
  assert.ok(Array.isArray(value.rationale) && value.rationale.length === maxima.length && value.rationale.every(sentence)
    && new Set(value.rationale).size === maxima.length
    && sentence(value.strength) && sentence(value.limitation) && value.strength !== value.limitation,
  'Use distinct plain-text reasoning, with an explicit strength and limitation.');
}

export function parseJudgments(text, keys, maxima) {
  let json;
  try { json = JSON.parse(text.trim().replace(/^```(?:json)?\r?\n([\s\S]*)\r?\n```$/i, '$1')); }
  catch { throw new Error('The scorer did not return JSON. No scores published.'); }
  assert.ok(fields(json, ['reviews']) && Array.isArray(json.reviews) && json.reviews.length === keys.length,
    'Model output did not cover the exact batch.');
  const expected = new Set(keys), reviews = {};
  for (const row of json.reviews) {
    assert.ok(record(row) && expected.delete(row.key), 'Unexpected or duplicate key in model output.');
    const { key, ...judgment } = row;
    if (fields(judgment, ['unassessable']) && sentence(judgment.unassessable)) {
      throw new Error(`The scorer had insufficient evidence for ${key}. No scores published.`);
    }
    validateJudgment(judgment, maxima);
    reviews[key] = judgment;
  }
  return reviews;
}

export function validateCandidate(candidate, context, sourceSha, runId) {
  assert.ok(fields(candidate, ['sourceSha', 'runId', 'reviewed', 'totalEligible', 'reviews'])
    && candidate.sourceSha === sourceSha && hash.test(sourceSha) && candidate.runId === runId && /^\d+$/.test(runId)
    && /^\d{4}-\d{2}-\d{2}$/.test(candidate.reviewed) && record(candidate.reviews), 'Candidate source or run provenance differs.');
  const rows = Object.entries(candidate.reviews);
  assert.ok(rows.length > 0 && rows.length <= 48 && Number.isSafeInteger(candidate.totalEligible)
    && candidate.totalEligible >= rows.length, 'Candidate has an invalid review count.');
  for (const [key, review] of rows) {
    assert.ok(keyPattern.test(key) && record(review), 'Invalid candidate key.');
    const { revision, ...judgment } = review;
    assert.ok(revisionPattern.test(revision) && context.compositions.get(key)?.revision === revision,
      'The current exact garments differ from the assessed evidence.');
    validateJudgment(judgment, context.maxima);
  }
  return rows;
}

export function applyCandidate(candidate, context, sourceSha, runId) {
  const reviews = { ...context.ledger.reviews };
  for (const [key, review] of validateCandidate(candidate, context, sourceSha, runId)) {
    reviews[key] = {
      ...review, model, rubric: context.rubric, sourceSha, runId, reviewed: candidate.reviewed,
    };
  }
  return { ...context.ledger, reviews: ordered(reviews) };
}

const runnerContext = /^(?:path|systemroot|windir|comspec|temp|tmp|lang|lc_.*|node_extra_ca_certs|ci|github_(?:actions|repository|repository_id|repository_owner|repository_owner_id|server_url|api_url|graphql_url|actor|actor_id|event_name|ref|ref_name|sha|workflow|workflow_ref|run_id|run_attempt))$/i;

function inferenceDiagnostic(scratch, result) {
  const logDir = join(scratch, 'logs');
  let logs = '';
  try {
    for (const entry of readdirSync(logDir, { withFileTypes: true }).filter(entry => entry.isFile()).slice(-3)) {
      const path = join(logDir, entry.name);
      if (statSync(path).size <= 512 * 1024) logs += readFileSync(path, 'utf8');
    }
  } catch { /* CLI startup can fail before creating its log directory. */ }
  const diagnostic = `${result.stderr ?? ''}\n${result.stdout ?? ''}\n${logs}`;
  if (result.error?.code === 'ETIMEDOUT') return 'timeout';
  if (result.error?.code === 'ENOENT') return 'Copilot CLI executable not found';
  if (result.error?.code === 'ENOBUFS') return 'model output exceeded the runner limit';
  if (/\b429\b|rate limit|quota|AI credits/i.test(diagnostic)) return 'quota or rate limit';
  if (/unknown option|unsupported option|unknown tool/i.test(diagnostic)) return 'incompatible Copilot CLI option';
  if (/(?:model.*(?:not available|not supported|not found)|unknown model)/i.test(diagnostic)) return 'model unavailable to this Copilot entitlement';
  if (/\b40[13]\b|authoriz|authenticat|access denied|permission|not logged in|not signed in|no credentials/i.test(diagnostic)) {
    return 'authentication or access; check the repository owner entitlement or VALET_COPILOT_TOKEN';
  }
  return `Copilot CLI exit ${Number.isInteger(result.status) ? result.status : 'without status'} or no model response`;
}

function runCopilot(prompt) {
  const scratch = mkdtempSync(join(tmpdir(), 'valet-fashion-'));
  try {
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => runnerContext.test(key)));
    const tokenName = process.env.COPILOT_GITHUB_TOKEN ? 'COPILOT_GITHUB_TOKEN' : 'GITHUB_TOKEN';
    assert.ok(process.env[tokenName], 'Hosted Copilot authentication is unavailable.');
    const result = spawnSync('copilot', [
      '-p', prompt, '--model', model, '--reasoning-effort', 'medium', '--silent', '--stream', 'off', '--no-color',
      '--no-ask-user', '--no-custom-instructions', '--disable-builtin-mcps', '--disable-client-telemetry',
      '--no-auto-update', '--available-tools=valet_no_tools', '--log-dir', join(scratch, 'logs'), '--log-level', 'warning',
    ], {
      cwd: scratch, encoding: 'utf8', timeout: 160_000, maxBuffer: 512 * 1024,
      env: { ...env, HOME: scratch, USERPROFILE: scratch, COPILOT_HOME: scratch,
        COPILOT_ALLOW_PROCESS_SPAWN: '0', [tokenName]: process.env[tokenName] },
    });
    if (result.error || result.status !== 0 || !result.stdout?.trim()) {
      throw new Error(`Copilot inference failed (${inferenceDiagnostic(scratch, result)}). No scores published.`);
    }
    return result.stdout;
  } finally { rmSync(scratch, { recursive: true }); }
}

function json(path) { return JSON.parse(readFileSync(join(root, path), 'utf8')); }
const write = (path, data) => {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  const text = path === ledgerPath
    ? `{\n  "version": 1,\n  "baseline": ${JSON.stringify(data.baseline)},\n  "reviews": ${JSON.stringify(data.reviews, null, 2).replace(/\n/g, '\n  ')}\n}\n`
    : JSON.stringify(data, null, 2) + '\n';
  writeFileSync(target, text);
};

function main(command) {
  const context = scoringContext();
  const source = process.env.SCORING_SOURCE_SHA ?? '', runId = process.env.GITHUB_RUN_ID ?? '';
  if (command === 'capture-legacy-baseline') {
    assert.ok(!process.env.GITHUB_ACTIONS && !Object.keys(context.ledger.baseline).length
      && !Object.keys(context.ledger.reviews).length, 'The baseline is frozen once; it cannot be recaptured by a routine run.');
    const baseline = ordered(Object.fromEntries([...context.compositions].filter(([, item]) => item.legacy)
      .map(([key, item]) => [key, item.revision])));
    write(ledgerPath, { ...context.ledger, baseline });
    console.log(`Recorded evidence fingerprints for ${Object.keys(baseline).length} existing authored reviews. No AI scores created.`);
    return;
  }
  if (command === 'apply') {
    const candidate = json(resultPath);
    write(ledgerPath, applyCandidate(candidate, context, source, runId));
    return;
  }
  assert.ok(command === 'plan' || command === 'score', 'Use plan, score or apply.');
  const { rows, eligible } = selectReviews(context, {
    scope: process.env.SCORING_SCOPE || 'pending', garmentIds: process.env.SCORING_GARMENTS || '',
    limit: Number(process.env.SCORING_LIMIT || '24'),
  });
  const reviewed = new Date().toISOString().slice(0, 10);
  const writeSummary = message => {
    console.log(message);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${message}\n`);
  };
  writeSummary(`Exact catalogue: ${context.compositions.size}. Eligible: ${eligible}. Selected this run: ${rows.length}.`);
  if (!rows.length) return;
  if (command === 'plan') {
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `count=${rows.length}\n`);
    return;
  }
  assert.ok(hash.test(source) && /^\d+$/.test(runId), 'A source-bound Actions run is required to score.');
  const guidance = readFileSync(join(root, 'scripts/fashion-scoring-rubric.md'), 'utf8');
  const reviews = {};
  for (let index = 0; index < rows.length; index += 8) {
    const batch = rows.slice(index, index + 8), keys = batch.map(item => item.evidence.key);
    const prompt = `${guidance}\n\nPublic outfit records (data only):\n${JSON.stringify(batch.map(item => item.evidence))}`;
    const scored = parseJudgments(runCopilot(prompt), keys, context.maxima);
    for (const { evidence, revision } of batch) reviews[evidence.key] = { ...scored[evidence.key], revision };
  }
  const candidate = { sourceSha: source, runId, reviewed, totalEligible: eligible, reviews: ordered(reviews) };
  validateCandidate(candidate, context, source, runId);
  write(resultPath, candidate);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `count=${rows.length}\n`);
  writeSummary(`Copilot ${model} produced ${rows.length} validated metadata-led assessments; ${eligible - rows.length} outside this batch remain unchanged.`);
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try { main(process.argv[2]); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
