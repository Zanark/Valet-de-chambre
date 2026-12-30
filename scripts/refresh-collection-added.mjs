import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import { readOwnedInventory } from './read-owned-inventory.mjs';

const repository = 'Zanark/Valet-de-chambre';
const historyUrl = `https://github.com/${repository}/deployments/github-pages`;
const publicSite = 'https://zanark.github.io/Valet-de-chambre/';
const pinnedWorkflow = '.github/workflows/deploy-qualified.yml';
const clothingWorkflow = '.github/workflows/onboard-garment.yml';
// The successful recovery reused an earlier run's frozen artifact, not its own checkout.
// docs/releases/actions-deep-black-oversized-tee.json
const recoveredClothingRuns = new Map([['50854523882', '50850602903']]);
const shaPattern = /^[a-f0-9]{40}$/;
const workflowRunUrl = new RegExp(`^https://github\\.com/${repository}/actions/runs/([1-9]\\d*)(?:/job/[1-9]\\d*)?$`);
const compareIds = (a, b) => a.localeCompare(b, 'en');
const evidence = 'First successful GitHub Pages deployment containing the owned inventory record; never file timestamps, purchases, requests or review dates.';
const maxPages = 40;

export function artifactSource({ runId, triggerSha }, { clothingRuns, pinnedRuns, publishers, recoveryRuns, readPin }) {
  if (!shaPattern.test(triggerSha ?? '')) throw new Error('Pages deployment has no exact trigger SHA.');
  const clothing = clothingRuns.get(runId);
  if (clothing) {
    const originalRun = recoveryRuns.get(runId) ?? runId;
    const originalHead = clothingRuns.get(originalRun);
    const publication = publishers.get(originalRun);
    if (clothing !== triggerSha || !originalHead || !shaPattern.test(publication?.sha ?? '') || publication.parent !== originalHead) {
      throw new Error(`Clothing run ${runId} is not bound to a unique published artifact source.`);
    }
    return publication.sha;
  }
  const pinned = pinnedRuns.get(runId);
  if (pinned) {
    if (pinned !== triggerSha) throw new Error(`Pinned run ${runId} does not match its trigger SHA.`);
    const source = readPin(triggerSha);
    if (!shaPattern.test(source ?? '')) throw new Error(`Pinned run ${runId} has no exact artifact source.`);
    return source;
  }
  // Website, Snapshot and publishing-mode Reviewed all build their trigger source.
  return triggerSha;
}

export function firstLiveDates(ownedIds, deployments, { resolveSource, inventoryAt }) {
  const wanted = new Set(ownedIds);
  const successes = [];
  const skipped = [];
  for (const deployment of deployments) {
    // An older success could be missing from a truncated status history.
    if (deployment.statuses.pageInfo.hasNextPage) {
      skipped.push({ deploymentId: deployment.databaseId, reason: 'Deployment status history is incomplete.' });
      continue;
    }
    for (const status of deployment.statuses.nodes.filter(status => status.state === 'SUCCESS')) {
      const time = Date.parse(status.createdAt);
      const runId = status.logUrl?.match(workflowRunUrl)?.[1];
      if (status.environmentUrl !== publicSite || !runId || !Number.isFinite(time)) {
        skipped.push({ deploymentId: deployment.databaseId, reason: 'Successful deployment has no exact public Pages/Actions evidence.' });
        continue;
      }
      successes.push({ deploymentId: deployment.databaseId, triggerSha: deployment.commit?.oid, runId, time, addedAt: status.createdAt });
    }
  }
  // A rerun can succeed after a newer deployment was created; creation order is not publication order.
  successes.sort((a, b) => a.time - b.time || a.deploymentId - b.deploymentId);
  const garments = new Map();
  for (const success of successes) {
    if (garments.size === wanted.size) break;
    let sourceCommit;
    try {
      sourceCommit = resolveSource(success);
      for (const id of inventoryAt(sourceCommit)) {
        if (!wanted.has(id) || garments.has(id)) continue;
        garments.set(id, { addedAt: success.addedAt, sourceCommit,
          deploymentUrl: `${historyUrl}/${success.deploymentId}` });
      }
    } catch (error) {
      skipped.push({ deploymentId: success.deploymentId, sourceCommit: sourceCommit ?? success.triggerSha, reason: error.message });
    }
  }
  const unknownGarmentIds = [...wanted].filter(id => !garments.has(id)).sort(compareIds);
  return { garments: Object.fromEntries([...garments].sort(([a], [b]) => compareIds(a, b))), unknownGarmentIds, skipped };
}

export function assertRefreshSafe(previous, result, ownedIds) {
  if (result.skipped.length) throw new Error('Refusing to replace dates: incomplete historical evidence could conceal an earlier publication.');
  const owned = new Set(ownedIds);
  for (const [id, old] of Object.entries(previous.garments)) {
    if (!owned.has(id)) continue;
    const current = result.garments[id];
    if (!(Date.parse(current?.addedAt) <= Date.parse(old.addedAt))) {
      throw new Error(`Refusing to erase or advance the recorded first-live date for ${id}. Review any conflicting evidence explicitly.`);
    }
  }
}

