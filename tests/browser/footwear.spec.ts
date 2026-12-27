import { expect, test } from '@playwright/test';
import { click, enter, expectedOutlinedProduct, openPanel, tool } from './viewport-helpers';

const footwear = {
  sneakers: ['brown-sneakers', 'black-sneakers', 'dark-grey-sneakers', 'white-sneakers',
    'white-grey-mid-top-sneakers', 'black-chunky-sneakers', 'beige-chunky-sneakers', 'beige-leaf-green-mid-top-sneakers',
    'black-high-top-sneakers'],
  mojari: ['black-glitter-mojari', 'beige-glitter-mojari'],
} as const;
const ids = new Set<string>(Object.values(footwear).flat());

for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 740 }]) {
  test(`Footwear shows only verified pairs in its own shelf at ${viewport.width}px`, { tag: '@onboarding-inventory' },
    async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      const selectedPieces = page.locator('#selected-look [data-selected-piece]');
      const selectedIds = () => selectedPieces.evaluateAll(elements => elements.map(el => el.getAttribute('data-selected-piece')));
      const before = await selectedIds();
      await openPanel(page, 'wardrobe');
      const tab = page.getByRole('button', { name: /^Footwear\b/ });
      await tab.focus(); await page.keyboard.press('Enter');
      await expect(tab).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.outfit-desk')).toBeHidden();
      const cards = page.locator('#garments [data-garment-record]');
      await expect(cards).toHaveCount(ids.size);
      expect(await cards.evaluateAll(elements => {
        const top = elements[0].getBoundingClientRect().top;
        return elements.filter(el => Math.abs(el.getBoundingClientRect().top - top) < 1).length;
      })).toBe(viewport.width === 1440 ? 6 : 2);
      await expect(page.locator('#garments .garment-quantity, #garments button')).toHaveCount(0);
      await expect(page.locator('[data-garment-record=white-mid-top-sneakers]')).toHaveCount(0);
      for (const [type, group] of Object.entries(footwear)) {
        await click(page, page.locator(`[data-collection-type="${type}"]`));
        await expect(cards).toHaveCount(group.length);
        for (const id of group) {
          const card = page.locator(`[data-garment-record="${id}"]`);
          await expect(card).toHaveCount(1);
          const img = card.locator('img');
          await img.scrollIntoViewIfNeeded();
          const product = expectedOutlinedProduct(id, page.url());
          const url = new URL(product.url);
          await expect(img).toHaveAttribute('src', `${url.pathname}${url.search}`);
          await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(product.image.width);
        }
      }
      await page.getByRole('button', { name: /^All pieces\b/ }).click();
      await expect(cards).toHaveCount(0);
      await page.locator('#search').fill('glitter mojari');
      await expect(page.locator('#garments .garment-card')).toHaveCount(0);
      expect(await selectedIds()).toEqual(before);
    });
}

test('Footwear stays out of selectors and counts Spending by pair', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await page.goto('./'); await enter(page);
  await openPanel(page, 'boards');
  const options = (selector: string) => page.locator(`${selector} option`).evaluateAll(items =>
    items.map(item => (item as HTMLOptionElement).value));
  expect((await options('#board-garment')).some(id => ids.has(id))).toBe(false);
  await page.locator('.topbar [data-nav=tools]').click();
  await tool(page, 'combinations');
  expect((await options('#combination-garment')).some(id => ids.has(id))).toBe(false);
  await tool(page, 'spending');
  await expect(page.locator('[data-spending-category=sneakers]')).toContainText('9 unknown');
  await expect(page.locator('[data-spending-category=mojari]')).toContainText('2 unknown');
  await page.locator('#spending-category').selectOption('sneakers');
  const shoe = page.locator('[data-spending-piece=white-sneakers]');
  await expect(shoe).toContainText('Cost unknown');
  await expect(shoe.locator('a')).toHaveCount(0);
  await click(page, shoe.locator('button'));
  await expect(page.getByLabel('Amount per pair (INR, optional)')).toHaveValue('');
});
