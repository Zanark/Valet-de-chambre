import { expect, test } from '@playwright/test';
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { boardCard, click, enter, openPanel } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`olive Mandarin uses the brown shirt cut, full light-button front and reference-green products and previews at ${width}px`,
    { tag: '@onboarding-inventory' }, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      const id = 'olive-green-mandarin-collar-shirt';
      await openPanel(page, 'wardrobe');
      await page.locator('#search').fill('Olive Green Mandarin Collar Full Sleeve Shirt');
      const product = page.locator(`#garments [data-garment="${id}"] img`);
      await product.scrollIntoViewIfNeeded();
      await expect(product).toHaveAttribute('src', /revisions\/olive-green-mandarin-collar-shirt-full-button-v3-outlined\.webp\?v=/);
      const productColour = await product.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        const read = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href;
          await image.decode();
          const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
          const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, 600, 800).data;
        };
        const [brown, olive] = await Promise.all([
          'editorial/garments/transparent/brown-mandarin-collar-shirt.webp',
          'editorial/garments/revisions/olive-green-mandarin-collar-shirt-full-button-v3-transparent.webp',
        ].map(read));
        const channels: number[][] = [[], [], []];
        let silhouetteChanges = 0, transparentChanges = 0;
        for (let offset = 0; offset < olive.length; offset += 4) {
          if (olive[offset + 3] !== brown[offset + 3]) silhouetteChanges++;
          if (!brown[offset + 3] && [0, 1, 2, 3].some(channel => olive[offset + channel] !== brown[offset + channel])) transparentChanges++;
          if (brown[offset + 3] < 250 || olive[offset + 1] < 20 || olive[offset + 1] <= olive[offset]) continue;
          for (let channel = 0; channel < 3; channel++) channels[channel].push(olive[offset + channel]);
        }
        const lightButtons = [199, 242, 303, 365, 427, 489, 551, 612].map(y => {
          const pixels = [];
          for (let row = y - 2; row <= y + 2; row++) {
            for (let x = 297; x <= 301; x++) {
              const offset = (row * 600 + x) * 4;
              pixels.push(olive[offset] > 90 && olive[offset] >= olive[offset + 1] - 3);
            }
          }
          return pixels.filter(Boolean).length;
        });
        return { silhouetteChanges, transparentChanges, lightButtons, samples: channels[0].length,
          median: channels.map(values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]) };
      });
      expect(productColour.silhouetteChanges).toBe(0);
      expect(productColour.transparentChanges).toBe(0);
      expect(productColour.samples).toBeGreaterThan(10000);
      expect(productColour.median[1] / productColour.median[0]).toBeCloseTo(71 / 60, 1);
      expect(productColour.median[1] / productColour.median[2]).toBeCloseTo(71 / 57, 1);
      expect(productColour.median[1]).toBeGreaterThan(60);
      expect(productColour.median[1]).toBeLessThan(80);
      expect(productColour.lightButtons.every(count => count >= 5)).toBe(true);
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption(id);
      const kind = width === 390 ? 'pleated' : 'jeans';
      const bottomId = kind === 'pleated' ? 'beige-pleated-joggers' : 'black-cargos';
      await click(page, await boardCard(page, `${id}--${bottomId}--untucked`));
      const template = page.locator('#board-detail [data-template-key]');
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      const base = templates[kind === 'pleated' ? 'mandarin-olive-button-through-pleated' : 'mandarin-olive-button-through-jeans'];
      await expect(template).toHaveAttribute('data-template-photo', base.photo);
      const sampled = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, { registered, kind }) => {
        const read = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href;
          await image.decode();
          const surface = document.createElement('canvas'); surface.width = 600; surface.height = 800;
          const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, 600, 800).data;
        };
        const [original, top, bottom] = await Promise.all([registered.photo, registered.masks.top, registered.masks.bottom].map(read));
        const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        const channels: number[][] = [[], [], []];
        let samples = 0, green = 0, outsideChanged = 0;
        for (let offset = 0; offset < actual.length; offset += 4) {
          if (!top[offset] && !bottom[offset] && [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel])) outsideChanged++;
          if (top[offset] < 250) continue;
          samples++;
          if (actual[offset + 1] > actual[offset] + 2 && actual[offset + 1] > actual[offset + 2] + 3) green++;
          for (let channel = 0; channel < 3; channel++) channels[channel].push(actual[offset + channel]);
        }
        const centers = kind === 'pleated'
          ? [[296, 175], [298, 209], [298, 245], [298, 280], [297, 315], [296, 351]]
          : [[294, 173], [296, 205], [296, 242], [296, 279], [297, 315], [298, 351]];
        const buttons = centers.map(([x, y]) => {
          const offset = (y * 600 + x) * 4;
          return { masked: top[offset], unchanged: [0, 1, 2, 3].every(channel => actual[offset + channel] === original[offset + channel]),
            neutral: actual[offset] >= actual[offset + 1] - 3 };
        });
        return { samples, green, outsideChanged, buttons,
          median: channels.map(values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]) };
      }, { registered: base, kind });
      expect(sampled.samples).toBeGreaterThan(1000);
      expect(sampled.green / sampled.samples).toBeGreaterThan(.9);
      expect(sampled.median[1] / sampled.median[0]).toBeCloseTo(71 / 60, 1);
      expect(sampled.median[1] / sampled.median[2]).toBeCloseTo(71 / 57, 1);
      expect(sampled.outsideChanged).toBe(0);
      expect(sampled.buttons.every(button => !button.masked && button.unchanged && button.neutral)).toBe(true);
      await info.attach('olive-construction-pixels', { body: JSON.stringify({ productColour, sampled }, null, 2), contentType: 'application/json' });
      await info.attach('olive-rendered-preview', { body: await template.locator('canvas').screenshot(), contentType: 'image/png' });
    });
}
