import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, unlinkSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = path.join(root, 'scripts', 'published-images.json');
const publicSite = 'https://zanark.github.io/Valet-de-chambre/';
const imageExtension = /\.(?:png|webp|jpe?g|avif|gif)$/i;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (cwd, args, input) => execFileSync('git', args, { cwd, input, maxBuffer: 64 * 1024 * 1024 });
const slash = value => value.split(path.sep).join('/');

export function validateRegistry(registry) {
  if (registry.schemaVersion !== 1 || !/^[a-f0-9]{40}$/.test(registry.sourceCommit)
    || !Array.isArray(registry.images) || !registry.images.length) throw new Error('Invalid published-image registry.');
  const paths = new Set();
  for (const image of registry.images) {
    if (typeof image.path !== 'string' || !imageExtension.test(image.path) || image.path.includes('\\')
      || image.path.split('/').some(part => !part || part === '.' || part === '..')
      || !/^[\w./-]+$/.test(image.path) || paths.has(image.path)
      || !/^[a-f0-9]{64}$/.test(image.sha256) || !/^[a-f0-9]{40}$/.test(image.blob)
      || !Number.isSafeInteger(image.bytes) || image.bytes < 1) throw new Error(`Invalid published image: ${image.path}`);
    paths.add(image.path);
  }
  return registry;
}

export const publishedURL = (registry, image) =>
  `https://raw.githubusercontent.com/Zanark/Valet-de-chambre/${registry.sourceCommit}/public/${image.path}`;

function trackedImages(cwd, source = 'HEAD') {
  return git(cwd, ['ls-tree', '-r', '-z', source, '--', 'public']).toString().split('\0').filter(Boolean)
    .map(line => {
      const [metadata, name] = line.split('\t');
      return { path: name.slice('public/'.length), blob: metadata.split(' ')[2] };
    }).filter(image => imageExtension.test(image.path));
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Image HTTP ${response.status}: ${url}`);
  if (response.headers.get('access-control-allow-origin') !== '*') throw new Error(`Canvas CORS unavailable: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

async function verify(source) {
  if (!/^[a-f0-9]{40}$/.test(source ?? '')) throw new Error('verify requires the full, already published Git commit.');
  const remote = git(root, ['ls-remote', 'origin', 'refs/heads/main']).toString().split(/\s/)[0];
  if (source !== remote) throw new Error('Verify the published remote main, not an unpublished checkout.');
  const images = trackedImages(root, source);
  const results = new Array(images.length);
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let index = next++; index < images.length; index = next++) {
      const image = images[index];
      const expected = git(root, ['cat-file', 'blob', image.blob]);
      const bytes = await download(`${publicSite}${image.path}?v=${sha256(expected)}`);
      if (!bytes.equals(expected)) throw new Error(`Public bytes differ from published Git: ${image.path}`);
      results[index] = { ...image, bytes: bytes.length, sha256: sha256(bytes) };
    }
  }));
  const registry = validateRegistry({ schemaVersion: 1, sourceCommit: source,
    verifiedAt: new Date().toISOString(), publicSite, images: results });
  const first = registry.images[0];
  if (sha256(await download(publishedURL(registry, first))) !== first.sha256) {
    throw new Error('Pinned GitHub image bytes differ.');
  }
  writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
  console.log(`Verified ${images.length} actual public images; ${results.reduce((total, image) => total + image.bytes, 0)} bytes.`);
}

export function planCleanup(cwd, registry) {
  validateRegistry(registry);
  const images = new Map(registry.images.map(image => [image.path, image]));
  const candidates = [], retained = [], protectedCheckouts = [], untrackedBuilds = [];
  function inspect(relative, key) {
    const image = images.get(key), filename = path.join(cwd, relative);
    if (!image || !existsSync(filename)) return;
    const stat = lstatSync(filename);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`Not a regular image: ${relative}`);
    if (stat.size !== image.bytes || sha256(readFileSync(filename)) !== image.sha256) {
      retained.push(slash(relative)); return;
    }
    candidates.push({ path: slash(relative), image: image.path, bytes: image.bytes,
      sha256: image.sha256, url: publishedURL(registry, image), tracked: slash(relative) === `public/${key}` });
  }
  for (const image of registry.images) inspect(path.join('public', image.path), image.path);
  function walk(relative) {
    const directory = path.join(cwd, relative);
    if (!existsSync(directory) || lstatSync(directory).isSymbolicLink()) return;
    if (existsSync(path.join(directory, '.git'))) {
      protectedCheckouts.push(slash(relative));
      const origin = spawnSync('git', ['config', '--get', 'remote.origin.url'], { cwd: directory, encoding: 'utf8' });
      if (origin.status === 0 && /^https:\/\/github\.com\/Zanark\/Valet-de-chambre(?:\.git)?$/i.test(origin.stdout.trim())
        && !git(directory, ['ls-files', '--stage', '-z', '--', 'dist']).length) {
        const output = path.join(relative, 'dist');
        if (existsSync(path.join(cwd, output)) && !lstatSync(path.join(cwd, output)).isSymbolicLink()) {
          untrackedBuilds.push({ checkout: slash(relative), path: slash(output) });
          walk(output);
        }
      }
      return;
    }
    for (const entry of readdirSync(path.join(cwd, relative), { withFileTypes: true })) {
      if (['.git', '.agent-context', 'node_modules', 'served-dist', 'style-variant-boundary', 'venv', '__pycache__'].includes(entry.name)
        || entry.name.startsWith('.venv') || entry.isSymbolicLink()) continue;
      const child = path.join(relative, entry.name);
      if (entry.isDirectory()) walk(child);
      else if (imageExtension.test(entry.name)) {
        const parts = slash(child).split('/');
        const marker = Math.max(parts.lastIndexOf('public'), parts.lastIndexOf('dist'));
        if (marker >= 0) inspect(child, parts.slice(marker + 1).join('/'));
      }
    }
  }
  walk('.local');
  return { candidates, retained, protectedCheckouts, untrackedBuilds, bytes: candidates.reduce((total, image) => total + image.bytes, 0) };
}

