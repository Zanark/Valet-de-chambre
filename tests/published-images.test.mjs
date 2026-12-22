import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, preview } from 'vite';
import { createServer as createSocketServer } from 'node:net';
import { validateRegistry, planCleanup, removeVerified } from '../scripts/published-images.mjs';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bytes = Buffer.from('published image fixture');
const image = { path: 'editorial/example.webp', bytes: bytes.length,
  sha256: createHash('sha256').update(bytes).digest('hex'), blob: '1'.repeat(40) };
const registry = { schemaVersion: 1, sourceCommit: '2'.repeat(40), images: [image] };
function write(root, relative, data = bytes) {
  const filename = path.join(root, relative);
  mkdirSync(path.dirname(filename), { recursive: true });
  writeFileSync(filename, data);
}

test('only exact recoverable public mirrors qualify; private sources, live output and changed images stay', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'valet-images-plan-'));
  try {
    for (const relative of ['public/editorial/example.webp', '.local/rehearsal/public/editorial/example.webp',
      '.local/served-dist/editorial/example.webp', '.local/style-variant-boundary/public/editorial/example.webp',
      '.local/private/example.webp', '.local/.agent-context/public/editorial/example.webp',
      '.local/nested/public/editorial/example.webp', 'dist/editorial/example.webp']) write(root, relative);
    mkdirSync(path.join(root, '.local/nested/.git'));
    write(root, '.local/changed/public/editorial/example.webp', Buffer.from('unpublished edits'));
    const plan = planCleanup(root, registry);
    assert.deepEqual(plan.candidates.map(item => item.path).sort(),
      ['.local/rehearsal/public/editorial/example.webp', 'public/editorial/example.webp']);
    assert.deepEqual(plan.retained, ['.local/changed/public/editorial/example.webp']);
    assert.deepEqual(plan.protectedCheckouts, ['.local/nested']);
    assert.equal(plan.bytes, bytes.length * 2);
  } finally { rmSync(root, { recursive: true }); }
});

test('cleanup refuses a file changed after planning and rejects unsafe registry paths', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'valet-images-race-'));
  try {
    write(root, 'public/editorial/example.webp');
    const candidate = planCleanup(root, registry).candidates[0];
    write(root, candidate.path, Buffer.from('new owner edit'));
    assert.throws(() => removeVerified(root, candidate), /Changed or unsafe/);
    assert.equal(readFileSync(path.join(root, candidate.path), 'utf8'), 'new owner edit');
    assert.throws(() => validateRegistry({ ...registry, images: [{ ...image, path: '../secret.png' }] }), /Invalid published image/);
    assert.throws(() => validateRegistry({ ...registry, images: [image, image] }), /Invalid published image/);
    write(root, candidate.path);
    removeVerified(root, candidate);
    assert.equal(existsSync(path.join(root, candidate.path)), false);
  } finally { rmSync(root, { recursive: true }); }
});

test('nested Valet source trees stay intact; only their untracked build mirrors can qualify', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'valet-images-checkout-'));
  const checkout = path.join(root, '.local/nested');
  try {
    write(root, '.local/nested/public/editorial/example.webp');
    write(root, '.local/nested/dist/editorial/example.webp');
    const git = args => execFileSync('git', args, { cwd: checkout });
    git(['init', '--quiet']);
    git(['config', 'remote.origin.url', 'https://github.com/Zanark/Valet-de-chambre.git']);
    const plan = planCleanup(root, registry);
    assert.deepEqual(plan.candidates.map(item => item.path), ['.local/nested/dist/editorial/example.webp']);
    assert.deepEqual(plan.untrackedBuilds, [{ checkout: '.local/nested', path: '.local/nested/dist' }]);
    git(['add', '--', 'dist/editorial/example.webp']);
    assert.deepEqual(planCleanup(root, registry).candidates, []);
    git(['rm', '--cached', '--quiet', '--', 'dist/editorial/example.webp']);
    git(['config', 'remote.origin.url', 'https://github.com/Zanark/skill-library.git']);
    assert.deepEqual(planCleanup(root, registry).untrackedBuilds, []);
    assert.equal(readFileSync(path.join(checkout, 'public/editorial/example.webp')).equals(bytes), true);
  } finally { rmSync(root, { recursive: true }); }
});

