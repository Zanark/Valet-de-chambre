import { expect, test } from '@playwright/test';
import revisions from '../../src/editorial-image-revisions.json' with { type: 'json' };
import { boardCard, click, enter, openPanel, openStyle } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`Mandarin Styles has concise copy and an activity-only thumbnail, with newest published shirts ahead of old pieces at ${width}px`,
    { tag: '@onboarding-inventory' }, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      await openPanel(page, 'wardrobe');
      const order = await page.locator('#garments [data-garment]').evaluateAll(cards =>
        cards.map(card => card.getAttribute('data-garment')!));
      const chronology = ['navy-striped-mandarin-shirt', 'baby-pink-textured-mandarin-shirt',
        'mint-mandarin-popover-shirt', 'dark-maroon-mandarin-collar-shirt', 'white-tee'].map(id => order.indexOf(id));
      expect(chronology.every(index => index >= 0)).toBe(true);
      expect(chronology).toEqual([...chronology].sort((a, b) => a - b));
      await page.getByRole('button', { name: 'Styles', exact: true }).click();
      const summary = page.locator('[data-style-family="mandarin-collar"] > summary');
      await expect(summary.locator('.style-info > small')).toHaveText('Band-collar shirts, worn untucked.');
      await expect(summary).not.toContainText('Construction support is not inventory');
      await expect(summary.locator('canvas')).toHaveCount(0);
      const image = summary.locator('img');
      await expect(image).toHaveAttribute('src', new RegExp(`styles/mandarin-table-tennis-v3\\.webp\\?v=${revisions['styles/mandarin-table-tennis-v3']}$`));
      await summary.scrollIntoViewIfNeeded();
      expect(await image.evaluate(async (image: HTMLImageElement) => {
        await image.decode(); return [image.naturalWidth, image.naturalHeight];
      })).toEqual([1086, 1448]);
      const family = await openStyle(page, 'mandarin-collar');
      const details = family.locator('[data-style-options]');
      await click(page, details.locator('summary'));
      const note = details.locator('[data-style-notes]');
      await expect(note).toBeVisible();
      await expect(note).toContainText('Standalone untucked only');
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption('brown-mandarin-collar-shirt');
      await click(page, await boardCard(page, 'brown-mandarin-collar-shirt--black-cargos--untucked'));
      const preview = page.locator('#board-detail [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      await expect(preview).toHaveAttribute('data-template-photo', 'editorial/templates/mandarin/mandarin-button-through-jeans.webp');
    });
}
