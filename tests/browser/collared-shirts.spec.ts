import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { collaredShirtIds, collaredShirtsEdition } from '../../src/collared-shirts-data';
import contract from '../../src/collared-shirts-contract.json' with { type: 'json' };
import { choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

for (const topId of collaredShirtIds) for (const width of [1440, 390]) {
  test(`${topId} onboarding full-button Business Casual both hems, denim partners, blocked preview and private exports at ${width}`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const style = await openStyle(page, 'colored-shirts');
    await expect(style.locator(`[data-gallery-top] option[value="${topId}"]`)).toHaveCount(1);
    const bottomIds = await style.locator('[data-gallery-bottom] option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(bottomIds.sort()).toEqual([...contract.bottomIdsAtReview].sort());
    await choosePieces(page, topId, 'deep-black-straight-jeans');
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator(`#selected-look [data-selected-piece="${topId}"] img`))
      .toHaveAttribute('src', new RegExp(`garments/${topId}-ironed-20261225\\.webp\\?v=[a-f0-9]{12}$`));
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
    const expected = contract.bottomIdsAtReview.flatMap(bottom =>
      [`${topId}--${bottom}--tucked`, `${topId}--${bottom}--untucked`]);
    const keys = await page.locator('#compare-left option').evaluateAll((options, id) =>
      options.map(option => (option as HTMLOptionElement).value).filter(value => value.startsWith(`${id}--`)), topId);
    expect(keys.sort()).toEqual(contract.bottomIdsAtReview.map(bottom => `${topId}--${bottom}--tucked`).sort());
    for (const bottom of contract.bottomIdsAtReview) {
      await page.locator('#compare-left').selectOption(`${topId}--${bottom}--tucked`);
      for (const hem of ['tucked', 'untucked']) {
        await page.locator('#compare-left-hem').selectOption(`${topId}--${bottom}--${hem}`);
        await expect(page.locator('#compare-left-result')).toContainText(/model preview (unavailable|not available)/i);
        await expect(page.locator('#compare-left-result canvas')).toHaveCount(0);
      }
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(topId);
    await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(contract.bottomIdsAtReview.length);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    await click(page, page.locator(`[data-open-board="${topId}--deep-black-carpenter-jeans--tucked"]`));
    await expect(page.locator('#board-detail')).toContainText(/full-button|button-through|press-stud/i);
    const pendingRequest = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
    expect(request.selection.garmentIds).toEqual([topId, 'deep-black-carpenter-jeans']);
    expect(request.selection.requestedHem).toBe('tucked');
    expect(request.assessment.edition).toBe(collaredShirtsEdition);
    expect(request.template).toBeNull();
    expect(request.modelPreview.status).toBe('blocked-no-qualified-full-button-base');
    expect(request.selection.pieces[0].reference.kind).toContain('AI-generated ironed');
    await click(page, page.locator('#board-close'));
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(handoff.inventory.find((garment: { id: string }) => garment.id === topId).model).toBe('collared-shirt');
    const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string } }) => choice.outfit.topId === topId);
    expect(choices).toHaveLength(expected.length);
    expect(choices.every((choice: { fashionAssessment: { edition: string } }) =>
      choice.fashionAssessment.edition === collaredShirtsEdition)).toBe(true);
    expect(handoff.imageCoverage.combinations.filter((entry: { garmentIds: string[] }) => entry.garmentIds[0] === topId))
      .toHaveLength(expected.length);
  });
}

for (const topId of collaredShirtIds) test(`${topId} onboarding missing photographic product remains a visible failure`, async ({ page }) => {
  await page.route(new RegExp(`${topId}-ironed-20261225\\.webp`), route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill(topId === collaredShirtIds[0] ? 'checked collared' : 'cotton snap');
  const card = page.locator(`[data-garment="${topId}"]`);
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('.image-failure')).toContainText('Image unavailable');
  await expect(card.locator('svg')).toHaveCount(0);
});
