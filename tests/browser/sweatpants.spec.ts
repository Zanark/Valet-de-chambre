import { expect, test } from '@playwright/test';
import { isSweatpant } from '../../src/sweatpants-data';
import { getGarment, wardrobe } from '../../src/wardrobe';
import { enter, expectedOutlinedProduct, openPanel } from './viewport-helpers';

const bottoms = wardrobe.filter(isSweatpant);
const topId = 'charcoal-half-sleeve';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('Sweatpants is a Bottoms subtype, not an inventory-only section or named Style', async ({ page }) => {
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await enter(page);
  await openPanel(page, 'wardrobe');
  await page.locator('#collection-type-picker>summary').click();
  for (const category of ['athletic', 'footwear', 'other']) {
    await page.locator(`[data-category="${category}"]`).click();
    await expect(page.locator('[data-collection-type="sweatpants"]')).toHaveCount(0);
  }
  await page.locator('[data-category="bottom"]').click();
  const filter = page.locator('[data-collection-type="sweatpants"]');
  await expect(filter).toHaveText(`Sweatpants ${bottoms.length}`);
  await filter.click();
  expect(new Set(await page.locator('#garments [data-garment]').evaluateAll(cards =>
    cards.map(card => (card as HTMLElement).dataset.garment)))).toEqual(new Set(bottoms.map(bottom => bottom.id)));
  if (!bottoms.length) await expect(page.locator('#garments')).toContainText('No pieces match');
  for (const { id } of bottoms) {
    const card = page.locator(`#garments [data-garment="${id}"]`);
    const photo = card.locator('img');
    const { url, image } = expectedOutlinedProduct(id, page.url());
    await photo.scrollIntoViewIfNeeded();
    const decoded = await photo.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return [img.currentSrc, img.naturalWidth, img.naturalHeight];
    });
    expect(decoded).toEqual([url, image.width, image.height]);
    await expect(card.locator('.garment-quantity')).toHaveCount(0);
  }
  await openPanel(page, 'combinations');
  await expect(page.locator('[data-style-family="sweatpants"]')).toHaveCount(0);
  for (const { id } of bottoms) {
    await expect(page.locator(`[data-gallery-bottom] option[value="${id}"]`)).toHaveCount(0);
  }
});

const bottom = bottoms[0];
if (bottom) {
  const baseKey = `${topId}--${bottom.id}`;
  test('manually combines Sweatpants with an exact tee without a substitute model', async ({ page }) => {
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);
    await openPanel(page, 'preview');
    await page.locator('#selection-clear').click();
    await openPanel(page, 'wardrobe');
    await page.locator('[data-category="bottom"]').click();
    await page.locator('#collection-type-picker>summary').click();
    await page.locator('[data-collection-type="sweatpants"]').click();
    await page.locator(`[data-garment="${bottom.id}"]`).click();
    await page.locator('[data-category="top"]').click();
    await page.locator('[data-garment="white-tee"]').click();
    await openPanel(page, 'preview');
    await expect(page.locator('#combination-empty-message')).toContainText('one standalone graphic tee or an eligible oversized half-sleeve tee');
    await expect(page.locator('#look-photo').locator('img, canvas')).toHaveCount(0);
    await expect(page.locator('#save-look')).toBeHidden();
    await page.locator('[data-remove-piece="white-tee"]').click();

    await openPanel(page, 'wardrobe');
    await page.locator('#search').fill(getGarment(topId).name);
    await page.locator(`[data-garment="${topId}"]`).click();
    await openPanel(page, 'preview');
    const board = page.locator('#look-photo .outfit-board');
    const hem = page.getByRole('combobox', { name: 'Outfit hem' });
    await expect(board).toHaveAttribute('data-board-recipe', `${baseKey}--untucked`);
    await expect(page.locator('#look-photo canvas, #look-photo .outfit-editorial-frame')).toHaveCount(0);
    await expect(page.locator('#look-photo .preview-status')).toHaveText('Model preview unavailable');
    await expect(page.locator(`[data-garment-look="${baseKey}"]`)).toContainText('Manual combination');
    await hem.focus();
    await hem.selectOption('tucked');
    await expect(hem).toBeFocused();
    await expect(board).toHaveAttribute('data-board-recipe', `${baseKey}--tucked`);
    await page.locator('#save-look').click();
    await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await enter(page);
    await openPanel(page, 'preview');
    await expect(board).toHaveAttribute('data-board-recipe', `${baseKey}--tucked`);
    await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  });

  test('uses the exact Sweatpants board and untucked Graphic Tee without a second hem', async ({ page }) => {
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);
    await openPanel(page, 'boards');
    await page.locator('#board-garment').selectOption(bottom.id);
    await page.locator('#board-hem').selectOption('tucked');
    await page.locator(`[data-open-board="${baseKey}--tucked"]`).click();
    await expect(page.locator('#board-detail .outfit-board')).toHaveAttribute('data-board-recipe', `${baseKey}--tucked`);
    await expect(page.locator('#board-detail canvas, #board-model:visible')).toHaveCount(0);
    await page.locator('#board-use').click();
    await expect(page.locator('#look-photo .outfit-board')).toHaveAttribute('data-board-recipe', `${baseKey}--tucked`);

    await openPanel(page, 'compare');
    const graphicKey = `eepy-graphic-tee--${bottom.id}--untucked`;
    await page.locator('#compare-left').selectOption(graphicKey);
    await expect(page.locator('#compare-left-hem')).toBeHidden();
    await expect(page.locator('#compare-left-result .outfit-board')).toHaveAttribute('data-board-recipe', graphicKey);
    await expect(page.locator('#compare-left-result canvas, #compare-left-result .outfit-editorial-frame')).toHaveCount(0);
  });
}
