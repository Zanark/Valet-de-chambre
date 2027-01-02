import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { configCompiler } from '../scripts/sync-website-config.mjs';
import { applyCandidate, createCopilotScorer, parseJudgments, scoringContext, selectReviews } from '../scripts/score-fashion.mjs';
import { sourceLoader } from '../scripts/read-owned-inventory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const compiler = configCompiler(root);
const context = scoringContext(root);
const outfit = { topId: 'sand-tee', bottomId: 'black-cargos' };
const key = 'sand-tee--black-cargos';
const judgment = {
  points: [23, 16, 16, 10, 12],
  rationale: [
    'Warm sand adds a clear accent above neutral black.',
    'The lighter torso leads while dark pockets remain subdued.',
    'A tucked oversized crew makes the utility waist visible.',
    'Smooth upper cloth leaves room for the denim pocket detail.',
    'A restrained two-colour palette supports casual utility styling.',
  ],
  strength: 'The light sand upper field holds the focal point.',
  limitation: 'Actual waist bulk from the tuck is unknown.',
};
const cliResult = (events, result = {}) => ({
  status: 0, stdout: events.map(event => JSON.stringify(event)).join('\n'), ...result,
});
const cliReply = (content, model) => ({ type: 'assistant.message', data: { content, model } });
const unavailable = { type: 'session.error', data: { errorType: 'query', errorCode: 'model_not_supported' } };

test('config projection keeps exact prices and product links without copying other collections', () => {
  const saved = [{ ...outfit, id: key }];
  const spending = { 'sand-tee': { amountInr: 99, shoppingUrl: 'https://example.invalid/receipt?size=L#details' } };
  const ratings = { [key]: 3 };
  const raw = {
    format: 'valet-preference-handoff', version: 1, storageWarnings: [],
    preferences: { theme: 'dark', saved },
    privateTools: { version: 1, garmentSpending: spending, photos: { 'garment:sand-tee': 'private' }, ratings, combinationRatings: {} },
    session: { note: 'private' },
  };
  const product = { 'sand-tee': { amountInr: 99, shoppingUrl: 'https://example.invalid/product/sand-tee' } };
  assert.throws(() => compiler.project(raw), /public HTTPS product links/);
  raw.privateTools.garmentSpending = product;
  assert.deepEqual(compiler.project(raw), product);
  assert.deepEqual(compiler.project({ format: 'valet-private-tools', version: 1, data: raw.privateTools }), product);
  const spendingExport = { format: 'valet-spending-export', version: 1, garmentSpending: product };
  assert.deepEqual(compiler.project(spendingExport), product);
  assert.throws(() => compiler.verify(spendingExport), /never a browser export/);
  assert.throws(() => compiler.project({ ...spendingExport, garmentSpending: spending }), /public HTTPS product links/);
  assert.deepEqual(compiler.verify({ format: 'valet-garment-spending', version: 1, garmentSpending: product }), product);
  assert.throws(() => compiler.verify(raw), /never a browser export/);
  assert.throws(() => compiler.project({ ...raw, privateTools: { ...raw.privateTools, garmentSpending: {
    'sand-tee': { shoppingUrl: 'https://example.invalid/orders/secret' },
  } } }), /public HTTPS product links/);
});

test('spending-only sync patches current tagged garments and ignores stale inventory, saved looks and ratings', () => {
  const prior = { 'sand-tee': { amountInr: 25, shoppingUrl: 'https://example.invalid/keep' },
    'white-tee': { amountInr: 50 } };
  const incoming = { format: 'valet-private-tools', version: 1, data: { version: 1,
    ratings: { 'no-longer-a-key': 5 }, garmentSpending: { 'sand-tee': { amountInr: 0 }, 'old-unowned-piece': { amountInr: 75 } } } };
  assert.deepEqual(compiler.project(incoming), { 'sand-tee': { amountInr: 0 } });
  assert.deepEqual(compiler.merge(prior, compiler.project(incoming)).spending,
    { ...prior, 'sand-tee': { ...prior['sand-tee'], amountInr: 0 } });
});

