import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import hoodie from '../../src/hoodie-style.json' with { type: 'json' };
import sweatshirt from '../../src/sweatshirt-style.json' with { type: 'json' };
import { sandJoggerColour, sandJoggerEdition, sandJoggerEntries, sandJoggerId } from '../../src/sand-jogger-data';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import { boardCard, bounds, choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

const representatives = [
  { topId: 'black-oversized-hoodie', family: 'hoodie-untucked', rating: 2 },
  { topId: 'grey-oversized-sweatshirt', family: 'sweatshirt-oversized-untucked', rating: 3 },
  { topId: 'olive-sweatshirt', family: 'sweatshirt-relaxed-untucked', rating: 4 },
  { topId: 'raimon-jersey', family: 'cosplay-goenji-shuuya-untucked', rating: 5 },
];
const keys = [...hoodie.garmentIds, ...sweatshirt.garmentIds, 'raimon-jersey'].map(topId => `${topId}--${sandJoggerId}`);
const productRoute = /outlined\/sand-cargo-joggers\.webp\?v=ee29a5a01505$/;

async function expectSandPixels(preview: Locator, topId: string): Promise<void> {
  const recipe = boardForOutfit({ topId, bottomId: sandJoggerId });
  if (!recipe) throw new Error(`Missing installed sand recipe for ${topId}.`);
  const base = photoTemplateFor(recipe);
  await expect(preview).toHaveAttribute('data-template-photo', base.photo);
  await expect(preview).toHaveAttribute('data-template-ready', 'true');
  const audit = await preview.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, source) => {
    const decode = async (path: string) => {
      const image = new Image(); image.crossOrigin = 'anonymous';
      image.src = new URL(path, document.baseURI).href; await image.decode();
      if (image.naturalWidth !== canvas.width || image.naturalHeight !== canvas.height) {
        throw new Error('Photographic base/mask dimensions differ from the rendered sand canvas.');
      }
      const surface = document.createElement('canvas'); surface.width = canvas.width; surface.height = canvas.height;
      const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const original = await decode(source.photo);
    const regions = await Promise.all(Object.entries(source.masks).map(async ([role, path]) => ({ role, pixels: await decode(path!) })));
    const bottom = regions.find(region => region.role === 'bottom');
    if (!bottom) throw new Error('Sand preview has no bottom recolouring mask.');
    const actual = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let outsideChanged = 0, protectedPixels = 0, bottomChanged = 0, alphaChanged = 0;
    const red: number[] = [], green: number[] = [], blue: number[] = [];
    for (let offset = 0; offset < actual.length; offset += 4) {
      const different = [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel]);
      if (regions.every(region => region.pixels[offset] === 0)) {
        protectedPixels++;
        if (different) outsideChanged++;
      }
      if (actual[offset + 3] !== original[offset + 3]) alphaChanged++;
      if (bottom.pixels[offset] > 0 && different) bottomChanged++;
      if (bottom.pixels[offset] < 250 || regions.some(region => region.role !== 'bottom' && region.pixels[offset] > 0)) continue;
      red.push(actual[offset]); green.push(actual[offset + 1]); blue.push(actual[offset + 2]);
    }
    const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    return { outsideChanged, protectedPixels, bottomChanged, alphaChanged, count: red.length,
      median: [median(red), median(green), median(blue)], shades: new Set(red).size };
  }, { photo: base.photo, masks: base.masks });
  expect(audit.protectedPixels).toBeGreaterThan(10000);
  expect(audit.outsideChanged, 'Unmasked model, background and Raimon jersey pixels must remain unchanged').toBe(0);
  expect(audit.alphaChanged).toBe(0);
  expect(audit.bottomChanged).toBeGreaterThan(3000);
  expect(audit.count).toBeGreaterThan(1000);
  expect(audit.shades, 'Sand recolouring must retain photographic fold shading').toBeGreaterThan(15);
  expect(audit.median[0]).toBeGreaterThan(audit.median[1] * 1.04);
  expect(audit.median[1]).toBeGreaterThan(audit.median[2] * 1.1);
  const expected = [1, 3, 5].map(index => {
    const channel = parseInt(sandJoggerColour.slice(index, index + 2), 16) / 255;
    const linear = channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    const scaled = linear * (base.colourScale ?? .68);
    return 255 * (scaled <= .0031308 ? scaled * 12.92 : 1.055 * scaled ** (1 / 2.4) - .055);
  });
  audit.median.forEach((channel, index) => {
    expect(Math.abs(channel - expected[index]), 'Rendered masked colour should remain near shaded sand, not grey/mauve or raw unshaded swatch').toBeLessThan(20);
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`sand-cargo-joggers onboarding ${viewport.width}px exact hoodie, sweatshirt and Raimon pixels, durable ratings, Compare and exports`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    for (const style of [hoodie, sweatshirt]) {
      const family = await openStyle(page, style.styleId);
      await expect(family.locator(`[data-gallery-bottom] option[value="${sandJoggerId}"]`)).toHaveCount(1);
      await expect(family.locator('[data-gallery-tuck],[data-gallery-outer]')).toHaveCount(0);
    }

    for (const { topId, family, rating } of representatives) {
      const key = `${topId}--${sandJoggerId}`;
      const authored = sandJoggerEntries[0].compositions[key];
      await choosePieces(page, topId, sandJoggerId);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-top', topId);
      await expect(page.locator(`#selected-look [data-selected-piece="${sandJoggerId}"] img`)).toHaveAttribute('src', productRoute);
      await expect(page.locator('#current-description')).toContainText('untucked');
      const preview = page.locator('#look-photo [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', family);
      await expectSandPixels(preview, topId);
      await expect(page.locator('#look-rating [data-fashion-score]')).toHaveAttribute('data-score',
        String(authored.assessment.points.reduce((sum, point) => sum + point, 0)));
      await click(page, page.locator('#look-rating button.personal-rating'));
      await page.locator(`#personal-rating-dialog input[value="${rating}"]`).check();
      await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
      await click(page, page.locator('#save-look'));
    }
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'raimon-jersey');
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('5/5');

    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const options = await page.locator('#compare-left option').evaluateAll(elements => elements
      .map(element => (element as HTMLOptionElement).value).filter(value => value.includes('--sand-cargo-joggers')));
    expect(options.sort()).toEqual(keys.map(key => `${key}--untucked`).sort());
    for (const { topId, rating } of representatives) {
      const key = `${topId}--${sandJoggerId}`;
      await page.locator('#compare-left').selectOption(`${key}--untucked`);
      await expectSandPixels(page.locator('#compare-left-result [data-template-key]'), topId);
      await choosePieces(page, topId, sandJoggerId);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#look-rating button.personal-rating')).toContainText(`${rating}/5`);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
    }

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(sandJoggerId);
    await expect(page.locator('#board-grid canvas,#board-grid [data-template-key],#board-grid .outfit-editorial-frame')).toHaveCount(0);
    for (const { topId } of representatives) {
      const key = `${topId}--${sandJoggerId}`;
      await click(page, await boardCard(page, `${key}--untucked`));
      await expect(page.locator('#board-variant')).toBeHidden();
      await expectSandPixels(page.locator('#board-detail [data-template-key]'), topId);
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const download = await pending;
      const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
      expect(request.selection).toMatchObject({ garmentIds: [topId, sandJoggerId], requestedHem: 'untucked', layerOrder: [topId] });
      expect(request.assessment.edition).toBe(sandJoggerEdition);
      expect(request.assessment.total).toBe(sandJoggerEntries[0].compositions[key].assessment.points.reduce((sum, point) => sum + point, 0));
      expect(request.selection.pieces[1].reference.url).toMatch(productRoute);
      expect(request.selection.pieces[1].reference.repositoryPath).toBe('public/editorial/garments/outlined/sand-cargo-joggers.webp');
      expect(request.template).toMatchObject({ garmentIds: [topId, sandJoggerId], hem: 'untucked', approximate: true, generatedImageFiles: 0 });
      expect(request.imageGeneration.automaticGeneration).toBe(false);
      await click(page, page.locator('#board-close'));
    }
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    const choices = handoff.outfitChoices.filter((choice: { outfit: { bottomId: string } }) => choice.outfit.bottomId === sandJoggerId);
    expect(choices.map((choice: { key: string }) => choice.key).sort()).toEqual([...keys].sort());
    for (const choice of choices) {
      expect(choice.recommendation).toMatchObject({ status: 'held', rank: 0 });
      expect(choice.fashionAssessment.edition).toBe(sandJoggerEdition);
      expect(choice.artworkAvailable).toBe(false);
      expect(choice.template).toMatchObject({ hem: 'untucked', generatedImageFiles: 0 });
    }
    for (const { topId, rating } of representatives) {
      const key = `${topId}--${sandJoggerId}`;
      expect(choices.find((choice: { key: string }) => choice.key === key).personalRating).toBe(rating);
      expect(handoff.preferences.saved).toContainEqual({ topId, bottomId: sandJoggerId, id: key });
    }
    await page.keyboard.press('Escape');
    await bounds(page);
  });
}
