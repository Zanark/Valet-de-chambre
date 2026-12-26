import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { collaredShirtIds, collaredShirtsEdition, floralCollaredShirtId } from '../../src/collared-shirts-data';
import contract from '../../src/collared-shirts-contract.json' with { type: 'json' };
import products from '../../src/collared-shirts-products.json' with { type: 'json' };
import { fashionAutomationRubric } from '../../src/fashion-evidence';
import { registeredShirtBases } from '../../src/registered-shirt-construction';
import { getGarment } from '../../src/wardrobe';
import { brownStraightJeansId } from '../../src/brown-straight-fit-jeans';
import { choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle, openTools, tool } from './viewport-helpers';

const currentBottoms = [...contract.bottomIdsAtReview, brownStraightJeansId];

function cutoutUrl(id: string): string {
  const { path, sha256 } = products.garments.find(product => product.id === id)!.editions.outlined;
  return `/Valet-de-chambre/${path}?v=${sha256.slice(0, 12)}`;
}

for (const topId of collaredShirtIds) for (const width of [1440, 390]) {
  test(`${topId} onboarding keeps both full-button hems, denim partners, exact preview and private exports at ${width}`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const style = await openStyle(page, 'colored-shirts');
    await expect(style.locator(`[data-gallery-top=colored-shirts] option[value="${topId}"]`)).toHaveCount(1);
    const bottomIds = await style.locator('[data-gallery-bottom=colored-shirts] option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(bottomIds.sort()).toEqual([...currentBottoms].sort());
    if (topId === floralCollaredShirtId) {
      await style.getByRole('combobox', { name: 'Top', exact: true }).selectOption(topId);
      await style.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption('deep-black-straight-jeans');
      const card = style.locator('[data-use-style=colored-shirts]');
      await expect(card).toHaveAttribute('data-outfit-key', `${topId}--deep-black-straight-jeans`);
      await click(page, card);
    } else await choosePieces(page, topId, 'deep-black-straight-jeans');
    await expect(page.locator(`#garments [data-garment="${topId}"] img`))
      .toHaveAttribute('src', cutoutUrl(topId));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator(`#selected-look [data-selected-piece="${topId}"] img`))
      .toHaveAttribute('src', cutoutUrl(topId));
    const tuckedFamily = `${topId}-tucked`;
    const tucked = registeredShirtBases[tuckedFamily];
    if (tucked) {
      await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-family', tuckedFamily);
      await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    } else {
      await expect(page.locator('#look-photo')).toContainText(/model preview (unavailable|not available)/i);
      await expect(page.locator('#look-photo canvas')).toHaveCount(0);
    }
    if (topId === floralCollaredShirtId) {
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'unrolled long sleeves');
      const raster = page.locator(`#selected-look [data-selected-piece="${topId}"] img`);
      await expect(raster).toHaveAttribute('alt', /Garment cutout from the supplied product image/);
      await expect.poll(() => raster.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([864, 1152]);
    }
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const expected = currentBottoms.flatMap(bottom =>
      [`${topId}--${bottom}`, `${topId}--${bottom}--untucked`]);
    const keys = await page.locator('#compare-left option').evaluateAll((options, id) =>
      options.map(option => (option as HTMLOptionElement).value).filter(value => value.startsWith(`${id}--`)), topId);
    expect(keys.sort()).toEqual(currentBottoms.map(bottom => `${topId}--${bottom}--tucked`).sort());
    for (const bottom of currentBottoms) {
      await page.locator('#compare-left').selectOption(`${topId}--${bottom}--tucked`);
      for (const hem of ['tucked', 'untucked']) {
        await page.locator('#compare-left-hem').selectOption(`${topId}--${bottom}--${hem}`);
        const row = registeredShirtBases[`${topId}-${hem}`];
        if (row) await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-photo', row.photo);
        else {
          await expect(page.locator('#compare-left-result')).toContainText(/model preview (unavailable|not available)/i);
          await expect(page.locator('#compare-left-result canvas')).toHaveCount(0);
        }
      }
    }
    await page.locator('#compare-display').selectOption('board');
    await expect(page.locator(`#compare-left-result [data-board-piece="${topId}"] img`))
      .toHaveAttribute('src', cutoutUrl(topId));
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(topId);
    await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(currentBottoms.length);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    await click(page, page.locator(`[data-open-board="${topId}--deep-black-carpenter-jeans--tucked"]`));
    await expectPreviewNotes(page, page.locator('#board-score button'), /full-button|button placket|press-stud/i);
    await expect(page.locator(`#board-detail [data-board-piece="${topId}"] img`))
      .toHaveAttribute('src', cutoutUrl(topId));
    const pendingRequest = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
    expect(request.selection.garmentIds).toEqual([topId, 'deep-black-carpenter-jeans']);
    expect(request.selection.requestedHem).toBe('tucked');
    if (topId === floralCollaredShirtId) {
      expect(request.assessment === null || request.assessment.edition === fashionAutomationRubric).toBe(true);
    } else expect(request.assessment.edition).toBe(collaredShirtsEdition);
    expect(request.template).toEqual(tucked ? expect.objectContaining({ style: tuckedFamily,
      sourceSHA256: tucked.sha256, masks: tucked.masks, maskSHA256: tucked.maskSHA256, width: tucked.width, height: tucked.height,
      limits: expect.stringContaining(tucked.limits), retainTopPhotograph: true, generatedImageFiles: 0 }) : null);
    expect(request.modelPreview.status).toBe(tucked ? 'ready-masked-photographic-template' : 'blocked-no-qualified-full-button-base');
    expect(request.selection.pieces[0].reference.kind)
      .toContain(topId === floralCollaredShirtId ? 'exact owner-supplied' : 'AI-generated ironed');
    const reference = new URL(request.selection.pieces[0].reference.url);
    expect(reference.pathname + reference.search).toBe(cutoutUrl(topId));
    await click(page, page.locator('#board-close'));
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(handoff.inventory.find((garment: { id: string }) => garment.id === topId).model).toBe('collared-shirt');
    const coverage = handoff.imageCoverage.combinations.filter((entry: { garmentIds: string[] }) => entry.garmentIds[0] === topId);
    expect(coverage.every((entry: { board: { pieces: { image: { webPath: string; revision: string } }[] } }) => {
      const image = entry.board.pieces[0].image;
      return `/Valet-de-chambre/${image.webPath}?v=${image.revision}` === cutoutUrl(topId);
    })).toBe(true);
    type ExportedChoice = { key: string; outfit: { topId: string; bottomId: string }; fashionAssessment: { edition: string } | null };
    const choices: ExportedChoice[] = handoff.outfitChoices.filter((choice: ExportedChoice) => choice.outfit.topId === topId);
    expect(choices.map(choice => choice.key).sort()).toEqual(expected.sort());
    for (const { key, outfit, fashionAssessment } of choices) {
      if (outfit.bottomId === brownStraightJeansId) expect(fashionAssessment, key).toBeNull();
      else if (topId === floralCollaredShirtId) {
        expect(fashionAssessment === null || fashionAssessment.edition === fashionAutomationRubric, key).toBe(true);
      } else expect(fashionAssessment?.edition, key).toBe(collaredShirtsEdition);
    }
    expect(coverage).toHaveLength(expected.length);
  });
}

