import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { click, enter, setTheme } from './viewport-helpers';

test('all owned default garment references have antialiased white contours and transparent margins', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  const references = await page.locator('#garments [data-garment] img').evaluateAll(images =>
    images.map(image => (image as HTMLImageElement).src));
  expect(references).toHaveLength(17);
  for (const src of references) {
    expect(src).toContain('/editorial/garments/outlined/');
    const pixels = await page.evaluate(async path => {
      const image = new Image(); image.src = path; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
      const bytes = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let white = 0, feather = 0;
      for (let index = 0; index < bytes.length; index += 4) {
        if (bytes[index] === 255 && bytes[index + 1] === 255 && bytes[index + 2] === 255 && bytes[index + 3] > 200) white++;
        if (bytes[index + 3] > 0 && bytes[index + 3] < 255) feather++;
      }
      return { width: canvas.width, height: canvas.height, white, feather, corner: bytes[3] };
    }, src);
    expect(pixels).toMatchObject({ width: 600, height: 800, corner: 0 });
    expect(pixels.white).toBeGreaterThan(500);
    expect(pixels.feather).toBeGreaterThan(500);
  }
});

for (const garmentId of ['sand-half-sleeve', 'navy-half-sleeve']) for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
  test(`${garmentId} onboarding keeps forty groups, both hems, layered templates and exact export at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await click(page, page.locator('#selection-clear'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#looks-garment')).toHaveValue('');
    await page.locator('#looks-garment').selectOption(garmentId);
    await expect(page.locator(`#selected-look [data-selected-piece="${garmentId}"]`)).toHaveCount(1);
    await expect(page.locator('[data-garment-look]')).toHaveCount(45);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(garmentId);
    await expect(page.locator('#boards-count')).toContainText('40 of 235 combinations');
    await page.locator('#board-mode').selectOption('short');
    await expect(page.locator('#board-grid .board-card')).toHaveCount(5);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    await page.locator('#board-hem').selectOption('untucked');
    await click(page, page.locator(`[data-open-board="${garmentId}--black-cargos--untucked"]`));
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expect(template).toContainText('BASE TEXTURE RETAINED / NOT EXACT SMOOTH FABRIC');
    const untucked = await template.getAttribute('data-template-photo');
    await page.locator('#board-variant').selectOption(`${garmentId}--black-cargos--tucked`);
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    expect(await template.getAttribute('data-template-photo')).not.toEqual(untucked);
    await click(page, page.locator('#board-close'));
    await page.locator('#board-hem').selectOption('');
    await page.locator('#board-mode').selectOption('layered');
    await page.locator('#boards-page').selectOption('1');
    await click(page, page.locator(`[data-open-board="lilac-tee--${garmentId}--black-cargos--layered"]`));
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('#board-detail .board-piece')).toHaveCount(3);
    for (const theme of ['light', 'dark'] as const) {
      await click(page, page.locator('#board-close'));
      await setTheme(page, theme);
      await click(page, page.locator(`[data-open-board="lilac-tee--${garmentId}--black-cargos--layered"]`));
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      const frames = await page.locator('#board-detail').evaluate(root => {
        const rect = (selector: string) => {
          const bounds = root.querySelector(selector)!.getBoundingClientRect();
          return { width: bounds.width, height: bounds.height };
        };
        return [rect('.outfit-template'), rect('.outfit-board')];
      });
      expect(frames[0].width).toBeCloseTo(frames[1].width, 0);
      expect(frames[0].height).toBeCloseTo(frames[1].height, 0);
    }
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const download = await pending;
    const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(request.selection.garmentIds).toEqual(['lilac-tee', garmentId, 'black-cargos']);
    expect(request.selection.pieces[1].reference.repositoryPath).toBe(`public/editorial/garments/outlined/${garmentId}.webp`);
    expect(request.template.generatedImageFiles).toBe(0);
    expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
  });
}
