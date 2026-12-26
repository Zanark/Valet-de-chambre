import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import { deepBlackCarpenterEntries, deepBlackCarpenterProduct } from '../../src/deep-black-carpenter-data';
import { editorialPath, editorialRevision } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { photoTemplateFor } from '../../src/outfit-template';
import { boardCard, bounds, choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

const id = deepBlackCarpenterProduct.id;
const rows = deepBlackCarpenterEntries[0].compositions;
const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(id));
const variants = groups.flatMap(group => group.variants);
const key = `white-half-sleeve--${id}`;

async function auditMasks(template: Locator, base: ReturnType<typeof photoTemplateFor>) {
  await expect(template).toHaveAttribute('data-template-photo', base.photo);
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  return template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, source) => {
    const decode = async (path: string) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = new URL(path, document.baseURI).href;
      await image.decode();
      const surface = document.createElement('canvas');
      surface.width = image.naturalWidth;
      surface.height = image.naturalHeight;
      const context = surface.getContext('2d')!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, surface.width, surface.height);
    };
    const original = await decode(source.photo);
    const masks = await Promise.all(Object.entries(source.masks)
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
      .map(async ([role, path]) => ({ role, pixels: await decode(path) })));
    const actual = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    let protectedPixels = 0, changedProtected = 0, changedBottom = 0;
    const bottomValues = new Set<number>();
    for (let offset = 0; offset < actual.data.length; offset += 4) {
      const changed = [0, 1, 2, 3].some(channel => actual.data[offset + channel] !== original.data[offset + channel]);
      if (masks.every(mask => mask.pixels.data[offset] === 0)) {
        protectedPixels++;
        if (changed) changedProtected++;
      }
      if (masks.some(mask => mask.role === 'bottom' && mask.pixels.data[offset] > 128)) {
        if (changed) changedBottom++;
        bottomValues.add(actual.data[offset]);
      }
    }
    return {
      width: canvas.width, height: canvas.height,
      sourceWidth: original.width, sourceHeight: original.height,
      masksMatch: masks.every(mask => mask.pixels.width === canvas.width && mask.pixels.height === canvas.height),
      protectedPixels, changedProtected, changedBottom, bottomValueCount: bottomValues.size,
      png: canvas.toDataURL('image/png').split(',')[1],
    };
  }, { photo: base.photo, masks: base.masks });
}