test('scoring scope derives active exact keys and binds palette, hem and ordered pieces to the reviewed evidence', () => {
  const { rows, eligible } = selectReviews(context, { scope: 'refresh', garmentIds: 'navy-half-sleeve', limit: 3 });
  assert.equal(rows.length, 3);
  assert.ok(eligible > rows.length);
  assert.ok(rows.every(row => row.evidence.garments.some(garment => garment.id === 'navy-half-sleeve')));
  assert.equal(new Set(rows.map(row => row.evidence.key)).size, 3);
  assert.ok([...context.compositions.values()].some(row =>
    row.evidence.garments.map(item => item.id).join() === 'white-tee,navy-half-sleeve,black-cargos'));
  const wanted = selectReviews(context, { scope: 'pending', garmentIds: 'light-green-sweatshirt', limit: 1 });
  // A hosted score publish can legitimately have cleared this request by the time the test runs.
  const needsReview = [...context.compositions.values()].filter(row => row.evidence.reassessment && row.pending);
  assert.equal(wanted.eligible, needsReview.length);
  const { load } = sourceLoader(root);
  const { fashionEvidence, fashionEvidenceRevision } = load('fashion-evidence.ts');
  const exact = context.compositions.get(key);
  const evidence = fashionEvidence(outfit);
  assert.deepEqual(evidence.garments.map(g => g.role), ['top', 'bottom']);
  assert.equal(exact.revision, fashionEvidenceRevision(evidence));
  assert.notEqual(exact.revision, fashionEvidenceRevision(fashionEvidence({ ...outfit, tuck: 'untucked' })));
  assert.notEqual(exact.revision, fashionEvidenceRevision({ ...evidence, garments: [{ ...evidence.garments[0], color: '#000000' }, evidence.garments[1]] }));
  assert.throws(() => selectReviews(context, { garmentIds: 'not-actually-owned' }), /active scoring catalogue/);
});

test('only the two exact graphic tee renames preserve assessment revisions', () => {
  const { load } = sourceLoader(root);
  const { fashionEvidence, fashionEvidenceRevision } = load('fashion-evidence.ts');
  const revisionFor = (evidence, topChange) => fashionEvidenceRevision({
    ...evidence, garments: [{ ...evidence.garments[0], ...topChange }, ...evidence.garments.slice(1)],
  });
  const other = fashionEvidence(outfit);
  for (const [topId, oldName, newName] of [
    ['chainsaw-white-graphic-tee', 'White Chainsaw graphic tee', 'White Chainsaw Man graphic tee'],
    ['green-red-lineart-graphic-tee', 'Black green / red line-art graphic tee', 'Berserk White outline and red text'],
  ]) {
    const evidence = fashionEvidence({ ...outfit, topId });
    const revision = fashionEvidenceRevision(evidence);
    assert.equal(revision, revisionFor(evidence, { name: oldName }), topId);
    assert.equal(evidence.garments[0].name, newName);
    assert.notEqual(revision, revisionFor(evidence, { color: '#000000' }));
    assert.notEqual(revision, revisionFor(evidence, { name: `${newName} (edited)` }));
    assert.notEqual(revisionFor(other, { name: oldName }), revisionFor(other, { name: newName }));
  }
});

test('partial, fabricated, malformed or stale scoring results cannot replace the ledger', () => {
  const { maxima } = context;
  const response = (rows) => JSON.stringify({ reviews: rows });
  const good = { key, ...judgment };
  assert.deepEqual(parseJudgments(response([good]), [key], maxima), { [key]: judgment });
  assert.throws(() => parseJudgments(response([good, good]), [key, 'white-tee--black-cargos'], maxima), /duplicate/);
  assert.throws(() => parseJudgments(response([{ ...good, points: [31, 16, 16, 10, 12] }]), [key], maxima), /bounded/);
  assert.throws(() => parseJudgments(response([{ ...good, strength: '<img src=x onerror=alert(1)>' }]), [key], maxima), /plain-text/);
  assert.throws(() => parseJudgments(response([{ ...good, personalRating: 5 }]), [key], maxima), /Unexpected model fields/);
  assert.throws(() => parseJudgments(response([{ key, unassessable: 'The supplied hem cannot be established.' }]), [key], maxima), /insufficient evidence/);
  const candidate = { sourceSha: 'a'.repeat(40), runId: '12345', reviewed: '2026-12-26', totalEligible: 1,
    reviews: { [key]: { ...judgment, revision: context.compositions.get(key).revision, route: 'auto', model: 'gpt-5.3-codex' } } };
  const next = applyCandidate(candidate, context, candidate.sourceSha, candidate.runId);
  assert.deepEqual(next.baseline, context.ledger.baseline);
  assert.deepEqual(next.reviews[key].points, judgment.points);
  assert.equal(next.reviews[key].model, 'gpt-5.3-codex');
  const withModel = model => ({ ...candidate, reviews: { [key]: { ...candidate.reviews[key], model } } });
  assert.equal(applyCandidate(withModel(null), context, candidate.sourceSha, candidate.runId).reviews[key].model,
    'Auto (model not reported)');
  assert.throws(() => applyCandidate(withModel('auto'), context, candidate.sourceSha, candidate.runId), /reviewer provenance/);
  assert.equal(next.reviews[key].sourceSha, candidate.sourceSha);
  assert.equal(next.reviews[key].rubric, context.rubric);
  assert.throws(() => applyCandidate(candidate, context, 'b'.repeat(40), candidate.runId), /provenance/);
  assert.throws(() => applyCandidate({ ...candidate, reviews: { [key]: { ...candidate.reviews[key], revision: '0'.repeat(16) } } },
    context, candidate.sourceSha, candidate.runId), /garments differ/);
});

