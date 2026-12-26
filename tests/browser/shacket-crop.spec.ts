import { expect, test } from '@playwright/test';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { boardCard, bounds, enter } from './viewport-helpers';

test('cropped shacket previews retain their native centre proportions on desktop and phone', async ({ page }) => {
  const shacket = 'navy-corduroy-shacket';
  const recipe = outfitCatalogue().flatMap(group => group.variants).find(variant =>
    variant.supportedByApp && !variant.images && variant.garmentIds[0] === 'white-tee'
    && variant.garmentIds.includes(shacket) && variant.garmentIds.at(-1) === 'black-cargos')!;
  expect(recipe).toBeDefined();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(shacket);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const card = await boardCard(page, recipe.key);
    await card.click();
    const template = page.locator('#board-dialog .outfit-template');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expect(template).toHaveAttribute('data-template-photo', /shacket-cargo-central-v1\.webp$/);
    const canvas = template.locator('canvas');
    await expect(canvas).toHaveAttribute('width', '534');
    await expect(canvas).toHaveAttribute('height', '800');
    const box = await canvas.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(534 / 800, 2);
    await bounds(page);
    await page.locator('#board-close').click();
  }
});
