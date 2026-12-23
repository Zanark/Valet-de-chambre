import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import photoTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { outfitCoverImage, outfitKey } from '../../src/wardrobe';
import { garmentLooks } from '../../src/collection-builder';
import { editorialPath } from '../../src/editorial-assets';
import { boardCard, bounds, click, enter, select, setTheme } from './viewport-helpers';

const layer = 'lilac-tee--charcoal-half-sleeve--light-grey-jeans--layered';

async function openLayer(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('lilac-tee');
  await page.locator('#board-mode').selectOption('layered');
  await click(page, await boardCard(page, layer));
}
async function request(page: Page, button: Locator) {
  const pending = page.waitForEvent('download');
  await click(page, button);
  const download = await pending;
  return JSON.parse(await readFile((await download.path())!, 'utf-8'));
}

test('published photographic editorials, bases and masks stay canvas-readable after a cross-origin redirect', async ({ page }) => {
  const outfit = { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'tucked' as const };
  await page.addInitScript(outfit => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit, saved: [], theme: 'dark',
  })), outfit);
  const editorial = editorialPath(outfitCoverImage(outfit));
  const allowed = new Set([editorial, ...Object.values(photoTemplates).flatMap(base => [base.photo, ...Object.values(base.masks)])]);
  const server = createServer((request, response) => {
    const relative = new URL(request.url ?? '/', 'http://localhost').pathname.slice(1);
    if (!allowed.has(relative)) { response.writeHead(404); response.end('Unknown fixture image.'); return; }
    response.writeHead(200, { 'Access-Control-Allow-Origin': '*',
      'Content-Type': relative.endsWith('.png') ? 'image/png' : 'image/webp' });
    response.end(readFileSync(new URL(`../../public/${relative}`, import.meta.url)));
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Image fixture did not listen.');
    await page.route('**/Valet-de-chambre/editorial/**', async route => {
      const relative = new URL(route.request().url()).pathname.slice('/Valet-de-chambre/'.length);
      if (!allowed.has(relative)) { await route.continue(); return; }
      await route.fulfill({ status: 302, headers: { Location: `http://127.0.0.1:${address.port}/${relative}` } });
    });
    await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
    expect(await page.locator('#look-photo img').evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Editorial canvas is unavailable.');
      context.drawImage(image, 0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data.length;
    })).toBe(4);
    await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source',
      await page.locator('#look-photo img').evaluate((image: HTMLImageElement) => image.currentSrc || image.src));
    await openLayer(page);
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expect(template.locator('.template-error')).toBeHidden();
    expect(await template.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()))
      .toMatch(/^data:image\/png;base64,/);
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test('garment exploration follows every listed piece, toggles keyboard focus and clears stale focus', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'sand-tee', bottomId: 'black-cargos' }, saved: [], theme: 'dark',
  })));
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  const list = page.locator('#garment-looks-list');
  const matches = async (ids: string[]) => expect.poll(() => list.locator('[data-garment-look]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('data-garment-look')).sort())).toEqual(garmentLooks(ids).map(outfitKey).sort());
  await expect(page.getByRole('combobox', { name: 'Explore a garment' })).toHaveCount(0);
  expect(await page.locator('.outfit-desk').evaluate(node => {
    const css = getComputedStyle(node);
    return [css.borderTopLeftRadius, css.borderTopRightRadius, css.borderBottomLeftRadius, css.borderBottomRightRadius];
  })).toEqual(['0px', '0px', '0px', '0px']);
  await matches(['sand-tee', 'black-cargos']);
  const focus = page.locator('[data-browse-garment="sand-tee"]');
  await focus.focus(); await page.keyboard.press('Enter');
  await expect(focus).toHaveAttribute('aria-pressed', 'true');
  await expect(focus).toBeFocused();
  await matches(['sand-tee']);
  await page.keyboard.press('Space');
  await expect(focus).toHaveAttribute('aria-pressed', 'false');
  await matches(['sand-tee', 'black-cargos']);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await click(page, page.locator('[data-garment="charcoal-half-sleeve"]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await matches(['sand-tee', 'charcoal-half-sleeve', 'black-cargos']);
  const layered = list.locator('[data-garment-look="sand-tee--black-cargos--charcoal"]');
  await click(page, layered);
  await expect(layered).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-browse-garment="black-cargos"]').click();
  await matches(['black-cargos']);
  await click(page, page.locator('[data-remove-piece="black-cargos"]'));
  await expect(list).toHaveAttribute('data-explored-garment', '');
  await matches(['sand-tee', 'charcoal-half-sleeve']);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await click(page, page.locator('[data-garment="red-tee"]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await matches(['sand-tee', 'charcoal-half-sleeve', 'red-tee']);
  await expect(list).toContainText('No supported looks contain all these pieces together');
  await click(page, page.locator('[data-browse-garment="sand-tee"]'));
  await matches(['sand-tee']);
  await click(page, page.locator('#selection-clear'));
  await expect(list).toHaveAttribute('data-explored-garment', '');
  await matches([]);
  await expect(page.locator('#garment-looks-count')).toContainText('No owned pieces selected');
  await expect(list).toContainText('Choose owned garments in Collection');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await click(page, page.locator('[data-garment="charcoal-half-sleeve"]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await matches(['charcoal-half-sleeve']);
  await bounds(page);
});

test('the reusable layer photo recolours masked sleeves, outer and trousers without changing the model or background', async ({ page }) => {
  await page.goto('./'); await enter(page); await openLayer(page);
  const template = page.locator('#board-detail [data-template-key]');
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  const changes = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement) => {
    const photo = canvas.parentElement!.dataset.templatePhoto!;
    const read = async (path: string) => {
      const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, document.baseURI).href; await image.decode();
      const scratch = document.createElement('canvas'); scratch.width = 600; scratch.height = 800;
      const context = scratch.getContext('2d')!; context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, 600, 800).data;
    };
    const source = await read(photo);
    const masks = await Promise.all([photo.replace('.webp', '-inner.png'), photo.replace('.webp', '-outer.png'), 'editorial/template-masks/skater-jeans-bottom.png'].map(read));
    const result = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
    const changed = [0, 0, 0]; let outside = 0;
    for (let index = 0; index < result.length; index += 4) {
      const differs = [0, 1, 2, 3].some(channel => result[index + channel] !== source[index + channel]);
      masks.forEach((mask, role) => { if (mask[index] > 128 && differs) changed[role]++; });
      if (differs && masks.every(mask => mask[index] === 0)) outside++;
    }
    return { changed, outside };
  });
  changes.changed.forEach(count => expect(count).toBeGreaterThan(1000));
  expect(changes.outside).toBe(0);
  await expect(page.locator('#board-detail .outfit-board img')).toHaveCount(3);
  await expect(template.locator('.template-label')).toHaveCount(0);
  await expect(template.locator('canvas')).toHaveAccessibleName(/Recoloured photographic template:.*not exact fit/);
  await page.locator('#board-close').click();
  await page.locator('#board-mode').selectOption('long');
  await click(page, await boardCard(page, 'lilac-tee--light-grey-jeans--tucked'));
  const tucked = await page.locator('#board-detail [data-template-key]').getAttribute('data-template-photo');
  await page.locator('#board-variant').selectOption('lilac-tee--light-grey-jeans--untucked');
  await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  expect(await page.locator('#board-detail [data-template-key]').getAttribute('data-template-photo')).not.toEqual(tucked);
  await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-key', 'lilac-tee--light-grey-jeans--untucked');
});

test('template review retains export requests and only a saved rating of3 or higher permits new image production', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('red-tee');
  await page.locator('#board-mode').selectOption('layered');
  const key = 'red-tee--white-half-sleeve--black-cargos--layered';
  const group = 'red-tee--white-half-sleeve--black-cargos';
  await click(page, await boardCard(page, key));
  const unrated = await request(page, page.locator('#board-export'));
  expect(unrated.imageGeneration).toMatchObject({ eligible: false, status: 'rate-first', personalRating: null, automaticGeneration: false });
  await page.locator('#board-use').click();
  await expect(page.locator('#selection-board [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  for (const stars of [2, 3]) {
    await click(page, page.locator('#review-combination'));
    const card = page.locator(`[data-combination="${group}"]`);
    await expect(card.locator('[name=rating]')).toBeFocused();
    await select(page, card.locator('[name=rating]'), String(stars));
    await click(page, card.getByRole('button', { name: 'Save rating' }));
    await page.locator('.topbar [data-nav=studio]').click();
    const exported = await request(page, page.locator('#export-combination'));
    expect(exported.selection.garmentIds).toEqual(['red-tee', 'white-half-sleeve', 'black-cargos']);
    expect(exported.template).toMatchObject({ kind: 'masked-photographic-colour-preview', garmentIds: exported.selection.garmentIds, hem: null, generatedImageFiles: 0 });
    expect(exported.imageGeneration).toMatchObject({ personalRating: stars, minimumPersonalRating: 3, eligible: stars >= 3, automaticGeneration: false });
    expect(JSON.stringify(exported.agentBrief)).toContain('durable personal rating');
    await expect(page.locator('#combination-export-status')).toContainText('Download requested');
  }
});

test('template and product references keep complete bounds, alignment and reachable actions in both themes', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 320, height: 640 }, { width: 844, height: 390 }, { width: 1440, height: 1100 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme); await openLayer(page);
      const layout = await page.locator('#board-detail').evaluate(node => {
        const box = (element: Element) => {
          const r = element.getBoundingClientRect();
          return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
        };
        return { root: box(node), template: box(node.querySelector('.outfit-template')!),
          canvas: box(node.querySelector('canvas')!), board: box(node.querySelector('.outfit-board')!) };
      });
      expect(layout.template.width).toBeCloseTo(layout.board.width, 0);
      expect(layout.template.height).toBeCloseTo(layout.board.height, 0);
      expect(layout.canvas.x).toBeGreaterThanOrEqual(layout.template.x);
      expect(layout.canvas.right).toBeLessThanOrEqual(layout.template.right);
      expect(layout.template.right <= layout.board.x + 1 || layout.template.bottom <= layout.board.y + 1).toBe(true);
      await page.locator('#board-export').scrollIntoViewIfNeeded();
      await expect(page.locator('#board-export')).toBeInViewport();
      await bounds(page); await click(page, page.locator('#board-close'));
    }
  }
});

