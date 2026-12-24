import { expect, test } from '@playwright/test';
import { bounds, click, enter, openPanel, screen, tool } from './viewport-helpers';

for (const viewport of [
  { width: 2520, height: 1250 },
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
]) {
  test(`navigation order, keyboard and Look width at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const buttons = page.locator('.panel-tabs button');
    await expect(buttons).toHaveText(['Collection', 'Styles', 'The look', 'Compare', 'All outfits']);
    await expect(page.locator('.panel-tabs [data-panel=stylist]')).toHaveCount(0);
    await buttons.first().focus();
    for (let index = 0; index < 5; index++) {
      await expect(buttons.nth(index)).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true');
      if (index < 4) await page.keyboard.press('Tab');
    }
    for (const panel of ['preview', 'compare', 'boards']) {
      await openPanel(page, panel);
      const workspace = await page.locator('.workspace').boundingBox();
      const nav = await page.locator('.panel-tabs').boundingBox();
      expect(Math.abs(nav!.x - workspace!.x)).toBeLessThan(1);
      expect(Math.abs(nav!.width - workspace!.width)).toBeLessThan(1);
    }
    await openPanel(page, 'preview');
    const desk = page.locator('.outfit-desk');
    if (viewport.width > 1050) {
      const columns = await desk.evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' '));
      expect(columns).toHaveLength(3);
      const pieces = await page.locator('.selection-rail').boundingBox();
      const cover = await page.locator('.cover-sheet').boundingBox();
      const looks = await page.locator('.garment-looks').boundingBox();
      expect(pieces!.x + pieces!.width).toBeLessThanOrEqual(cover!.x + 1);
      expect(cover!.x + cover!.width).toBeLessThanOrEqual(looks!.x + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await openPanel(page, 'stylist');
    await expect(page.locator('#tool-pairings .stylist')).toBeVisible();
    await bounds(page);
    await expect(page.locator('.tabs [data-nav=tools]')).toHaveAttribute('aria-current', 'page');
    if (viewport.width <= 700) {
      await expect(page.locator('#tool-picker')).toHaveValue('pairings');
      await page.locator('#tool-picker').focus();
      await page.keyboard.press('Home'); await page.keyboard.press('Enter');
      await expect(page.locator('#tool-daily')).toBeVisible();
    } else {
      await expect(page.locator('[data-tool=pairings]')).toHaveAttribute('aria-pressed', 'true');
      await page.locator('[data-tool=pairings]').focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tool=pairings]')).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('Pairings keeps original controls, selection and pager through Tools changes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await openPanel(page, 'stylist');
  await page.locator('#mood').evaluate(node => { (window as Window & { __pairingsMood?: Element }).__pairingsMood = node; });
  await (await screen(page, page.locator('#mood'))).selectOption('everyday');
  await (await screen(page, page.locator('#lock-piece'))).check();
  await click(page, page.locator('#next-look'));
  const recommendation = await page.locator('#recommendation').textContent();
  const pager = await page.locator('#stylist-navigation select').inputValue();
  await tool(page, 'inventory');
  await tool(page, 'backup');
  await click(page, page.locator('[data-action=backup]'));
  await expect(page.locator('.tool-message')).toContainText('Private backup download prepared');
  await tool(page, 'pairings');
  await expect(page.locator('#try-look')).toBeEnabled();
  await expect(page.locator('#next-look')).toBeEnabled();
  await expect(page.locator('#mood')).toHaveValue('everyday');
  await expect(page.locator('#lock-piece')).toBeChecked();
  expect(await page.locator('#mood').evaluate(node => node === (window as Window & { __pairingsMood?: Element }).__pairingsMood)).toBe(true);
  await expect(page.locator('#recommendation')).toHaveText(recommendation!);
  await expect(page.locator('#stylist-navigation select')).toHaveValue(pager);
  await (await screen(page, page.locator('#try-look'))).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.toast')).toContainText('Selected:');
  await openPanel(page, 'preview');
  await click(page, page.locator('#save-look'));
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await openPanel(page, 'stylist');
  await expect(page.locator('#mood')).toHaveValue('everyday');
  await expect(page.locator('#lock-piece')).toBeChecked();
  await page.evaluate(() => {
    const legacy = document.createElement('button');
    legacy.dataset.panel = 'stylist';
    document.querySelector('#app')!.append(legacy);
    legacy.click(); legacy.remove();
  });
  await expect(page.locator('#tool-pairings .stylist')).toBeVisible();
  await expect(page.locator('.stylist')).toHaveCount(1);
});
