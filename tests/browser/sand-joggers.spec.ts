import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import hoodie from '../../src/hoodie-style.json' with { type: 'json' };
import sweatshirt from '../../src/sweatshirt-style.json' with { type: 'json' };
import graphicContract from '../../src/graphic-tees-contract.json' with { type: 'json' };
import graphicArtwork from '../../src/graphic-tees-templates.json' with { type: 'json' };
import { graphicTeeCombinations, graphicTeeEntries, graphicTeeGarmentIds, graphicTeeKey, graphicTeeProducts, graphicTeesEdition, graphicTeeReferenceOnlyIds } from '../../src/graphic-tees-data';
import { fashionAutomationRubric } from '../../src/fashion-evidence';
import { sandJoggerColour, sandJoggerEdition, sandJoggerEntries, sandJoggerId } from '../../src/sand-jogger-data';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import { boardCard, bounds, choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

const representatives = [
  { topId: 'black-oversized-hoodie', family: 'hoodie-untucked', rating: 2 },
  { topId: 'grey-oversized-sweatshirt', family: 'sweatshirt-oversized-untucked', rating: 3 },
  { topId: 'olive-sweatshirt', family: 'sweatshirt-relaxed-untucked', rating: 4 },
  { topId: 'raimon-jersey', family: 'cosplay-goenji-shuuya-untucked', rating: 5 },
];
const keys = [...hoodie.garmentIds, ...sweatshirt.garmentIds, 'raimon-jersey'].map(topId => `${topId}--${sandJoggerId}`);
const originalTopIds = [...hoodie.garmentIds, ...sweatshirt.garmentIds, 'raimon-jersey'];
const graphicIds = graphicTeeProducts.map(garment => garment.id);
const graphicLooks = graphicTeeCombinations().filter(outfit => outfit.bottomId === sandJoggerId);
const graphicKeys = graphicLooks.map(graphicTeeKey);
const expectedGraphicKeys = graphicIds.flatMap(topId => [
  `${topId}--${sandJoggerId}`,
  ...graphicContract.innerIdsAtReview.map(innerId => `${innerId}--${sandJoggerId}--owned-${topId}`),
]);
const reviewedGraphicLooks = graphicLooks.filter(outfit => !outfit.layered || outfit.topId === 'white-tee');
const productRoute = /outlined\/sand-cargo-joggers\.webp\?v=ee29a5a01505$/;
const graphicRecipes = graphicLooks.map(outfit => {
  const recipe = boardForOutfit(outfit);
  if (!recipe) throw new Error(`Missing exact Graphic sand recipe: ${graphicTeeKey(outfit)}`);
  return recipe;
});

async function expectGraphicPreview(preview: Locator, outfit: typeof graphicLooks[number]): Promise<void> {
  const recipe = boardForOutfit(outfit)!;
  if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
    await expect(preview).toContainText('for garment references only');
    await expect(preview.locator('canvas')).toHaveCount(0);
    return;
  }
  const base = photoTemplateFor(recipe);
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-key', recipe.key);
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-family', base.family);
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-photo', base.photo);
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(preview.locator('canvas')).toHaveCount(1);
  await expect(preview.locator('.style-preview-pending,.outfit-editorial-frame')).toHaveCount(0);
}