test('full-button shirt cards in Tools Spending preserve each supplied image or cutout', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await openTools(page); await tool(page, 'spending');
  await page.locator('#spending-category').selectOption('colored-shirts');
  for (const topId of collaredShirtIds) {
    const image = page.locator(`[data-spending-piece="${topId}"] img`);
    await expect(image).toHaveAttribute('src', cutoutUrl(topId));
    const alpha = await image.evaluate(async (element: HTMLImageElement) => {
      const raster = new Image();
      raster.crossOrigin = 'anonymous';
      raster.src = element.src;
      await raster.decode();
      const canvas = document.createElement('canvas');
      canvas.width = raster.naturalWidth; canvas.height = raster.naturalHeight;
      const context = canvas.getContext('2d')!;
      context.drawImage(raster, 0, 0);
      return [
        context.getImageData(0, 0, 1, 1).data[3],
        context.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3],
      ];
    });
    expect(alpha).toEqual([0, 255]);
  }
});

for (const topId of collaredShirtIds) test(`${topId} onboarding missing photographic product remains a visible failure`, async ({ page }) => {
  await page.route(url => url.pathname + url.search === cutoutUrl(topId), route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill(getGarment(topId).name);
  const card = page.locator(`[data-garment="${topId}"]`);
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('.image-failure')).toContainText('Image unavailable');
  await expect(card.locator('svg')).toHaveCount(0);
});
