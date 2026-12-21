import { chromium, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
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

async function encode(capture, encoded) {
  try {
    execFileSync('python', ['-c', "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],format='WEBP',quality=92,method=6)", capture, encoded]);
    return await readFile(encoded);
  } finally {
    await rm(capture, { force: true });
    await rm(encoded, { force: true });
  }
}

async function captureApplication(browser) {
  const url = new URL(process.env.README_APP_URL ?? 'http://127.0.0.1:4179/Valet-de-chambre/');
  if (url.origin !== 'http://127.0.0.1:4179' || url.pathname !== '/Valet-de-chambre/' || url.search || url.hash) {
    throw new Error('README capture requires the isolated loopback production preview on port 4179.');
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1,
    colorScheme: 'light', serviceWorkers: 'block',
  });
  const captures = [];
  const errors = [];
  try {
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === url.origin) return route.continue();
      errors.push(`Unexpected application request: ${route.request().url()}`);
      return route.abort();
    });
    const app = await context.newPage();
    app.on('pageerror', error => errors.push(error.message));
    app.on('response', response => {
      if (!response.ok()) errors.push(`HTTP ${response.status()}: ${response.url()}`);
    });
    const shoot = async (name, state) => {
      await app.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(image => image.checkVisibility()).map(image => {
          image.loading = 'eager';
          return image.decode();
        }));
      });
      if (errors.length) throw new Error(errors.join('\n'));
      const capture = path.join(staging, `app-${name}.png`);
      const encoded = path.join(staging, `app-${name}.webp`);
      await app.screenshot({ path: capture, animations: 'disabled' });
      const bytes = await encode(capture, encoded);
      await mkdir(path.join(output, 'screens'), { recursive: true });
      await writeFile(path.join(output, 'screens', `${name}.webp`), bytes);
      captures.push({ path: `docs/assets/readme/screens/${name}.webp`, state,
        ...app.viewportSize(), bytes: bytes.length, sha256: hash(bytes) });
    };
    const theme = async dark => {
      if (await app.locator('#theme').getAttribute('aria-pressed') !== String(dark)) await app.locator('#theme').click();
      await expect(app.locator('.palette-veil')).toHaveCount(0);
    };
    const choose = async (top, bottom) => {
      await app.locator('.panel-tabs [data-panel=wardrobe]').click();
      await app.locator('#selection-clear').click();
      await app.locator('[data-category=all]').click();
      await app.locator('#search').fill('');
      for (const id of [top, bottom]) {
        const garment = app.locator(`[data-garment="${id}"]`);
        const screen = await garment.evaluate(node => node.closest('[data-screen]')?.getAttribute('data-screen'));
        if (screen) await app.locator('#inventory-pages select').selectOption(screen);
        await garment.scrollIntoViewIfNeeded();
        await garment.click();
      }
    };
    await app.goto(url.href);
    await shoot('entrance', 'Desktop entrance; original sharp cover and restored blurred surround.');
    await app.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
    await expect(app.locator('#cover')).toBeHidden();
    await choose('charcoal-half-sleeve', 'black-cargos');
    await theme(false);
    await app.locator('#garments').evaluate(gallery => { gallery.scrollTop = 0; });
    await shoot('collection', 'Light Collection; garment-only cards; Carbon and cargo, untucked; no personal rating.');
    await theme(true);
    await app.locator('.panel-tabs [data-panel=combinations]').click();
    await shoot('styles', 'Dark Styles; all four native disclosures closed; no selection change.');
    const family = app.locator('[data-style-family=oversized-half-sleeve]');
    await family.locator(':scope>summary').click();
    await family.getByRole('combobox', { name: 'Oversized Half Sleeve shirt', exact: true }).selectOption('white-half-sleeve');
    await family.locator('[data-style=half-denim]').click();
    await family.locator('.style-variant-panel>header').scrollIntoViewIfNeeded();
    await shoot('variants', 'Dark oversized-half-sleeve disclosure; owned white waffle, denim and shirt/hem/colour controls.');
    await family.getByRole('combobox', { name: 'Oversized Half Sleeve cargo colour', exact: true }).selectOption('deep-charcoal-cargos');
    await family.locator('[data-style=half-cargos]').click();
    await theme(false);
    await shoot('pending', 'Light deep-charcoal cargo selection; exact image and authored assessment unavailable, request export offered.');
    await app.locator('.topbar [data-nav=tools]').click();
    await shoot('tools', 'Private-tools photo-board workspace; empty disposable data, no user photographs or diary.');
    await app.locator('.topbar [data-nav=studio]').click();
    await choose('white-half-sleeve', 'blue-jeans');
    await app.setViewportSize({ width: 390, height: 844 });
    await app.locator('.panel-tabs [data-panel=preview]').click();
    await shoot('mobile', 'Light phone-layout preview; white waffle and blue denim; no personal rating.');
    const index = await readFile(path.join(root, 'dist', 'index.html'));
    const assets = [...index.toString().matchAll(/(?:src|href)="\/Valet-de-chambre\/(assets\/[^"]+)"/g)].map(match => match[1]);
    const build = { indexSHA256: hash(index), assets: await Promise.all(assets.map(async asset => ({
      path: asset, sha256: hash(await readFile(path.join(root, 'dist', ...asset.split('/')))),
    }))) };
    await writeFile(path.join(root, 'docs', 'readme', 'captures.json'), JSON.stringify({
      capturedAt: new Date().toISOString(), browser: `Installed Microsoft Edge ${browser.version()}`,
      sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
      dirtySource: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().length > 0,
      method: 'Production preview; disposable empty browser storage; visible images eagerly decoded; PNG to WebP, no retouching or generated UI.',
      build, captures,
    }, null, 2) + '\n');
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  if (process.argv.includes('--capture')) await captureApplication(browser);
  const context = await browser.newContext({ viewport: { width: 900, height: 1350 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const relative = decodeURIComponent(url.pathname).slice(1);
    if (url.origin !== origin || !/^(docs\/readme\/magazine\.html|docs\/assets\/readme\/screens\/(entrance|collection|styles|variants|pending|tools|mobile)\.webp|public\/fonts\/bodoni-moda-(normal|italic)\.woff2)$/.test(relative)) {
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
    ['.cover h1', '.cover .screen'],
    ['.collection .screen', '.collection .caption'],
    ['.collection .caption', '.collection .copy'],
    ['.lookbook .screen', '.lookbook .caption'],
    ['.lookbook .caption', '.lookbook .copy'],
    ['.ritual .screen', '.ritual .caption'],
    ['.ritual .caption', '.ritual .pending'],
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
    await element.screenshot({ path: capture, type: 'png', animations: 'disabled' });
    const bytes = await encode(capture, encoded);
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
    method: 'Local HTML/CSS editorial pages containing fresh production UI captures; Pillow WebP encoding; no image-generation calls',
    source: 'docs/readme/magazine.html',
    inputs: Object.fromEntries([...inputs].sort()),
    outputs,
  }, null, 2) + '\n');
  console.log(JSON.stringify({ pages: outputs.length, totalBytes: outputs.reduce((total, image) => total + image.bytes, 0), checks: 'Images decoded, both fonts loaded, text bounds, image-only README and destinations passed.' }));
} finally {
  await browser.close();
  await rmdir(staging);
}
