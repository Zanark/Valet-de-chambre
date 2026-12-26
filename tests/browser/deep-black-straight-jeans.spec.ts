import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { deepBlackJeansEntries, deepBlackJeansId } from '../../src/deep-black-straight-jeans-data';
import { outfitCatalogue, type OutfitVariant } from '../../src/outfit-catalogue';
import { photographicPreviewPending, photoTemplateFor } from '../../src/outfit-template';
import type { preferenceExport } from '../../src/preferences-export';
import { boardCard, choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(deepBlackJeansId));
const recipes = groups.flatMap(group => group.variants);
const representatives = new Map(groups.map(group => [group.key, group.variants.find(recipe => recipe.images) ?? group.variants[0]]));
const key = `white-tee--${deepBlackJeansId}`;
const productSource = /outlined\/deep-black-straight-jeans.webp\?v=483f8b9af254$/;

async function selectComparisonVariant(page: Page, recipe: OutfitVariant) {
  const representative = representatives.get(recipe.garmentIds.join('--'))!;
  await page.locator('#compare-left').selectOption(representative.key);
  if (representative.key !== recipe.key) await page.locator('#compare-left-hem').selectOption(recipe.key);
}

for (const width of [1440, 390]) test(`deep-black-straight-jeans onboarding plain denim selection, exact previews, saved rating and exports at ${width}`, async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const style = await openStyle(page, 'minimal');
  await expect(style.locator(`[data-gallery-bottom=minimal] option[value="${deepBlackJeansId}"]`)).toHaveCount(1);
  await choosePieces(page, 'white-tee', deepBlackJeansId);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator(`#selected-look [data-selected-piece="${deepBlackJeansId}"] img`))
    .toHaveAttribute('src', productSource);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-key', `${key}--tucked`);
  await click(page, page.locator('#look-rating button.personal-rating'));
  await expect(page.locator('#personal-rating-dialog')).toHaveAttribute('data-outfit', key);
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const keys = await page.locator('#compare-left option').evaluateAll((options, bottomId) => options
    .map(option => (option as HTMLOptionElement).value).filter(value => value.split('--').includes(bottomId)), deepBlackJeansId);
  expect(keys.sort()).toEqual([...representatives.values()].map(recipe => recipe.key).sort());
  const result = page.locator('#compare-left-result');
  await page.locator('#compare-left').selectOption(`${key}--tucked`);
  await expect(result.locator('[data-template-key]')).toHaveAttribute('data-template-family', 'full-tucked');
  expect(await page.locator('#compare-left-hem option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value).sort())).toEqual([`${key}--tucked`, `${key}--untucked`]);
  await page.locator('#compare-left-hem').selectOption(`${key}--untucked`);
  await expect(result.locator('[data-template-key]')).toHaveAttribute('data-template-family', 'full-untucked');
  await expect(result.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(result).toHaveAttribute('data-recipe', `${key}--untucked`);
  for (const recipe of recipes.filter(photographicPreviewPending)) {
    await selectComparisonVariant(page, recipe);
    await expect(result).toHaveAttribute('data-recipe', recipe.key);
    const preview = recipe.modelPreview;
    if (preview?.status === 'polo-product-only' || preview?.status === 'traditional-product-only') {
      const board = result.locator('[data-board-recipe]');
      await expect(board).toHaveAttribute('data-board-recipe', recipe.key);
      expect(await board.locator('[data-board-piece]').evaluateAll(pieces =>
        pieces.map(piece => piece.getAttribute('data-board-piece')))).toEqual(recipe.garmentIds);
      await expect(page.locator('#compare-left-copy .compare-kind')).toHaveText('Garment board / model editorial not created');
    } else {
      await expect(result.locator('.style-preview-pending')).toContainText(/model preview (unavailable|not available)/i);
    }
    await expect(result.locator('canvas,[data-editorial-key],[data-supplied-worn-key]')).toHaveCount(0);
  }
  if (width === 1440) {
    const selected = new Map<string, OutfitVariant>();
    for (const recipe of recipes.filter(recipe => recipe.supportedByApp && !recipe.images && !photographicPreviewPending(recipe))) {
      const base = photoTemplateFor(recipe);
      if (!base.fixedPhotograph && !selected.has(base.family)) selected.set(base.family, recipe);
    }
    await mkdir('.local/garment-onboarding/deep-black-straight-jeans/rendered', { recursive: true });
    for (const [family, recipe] of selected) {
      await selectComparisonVariant(page, recipe);
      const preview = result.locator('[data-template-key]');
      const base = photoTemplateFor(recipe);
      await expect(preview).toHaveAttribute('data-template-key', recipe.key);
      await expect(preview).toHaveAttribute('data-template-photo', base.photo);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      const audit = await preview.evaluate(async (element, { photo, masks }) => {
        const canvas = element.querySelector('canvas')!;
        const result = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, document.baseURI).href; await image.decode();
          if (image.naturalWidth !== canvas.width || image.naturalHeight !== canvas.height) {
            throw new Error('Photograph and masks must match the native canvas dimensions.');
          }
          const surface = document.createElement('canvas'); surface.width = canvas.width; surface.height = canvas.height;
          surface.getContext('2d')!.drawImage(image, 0, 0);
          return surface.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const source = await decode(photo);
        const regions = await Promise.all(Object.entries(masks).map(async ([role, path]) => ({ role, pixels: await decode(path) })));
        const bottom = regions.find(region => region.role === 'bottom')!.pixels;
        let outsideChanged = 0, bottomChanged = 0;
        for (let offset = 0; offset < result.length; offset += 4) if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          if (bottom[offset] > 0) bottomChanged++;
          if (regions.every(region => region.pixels[offset] === 0)) outsideChanged++;
        }
        return { outsideChanged, bottomChanged, png: canvas.toDataURL('image/png').split(',')[1] };
      }, { photo: base.photo, masks: base.masks });
      expect(audit.outsideChanged).toBe(0); expect(audit.bottomChanged).toBeGreaterThan(3000);
      await writeFile(`.local/garment-onboarding/deep-black-straight-jeans/rendered/${family}.png`, Buffer.from(audit.png, 'base64'));
    }
  }
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(deepBlackJeansId);
  await click(page, await boardCard(page, `${key}--tucked`));
  const requestPending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await requestPending).path())!, 'utf8'));
  const assessment = deepBlackJeansEntries[0].compositions[key].assessment;
  expect(request.selection).toMatchObject({ garmentIds: ['white-tee', deepBlackJeansId], requestedHem: 'tucked',
    status: 'catalogued', matchedOutfitKey: key, layerOrder: ['white-tee'] });
  expect(request.selection.pieces[1].reference.url).toMatch(productSource);
  expect(request.assessment).toMatchObject({ edition: assessment.version, points: assessment.points });
  expect(request.template).toMatchObject({ style: 'full-tucked', hem: 'tucked', generatedImageFiles: 0 });
  expect(request.imageGeneration).toMatchObject({ personalRating: 4, eligible: true, automaticGeneration: false });
  await page.keyboard.press('Escape');

  await openOptions(page); await page.locator('#export-data').click();
  const handoffPending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await handoffPending).path())!, 'utf8')) as ReturnType<typeof preferenceExport>;
  expect(handoff.inventory.find(garment => garment.id === deepBlackJeansId)).toMatchObject({ model: 'jeans' });
  const choices = handoff.outfitChoices.filter(choice => choice.outfit.bottomId === deepBlackJeansId);
  expect(choices.map(choice => choice.key).sort()).toEqual(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort());
  expect(handoff.privateTools.ratings[key]).toBe(4);
  expect(choices.find(choice => choice.key === key)).toMatchObject({ saved: true, personalRating: 4 });
  expect(choices.find(choice => choice.key === `${key}--untucked`)).toMatchObject({ saved: false, personalRating: null });
});
