import { expect, test } from '@playwright/test';
import { bounds, click, enter, screen } from './viewport-helpers';

test('garment masks cover the reported sleeve wedge and protect faces, necks and hands', async ({ page }) => {
  await page.goto('./');
  const checks = await page.evaluate(async () => {
    const cases = [
      { name: 'blue-jeans', cloth: [[185, 95], [201, 133], [204, 139], [208, 146], [330, 200], [330, 280]],
        skin: [[225, 170], [300, 100]], background: [[230, 220], [330, 380]] },
      { name: 'black-cargos', cloth: [[1050, 310], [1100, 370], [1190, 440], [1130, 478], [1250, 190], [1080, 274], [1110, 268],
        [1134, 244], [1134, 250], [1132, 256], [1128, 260]],
        skin: [[1080, 250], [1100, 260], [1120, 250], [1200, 310], [1250, 310],
          [1130, 246], [1128, 254], [1126, 258], [1124, 260]],
        background: [[1300, 400], [1005, 400]] },
    ];
    const failures: string[] = [];
    for (const item of cases) {
      const response = await fetch(new URL(`editorial/masks/${item.name}.png`, document.baseURI));
      if (!response.ok) throw new Error(`Mask unavailable: ${item.name}`);
      const image = await createImageBitmap(await response.blob());
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0); image.close();
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      for (const [kind, points] of Object.entries({ cloth: item.cloth, skin: item.skin, background: item.background })) {
        for (const [x, y] of points) {
          if (pixels[(y * canvas.width + x) * 4] !== (kind === 'cloth' ? 255 : 0)) failures.push(`${item.name}: ${kind} at ${x},${y}`);
        }
      }
      if (item.name === 'black-cargos') {
        for (let y = 135; y < 235; y++) for (let x = 1020; x < 1130; x++) {
          if (pixels[(y * canvas.width + x) * 4] !== 0) failures.push(`Face contamination at ${x},${y}`);
        }
      }
    }
    return failures;
  });
  expect(checks).toEqual([]);
});

