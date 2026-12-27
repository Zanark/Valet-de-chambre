import { expect, test } from '@playwright/test';
import { click, enter, expectedOutlinedProduct, openPanel, tool } from './viewport-helpers';

const vests = [
  ['white-sleeveless-vest', 1], ['pink-sleeveless-vest', 2], ['mint-sleeveless-vest', 3],
  ['navy-sleeveless-vest', 3], ['black-sleeveless-vest', 3], ['black-jersey-vest', 2],
  ['red-striped-jersey-vest', 1], ['light-grey-jersey-vest', 2], ['olive-jersey-vest', 1],
] as const;
const ids = vests.map(([id]) => id);
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 740 }]) {
  test(`Others shows one read-only product card per vest and badges only multiples at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const selection = page.locator('#selected-look [data-selected-piece]');
    const selected = () => selection.evaluateAll(pieces => pieces.map(piece => piece.getAttribute('data-selected-piece')));
    const before = await selected();
    await openPanel(page, 'wardrobe');
    const filters = page.getByRole('group', { name: 'Filter garments' }).getByRole('button');
    expect(await filters.evaluateAll(items => items.map(item => (item as HTMLButtonElement).dataset.category)))
      .toEqual(['all', 'top', 'bottom', 'accessory', 'other']);
    await expect(page.locator('#garments [data-garment-record]')).toHaveCount(0);
    const others = page.getByRole('button', { name: /^Others\b/ });
    await others.focus(); await page.keyboard.press('Enter');
    await expect(others).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.outfit-desk')).toBeHidden();
    await expect(page.locator('#garments .garment-card')).toHaveCount(9);
    const firstRow = await page.locator('#garments .garment-card').evaluateAll(cards => {
      const top = cards[0].getBoundingClientRect().top;
      return cards.filter(card => Math.abs(card.getBoundingClientRect().top - top) < 1).length;
    });
    expect(firstRow).toBe(viewport.width === 1440 ? 6 : 2);
    await expect(page.locator('#garments button')).toHaveCount(0);
    await expect(page.locator('#garments .garment-quantity')).toHaveCount(6);
    for (const [id, quantity] of vests) {
      const card = page.locator(`[data-garment-record="${id}"]`);
      const image = card.locator('img');
      const url = new URL(expectedOutlinedProduct(id, page.url()).url);
      await expect(image).toHaveAttribute('src', `${url.pathname}${url.search}`);
      const badge = card.locator('.garment-quantity');
      if (quantity > 1) {
        await expect(badge).toHaveText(String(quantity));
        await expect(badge).toHaveAccessibleName(`${quantity} owned copies`);
        const [label, frame] = await Promise.all([badge.boundingBox(), card.locator('.garment-art').boundingBox()]);
        expect(label!.x + label!.width).toBeLessThan(frame!.x + frame!.width);
        expect(frame!.x + frame!.width - label!.x - label!.width).toBeLessThan(12);
        expect(label!.y - frame!.y).toBeGreaterThan(0);
        expect(label!.y - frame!.y).toBeLessThan(12);
      } else await expect(badge).toHaveCount(0);
    }
    const lightBlue = page.locator('[data-garment-record=mint-sleeveless-vest]');
    const label = lightBlue.getByText('Light blue sleeveless vest', { exact: true });
    await expect(label).toBeVisible();
    await lightBlue.locator('img').scrollIntoViewIfNeeded();
    await expect.poll(() => lightBlue.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(600);
    await label.click();
    expect(await selected()).toEqual(before);
    if (viewport.width === 1440) {
      await page.locator('#collection-sort-label').click();
      await page.getByRole('button', { name: 'Number of pieces', exact: true }).click();
      const cardIds = () => page.locator('[data-garment-record]').evaluateAll(cards =>
        cards.map(card => card.getAttribute('data-garment-record')));
      expect((await cardIds()).slice(0, 3)).toEqual([
        'mint-sleeveless-vest', 'navy-sleeveless-vest', 'black-sleeveless-vest',
      ]);
      await page.getByRole('button', { name: 'Sort ascending', exact: true }).click();
      expect((await cardIds()).slice(0, 3)).toEqual([
        'white-sleeveless-vest', 'red-striped-jersey-vest', 'olive-jersey-vest',
      ]);
    }
    await page.getByRole('button', { name: /^All pieces\b/ }).click();
    await expect(page.locator('#garments [data-garment-record]')).toHaveCount(0);
    await page.locator('#search').fill('Light blue sleeveless vest');
    await expect(page.locator('#garments .garment-card')).toHaveCount(0);
  });
}

test('Others cannot be chosen for boards or ratings and Spending uses unit prices for all copies', async ({ page }) => {
  const shoppingRequests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).hostname === 'www.amazon.in') shoppingRequests.push(request.url()); });
  await page.goto('./'); await enter(page);
  await openPanel(page, 'boards');
  const options = async (selector: string) => page.locator(`${selector} option`).evaluateAll(items =>
    items.map(item => (item as HTMLOptionElement).value));
  expect((await options('#board-garment')).some(id => ids.includes(id as (typeof ids)[number]))).toBe(false);
  await page.locator('.topbar [data-nav=tools]').click();
  await tool(page, 'combinations');
  expect((await options('#combination-garment')).some(id => ids.includes(id as (typeof ids)[number]))).toBe(false);
  await tool(page, 'spending');
  await page.locator('#spending-category').selectOption('sleeveless-vests');
  await expect(page.locator('.spending-piece')).toHaveCount(5);
  const pink = page.locator('[data-spending-piece=pink-sleeveless-vest]');
  await expect(pink).toContainText(`${currency.format(233)} each`);
  await expect(pink.locator('a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0GS6JZXY9');
  await page.locator('#spending-category').selectOption('jersey-vests');
  await expect(page.locator('.spending-piece')).toHaveCount(4);
  const grey = page.locator('[data-spending-piece=light-grey-jersey-vest]');
  await expect(grey).toContainText(`${currency.format(167)} each`);
  await expect(grey.locator('a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0FLX3D1LN');
  await click(page, grey.locator('button'));
  await expect(page.getByLabel('Amount per item (INR, optional)')).toHaveValue('167');
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('[data-spending-category=sleeveless-vests]')).toContainText(`12 owned · ${currency.format(2796)} recorded`);
  await expect(page.locator('[data-spending-category=jersey-vests]')).toContainText(`6 owned · ${currency.format(1002)} recorded`);
  expect(shoppingRequests).toEqual([]);
});