test('Copilot switches to Auto only once per run and attributes each batch to its own final response', () => {
  const calls = [], switches = [];
  const responses = [
    cliResult([cliReply('explicit batch', 'gpt-6.2-sol')]),
    cliResult([unavailable], { status: 1 }),
    cliResult([
      { type: 'session.start', data: { selectedModel: 'auto' } },
      cliReply('', 'claude-haiku-5.5'),
      cliReply('routed batch', 'gpt-5.3-codex'),
    ]),
    cliResult([
      { type: 'session.start', data: { selectedModel: 'claude-haiku-5.5' } },
      cliReply('unattributed batch', 'auto'),
      { type: 'session.shutdown', data: { currentModel: 'gpt-6.2-sol' } },
    ]),
  ];
  const score = createCopilotScorer({
    primary: 'gpt-6.2-sol',
    invoke: (prompt, route) => (calls.push([prompt, route]), responses.shift()),
    onFallback: route => switches.push(route),
  });
  assert.deepEqual(score('first'), { text: 'explicit batch', route: 'gpt-6.2-sol', model: 'gpt-6.2-sol' });
  assert.deepEqual(score('second'), { text: 'routed batch', route: 'auto', model: 'gpt-5.3-codex' });
  assert.deepEqual(score('third'), { text: 'unattributed batch', route: 'auto', model: null });
  assert.deepEqual(calls, [['first', 'gpt-6.2-sol'], ['second', 'gpt-6.2-sol'], ['second', 'auto'], ['third', 'auto']]);
  assert.deepEqual(switches, ['gpt-6.2-sol']);
});

test('Copilot does not retry unrelated failures, partial replies, or a failed Auto attempt', () => {
  const cases = [
    [cliResult([], { status: 1, stderr: '403 permission denied' }), /authentication or access/],
    [cliResult([unavailable], { status: 1, stderr: '429 quota exceeded' }), /quota or rate limit/],
    [cliResult([unavailable], { error: { code: 'ETIMEDOUT' } }), /timeout/],
    [cliResult([unavailable, cliReply('partial answer', 'gpt-6.2-sol')]), /No scores published/],
    [cliResult([cliReply('reply', 'gpt-6.2-sol'), { type: 'result', exitCode: 1 }]), /No scores published/],
    [cliResult([cliReply('reply', 'gpt-6.2-sol'), { type: 'tool.execution_start' }]), /unexpected model tool use/],
    [cliResult([], { stdout: '{malformed' }), /malformed Copilot JSONL/],
  ];
  for (const [result, reason] of cases) {
    const routes = [];
    const score = createCopilotScorer({ invoke: (_, route) => (routes.push(route), result) });
    assert.throws(() => score('public facts'), reason);
    assert.deepEqual(routes, ['gpt-6.2-sol']);
  }
  const routes = [];
  const score = createCopilotScorer({ invoke: (_, route) => (routes.push(route), cliResult([], {
    status: 1, logs: `Model "${route}" is not available.`,
  })) });
  assert.throws(() => score('public facts'), /auto: model unavailable.*No scores published/);
  assert.deepEqual(routes, ['gpt-6.2-sol', 'auto']);
});