test('an isolated onboarding copy restores published inputs without changing the parent Git index', () => {
  mkdirSync(path.join(project, '.local'), { recursive: true });
  const root = mkdtempSync(path.join(project, '.local', 'published-images-restore-test-'));
  try {
    const published = JSON.parse(readFileSync(path.join(project, 'scripts/published-images.json'), 'utf8'));
    const entry = published.images[0];
    write(root, 'scripts/published-images.mjs', readFileSync(path.join(project, 'scripts/published-images.mjs')));
    write(root, 'scripts/published-images.json', JSON.stringify({ ...published, images: [entry] }));
    const flags = () => execFileSync('git', ['ls-files', '-v', '--', `public/${entry.path}`], { cwd: project }).toString();
    const before = flags();
    execFileSync(process.execPath, [path.join(root, 'scripts/published-images.mjs'), 'restore']);
    assert.equal(createHash('sha256').update(readFileSync(path.join(root, 'public', entry.path))).digest('hex'), entry.sha256);
    write(root, `public/${entry.path}`, Buffer.from('new owner edit'));
    execFileSync(process.execPath, [path.join(root, 'scripts/published-images.mjs'), 'restore']);
    assert.equal(readFileSync(path.join(root, 'public', entry.path), 'utf8'), 'new owner edit');
    assert.equal(flags(), before);
  } finally { rmSync(root, { recursive: true }); }
});

for (const mode of ['development', 'preview']) test(`${mode} redirects only missing registered images and preserves local onboarding`, async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'valet-images-server-'));
  let server;
  try {
    const published = JSON.parse(readFileSync(path.join(project, 'scripts/published-images.json'), 'utf8'));
    const localDirectory = mode === 'development' ? 'public' : 'dist';
    write(root, `${localDirectory}/${published.images[1].path}`, Buffer.from('new local garment'));
    write(root, `${localDirectory}/editorial/unpublished-garment.webp`, Buffer.from('unpublished garment'));
    const socket = createSocketServer();
    await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
    const port = socket.address().port;
    await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
    write(root, 'dist/index.html', '<!doctype html><title>Fixture</title>');
    const config = { root, configFile: path.join(project, 'vite.config.ts'), publicDir: path.join(root, 'public'),
      logLevel: 'silent', server: { host: '127.0.0.1', port, strictPort: true },
      preview: { host: '127.0.0.1', port, strictPort: true },
      optimizeDeps: { noDiscovery: true, include: [] } };
    server = mode === 'development' ? await createServer(config) : await preview(config);
    if (mode === 'development') await server.listen();
    const entry = published.images[0];
    const address = server.httpServer.address();
    const url = `http://127.0.0.1:${address.port}/Valet-de-chambre/${entry.path}?v=retained-version`;
    const missing = await fetch(url, { redirect: 'manual' });
    assert.equal(missing.status, 302);
    assert.equal(missing.headers.get('location'),
      `https://raw.githubusercontent.com/Zanark/Valet-de-chambre/${published.sourceCommit}/public/${entry.path}`);
    const grain = published.images.find(image => image.path === 'editorial/grain.png');
    assert.ok(grain);
    const cssImage = await fetch(`http://127.0.0.1:${address.port}/${grain.path}`, { redirect: 'manual' });
    assert.equal(cssImage.status, 302);
    assert.equal(cssImage.headers.get('location'),
      `https://raw.githubusercontent.com/Zanark/Valet-de-chambre/${published.sourceCommit}/public/${grain.path}`);
    const local = await fetch(`http://127.0.0.1:${address.port}/Valet-de-chambre/${published.images[1].path}`, { redirect: 'manual' });
    assert.equal(local.status, 200);
    assert.equal(await local.text(), 'new local garment');
    const unpublished = await fetch(`http://127.0.0.1:${address.port}/Valet-de-chambre/editorial/unpublished-garment.webp`);
    assert.equal(unpublished.status, 200);
    assert.equal(await unpublished.text(), 'unpublished garment');
    const unknown = await fetch(new URL('not-published.png', url), { redirect: 'manual' });
    assert.notEqual(unknown.status, 302);
    const unknownRoot = await fetch(`http://127.0.0.1:${address.port}/editorial/not-published.png`, { redirect: 'manual' });
    assert.notEqual(unknownRoot.status, 302);
  } finally {
    if (server) {
      server.httpServer.closeAllConnections();
      if (mode === 'development') await server.close();
      else await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
    }
    rmSync(root, { recursive: true });
  }
});