export function needsBuildDateRefresh(previous, ownedIds) {
  const unknown = new Set(previous.unknownGarmentIds);
  return ownedIds.some(id => !Object.hasOwn(previous.garments, id) && !unknown.has(id));
}

export function buildDateEvidence(previous, result, ownedIds) {
  assertRefreshSafe(previous, result, ownedIds);
  const previouslyUnknown = new Set(previous.unknownGarmentIds);
  return {
    schemaVersion: 1, evidence,
    // Undeployed IDs stay pending. Only explicitly audited unknowns remain unknown.
    unknownGarmentIds: result.unknownGarmentIds.filter(id => previouslyUnknown.has(id)),
    garments: result.garments,
  };
}

function historicalInventory(git) {
  const sourceCache = new Map();
  const snapshots = [];
  const sources = new Map();
  return sha => {
    if (sourceCache.has(sha)) return sourceCache.get(sha);
    const files = new Map(git('ls-tree', '-r', sha, '--', 'src').split('\n').flatMap(line => {
      const match = line.match(/^\d+ blob ([a-f0-9]+)\t(src\/.+\.(?:ts|json))$/);
      return match ? [[match[2], match[1]]] : [];
    }));
    const unchanged = snapshots.find(({ dependencies }) => [...dependencies].every(([path, blob]) => files.get(path) === blob));
    if (unchanged) {
      sourceCache.set(sha, unchanged.ids);
      return unchanged.ids;
    }
    const modules = new Map();
    const dependencies = new Map();
    function load(path) {
      if (modules.has(path)) return modules.get(path).exports;
      const blob = files.get(path);
      if (!blob) throw new Error(`Missing trusted source ${sha}:${path}`);
      dependencies.set(path, blob);
      if (!sources.has(blob)) sources.set(blob, { text: git('cat-file', 'blob', blob) });
      const source = sources.get(blob);
      const module = { exports: {} };
      modules.set(path, module);
      if (path.endsWith('.json')) {
        module.exports = JSON.parse(source.text);
        return module.exports;
      }
      if (!path.endsWith('.ts')) throw new Error(`Unexpected inventory dependency ${path}`);
      source.compiled ??= compileFunction(ts.transpileModule(source.text.replace(/\bimport\.meta\.env\.BASE_URL\b/g, '"/Valet-de-chambre/"'), {
        fileName: path,
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
      }).outputText, ['exports', 'require', 'module'], { filename: `${sha}:${path}` });
      const require = specifier => {
        if (!specifier.startsWith('.')) throw new Error(`External dependency in historical inventory: ${specifier}`);
        const target = posix.normalize(posix.join(posix.dirname(path), specifier));
        if (!target.startsWith('src/')) throw new Error('Historical inventory escaped src.');
        dependencies.set(target, files.get(target));
        return load(files.has(target) ? target : `${target}.ts`);
      };
      source.compiled(module.exports, require, module);
      return module.exports;
    }
    const wardrobe = load('src/wardrobe.ts').wardrobe;
    if (!Array.isArray(wardrobe) || !wardrobe.length) throw new Error(`No owned wardrobe at ${sha}`);
    const ids = wardrobe.map(garment => garment.id);
    if (new Set(ids).size !== ids.length || ids.some(id => typeof id !== 'string' || !id)) {
      throw new Error(`Invalid owned garment identities at ${sha}`);
    }
    sourceCache.set(sha, ids);
    snapshots.push({ ids, dependencies });
    return ids;
  };
}

