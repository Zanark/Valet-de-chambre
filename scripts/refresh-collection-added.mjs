import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { compileFunction } from 'node:vm';
import ts from 'typescript';
import { readOwnedInventory } from './read-owned-inventory.mjs';

const root = process.cwd();
if (process.argv.includes('--help')) {
  console.log('Through the Zanark credential runner: node scripts\\refresh-collection-added.mjs [--write]. Reads public Pages deployment evidence; --write updates src\\collection-added.json. No deploy or image generation.');
  process.exit(0);
}
if (process.argv.slice(2).some(argument => argument !== '--write')) throw new Error('Only --write or --help is supported.');
const write = process.argv.includes('--write');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trim();
if (git('remote', 'get-url', 'origin') !== 'https://github.com/Zanark/Valet-de-chambre.git') {
  throw new Error('Run only in the verified Zanark/Valet-de-chambre checkout.');
}
const gh = (...args) => JSON.parse(execFileSync('gh', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }));
const current = readOwnedInventory(root);
const wanted = new Set(current.map(garment => garment.id));
const publications = new Map();
const qualified = gh('api', 'repos/Zanark/Valet-de-chambre/actions/workflows/deploy-qualified.yml/runs?status=success&per_page=100',
  '--jq', '{total_count,runs:[.workflow_runs[]|{id,head_sha}]}');
if (qualified.total_count > 100) throw new Error('Qualified-run pagination needs an explicit extension.');
const qualifiedRuns = new Set(qualified.runs.map(run => String(run.id)));
for (const record of git('log', '--all', '--format=%H%x1f%P%x1f%B%x1e').split('\x1e')) {
  const [sha, parents, message] = record.trim().split('\x1f');
  if (!sha || !message?.includes('Onboarding-Run:')) continue;
  const run = message.match(/Onboarding-Run: https:\/\/github\.com\/Zanark\/Valet-de-chambre\/actions\/runs\/(\d+)/)?.[1];
  if (run) publications.set(run, { sha, parent: parents.split(' ')[0] });
}
const deployments = [];
let cursor;
for (let page = 0; page < 5; page++) {
  const query = `query($cursor:String) { repository(owner:"Zanark",name:"Valet-de-chambre") {
    deployments(first:100,after:$cursor,orderBy:{field:CREATED_AT,direction:ASC},environments:["github-pages"]) {
      nodes { databaseId commit { oid } statuses(first:10) { nodes { state createdAt logUrl } } }
      pageInfo { endCursor hasNextPage }
    } } }`;
  const args = ['api', 'graphql', '-f', `query=${query}`];
  if (cursor) args.push('-f', `cursor=${cursor}`);
  const response = gh(...args);
  if (response.errors) throw new Error(JSON.stringify(response.errors));
  const connection = response.data.repository.deployments;
  deployments.push(...connection.nodes);
  if (!connection.pageInfo.hasNextPage) break;
  if (page === 4) throw new Error('Deployment pagination exceeded its explicit bound.');
  cursor = connection.pageInfo.endCursor;
}
const sourceCache = new Map();
const transpiled = new Map();
function inventoryAt(sha) {
  if (sourceCache.has(sha)) return sourceCache.get(sha);
  const files = new Map(git('ls-tree', '-r', sha, '--', 'src').split('\n').map(line => {
    const match = line.match(/^\d+ blob ([a-f0-9]+)\t(.+)$/);
    return match ? [match[2], match[1]] : [];
  }).filter(pair => pair.length));
  const modules = new Map();
  function load(path) {
    if (modules.has(path)) return modules.get(path).exports;
    const blob = files.get(path);
    if (!blob) throw new Error(`Missing trusted source ${sha}:${path}`);
    const module = { exports: {} };
    modules.set(path, module);
    if (path.endsWith('.json')) {
      module.exports = JSON.parse(git('cat-file', 'blob', blob));
      return module.exports;
    }
    if (!path.endsWith('.ts')) throw new Error(`Unexpected inventory dependency ${path}`);
    if (!transpiled.has(blob)) transpiled.set(blob, ts.transpileModule(git('cat-file', 'blob', blob), {
      fileName: path,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText);
    const require = specifier => {
      if (!specifier.startsWith('.')) throw new Error(`External dependency in historical inventory: ${specifier}`);
      const target = posix.normalize(posix.join(posix.dirname(path), specifier));
      if (!target.startsWith('src/')) throw new Error('Historical inventory escaped src.');
      return load(files.has(target) ? target : `${target}.ts`);
    };
    compileFunction(transpiled.get(blob), ['exports', 'require', 'module'], { filename: `${sha}:${path}` })
      (module.exports, require, module);
    return module.exports;
  }
  const result = load('src/wardrobe.ts').wardrobe;
  if (!Array.isArray(result)) throw new Error(`No wardrobe at ${sha}`);
  sourceCache.set(sha, result);
  return result;
}
const garments = {};
const skipped = [];
for (const deployment of deployments) {
  const success = deployment.statuses.nodes.find(status => status.state === 'SUCCESS');
  if (!success || !deployment.commit) continue;
  let sha = deployment.commit.oid;
  const run = success.logUrl?.match(/\/actions\/runs\/(\d+)/)?.[1];
  const publication = publications.get(run);
  if (publication) sha = publication.sha;
  // The retired qualified route pinned its own reviewed source instead of HEAD.
  if (run && !publication) {
    if (qualifiedRuns.has(run)) {
      const workflow = git('show', `${sha}:.github/workflows/deploy-qualified.yml`);
      const pin = workflow.match(/^\s+ref:\s*([a-f0-9]{40})\s*$/m)?.[1];
      if (!pin) throw new Error(`Qualified deployment has no exact source pin: ${run}`);
      sha = pin;
    }
  }
  try {
    for (const garment of inventoryAt(sha)) {
      if (!wanted.has(garment.id) || garments[garment.id]) continue;
      garments[garment.id] = { addedAt: success.createdAt, sourceCommit: sha,
        deploymentUrl: `https://github.com/Zanark/Valet-de-chambre/deployments/github-pages/${deployment.databaseId}` };
    }
  } catch (error) {
    skipped.push({ sourceCommit: sha, reason: error.message });
  }
  if (Object.keys(garments).length === wanted.size) break;
}
const result = { schemaVersion: 1, evidence: 'First successful GitHub Pages deployment containing the owned inventory record; never file timestamps, purchases, requests or review dates.',
  garments: Object.fromEntries([...Object.entries(garments)].sort(([a], [b]) => a.localeCompare(b))) };
if (write && skipped.length) throw new Error('Refusing to replace online dates: unreadable historical snapshots could conceal an earlier publication. Run without --write to inspect the evidence.');
if (write) writeFileSync('src/collection-added.json', `${JSON.stringify(result, null, 2)}\n`);
const receipt = { collectedAt: new Date().toISOString(), source: git('rev-parse', 'HEAD'),
  wroteSource: write, deploymentsRead: deployments.length, resolved: Object.keys(garments).length, total: wanted.size,
  missing: [...wanted].filter(id => !garments[id]), skipped };
mkdirSync('.local', { recursive: true });
writeFileSync('.local/collection-publication-dates-receipt.json', `${JSON.stringify(receipt, null, 2)}\n`);
console.log(JSON.stringify({ ...receipt, skipped: skipped.map(item => ({ sourceCommit: item.sourceCommit, reason: item.reason.slice(0, 130) })) }));
