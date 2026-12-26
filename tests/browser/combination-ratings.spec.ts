import { wardrobeCounts } from '../wardrobe-counts';
import { expect, test } from '@playwright/test';
import { bounds, click, enter, openTools, select, setTheme, tool } from './viewport-helpers';
import { privateState, restorePrivate } from './private-fixtures';

test('unrated catalogue lists all combinations once, toggles hems and saves one rating without generating images', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await openTools(page); await tool(page, 'combinations');
  await expect(page.locator('#combination-count')).toContainText(`${wardrobeCounts.groups} combinations / ${wardrobeCounts.groups} not yet rated`);
  await expect(page.locator('.combination-card')).toHaveCount(6);
  await select(page, page.locator('#combination-garment'), 'white-tee');
  const card = page.locator('[data-combination="white-tee--blue-jeans"]');
  await expect(card).toHaveCount(1);
  await card.locator('[data-combination-hem]').focus();
  await select(page, card.locator('[data-combination-hem]'), 'white-tee--blue-jeans--untucked');
  await expect(card.locator('[data-combination-hem]')).toBeFocused();
  await expect(card.locator('.board-hem')).toContainText('Untucked');
  await expect(card.locator('.outfit-board img')).toHaveCount(2);
  const before = await privateState(page);
  await select(page, card.locator('[name=rating]'), '5');
  await click(page, card.getByRole('button', { name: 'Save rating' }));
  await expect(card).toHaveCount(0);
  await expect(page.locator('#combination-count')).toContainText(`${wardrobeCounts.groups - 1} not yet rated`);
  const after = await privateState(page);
  expect(after.combinationRatings).toEqual({ 'white-tee--blue-jeans': 5 });
  expect(after.ratings).toEqual(before.ratings);
  await select(page, page.locator('#combination-filter'), 'all');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('YOUR RATING / 5 OF 5');
  await page.reload(); await enter(page);
  await page.locator('.topbar [data-nav=tools]').click(); await tool(page, 'combinations');
  await expect(page.locator('#combination-count')).toContainText(`${wardrobeCounts.groups - 1} not yet rated`);
});

test('legacy conflicting hem ratings remain reviewed and intact, and a board-only combination is rateable', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await openTools(page);
  const data = await privateState(page);
  data.ratings = { 'red-tee--black-cargos': 1, 'red-tee--black-cargos--untucked': 5 };
  await restorePrivate(page, data); await tool(page, 'combinations');
  await expect(page.locator('#combination-count')).toContainText(`${wardrobeCounts.groups - 1} not yet rated`);
  await select(page, page.locator('#combination-garment'), 'red-tee');
  await expect(page.locator('[data-combination="red-tee--black-cargos"]')).toHaveCount(0);
  await select(page, page.locator('#combination-filter'), 'all');
  await expect(page.locator('[data-combination="red-tee--black-cargos"]')).toContainText('different values');
  while (!await page.locator('[data-combination="red-tee--white-half-sleeve--black-cargos"]').count()) {
    await click(page, page.getByRole('button', { name: 'More combinations', exact: true }));
  }
  const card = page.locator('[data-combination="red-tee--white-half-sleeve--black-cargos"]');
  await expect(card.locator('.combination-placeholder')).toHaveText('Dedicated outfit image not created');
  await expect(card.locator('.outfit-board img')).toHaveCount(3);
  await select(page, card.locator('[name=rating]'), '4');
  await click(page, card.getByRole('button', { name: 'Save rating' }));
  expect((await privateState(page)).ratings).toEqual(data.ratings);
  expect((await privateState(page)).combinationRatings['red-tee--white-half-sleeve--black-cargos']).toBe(4);
  await click(page, card.getByRole('button', { name: 'Remove combination rating' }));
  expect((await privateState(page)).combinationRatings).toEqual({});
});

test('combination photographs, placeholders and rating controls stay reachable on phone and desktop in both themes', async ({ page }) => {
  await openTools(page); await tool(page, 'combinations');
  await select(page, page.locator('#combination-garment'), 'white-tee');
  for (const viewport of [{ width: 320, height: 640 }, { width: 1440, height: 1100 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const card = page.locator('[data-combination="white-tee--light-grey-jeans"]');
      await expect(card.locator('.combination-placeholder')).toBeVisible();
      await select(page, card.locator('[name=rating]'), '3');
      await card.getByRole('button', { name: 'Save rating' }).scrollIntoViewIfNeeded();
      await card.getByRole('button', { name: 'Save rating' }).focus();
      await expect(card.getByRole('button', { name: 'Save rating' })).toBeFocused();
      await bounds(page);
    }
  }
});

test('failed garment images are visible and unavailable storage never reports a saved combination rating', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new Error('Storage denied'); } }); });
  await page.route('**/editorial/garments/**', route => route.abort());
  await openTools(page); await tool(page, 'combinations');
  await expect(page.locator('#combination-count')).toContainText('rating status unavailable');
  await page.locator('.combination-card').first().locator('.outfit-board img').first().scrollIntoViewIfNeeded();
  await expect(page.locator('.combination-card').first().locator('.outfit-board .image-failure').first()).toBeVisible();
  const card = page.locator('.combination-card').first();
  await expect(card.getByRole('button', { name: 'Save rating' })).toBeDisabled();
  await expect(card.getByRole('button', { name: 'Fashion score' })).toBeEnabled();
  await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
});
