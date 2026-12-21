import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import registeredTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { click, enter, setTheme } from './viewport-helpers';

async function expectDuskyBlue(template: Locator): Promise<void> {
  const photo = await template.getAttribute('data-template-photo');
  const base = Object.values(registeredTemplates).find(candidate => candidate.photo === photo);
  if (!base) throw new Error('No registered photographic base for colour verification.');
  const mask = 'outer' in base.masks ? base.masks.outer : 'top' in base.masks ? base.masks.top : undefined;
  if (!mask) throw new Error('No shirt mask for colour verification.');
  const samples = await template.evaluate(async (element, path) => {
    const canvas = element.querySelector('canvas')!;
    const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
    const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
    const surface = document.createElement('canvas'); surface.width = 600; surface.height = 800;
    const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
    const matte = context.getImageData(0, 0, 600, 800).data;
    const chroma: number[] = [], blue: number[] = [];
    for (let offset = 0; offset < actual.length; offset += 4) {
      if (matte[offset] < 250) continue;
      const channels = [actual[offset], actual[offset + 1], actual[offset + 2]];
      const maximum = Math.max(...channels);
      if (!maximum) continue;
      chroma.push((maximum - Math.min(...channels)) / maximum);
      blue.push(channels[2]);
    }
    chroma.sort((a, b) => a - b); blue.sort((a, b) => a - b);
    return { count: blue.length, chroma: chroma[Math.floor(chroma.length / 2)], blue: blue[Math.floor(blue.length / 2)] };
  }, mask);
  expect(samples.count).toBeGreaterThan(1000);
  expect(samples.chroma).toBeLessThan(.5);
  expect(samples.blue).toBeLessThan(140);
}

test('all owned default garment references have antialiased white contours and transparent margins', { tag: '@onboarding-inventory' }, async ({ page }) => {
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
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
    if (garmentId === 'navy-half-sleeve') await expect(template).toContainText('BASE TEXTURE RETAINED / NOT EXACT SMOOTH FABRIC');
    const untucked = await template.getAttribute('data-template-photo');
    await page.locator('#board-variant').selectOption(`${garmentId}--black-cargos--tucked`);
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
    expect(await template.getAttribute('data-template-photo')).not.toEqual(untucked);
    await click(page, page.locator('#board-close'));
    await page.locator('#board-hem').selectOption('');
    await page.locator('#board-mode').selectOption('layered');
    await page.locator('#boards-page').selectOption('1');
    await click(page, page.locator(`[data-open-board="lilac-tee--${garmentId}--black-cargos--layered"]`));
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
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
