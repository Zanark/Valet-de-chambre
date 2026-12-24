import { expect, test } from '@playwright/test';
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { boardCard, click, enter, openPanel } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`olive Mandarin correction is visibly green in products and masked previews at ${width}px`,
    { tag: '@onboarding-inventory' }, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      const id = 'olive-green-mandarin-collar-shirt';
      await openPanel(page, 'wardrobe');
      await page.locator('#search').fill('Olive Green Mandarin Collar Full Sleeve Shirt');
      const product = page.locator(`#garments [data-garment="${id}"] img`);
      await product.scrollIntoViewIfNeeded();
      await expect(product).toHaveAttribute('src', /revisions\/olive-green-mandarin-collar-shirt-greener-v2-outlined\.webp\?v=/);
      const productColour = await product.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
        const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
        const data = context.getImageData(0, 0, 600, 800).data;
        let fabric = 0, green = 0;
        for (let offset = 0; offset < data.length; offset += 4) {
          if (data[offset + 3] < 245 || Math.min(data[offset], data[offset + 1], data[offset + 2]) > 220) continue;
          fabric++;
          if (data[offset + 1] > data[offset] * 1.18 && data[offset + 1] > data[offset + 2] * 1.4) green++;
        }
        return { fabric, green };
      });
      expect(productColour.fabric).toBeGreaterThan(10000);
      expect(productColour.green / productColour.fabric).toBeGreaterThan(.8);
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption(id);
      const bottomId = width === 390 ? 'beige-pleated-joggers' : 'black-cargos';
      await click(page, await boardCard(page, `${id}--${bottomId}--untucked`));
      const template = page.locator('#board-detail [data-template-key]');
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      const base = templates[width === 390 ? 'mandarin-popover-pleated' : 'mandarin-popover-jeans'];
      const sampled = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, registered) => {
        const read = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href;
          await image.decode();
          const surface = document.createElement('canvas'); surface.width = 600; surface.height = 800;
          const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, 600, 800).data;
        };
        const [original, top, bottom] = await Promise.all([registered.photo, registered.masks.top, registered.masks.bottom].map(read));
        const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        let samples = 0, green = 0, outsideChanged = 0;
        for (let offset = 0; offset < actual.length; offset += 4) {
          if (!top[offset] && !bottom[offset] && [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel])) outsideChanged++;
          if (top[offset] < 250) continue;
          samples++;
          if (actual[offset + 1] > actual[offset] * 1.18 && actual[offset + 1] > actual[offset + 2] * 1.4) green++;
        }
        return { samples, green, outsideChanged };
      }, base);
      expect(sampled.samples).toBeGreaterThan(1000);
      expect(sampled.green / sampled.samples).toBeGreaterThan(.9);
      expect(sampled.outsideChanged).toBe(0);
    });
}