test('magazine entrance opens a centered photographic outfit with matching title and persistent saves', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('VALET de CHAMBRE');
  await expect(page.locator('.cover-lines h2')).toHaveText('At your service.');
  const masthead = await page.locator('.masthead-word').evaluateAll(words => words.map(word => getComputedStyle(word).fontSize));
  expect(masthead[0]).toBe(masthead[1]);
  expect(await page.locator('.cover-foreground').evaluate(node => Number(getComputedStyle(node).zIndex))).toBeGreaterThan(
    await page.locator('#cover-title').evaluate(node => Number(getComputedStyle(node).zIndex)));
  await expect(page.locator('.cover-photo img')).toBeVisible();
  const magazine = await page.locator('.cover-issue').boundingBox();
  expect(magazine!.width / magazine!.height).toBeCloseTo(2 / 3, 2);
  expect(magazine!.x + magazine!.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0);
  await expect(page.locator('.cover-photo img')).toHaveAttribute('src', /butler-cover/);
  expect(await page.locator('.cover').evaluate(node => getComputedStyle(node, '::before').filter)).toBe('blur(35px)');
  const iconPath = await page.locator('link[rel=icon]').getAttribute('href');
  const icon = await page.request.get(new URL(iconPath!, page.url()).href);
  expect(icon.ok()).toBe(true);
  expect((await icon.body()).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  await bounds(page); await enter(page); await page.evaluate(() => document.fonts.ready);
  expect(await page.locator('#current-title').evaluate(node => getComputedStyle(node).fontFamily)).toContain('Bodoni Moda');
  await expect(page.locator('svg,canvas')).toHaveCount(0);
  const preview = page.locator('#look-photo img');
  for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'blue-jeans', 'black-cargos']) {
    await click(page, page.locator(`[data-garment="${id}"]`));
    await expect(preview).toHaveAttribute('src', new RegExp(id));
    await expect(page.locator(`[data-garment="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
  await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(600);
  const center = await page.locator('.outfit-desk').boundingBox();
  const collection = await page.locator('.wardrobe').boundingBox();
  expect(center!.x + center!.width).toBeLessThan(collection!.x);
  await page.locator('button[data-panel=stylist]').click();
  await expect(page.locator('.wardrobe')).toBeHidden();
  const notes = await page.locator('.stylist').boundingBox();
  expect(center!.x + center!.width).toBeLessThan(notes!.x);
  const title = await page.locator('#current-title').boundingBox();
  expect(title!.y).toBeGreaterThan(center!.y); expect(title!.y + title!.height).toBeLessThan(center!.y + center!.height);
  for (const action of ['#try-look', '#next-look']) {
    const box = await (await screen(page, page.locator(action))).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(60);
  }
  await page.locator('#save-look').click();
  await page.reload(); await enter(page);
  await expect(page.locator('#save-look')).toContainText('Outfit saved');
  await page.locator('[data-nav=saved]').click();
  await click(page, page.locator('[data-wear-saved]').first());
  await expect(page.locator('#current-title')).toHaveText('A good first impression');
  expect(errors).toEqual([]); await bounds(page);
});

test('cover foreground retains the face without hiding the surrounding masthead', async ({ page }) => {
  await page.goto('./');
  const opacity = await page.locator('.cover-foreground').evaluate(async (node: HTMLImageElement) => {
    await node.decode();
    const canvas = new OffscreenCanvas(node.naturalWidth, node.naturalHeight);
    const context = canvas.getContext('2d')!;
    context.drawImage(node, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return [[500, 180], [520, 90], [550, 200], [300, 160], [100, 300], [500, 350]]
      .map(([x, y]) => pixels[(y * canvas.width + x) * 4 + 3]);
  });
  expect(opacity).toEqual([255, 255, 255, 0, 0, 0]);
});

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
  test(`no document or panel scrolling at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size); await page.goto('./'); await bounds(page); await enter(page);
    {
      for (const panel of size.width <= 1050 ? ['wardrobe', 'stylist', 'preview'] : ['wardrobe', 'stylist']) {
        await page.locator(`button[data-panel=${panel}]`).click(); await bounds(page);
      }
    }
    await page.locator('#issue').focus(); await page.mouse.wheel(250, 900); await page.keyboard.press('PageDown');
    await page.keyboard.press('End');
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
    await bounds(page);
    await page.getByRole('button', { name: "Editor's note" }).click();
    const pages = await page.locator('#about-navigation option').count();
    for (let index = 0; index < pages; index++) { await page.locator('#about-navigation select').selectOption(String(index)); await bounds(page); }
    await page.keyboard.press('Escape');
    await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await bounds(page);
  });
}

test('filters, keyboard selection, locked recommendations and export remain available through screens', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('[data-category=top]').click(); await expect(page.locator('.garment-card')).toHaveCount(5);
  await page.locator('#search').fill('lilac'); await expect(page.locator('.garment-card')).toHaveCount(1);
  await (await screen(page, page.locator('[data-garment=lilac-tee]'))).focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#current-title')).toContainText('Pastel');
  await (await screen(page, page.locator('#lock-piece'))).check();
  await click(page, page.locator('#next-look')); await click(page, page.locator('#try-look'));
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'lilac-tee');
  await page.locator('#save-look').click(); await page.locator('[data-nav=saved]').click();
  const pending = page.waitForEvent('download'); await page.locator('#export-looks').click();
  expect((await pending).suggestedFilename()).toBe('valet-saved-outfits.json');
});

test('missing raster assets and blocked legacy storage remain explicit and usable', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); }; });
  await page.route('**/editorial/looks/**', route => route.abort());
  await page.goto('./'); await enter(page);
  await expect(page.locator('#look-photo .image-failure')).toBeVisible();
  await page.locator('#save-look').click();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await bounds(page);
});