test('unavailable Canvas is reported visibly without substituting a generated model or losing the garments', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('./'); await enter(page); await openLayer(page);
  await expect(page.locator('#board-detail .template-error')).toBeVisible();
  await expect(page.locator('#board-detail canvas')).toBeHidden();
  await expect(page.locator('#board-detail .outfit-board img')).toHaveCount(3);
  await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'failed');
});

test('existing AI outfit images replace templates in boards and review, even below the new-image threshold, without a silent failure fallback', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('charcoal-tee');
  const key = 'charcoal-tee--black-cargos--tucked';
  const card = await boardCard(page, key);
  await expect(page.locator('#board-grid canvas,#board-grid .outfit-quick-look')).toHaveCount(0);
  await expect(card.locator('canvas')).toHaveCount(0);
  await click(page, card);
  await expect(page.locator('#board-detail canvas')).toHaveCount(0);
  const sizes = await page.locator('#board-detail').evaluate(node => {
    const preview = node.querySelector('.outfit-quick-look')!.getBoundingClientRect();
    const board = node.querySelector('.outfit-board')!.getBoundingClientRect();
    const image = node.querySelector('.outfit-editorial-frame img')!.getBoundingClientRect();
    return { previewWidth: preview.width, previewHeight: preview.height, boardWidth: board.width, boardHeight: board.height, imageWidth: image.width };
  });
  expect(sizes.previewWidth).toBeCloseTo(sizes.boardWidth, 0);
  expect(sizes.previewHeight).toBeCloseTo(sizes.boardHeight, 0);
  expect(sizes.imageWidth).toBeGreaterThan(240);
  await expect.poll(() => page.locator('#board-detail .outfit-editorial-frame img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const exported = await request(page, page.locator('#board-export'));
  expect(exported.preview.kind).toBe('existing-ai-editorial');
  expect(exported.template).toBeNull();
  await page.locator('#board-variant').selectOption('charcoal-tee--black-cargos--untucked');
  await expect(page.locator('#board-detail [data-editorial-key]')).toHaveAttribute('data-editorial-key', 'charcoal-tee--black-cargos--untucked');
  await expect(page.locator('#board-detail canvas')).toHaveCount(0);
  await click(page, page.locator('#board-review'));
  const review = page.locator('[data-combination="charcoal-tee--black-cargos"]');
  await expect(review.locator('.outfit-editorial-frame img')).toHaveCount(1);
  await expect(review.locator('canvas')).toHaveCount(0);
  await select(page, review.locator('[name=rating]'), '2');
  await click(page, review.getByRole('button', { name: 'Save rating' }));
  await expect(review.locator('.outfit-editorial-frame img')).toHaveCount(1);
  await expect(review.locator('canvas')).toHaveCount(0);
  await page.route('**/editorial/**', route => route.abort());
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('charcoal-tee');
  await click(page, card);
  await expect(page.locator('#board-detail .outfit-editorial-frame .image-failure')).toBeVisible();
  await expect(page.locator('#board-detail .outfit-editorial-frame .image-failure')).toContainText('No template substituted');
  await expect(page.locator('#board-detail canvas')).toHaveCount(0);
});