export function removeVerified(cwd, candidate) {
  const filename = path.resolve(cwd, candidate.path);
  const canonicalRoot = realpathSync(cwd) + path.sep;
  if (!realpathSync(filename).startsWith(canonicalRoot) || lstatSync(filename).isSymbolicLink()
    || sha256(readFileSync(filename)) !== candidate.sha256) throw new Error(`Changed or unsafe cleanup target: ${candidate.path}`);
  unlinkSync(filename);
}

function flags(paths, skip) {
  if (paths.length) git(root, ['update-index', skip ? '--skip-worktree' : '--no-skip-worktree', '-z', '--stdin'],
    paths.join('\0') + '\0');
}

async function prune(registry, apply) {
  const plan = planCleanup(root, registry);
  const directory = path.join(root, '.local', 'published-images');
  mkdirSync(directory, { recursive: true });
  const planPath = path.join(directory, 'plan.json');
  writeFileSync(planPath, JSON.stringify(plan, null, 2) + '\n');
  console.log(JSON.stringify({ apply, files: plan.candidates.length, bytes: plan.bytes,
    changedImagesRetained: plan.retained.length, protectedGitCheckouts: plan.protectedCheckouts.length,
    untrackedRehearsalBuilds: plan.untrackedBuilds.length, planPath }, null, 2));
  if (!apply) return;
  if (Date.now() - Date.parse(registry.verifiedAt) > 86400000 || !Number.isFinite(Date.parse(registry.verifiedAt))) {
    throw new Error('Refresh actual-public verification before applying a cleanup older than24 hours.');
  }
  const first = registry.images[0];
  if (sha256(await download(publishedURL(registry, first))) !== first.sha256) throw new Error('Pinned image host verification failed.');
  for (const output of plan.untrackedBuilds) {
    if (git(path.join(root, output.checkout), ['ls-files', '--stage', '-z', '--', 'dist']).length) {
      throw new Error(`Rehearsal output became tracked: ${output.path}`);
    }
  }
  const tracked = new Map(trackedImages(root).map(image => [image.path, image.blob]));
  const dirty = new Set(git(root, ['diff', '--name-only', '-z', 'HEAD', '--', 'public']).toString().split('\0'));
  for (const image of plan.candidates.filter(image => image.tracked)) {
    const entry = registry.images.find(entry => entry.path === image.image);
    if (tracked.get(image.image) !== entry.blob || dirty.has(image.path)) throw new Error(`Uncommitted image or changed Git source: ${image.path}`);
  }
  const receiptPath = path.join(directory, `cleanup-${Date.now()}.json`);
  const receipt = { sourceCommit: registry.sourceCommit, startedAt: new Date().toISOString(),
    planned: plan.candidates, removed: [], bytesRemoved: 0, complete: false };
  writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n');
  flags(plan.candidates.filter(image => image.tracked).map(image => image.path), true);
  try {
    for (const image of plan.candidates) {
      removeVerified(root, image);
      receipt.removed.push(image);
      receipt.bytesRemoved += image.bytes;
    }
    receipt.complete = true;
  } finally {
    const removed = new Set(receipt.removed.map(image => image.path));
    flags(plan.candidates.filter(image => image.tracked && !removed.has(image.path)).map(image => image.path), false);
    receipt.finishedAt = new Date().toISOString();
    writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n');
    console.log(`Cleanup receipt: ${receiptPath}; removed ${receipt.removed.length} images / ${receipt.bytesRemoved} bytes.`);
  }
}

function restore(registry) {
  const repository = path.resolve(git(root, ['rev-parse', '--show-toplevel']).toString().trim());
  const canonical = repository === root;
  if (canonical) flags(registry.images.filter(image => existsSync(path.join(root, 'public', image.path)))
    .map(image => `public/${image.path}`), false);
  const missing = registry.images.filter(image => !existsSync(path.join(root, 'public', image.path)));
  if (missing.length) {
    const tracked = new Map(trackedImages(repository).map(image => [image.path, image.blob]));
    for (const image of missing) if (tracked.get(image.path) !== image.blob) {
      throw new Error(`Cannot restore a changed or untracked published image: ${image.path}`);
    }
    const restored = [];
    try {
      for (const image of missing) {
        const bytes = git(repository, ['cat-file', 'blob', image.blob]);
        if (sha256(bytes) !== image.sha256) throw new Error(`Git image bytes differ: ${image.path}`);
        const filename = path.join(root, 'public', image.path);
        mkdirSync(path.dirname(filename), { recursive: true });
        writeFileSync(filename, bytes, { flag: 'wx' });
        restored.push(`public/${image.path}`);
      }
    } finally {
      if (canonical) flags(restored, false);
    }
  }
  console.log(`Restored ${missing.length} published images for builds, tests or local onboarding; existing files untouched.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, argument] = process.argv.slice(2);
  if (command === 'verify') await verify(argument);
  else {
    const registry = validateRegistry(JSON.parse(readFileSync(registryPath, 'utf8')));
    if (command === 'prune' && (!argument || argument === '--apply')) await prune(registry, argument === '--apply');
    else if (command === 'restore' && !argument) restore(registry);
    else throw new Error('Use verify <published-full-sha>, prune [--apply], or restore.');
  }
}
