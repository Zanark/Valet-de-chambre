import { expect, test } from '@playwright/test';

test('real WebGL wardrobe, all garments, recommendations and saved outfit persistence', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await expect(page.locator('#canvas-host')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.garment-card')).toHaveCount(7);
  await page.screenshot({ path: '.local/screenshots/studio-desktop.png', fullPage: true });
  for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'blue-jeans', 'black-cargos']) {
    await page.locator(`[data-garment="${id}"]`).click();
    await expect(page.locator('#canvas-host')).toHaveAttribute(id.includes('tee') ? 'data-top' : 'data-bottom', id);
    await expect(page.locator(`[data-garment="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.screenshot({ path: '.local/screenshots/studio-back.png' });
  await page.getByRole('button', { name: 'Front', exact: true }).click();
  await page.getByRole('button', { name: 'Rotate mannequin left', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Auto-rotate mannequin' }).click();
  await expect(page.locator('#spin')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.locator('#spin')).toHaveAttribute('aria-pressed', 'false');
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
  await expect(page.locator('#canvas-host')).toHaveAttribute('data-top', 'sand-tee');
  await page.locator('#save-look').click();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#save-look')).toHaveText('Outfit saved');
  await page.locator('.tabs [data-nav="saved"]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export outfits' }).click();
  expect((await download).suggestedFilename()).toBe('valet-saved-outfits.json');
  await page.getByRole('button', { name: 'Wear this' }).click();
  await expect(page.locator('#studio-view')).toBeVisible();
  await page.locator('.tabs [data-nav="saved"]').click();
  await page.getByRole('button', { name: /Remove .* from saved outfits/ }).click();
  await expect(page.locator('.saved-card')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('mobile layout, dark theme, accessible information and no third-party requests', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const external: string[] = [];
  const origin = new URL(test.info().project.use.baseURL as string).origin;
  page.on('request', (request) => { if (!request.url().startsWith(origin) && !request.url().startsWith('data:')) external.push(request.url()); });
  await page.goto('./');
  await expect(page.locator('#canvas-host')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.stage')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: '.local/screenshots/studio-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.screenshot({ path: '.local/screenshots/studio-dark.png', fullPage: true });
  await page.locator('#how-button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('This is a stylized approximation.', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(external).toEqual([]);
});

test('corrupt storage is visible and WebGL loss keeps outfit selection available', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('valet-wardrobe-v1', '{invalid'); });
  await page.goto('./');
  await expect(page.locator('#storage-notice')).toBeVisible();
  await expect(page.locator('#canvas-host')).toHaveAttribute('data-ready', 'true');
  await page.locator('#canvas-host canvas').evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(page.locator('#webgl-fallback')).toBeVisible();
  await expect(page.locator('#rotate-left')).toBeDisabled();
  await page.locator('[data-garment="lilac-tee"]').click();
  await expect(page.locator('#current-description')).toContainText('Lilac');
  await expect(page.locator('#save-look')).toBeEnabled();
});

test('reduced motion never starts automatic rotation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('#canvas-host')).toHaveAttribute('data-ready', 'true');
  await page.locator('#spin').click();
  await expect(page.locator('#spin')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#toast')).toContainText('reduced motion');
});

test('WebGL startup failure leaves an honest usable illustrated wardrobe', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof getContext>) {
      if (String(args[0]).startsWith('webgl')) return null;
      return getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.goto('./');
  await expect(page.locator('#webgl-fallback')).toBeVisible();
  await expect(page.locator('.three-badge')).toHaveText('2D PREVIEW');
  await page.locator('[data-garment="white-tee"]').click();
  await expect(page.locator('#current-description')).toContainText('Cloud white');
  await page.locator('#save-look').click();
  await expect(page.locator('#save-look')).toHaveText('Outfit saved');
  await expect(page.locator('#front')).toBeDisabled();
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
