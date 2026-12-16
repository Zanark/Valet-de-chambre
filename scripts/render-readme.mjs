import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'docs', 'assets', 'readme');
const origin = 'https://valet-readme.invalid';
const inputs = new Map();
const failures = [];
const mime = { '.html': 'text/html', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
await mkdir(output, { recursive: true });
const staging = await mkdtemp(path.join(root, '.local', 'readme-render-'));

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 900, height: 1350 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const relative = decodeURIComponent(url.pathname).slice(1);
    if (url.origin !== origin || !/^(docs\/readme\/magazine\.html|public\/(editorial\/[\w/-]+\.(webp|png)|fonts\/bodoni-moda-(normal|italic)\.woff2))$/.test(relative)) {
      failures.push(`Unapproved request: ${url.href}`);
      await route.abort();
      return;
    }
    try {
      const bytes = await readFile(path.join(root, ...relative.split('/')));
      inputs.set(relative, { bytes: bytes.length, sha256: hash(bytes) });
      await route.fulfill({ contentType: mime[path.extname(relative)], body: bytes });
    } catch (error) {
      failures.push(`${relative}: ${error.message}`);
      await route.abort();
    }
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(error.message));
  await page.goto(`${origin}/docs/readme/magazine.html`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
    if (!document.fonts.check('400 24px Bodoni') || !document.fonts.check('italic 400 24px Bodoni')) {
      throw new Error('Both licensed Bodoni faces must load before capture.');
    }
  });
  if (failures.length) throw new Error(failures.join('\n'));

  const pages = page.locator('[data-page]');
  if (await pages.count() !== 5) throw new Error('Expected exactly five magazine pages.');
  for (const [above, below] of [
    ['.collection .copy', '.collection .rail'],
    ['.atelier h2', '.atelier .screen'],
    ['.atelier .closing', '.atelier .invitation'],
    ['.ritual .column', '.ritual .folio'],
  ]) {
    const first = await page.locator(above).boundingBox();
    const second = await page.locator(below).boundingBox();
    if (!first || !second || first.y + first.height + 12 > second.y) {
      throw new Error(`Editorial sections overlap: ${above} and ${below}`);
    }
  }
  const outputs = [];
  for (const element of await pages.all()) {
    const name = await element.getAttribute('data-page');
    const overflow = await element.evaluate((sheet) => {
      const bounds = sheet.getBoundingClientRect();
      return [...sheet.querySelectorAll('h1,h2,h3,p,figcaption,.kicker,.folio,.masthead')].filter((node) => {
        const box = node.getBoundingClientRect();
        return box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom;
      }).map((node) => node.textContent);
    });
    if (overflow.length) throw new Error(`${name}: clipped text: ${overflow.join('; ')}`);
    const capture = path.join(staging, `${name}.png`);
    const encoded = path.join(staging, `${name}.webp`);
    let bytes;
    await element.screenshot({ path: capture, type: 'png', animations: 'disabled' });
    try {
      execFileSync('python', ['-c', "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],format='WEBP',quality=92,method=6)", capture, encoded]);
      bytes = await readFile(encoded);
    } finally {
      await unlink(capture);
    }
    await unlink(encoded);
    await writeFile(path.join(output, `${name}.webp`), bytes);
    outputs.push({ path: `docs/assets/readme/${name}.webp`, width: 900, height: 1350, bytes: bytes.length, sha256: hash(bytes) });
  }
  const readme = (await readFile(path.join(root, 'README.md'), 'utf8')).replace(/\r\n/g, '\n');
  const imageLinks = [...readme.matchAll(/^\[!\[([^\]]+)\]\((docs\/assets\/readme\/[\w-]+\.webp)\)\]\(([^)]+)\)$/gm)];
  if (imageLinks.length !== 5 || imageLinks.map(([line]) => line).join('\n') !== readme.trim()) {
    throw new Error('README must contain only five linked images, without visible prose or headings.');
  }
  for (const [, , source, target] of imageLinks) {
    if (!outputs.some((image) => image.path === source)) throw new Error(`Unknown README image: ${source}`);
    if (target !== 'https://zanark.github.io/Valet-de-chambre/' && target !== 'docs/README.md') throw new Error(`Unexpected destination: ${target}`);
  }
  await writeFile(path.join(root, 'docs', 'readme', 'manifest.json'), JSON.stringify({
    renderedAt: new Date().toISOString(),
    browser: `Installed Microsoft Edge ${browser.version()}; disposable context`,
    method: 'Local HTML/CSS capture and Pillow WebP encoding; existing public-safe images; no image-generation calls',
    source: 'docs/readme/magazine.html',
    inputs: Object.fromEntries([...inputs].sort()),
    outputs,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ pages: outputs.length, totalBytes: outputs.reduce((total, image) => total + image.bytes, 0), checks: 'Images decoded, both fonts loaded, text bounds, image-only README and destinations passed.' }));
} finally {
  await browser.close();
  await rmdir(staging);
}
