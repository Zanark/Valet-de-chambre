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
const published = new Map(JSON.parse(await readFile(path.join(root, 'scripts', 'published-images.json'), 'utf8'))
  .images.map(image => [`public/${image.path}`, image]));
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
  const url = new URL(process.env.README_APP_URL ?? 'https://zanark.github.io/Valet-de-chambre/');
  if (!['https://zanark.github.io', 'http://127.0.0.1:4179'].includes(url.origin)
    || url.pathname !== '/Valet-de-chambre/' || url.search || url.hash) {
    throw new Error('README capture requires the public website or isolated loopback production preview on port 4179.');
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1,
    colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block',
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
      await expect(app.locator('html')).toHaveAttribute('data-theme', 'dark');
      for (const template of await app.locator('[data-template-key]:visible').all()) {
        await expect(template).toHaveAttribute('data-template-ready', 'true');
      }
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
      await mkdir(path.join(output, 'screens', '20261223'), { recursive: true });
      await writeFile(path.join(output, 'screens', '20261223', `${name}.webp`), bytes);
      captures.push({ path: `docs/assets/readme/screens/20261223/${name}.webp`, state, theme: 'dark',
        ...app.viewportSize(), bytes: bytes.length, sha256: hash(bytes) });
    };
    const theme = async dark => {
      if (await app.locator('#theme').getAttribute('aria-pressed') !== String(dark)) await app.locator('#theme').click();
      await expect(app.locator('.palette-veil')).toHaveCount(0);
    };
    const look = async (outfit, panel = 'preview') => {
      await app.evaluate(outfit => {
        const preferences = JSON.parse(localStorage.getItem('valet-wardrobe-v1') ?? '{}');
        localStorage.setItem('valet-wardrobe-v1', JSON.stringify({ ...preferences, outfit, theme: 'dark', saved: [] }));
      }, outfit);
      await app.reload({ waitUntil: 'domcontentloaded' });
      await app.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
      await theme(true);
      await app.locator(`.panel-tabs [data-panel="${panel}"]`).click();
    };
    const entry = await app.goto(url.href, { waitUntil: 'domcontentloaded' });
    if (!entry?.ok()) throw new Error('The production entry could not be loaded.');
    const index = await entry.body();
    const assets = [...index.toString().matchAll(/(?:src|href)="\/Valet-de-chambre\/(assets\/[^"]+)"/g)].map(match => match[1]);
    const build = { url: url.href, indexSHA256: hash(index), assets: await Promise.all(assets.map(async asset => {
      const response = await context.request.get(new URL(asset, url).href);
      if (!response.ok()) throw new Error(`Production asset failed: ${asset}`);
      return { path: asset, sha256: hash(await response.body()) };
    })) };
    await look({ topId: 'black-henley', outerId: 'spider-man-half-sleeve', bottomId: 'black-cargo-joggers', tuck: 'untucked' });
    await expect(app.locator('#current-title')).toHaveText('Webline / Midnight Gather / Freefall');
    await shoot('webline', 'Fresh public The look; existing untucked Webline webshooter photographic colour preview; black Henley and black cargo joggers; no personal rating.');
    const inventory = { garments: await app.locator('#garments [data-garment]').count(),
      styleFamilies: await app.locator('[data-style-family]').count() };
    if (inventory.garments !== 67 || inventory.styleFamilies !== 10) throw new Error(`Update the issue copy for the actual inventory: ${JSON.stringify(inventory)}`);
    await look({ topId: 'black-henley', outerId: 'ben-ten-omniverse-half-sleeve', bottomId: 'brown-cargo-joggers' }, 'wardrobe');
    await app.locator('#search').fill('Ben 10');
    await shoot('omnitrix', 'Fresh dark Collection and Ben 10 Omniverse preview; black Henley/brown cargo joggers; Omnitrix prop is not inventory.');
    await look({ topId: 'white-tee', outerId: 'navy-corduroy-shacket', bottomId: 'blue-jeans' }, 'combinations');
    const shacket = app.locator('[data-style-family=autumn-shacket]');
    await shacket.locator(':scope>summary').click();
    await shacket.locator('.style-variant-panel>header').scrollIntoViewIfNeeded();
    await shoot('shackets', 'Fresh dark Autumn shacket disclosure; navy corduroy/white crew/blue denim; exact clothing controls, approximate retained photographic construction.');
    await look({ topId: 'light-blue-oversized-hoodie', bottomId: 'black-cargo-joggers' }, 'combinations');
    const hoodie = app.locator('[data-style-family=hoodie-fever]');
    await hoodie.locator(':scope>summary').click();
    await hoodie.locator('.style-variant-panel>header').scrollIntoViewIfNeeded();
    await shoot('hoodies', 'Fresh dark Hoodie Fever; light-blue oversized hoodie and black baggy cargo joggers; existing reusable photographic preview.');
    await app.locator('.panel-tabs [data-panel=boards]').click();
    await app.locator('#board-garment').selectOption('light-blue-oversized-hoodie');
    await shoot('boards', 'Fresh dark All outfits light-blue hoodie filter; owned garment arrangements, not worn-fit photographs.');
    await look({ topId: 'sand-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'charcoal' });
    await app.setViewportSize({ width: 390, height: 844 });
    await shoot('mobile', 'Fresh dark phone Skater layered preview; sand full sleeves/charcoal half sleeves/black cargos; empty disposable personal data.');
    await writeFile(path.join(root, 'docs', 'readme', 'captures.json'), JSON.stringify({
      capturedAt: new Date().toISOString(), browser: `Installed Microsoft Edge ${browser.version()}`,
      sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
      dirtySource: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().length > 0,
      method: 'Actual production website; disposable empty browser storage; dark theme in six fresh desktop/phone captures; visible images decoded and colour templates ready; PNG to WebP, no retouching or generated UI. Separate skateboarder artwork is reused, not a UI capture.',
      inventory,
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
    if (url.origin !== origin || !/^(docs\/readme\/magazine\.html|docs\/assets\/readme\/screens\/20261223\/(webline|omnitrix|shackets|hoodies|boards|mobile)\.webp|public\/fonts\/bodoni-moda-(normal|italic)\.woff2|public\/editorial\/styles\/skater-flip-cargo-v2\.webp)$/.test(relative)) {
      failures.push(`Unapproved request: ${url.href}`);
      await route.abort();
      return;
    }
    try {
      const registered = published.get(relative);
      const bytes = registered
        ? execFileSync('git', ['cat-file', 'blob', registered.blob], { cwd: root, maxBuffer: 16 * 1024 * 1024 })
        : await readFile(path.join(root, ...relative.split('/')));
      if (registered && hash(bytes) !== registered.sha256) throw new Error(`Published artwork hash mismatch: ${relative}`);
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
    ['.ritual .caption', '.ritual .boards'],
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
    const background = await element.evaluate(sheet => getComputedStyle(sheet).backgroundColor);
    const channels = background.match(/\d+/g)?.slice(0, 3).map(Number);
    if (!channels || Math.max(...channels) > 64) throw new Error(`${name}: README page background must stay dark.`);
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
    outputs.push({ path: `docs/assets/readme/${name}.webp`, width: 900, height: 1350, background,
      bytes: bytes.length, sha256: hash(bytes) });
  }
  const readme = (await readFile(path.join(root, 'README.md'), 'utf8')).replace(/\r\n/g, '\n');
  const imageLinks = [...readme.matchAll(/^\[!\[([^\]]+)\]\((docs\/assets\/readme\/[\w-]+\.webp)(?:\?v=[\w-]+)?\)\]\(([^)]+)\)$/gm)];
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
