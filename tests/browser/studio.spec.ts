import { expect, test } from '@playwright/test';
import { bounds, click, enter, screen } from './viewport-helpers';

test('magazine entrance opens a centered photographic outfit with matching title and persistent saves', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('VALETde chambre');
  await expect(page.locator('.cover-photo img')).toBeVisible();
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
  const left = await page.locator('.wardrobe').boundingBox(), right = await page.locator('.stylist').boundingBox();
  expect(left!.x + left!.width).toBeLessThan(center!.x); expect(center!.x + center!.width).toBeLessThan(right!.x);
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

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
  test(`no document or panel scrolling at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size); await page.goto('./'); await bounds(page); await enter(page);
    if (size.width <= 1050) {
      for (const panel of ['wardrobe', 'stylist', 'preview']) {
        await page.locator(`[data-panel=${panel}]`).click(); await bounds(page);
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