for (const width of [1440, 390]) {
  test(`deep-black-carpenter-jeans onboarding exact selection, held assessment, saved rating, Compare and exports at ${width}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await enter(page);
    await choosePieces(page, 'white-half-sleeve', id);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const productName = garmentImageName(id);
    const product = page.locator(`#selected-look [data-selected-piece="${id}"] img`);
    await expect(product).toHaveAttribute('src',
      `/Valet-de-chambre/${editorialPath(productName)}?v=${editorialRevision(productName)}`);
    await expect.poll(() => product.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth === 600)).toBe(true);
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    const assessment = rows[key].assessment;
    const score = page.locator('#look-rating button.fashion-score');
    await expect(score).toHaveAttribute('data-score', String(assessment.points.reduce((sum, n) => sum + n, 0)));
    await expect(score).toHaveAttribute('data-score-basis', 'owned');
    await click(page, score);
    await expect(page.locator('#fashion-dialog')).toContainText('Cloud-white waffle against deep-black carpenter denim');
    await expect(page.locator('#fashion-dialog')).toContainText('personal fit unknown');
    await page.keyboard.press('Escape');
    await expect(score).toBeFocused();
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload();
    await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);

    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const comparisonKeys = await page.locator('#compare-left option').evaluateAll(options => options
      .map(option => (option as HTMLOptionElement).value));
    expect(comparisonKeys.filter(value => variants.some(recipe => recipe.key === value)).sort())
      .toEqual(groups.map(group => (group.variants.find(recipe => recipe.images) ?? group.variants[0]).key).sort());
    await page.locator('#compare-left').selectOption(`${key}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', 'carpenter-regular-half-untucked');
    await page.locator('#compare-left-hem').selectOption(`${key}--tucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', 'carpenter-regular-half-tucked');
    await page.locator('#compare-right').selectOption(`grey-ribbed--sand-half-sleeve--${id}--layered`);
    await expect(page.locator('#compare-right-result [data-template-key]')).toHaveAttribute('data-template-family', 'carpenter-regular-skater');
    await bounds(page);

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(id);
    await click(page, await boardCard(page, `${key}--untucked`));
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({
      garmentIds: ['white-half-sleeve', id], requestedHem: 'untucked', status: 'catalogued',
    });
    expect(request.assessment).toMatchObject({ edition: assessment.version, points: assessment.points, note: assessment.note });
    expect(request.imageGeneration).toMatchObject({ automaticGeneration: false, personalRating: 4 });
    expect(request.selection.pieces.find((piece: { id: string }) => piece.id === id).reference.url)
      .toContain(`${editorialPath(productName)}?v=${editorialRevision(productName)}`);
    await page.keyboard.press('Escape');
    await openOptions(page);
    await page.locator('#export-data').click();
    const preferencesPending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const preferences = JSON.parse(await readFile((await (await preferencesPending).path())!, 'utf8'));
    expect(preferences.inventory.find((garment: { id: string }) => garment.id === id)).toBeTruthy();
    expect(preferences.preferences.saved.some((look: { id: string }) => look.id === key)).toBe(true);
    expect(preferences.privateTools.combinationRatings[key] ?? preferences.privateTools.ratings[key]).toBe(4);
    const exported = preferences.outfitChoices.find((look: { key: string }) => look.key === key);
    expect(exported.fashionAssessment).toMatchObject({ edition: assessment.version, points: assessment.points });
  });

  test(`deep-black-carpenter-jeans onboarding both hems and crew layer preserve actual photographic masks at ${width}`, async ({ page }, testInfo) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await enter(page);
    for (const route of [
      { style: 'carpenter-jeans', top: 'white-half-sleeve', hem: 'untucked', privateKey: key, family: 'carpenter-regular-half-untucked' },
      { style: 'carpenter-jeans', top: 'white-half-sleeve', hem: 'tucked', privateKey: `${key}--tucked`, family: 'carpenter-regular-half-tucked' },
      { style: 'grunge', top: 'grey-ribbed', hem: 'layered', privateKey: `grey-ribbed--${id}--warm-sand`, family: 'carpenter-regular-skater' },
    ]) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      const family = await openStyle(page, route.style);
      if (route.hem === 'layered') await family.locator('select[data-gallery-outer="grunge"]').selectOption('sand-half-sleeve');
      await family.locator(`select[data-gallery-top="${route.style}"]`).selectOption(route.top);
      await family.locator(`select[data-gallery-bottom="${route.style}"]`).selectOption(id);
      if (route.hem !== 'layered') {
        const options = family.locator('details[data-style-options]');
        if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
        await options.locator('select[data-gallery-hem="carpenter-jeans"]').selectOption(route.hem);
      }
      const card = family.locator(`button.style-card[data-use-style="${route.style}"]`);
      await expect(card).toHaveAttribute('data-outfit-key', route.privateKey);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      const template = page.locator('#look-photo [data-template-key]');
      await expect(template).toHaveAttribute('data-template-family', route.family);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(route.hem === 'layered' ? 3 : 2);
      expect(await page.locator('#selected-look [data-selected-piece]').evaluateAll(pieces =>
        pieces.map(piece => (piece as HTMLElement).dataset.selectedPiece).sort()))
        .toEqual((route.hem === 'layered' ? [route.top, 'sand-half-sleeve', id] : [route.top, id]).sort());
      const recipe = variants.find(item => item.privateOutfitKeys.includes(route.privateKey))!;
      expect(recipe, 'Actual exact garment/hem/layer recipe must exist').toBeTruthy();
      const audit = await auditMasks(template, photoTemplateFor(recipe));
      expect([audit.width, audit.height]).toEqual([audit.sourceWidth, audit.sourceHeight]);
      expect(audit.masksMatch).toBe(true);
      expect(audit.protectedPixels).toBeGreaterThan(200000);
      expect(audit.changedProtected).toBe(0);
      expect(audit.changedBottom).toBeGreaterThan(3000);
      expect(audit.bottomValueCount, 'Photographic denim shading must not become a flat fill').toBeGreaterThan(10);
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), /approximate|approximation/i);
      await testInfo.attach(`${width}-${route.hem}-photographic-mask-evidence`, {
        body: Buffer.from(audit.png, 'base64'), contentType: 'image/png',
      });
    }
  });
}
