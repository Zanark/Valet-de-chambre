import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import contract from '../../src/graphic-tees-contract.json' with { type: 'json' };
import { graphicTeeCombinations, graphicTeeGarmentIds, graphicTeeKey, graphicTeeProducts, graphicTeesEdition } from '../../src/graphic-tees-data';
import { choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

for (const topId of contract.garmentIds) for (const width of [1440, 390]) {
  test(`${topId} onboarding Graphic Tees untucked print-safe boards and exact exports at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const style = await openStyle(page, 'graphic-tees');
    await expect(style.locator(`[data-gallery-shirt] option[value="${topId}"]`)).toHaveCount(1);
    expect(await style.locator('[data-gallery-tuck=tucked]').count()).toBe(0);
    await choosePieces(page, topId, 'deep-black-straight-jeans');
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator(`#selected-look [data-selected-piece="${topId}"] img`))
      .toHaveAttribute('src', new RegExp(`outlined/${topId}\\.webp\\?v=[a-f0-9]{12}$`));
    await expect(page.locator('#look-photo')).toContainText(/model preview (unavailable|not available)/i);
    await expect(page.locator('#look-photo canvas')).toHaveCount(0);
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const expected = graphicTeeCombinations().filter(look => graphicTeeGarmentIds(look).includes(topId)).map(graphicTeeKey);
    const keys = await page.locator('#compare-left option').evaluateAll((options, id) =>
      options.map(option => (option as HTMLOptionElement).value)
        .filter(key => key.startsWith(`${id}--`) || key.endsWith(`--owned-${id}`)), topId);
    expect(keys.sort()).toEqual(expected.sort());
    for (const bottom of ['deep-black-straight-jeans', 'deep-black-carpenter-jeans', 'sand-cargo-joggers']) {
      await page.locator('#compare-left').selectOption(`${topId}--${bottom}`);
      await expect(page.locator('#compare-left-result')).toContainText(/model preview (unavailable|not available)/i);
      await expect(page.locator('#compare-left-result canvas')).toHaveCount(0);
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(topId);
    await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(expected.length);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    for (const key of [`${topId}--deep-black-carpenter-jeans`, `white-tee--sand-cargo-joggers--owned-${topId}`]) {
      await click(page, page.locator(`[data-open-board="${key}"]`));
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      const look = graphicTeeCombinations().find(look => graphicTeeKey(look) === key)!;
      expect(request.selection.garmentIds).toEqual(graphicTeeGarmentIds(look));
      expect(request.assessment.edition).toBe(graphicTeesEdition);
      expect(request.template).toBeNull();
      expect(request.modelPreview.status).toBe('blocked-no-qualified-print-preserving-base');
      expect(request.modelPreview.graphicTeeHem).toBe('untucked');
      await click(page, page.locator('#board-close'));
    }
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(handoff.inventory.find((garment: { id: string }) => garment.id === topId).model).toBe('graphic-tee');
    const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string; shortSleeveColor?: string } }) =>
      choice.outfit.topId === topId || choice.outfit.shortSleeveColor === `owned-${topId}`);
    expect(choices).toHaveLength(expected.length);
    expect(choices.every((choice: { fashionAssessment: { edition: string } }) =>
      choice.fashionAssessment.edition === graphicTeesEdition)).toBe(true);
    expect(handoff.imageCoverage.combinations.filter((entry: { garmentIds: string[] }) => entry.garmentIds.includes(topId)))
      .toHaveLength(expected.length);
  });
}
for (const topId of contract.garmentIds) test(`${topId} onboarding missing both-side product remains visible`, async ({ page }) => {
  await page.route(new RegExp(`${topId}\\.webp`), route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill(graphicTeeProducts.find(product => product.id === topId)!.name);
  const card = page.locator(`[data-garment="${topId}"]`);
  await expect(card.locator('.image-failure')).toContainText('Image unavailable');
  await expect(card.locator('svg')).toHaveCount(0);
});
