import { expect, test } from '@playwright/test';

test('photographic magazine, all garments, recommendations and saved outfit persistence', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('VALETde chambre');
  await expect(page.locator('.cover-photo img')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter((font) => font.family === 'Bodoni Moda' && font.status === 'loaded').length)).toBe(2);
  await expect.poll(() => page.locator('.cover-photo img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('svg, canvas')).toHaveCount(0);
  await page.locator('#cover').screenshot({ path: '.local/screenshots/magazine-cover-desktop.png' });
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await expect(page.locator('#issue')).toBeFocused();
  await page.locator('.editorial-spread').screenshot({ path: '.local/screenshots/magazine-editorial.png' });
  await page.locator('.fashion-story').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.fashion-story img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.locator('.fashion-story').screenshot({ path: '.local/screenshots/magazine-expression.png' });
  await expect(page.locator('.garment-card')).toHaveCount(7);
  const editorial = await page.locator('.editorial-photo img').getAttribute('src');
  for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'blue-jeans', 'black-cargos']) {
    await page.locator(`[data-garment="${id}"]`).click();
    await expect(page.locator('#selected-look')).toHaveAttribute(id.includes('tee') ? 'data-top' : 'data-bottom', id);
    await expect(page.locator(`[data-garment="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(page.locator('.editorial-photo img')).toHaveAttribute('src', editorial!);
  await page.locator('#wardrobe').blur();
  await page.locator('.workspace').screenshot({ path: '.local/screenshots/magazine-wardrobe-desktop.png' });
  await page.locator('#search').fill('lilac');
  await expect(page.locator('.garment-card')).toHaveCount(1);
  await page.locator('#search').fill('not-in-wardrobe');
  await expect(page.getByText('No pieces match.')).toBeVisible();
  await page.locator('#search').fill('');
  await page.getByRole('button', { name: 'Tops 5', exact: true }).click();
  await expect(page.locator('.garment-card')).toHaveCount(5);
  await page.getByRole('button', { name: 'All pieces 7', exact: true }).click();
  await page.locator('[data-garment="red-tee"]').click();
  await page.getByLabel('Keep my selected top').check();
  await page.locator('#mood').selectOption('minimal');
  await expect(page.getByText('No matching pairings.')).toBeVisible();
  await expect(page.locator('#try-look')).toBeDisabled();
  await page.getByLabel('Keep my selected top').uncheck();
  await page.locator('#try-look').click();
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'sand-tee');
  await page.locator('#save-look').click();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#save-look')).toContainText('Outfit saved');
  await page.locator('.tabs [data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await page.locator('#saved-view').screenshot({ path: '.local/screenshots/magazine-saved-dark.png' });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export outfits' }).click();
  expect((await download).suggestedFilename()).toBe('valet-saved-outfits.json');
  await page.getByRole('button', { name: 'Use this outfit' }).click();
  await expect(page.locator('#studio-view')).toBeVisible();
  await page.locator('.tabs [data-nav="saved"]').click();
  await page.getByRole('button', { name: /Remove .* from saved outfits/ }).click();
  await expect(page.locator('.saved-card')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('mobile magazine, dark theme, honest information and no third-party requests', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const external: string[] = [];
  const origin = new URL(test.info().project.use.baseURL as string).origin;
  page.on('request', (request) => { if (!request.url().startsWith(origin) && !request.url().startsWith('data:')) external.push(request.url()); });
  await page.goto('./');
  await expect.poll(() => page.locator('.cover-photo img').evaluate((image: HTMLImageElement) => image.currentSrc)).toContain('cover-mobile-');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('#cover').screenshot({ path: '.local/screenshots/magazine-cover-mobile.png' });
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await expect.poll(() => page.locator('.editorial-photo img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.locator('.fashion-story').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.fashion-story img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.locator('.fashion-story').screenshot({ path: '.local/screenshots/magazine-expression-mobile.png' });
  await page.locator('#wardrobe').scrollIntoViewIfNeeded();
  await page.screenshot({ path: '.local/screenshots/magazine-wardrobe-mobile.png' });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.locator('.outfit-column').scrollIntoViewIfNeeded();
  await page.screenshot({ path: '.local/screenshots/magazine-dark-mobile.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('#how-button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('AI-generated editorial, not personal try-on.', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(external).toEqual([]);
});

test('blocked display fonts keep the issue readable and operable', async ({ page }) => {
  await page.route('**/fonts/*.woff2', (route) => route.abort());
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await page.locator('[data-garment="lilac-tee"]').click();
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'lilac-tee');
  await expect(page.locator('#save-look')).toBeEnabled();
});

test('corrupt storage is visible and the pairing desk stays usable', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('valet-wardrobe-v1', '{invalid'); });
  await page.goto('./');
  await expect(page.locator('#storage-notice')).toBeVisible();
  await page.locator('[data-garment="lilac-tee"]').click();
  await expect(page.locator('#current-description')).toContainText('Lilac');
  await expect(page.locator('#save-look')).toBeEnabled();
});

test('keyboard cover entry and reduced motion need no animation or WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to wardrobe' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#wardrobe')).toBeFocused();
  await page.getByRole('link', { name: 'Valet de chambre magazine cover' }).click();
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#issue')).toBeFocused();
  expect(await page.locator('#issue').evaluate((element) => Math.abs(element.getBoundingClientRect().top))).toBeLessThan(30);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('failed photographs show explicit messages without blocking wardrobe actions', async ({ page }) => {
  await page.route('**/editorial/*.webp', (route) => route.abort());
  await page.goto('./');
  await expect(page.locator('.cover-photo .image-failure')).toBeVisible();
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await page.locator('[data-garment="white-tee"]').click();
  await expect(page.locator('#current-description')).toContainText('Cloud white');
  await expect(page.locator('#selected-look .image-failure').first()).toBeVisible();
  await page.locator('#save-look').click();
  await expect(page.locator('#save-look')).toContainText('Outfit saved');
});

test('storage write failure warns that changes are only for this visit', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage blocked', 'QuotaExceededError'); };
  });
  await page.goto('./');
  await page.locator('#save-look').click();
  await expect(page.locator('#storage-notice')).toContainText('this visit only');
  await page.locator('.tabs [data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  const download = page.waitForEvent('download');
  await page.locator('#export-looks').click();
  expect((await download).suggestedFilename()).toBe('valet-saved-outfits.json');
});

test('narrow magazine layout keeps cover entry and navigation inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await page.getByRole('button', { name: 'Saved outfits 0' }).click();
  await expect(page.locator('#saved-view')).toBeVisible();
  await page.getByRole('button', { name: 'Explore your wardrobe' }).click();
  await expect(page.locator('#studio-view')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