function main(args, root) {
  if (args.length === 1 && args[0] === '--help') {
    console.log('Through the Zanark credential runner: node scripts\\refresh-collection-added.mjs [--write]. --prepare-build refreshes the build checkout and publishes its exact evidence for browser qualification.');
    return;
  }
  if (args.length > 1 || args.some(argument => !['--write', '--prepare-build'].includes(argument))) {
    throw new Error('Only --write, --prepare-build or --help is supported.');
  }
  const write = args.includes('--write');
  const build = args.includes('--prepare-build');
  const run = (program, ...args) => execFileSync(program, args, {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true, timeout: 60_000,
  }).trim();
  const git = (...args) => run('git', ...args);
  const origin = `https://github.com/${repository}`;
  if (![origin, `${origin}.git`].includes(git('remote', 'get-url', 'origin'))) {
    throw new Error('Run only in a Zanark/Valet-de-chambre checkout.');
  }
  const ownedIds = readOwnedInventory(root).map(garment => garment.id);
  const previous = JSON.parse(readFileSync('src/collection-added.json', 'utf8'));
  const store = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  const snapshot = 'public/collection-added.json';
  if (build && !needsBuildDateRefresh(previous, ownedIds)) {
    store(snapshot, previous);
    console.log('Collection publication evidence already classifies the owned inventory; no history query needed.');
    return;
  }
  if (build && git('rev-parse', '--is-shallow-repository') === 'true') {
    git('fetch', '--unshallow', '--no-tags', 'origin');
  }
  if (git('rev-parse', '--is-shallow-repository') !== 'false') throw new Error('Complete Git history is required for a date audit.');

  const gh = (...args) => JSON.parse(run('gh', ...args));
  function workflowRuns(path) {
    const name = path.split('/').at(-1);
    const runs = new Map();
    for (let page = 1; page <= maxPages; page++) {
      const feed = gh('api', `repos/${repository}/actions/workflows/${name}/runs?per_page=100&page=${page}`,
        '--jq', '{total_count,runs:[.workflow_runs[]|{id,head_sha}]}');
      for (const entry of feed.runs) {
        if (!Number.isSafeInteger(entry.id) || !shaPattern.test(entry.head_sha ?? '')) throw new Error(`Invalid run metadata for ${name}.`);
        const id = String(entry.id);
        if (runs.has(id)) throw new Error(`Workflow ${name} pagination changed; retry against a stable snapshot.`);
        runs.set(id, entry.head_sha);
      }
      if (feed.runs.length < 100 || runs.size >= feed.total_count) {
        if (runs.size === feed.total_count) return runs;
        break;
      }
    }
    throw new Error(`Workflow ${name} pagination did not yield its complete bounded history.`);
  }
  const publishers = new Map();
  for (const record of git('log', 'HEAD', '--format=%H%x1f%P%x1f%(trailers:key=Onboarding-Run,valueonly,separator=%x2C)', '--grep=^Onboarding-Run:').split('\n')) {
    if (!record) continue;
    const [sha, parent, url] = record.trimEnd().split('\x1f');
    const runId = url?.match(workflowRunUrl)?.[1];
    if (!runId || !shaPattern.test(parent) || publishers.has(runId)) throw new Error(`Invalid or ambiguous Clothing publication trailer on ${sha}.`);
    publishers.set(runId, { sha, parent });
  }
  const clothingRuns = workflowRuns(clothingWorkflow);
  const pinnedRuns = workflowRuns(pinnedWorkflow);
  const deployments = [];
  const deploymentIds = new Set();
  let cursor;
  for (let page = 1; page <= maxPages; page++) {
    const query = `query($cursor:String) { repository(owner:"Zanark",name:"Valet-de-chambre") {
      deployments(first:100,after:$cursor,orderBy:{field:CREATED_AT,direction:ASC},environments:["github-pages"]) {
        totalCount nodes { databaseId commit { oid } statuses(first:20) {
          nodes { state createdAt logUrl environmentUrl } pageInfo { hasNextPage }
        } } pageInfo { endCursor hasNextPage }
      } } }`;
    const params = ['api', 'graphql', '-f', `query=${query}`];
    if (cursor) params.push('-f', `cursor=${cursor}`);
    const response = gh(...params);
    if (response.errors) throw new Error(JSON.stringify(response.errors));
    const connection = response.data.repository.deployments;
    for (const deployment of connection.nodes) {
      if (!Number.isSafeInteger(deployment.databaseId) || deploymentIds.has(deployment.databaseId)) throw new Error('Invalid or duplicate Pages deployment ID.');
      deploymentIds.add(deployment.databaseId);
      deployments.push(deployment);
    }
    if (!connection.pageInfo.hasNextPage) {
      if (deployments.length !== connection.totalCount) throw new Error('Incomplete Pages deployment history.');
      break;
    }
    if (page === maxPages || !connection.pageInfo.endCursor || connection.pageInfo.endCursor === cursor) {
      throw new Error('Deployment pagination did not yield its complete bounded history.');
    }
    cursor = connection.pageInfo.endCursor;
  }
  const resolveSource = success => artifactSource(success, { clothingRuns, pinnedRuns, publishers, recoveryRuns: recoveredClothingRuns,
    readPin: trigger => git('show', `${trigger}:${pinnedWorkflow}`).match(/^\s+ref:\s*([a-f0-9]{40})\s*$/m)?.[1] });
  const result = firstLiveDates(ownedIds, deployments, { resolveSource, inventoryAt: historicalInventory(git) });
  const { garments, unknownGarmentIds, skipped } = result;
  let wroteSource = false;
  let blocked = null;
  if (write || build) {
    try {
      const next = build ? buildDateEvidence(previous, result, ownedIds) : { schemaVersion: 1, evidence, unknownGarmentIds, garments };
      if (!build) assertRefreshSafe(previous, result, ownedIds);
      store('src/collection-added.json', next);
      if (build) store(snapshot, next);
      wroteSource = true;
    } catch (error) {
      blocked = error;
    }
  }
  const receipt = { collectedAt: new Date().toISOString(), source: git('rev-parse', 'HEAD'),
    wroteSource, deploymentsRead: deployments.length, resolved: Object.keys(garments).length, total: ownedIds.length,
    missing: unknownGarmentIds, skipped };
  mkdirSync('.local', { recursive: true });
  writeFileSync('.local/collection-publication-dates-receipt.json', `${JSON.stringify({ ...receipt, garments }, null, 2)}\n`);
  console.log(JSON.stringify(receipt));
  if (blocked) throw blocked;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2), process.cwd());