function expectGraphicMetadata(value: { template: unknown; modelPreview: unknown }, outfit: typeof graphicLooks[number]): void {
  const recipe = boardForOutfit(outfit)!;
  const garmentIds = graphicTeeGarmentIds(outfit);
  const graphicId = garmentIds[outfit.layered ? 1 : 0];
  if (graphicTeeReferenceOnlyIds.has(graphicId)) {
    expect(value).toMatchObject({ template: null, modelPreview: {
      status: 'graphic-template-artwork-unavailable', templateRoute: outfit.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone',
      artwork: [], garmentIds, hem: recipe.hem, generatedImageFiles: 0,
    } });
    return;
  }
  const base = photoTemplateFor(recipe);
  expect(value.template).toMatchObject({ approximate: true, style: base.family, sourcePhoto: base.photo,
    sourceSHA256: base.sha256, masks: base.masks, garmentIds, hem: recipe.hem, generatedImageFiles: 0 });
  expect(value.modelPreview).toMatchObject({
    status: graphicContract.preview.status, garmentIds, hem: recipe.hem, graphicTeeHem: 'untucked',
    innerHem: outfit.layered ? 'tucked' : null, sourcePhoto: base.photo, sourceSHA256: base.sha256, family: base.family,
    generatedImageFiles: 0, printPreserving: true, artworkSide: 'front',
    artwork: graphicArtwork.garments[graphicId as keyof typeof graphicArtwork.garments],
    limits: base.limits,
  });
}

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
      const bottoms = family.locator(`select[data-gallery-bottom="${style.styleId}"]`);
      await expect(bottoms).toHaveCount(1);
      await expect(bottoms.locator(`option[value="${sandJoggerId}"]`)).toHaveCount(1);
      await expect(family.locator('label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves],[data-gallery-outer])')).toHaveCount(0);
    }

    for (const { topId, family, rating } of representatives) {
      const key = `${topId}--${sandJoggerId}`;
      const authored = sandJoggerEntries[0].compositions[key];
      await choosePieces(page, topId, sandJoggerId);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-top', topId);
      await expect(page.locator(`#selected-look [data-selected-piece="${sandJoggerId}"] img`)).toHaveAttribute('src', productRoute);
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'untucked');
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
    const originalOptions = options.filter(option => keys.some(key => option === key || option.startsWith(`${key}--`)));
    expect(originalOptions.sort()).toEqual(keys.map(key => `${key}--untucked`).sort());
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
    const expectedBoardKeys = [...keys.map(key => `${key}--untucked`), ...graphicRecipes.map(recipe => recipe.key)];
    const boardPages = await page.locator('#boards-page option').evaluateAll(elements =>
      elements.map(element => (element as HTMLOptionElement).value));
    expect(boardPages).toEqual(Array.from({ length: Math.ceil(expectedBoardKeys.length / 12) }, (_, index) => String(index)));
    const found: string[] = [];
    for (const [index, value] of boardPages.entries()) {
      await page.locator('#boards-page').selectOption(value);
      await expect(page.locator('#board-grid .board-card')).toHaveCount(Math.min(12, expectedBoardKeys.length - index * 12));
      found.push(...await page.locator('#board-grid [data-open-board]').evaluateAll(cards =>
        cards.map(card => card.getAttribute('data-open-board')!)));
      await expect(page.locator('#board-grid canvas,#board-grid [data-template-key],#board-grid .outfit-editorial-frame')).toHaveCount(0);
    }
    expect(found.sort()).toEqual(expectedBoardKeys.sort());
    expect(new Set(found).size).toBe(expectedBoardKeys.length);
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
    const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string; bottomId: string } }) =>
      choice.outfit.bottomId === sandJoggerId && originalTopIds.includes(choice.outfit.topId));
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

  test(`sand-cargo-joggers onboarding ${viewport.width}px all Graphic identities have exact garment boards`, async ({ page }) => {
    expect([...graphicKeys].sort()).toEqual([...expectedGraphicKeys].sort());
    expect(graphicLooks.filter(outfit => !outfit.layered)).toHaveLength(graphicIds.length);
    expect(graphicLooks.filter(outfit => outfit.layered)).toHaveLength(graphicIds.length * graphicContract.innerIdsAtReview.length);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(sandJoggerId);
    const found: string[] = [];
    const pages = await page.locator('#boards-page option').evaluateAll(elements =>
      elements.map(element => (element as HTMLOptionElement).value));
    const total = keys.length + expectedGraphicKeys.length;
    expect(pages).toEqual(Array.from({ length: Math.ceil(total / 12) }, (_, index) => String(index)));
    for (const [index, value] of pages.entries()) {
      await page.locator('#boards-page').selectOption(value);
      await expect(page.locator('#board-grid .board-card')).toHaveCount(Math.min(12, total - index * 12));
      found.push(...await page.locator('#board-grid [data-open-board]').evaluateAll(cards =>
        cards.map(card => card.getAttribute('data-open-board')!)));
      await expect(page.locator('#board-grid canvas,#board-grid [data-template-key],#board-grid .outfit-editorial-frame')).toHaveCount(0);
    }
    const graphicBoards = found.filter(key => key.split('--').some(id => graphicIds.includes(id)));
    expect(graphicBoards.sort()).toEqual(graphicRecipes.map(recipe => recipe.key).sort());
    expect(found.filter(key => !graphicBoards.includes(key)).sort()).toEqual(keys.map(key => `${key}--untucked`).sort());
    expect(new Set(found).size).toBe(total);
    await bounds(page);
  });

  for (const layered of [false, true]) {
    const role = layered ? 'layered' : 'standalone';
    const looks = reviewedGraphicLooks.filter(outfit => Boolean(outfit.layered) === layered);

    test(`sand-cargo-joggers onboarding ${viewport.width}px Compare preserves every ${role} Graphic preview`, async ({ page }) => {
      expect(looks).toHaveLength(graphicIds.length);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      if (!layered) {
        const options = await page.locator('#compare-left option').evaluateAll(elements => elements
          .map(element => (element as HTMLOptionElement).value).filter(value => value.includes('--sand-cargo-joggers')));
        expect(options.filter(option => option.split('--').some(id => graphicIds.includes(id))).sort())
          .toEqual(graphicRecipes.map(recipe => recipe.key).sort());
        expect(options).toHaveLength(keys.length + expectedGraphicKeys.length);
      }
      for (const outfit of looks) {
        await page.locator('#compare-left').selectOption(boardForOutfit(outfit)!.key);
        await expectGraphicPreview(page.locator('#compare-left-result'), outfit);
      }
    });

    test(`sand-cargo-joggers onboarding ${viewport.width}px ${role} Graphic requests retain exact pieces and preview limits`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption(sandJoggerId);
      await page.locator('#board-hem').selectOption(layered ? graphicContract.innerHem : 'untucked');
      const pager = page.locator('#boards-page');
      const wanted = new Map(looks.map(outfit => [boardForOutfit(outfit)!.key, outfit]));
      for (const value of await pager.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))) {
        await pager.selectOption(value);
        const visible = await page.locator('#board-grid [data-open-board]').evaluateAll(cards =>
          cards.map(card => card.getAttribute('data-open-board')!));
        for (const boardKey of visible) {
          const outfit = wanted.get(boardKey);
          if (!outfit) continue;
          const key = graphicTeeKey(outfit);
          const garmentIds = graphicTeeGarmentIds(outfit);
          const hem = outfit.layered ? graphicContract.innerHem : 'untucked';
          await page.locator(`[data-open-board="${boardKey}"]`).click();
          await expectGraphicPreview(page.locator('#board-detail'), outfit);
          const pending = page.waitForEvent('download');
          await click(page, page.locator('#board-export'));
          const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
          expect(request.selection).toMatchObject({
            garmentIds, matchedOutfitKey: key, requestedHem: hem, layerOrder: garmentIds.slice(0, -1),
          });
          expect(request.selection.pieces.map((piece: { id: string }) => piece.id)).toEqual(garmentIds);
          expect(request.selection.pieces.find((piece: { id: string }) => piece.id === sandJoggerId).reference.url).toMatch(productRoute);
          const referenceOnly = garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id));
          const authored = graphicTeeEntries.find(entry => garmentIds.includes(entry.garment.id))?.compositions[key]?.assessment;
          if (referenceOnly) expect(request.assessment.edition).toBe(authored?.version);
          else if (!garmentIds.some(id => graphicContract.garmentIds.includes(id))) {
            expect(request.assessment === null || request.assessment.edition === fashionAutomationRubric).toBe(true);
          } else expect(request.assessment.edition).toBe(graphicTeesEdition);
          expectGraphicMetadata(request, outfit);
          expect(request.preview).toMatchObject({
            kind: referenceOnly ? 'photographic-preview-unavailable' : 'masked-photographic-colour-preview', garmentIds, hem,
          });
          expect(request.imageGeneration).toMatchObject({ automaticGeneration: false, eligible: false, personalRating: null, status: 'rate-first' });
          await click(page, page.locator('#board-close'));
          wanted.delete(boardKey);
        }
        if (!wanted.size) break;
      }
      expect([...wanted.keys()]).toEqual([]);
    });
  }

  test(`sand-cargo-joggers onboarding ${viewport.width}px preference export retains every Graphic option`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    const choices = handoff.outfitChoices.filter((choice: { outfit: { bottomId: string }; garmentIds: string[] }) =>
      choice.outfit.bottomId === sandJoggerId && choice.garmentIds.some(id => graphicIds.includes(id)));
    expect(choices.map((choice: { key: string }) => choice.key).sort()).toEqual([...expectedGraphicKeys].sort());
    for (const choice of choices) {
      const outfit = graphicLooks.find(outfit => graphicTeeKey(outfit) === choice.key)!;
      const garmentIds = graphicTeeGarmentIds(outfit);
      expect(choice.garmentIds).toEqual(garmentIds);
      if (garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
        const authored = graphicTeeEntries.find(entry => garmentIds.includes(entry.garment.id))?.compositions[choice.key]?.assessment;
        expect(choice.fashionAssessment.edition).toBe(authored?.version);
      } else if (!garmentIds.some(id => graphicContract.garmentIds.includes(id))) {
        expect(choice.fashionAssessment === null || choice.fashionAssessment.edition === fashionAutomationRubric).toBe(true);
      } else expect(choice.fashionAssessment.edition).toBe(graphicTeesEdition);
      expect(choice.artworkAvailable).toBe(false);
      expectGraphicMetadata(choice, outfit);
    }
    const coverage = handoff.imageCoverage.combinations.filter((entry: { garmentIds: string[] }) =>
      entry.garmentIds.includes(sandJoggerId) && entry.garmentIds.some(id => graphicIds.includes(id)));
    expect(coverage).toHaveLength(expectedGraphicKeys.length);
    await page.keyboard.press('Escape');
    await bounds(page);
  });
}
