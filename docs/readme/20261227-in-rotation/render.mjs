import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..');
const edition = 'docs/readme/20261227-in-rotation';
const base = '88a2508badafd11aa035fea6a1788353a06635d4';
const fixtureOrigin = 'https://valet-readme.invalid';
const captureIds = ['board', 'spending', 'cargo-phone'];
const permitted = new Set([
  `${edition}/issue.html`,
  ...captureIds.map(id => `${edition}/captures/${id}.webp`),
  'public/fonts/bodoni-moda-normal.woff2',
  'public/fonts/bodoni-moda-italic.woff2',
  'public/editorial/styling/gold-accents-ivory-trousers-owner-6f6b1896588f.png',
  'public/editorial/styling/black-kurta-black-pajama-silver-dupatta-owner-18f8b39c5fc3.png',
  'public/editorial/garments/solid-oversized-v1/outlined/anthracite-grey-solid-oversized-tee.webp',
  'public/editorial/garments/revisions/beige-cargo-joggers-clean-v2-outlined.webp',
  'public/editorial/garments/outlined/black-cargo-joggers.webp',
  'public/editorial/garments/traditional-sticker-v4/black-kurta-outlined.webp',
  'public/editorial/garments/traditional-sticker-v2/black-kurta-pajama-outlined.webp',
  'public/editorial/garments/traditional-sticker-v3/silver-gray-dupatta-outlined.webp',
]);
const types = { '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const format = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
const pathOf = name => join(root, ...name.split('/'));
const read = name => readFile(pathOf(name));
const json = async name => JSON.parse(await read(name));
const store = (name, value) => writeFile(pathOf(name), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = data => createHash('sha256').update(data).digest('hex');
const describe = data => ({ bytes: data.length, sha256: sha(data) });

async function webp(png, name) {
  const image = execFileSync('python', ['-c',
    "from PIL import Image; import io,sys; Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB').save(sys.stdout.buffer,'WEBP',quality=92,method=6)",
  ], { input: png, maxBuffer: 8 * 1024 * 1024 });
  await mkdir(dirname(pathOf(name)), { recursive: true });
  await writeFile(pathOf(name), image);
  return { path: name, width: png.readUInt32BE(16), height: png.readUInt32BE(20), ...describe(image) };
}

async function ready(locator) {
  await locator.locator('img').evaluateAll(async images => {
    await document.fonts.ready;
    await Promise.all(images.filter(img => img.checkVisibility()).map(async img => {
      img.loading = 'eager';
      await img.decode();
    }));
  });
}

async function capture(browser, url) {
  const site = new URL(url);
  assert.equal(site.hostname, '127.0.0.1');
  assert.equal(site.protocol, 'http:');
  assert.equal(site.pathname, '/Valet-de-chambre/');
  const rawEntry = await read('dist/index.html');
  const bundles = [...rawEntry.toString().matchAll(/["']\/Valet-de-chambre\/(assets\/index-[\w-]+\.(?:js|css))["']/g)]
    .map(match => match[1]);
  assert.equal(bundles.length, 2);
  const build = { 'index.html': describe(rawEntry) };
  for (const path of bundles) {
    const response = await fetch(new URL(path, site));
    assert(response.ok, path);
    const compiled = await read(`dist/${path}`);
    assert.equal(sha(Buffer.from(await response.arrayBuffer())), sha(compiled), `Not the isolated build: ${path}`);
    build[path] = describe(compiled);
  }
  const ids = ['anthracite-grey-solid-oversized-tee', 'beige-cargo-joggers', 'black-cargo-joggers'];
  const quantities = await json('src/owned-garment-quantities.json');
  const { garmentSpending } = await json('config/garment-spending.json');
  assert.deepEqual(ids.map(id => quantities[id]), [2, 2, 2]);
  const rows = [];
  for (const id of captureIds) {
    const viewport = id === 'cargo-phone' ? { width: 390, height: 844 } : { width: 1440, height: 960 };
    const context = await browser.newContext({ viewport, colorScheme: 'dark',
      reducedMotion: 'reduce', deviceScaleFactor: 2, serviceWorkers: 'block' });
    const errors = [];
    try {
      await context.route('**/*', route => {
        if (new URL(route.request().url()).origin === site.origin) return route.continue();
        errors.push(`Unexpected external request: ${route.request().url()}`);
        return route.abort();
      });
      await context.addInitScript(() => {
        localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
          outfit: { topId: 'sand-tee', bottomId: 'black-cargos' }, theme: 'dark', saved: [],
        }));
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      const response = await page.goto(site.href, { waitUntil: 'domcontentloaded' });
      assert(response?.ok());
      assert.equal(sha(await response.body()), build['index.html'].sha256);
      await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('.palette-veil')).toHaveCount(0);
      let shot, subject, state;
      if (id === 'board') {
        const pieces = ['microsoft-hackathon-graphic-tee', 'olive-wide-leg-sweatpants'];
        const key = `${pieces.join('--')}--untucked`;
        await page.getByRole('button', { name: 'All outfits', exact: true }).click();
        await page.locator('#board-garment').selectOption(pieces[0]);
        const card = page.locator(`[data-open-board="${key}"]`);
        const picker = page.locator('#boards-page');
        for (const value of await picker.locator('option').evaluateAll(nodes => nodes.map(node => node.value))) {
          if (await card.count()) break;
          await picker.selectOption(value);
        }
        await expect(card).toHaveCount(1);
        await card.click();
        await expect(page.locator('#board-detail')).toContainText('Model preview unavailable');
        await expect(page.locator('#board-detail canvas, #board-model:visible')).toHaveCount(0);
        shot = page.locator('#board-detail .outfit-board');
        await expect(shot).toHaveAttribute('data-board-recipe', key);
        assert.deepEqual(await shot.locator('[data-board-piece]').evaluateAll(nodes =>
          nodes.map(node => node.dataset.boardPiece)), pieces);
        subject = 'Exact untucked Microsoft Hackathon Graphic Tee and Olive wide-leg sweatpants board; no model preview.';
        state = { key, pieces };
      } else if (id === 'spending') {
        await page.locator('.topbar [data-nav=tools]').click();
        await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
        await page.locator('[data-tool=spending]').click();
        shot = page.getByRole('region', { name: 'Spending overview' });
        await expect(shot.locator('.spending-overview-state')).toContainText('Published prices');
        for (const piece of ids) {
          const price = garmentSpending[piece].amountInr;
          await expect(page.locator(`[data-spending-piece="${piece}"]`)).toContainText(`${format(price)} each`);
        }
        state = { owned: await shot.locator('#spending-owned .spending-metric-value').innerText(),
          recorded: await shot.locator('#spending-overview .spending-metric-value').innerText() };
        subject = 'Spending overview with only published prices and the three copy-count corrections.';
      } else {
        await page.locator('.panel-tabs [data-panel=wardrobe]').click();
        await page.locator('#wardrobe [data-category=bottom]').click();
        await page.locator('#search').fill('Black heavy-duty baggy cargo joggers');
        shot = page.locator('[data-garment="black-cargo-joggers"]');
        await expect(shot).toHaveCount(1);
        await expect(shot.getByRole('img', { name: '2 owned copies', exact: true })).toBeVisible();
        subject = 'Phone-sized Collection card for Black cargo joggers with the real quantity badge.';
        state = { garment: ids[2], quantity: 2 };
      }
      await expect(shot).toBeVisible();
      await ready(shot);
      const path = `${edition}/captures/${id}.webp`;
      const image = await webp(await shot.screenshot({ animations: 'disabled' }), path);
      assert.deepEqual(errors, []);
      rows.push({ ...image, subject, viewport, deviceScaleFactor: 2, state });
    } finally {
      await context.close();
    }
  }
  const sourcePaths = ['src/owned-garment-quantities.json', 'config/garment-spending.json'];
  const inputs = Object.fromEntries(await Promise.all(sourcePaths.map(async path => {
    const content = JSON.parse(await read(path));
    return [path, sha(Buffer.from(JSON.stringify(content)))];
  })));
  await store(`${edition}/captures.json`, { baseSource: base, capturedAt: new Date().toISOString(),
    source: 'Isolated compiled candidate; no user browser state or private inputs.', browser: `Microsoft Edge ${browser.version()}`,
    canonicalInputSha256: inputs, build, captures: rows });
}

async function render(browser) {
  const receipt = await json(`${edition}/captures.json`);
  assert.equal(receipt.baseSource, base);
  assert.deepEqual(receipt.captures.map(row => row.path), captureIds.map(id => `${edition}/captures/${id}.webp`));
  const inputs = {};
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 900, height: 1350 }, deviceScaleFactor: 1,
    reducedMotion: 'reduce', serviceWorkers: 'block' });
  try {
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      const path = url.pathname.slice(1);
      try {
        assert(url.origin === fixtureOrigin && permitted.has(path), `${url}`);
        let body = path.startsWith('public/') ? execFileSync('git', ['-C', root, 'show', `${base}:${path}`],
          { maxBuffer: 8 * 1024 * 1024 }) : await read(path);
        if (extname(path) === '.html') body = Buffer.from(body.toString().replace(/\r\n/g, '\n'));
        const capture = receipt.captures.find(row => row.path === path);
        if (capture) assert.equal(sha(body), capture.sha256, path);
        inputs[path] = describe(body);
        await route.fulfill({ contentType: types[extname(path)], body });
      } catch (error) {
        errors.push(error.message);
        await route.abort();
      }
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${fixtureOrigin}/${edition}/issue.html`);
    await ready(page.locator('body'));
    assert(await page.evaluate(() => document.fonts.check('650 90px Bodoni') && document.fonts.check('italic 520 39px Bodoni')));
    assert.deepEqual(errors, []);
    assert.deepEqual(Object.keys(inputs).sort(), [...permitted].sort());
    assert.equal((await page.locator('.masthead').innerText()).replace(/\s+/g, ' '), 'VALET de CHAMBRE');
    const outputs = [];
    for (const sheet of await page.locator('[data-page]').all()) {
      const id = await sheet.getAttribute('data-page');
      const problems = await sheet.evaluate(element => {
        const frame = element.getBoundingClientRect();
        if (frame.width !== 900 || frame.height !== 1350) return ['Incorrect sheet dimensions'];
        const within = box => box.left >= frame.left - 1 && box.right <= frame.right + 1 &&
          box.top >= frame.top - 1 && box.bottom <= frame.bottom + 1;
        const nodes = [...element.querySelectorAll('img,h1,h2,h3,p,figcaption,.bar,.folio,.masthead')];
        return nodes.filter(node => {
          if (!within(node.getBoundingClientRect())) return true;
          if (node instanceof HTMLImageElement) return node.naturalWidth <= 0;
          const range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()].some(box => !within(box));
        }).map(node => node.textContent.trim() || node.getAttribute('alt'));
      });
      assert.deepEqual(problems, [], id);
      const name = `docs/assets/readme/20261227-rotation-${id}.webp`;
      outputs.push(await webp(await sheet.screenshot({ animations: 'disabled' }), name));
    }
    const readme = (await read('README.md')).toString().trim().replace(/\r\n/g, '\n');
    const lines = [...readme.matchAll(/^\[!\[([^\]]+)\]\((docs\/assets\/readme\/[\w-]+\.webp)\)\]\(([^)]+)\)$/gm)];
    assert.equal(lines.length, 5);
    assert.equal(lines.map(line => line[0]).join('\n'), readme);
    assert.deepEqual(lines.map(line => line[2]), outputs.map(output => output.path));
    assert.deepEqual(lines.map(line => line[3]), [...Array(4).fill('https://zanark.github.io/Valet-de-chambre/'), 'docs/README.md']);
    await read('docs/README.md');
    await store(`${edition}/manifest.json`, { edition: 'In Rotation', source: base,
      browser: `Microsoft Edge ${browser.version()}`, inputs, outputs });
    for (const image of outputs) console.log(`${image.path} ${image.bytes} ${image.sha256}`);
  } finally {
    await context.close();
  }
}

const args = process.argv.slice(2);
assert(args.length === 0 || args.length === 2 && args[0] === '--capture', 'Usage: render.mjs [--capture <isolated-preview-url>]');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  if (args.length) await capture(browser, args[1]);
  await render(browser);
} finally {
  await browser.close();
}
