import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { silverGrayDupattaId } from '../../src/traditional-wear-data';
import { boardCard, click, enter, expectedOutlinedProduct, openOptions, openPanel, openStyle, screen } from './viewport-helpers';

const ids = ['mint-dress-shirt', 'teal-checked-necktie', 'black-clip-on-braces', 'charcoal-tailored-trousers'];
const key = 'mint-dress-shirt--charcoal-tailored-trousers';
const boardKey = `${ids.join('--')}--tucked`;
const photo = 'editorial/styling/business-casual-braces-v1.png';
const photoHash = 'd0c5061177681106a5d9fd1c138b4b7c0832dad2b92843cdf1596e5071c3cc51';

async function enterCollection(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('#selection-clear'));
  await openPanel(page, 'wardrobe');
}

async function verifyProduct(page: Page, id: string) {
  const card = page.locator(`#garments [data-garment="${id}"]`);
  const image = await screen(page, card.locator('img'));
  const edition = expectedOutlinedProduct(id, page.url());
  expect(await image.evaluate(async (img: HTMLImageElement) => {
    await img.decode(); return [img.currentSrc, img.naturalWidth, img.naturalHeight];
  })).toEqual([edition.url, edition.image.width, edition.image.height]);
  await expect(image).toHaveAttribute('alt', /^Garment cutout from the supplied product image:/);
  return card;
}

test('mint-dress-shirt onboarding shows the four parts in Business Casual and exports the unchanged styling reference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await openPanel(page, 'combinations');
  const family = await openStyle(page, 'colored-shirts');
  await expect(family.locator(':scope > summary img')).toHaveAttribute('src', /styles\/business-casual-office-party-v1/);
  await family.getByRole('combobox', { name: 'Top', exact: true }).selectOption(ids[0]);
  const bottom = family.getByRole('combobox', { name: 'Bottom', exact: true });
  await expect(bottom).toBeDisabled();
  await expect(bottom).toHaveValue(ids[3]);
  await expect(family.getByRole('combobox', { name: 'Hem', exact: true })).toHaveCount(0);
  const parts = family.getByRole('group', { name: 'Business Casual outfit pieces' });
  await expect(parts).toBeVisible();
  expect(await parts.locator('[data-board-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-board-piece')))).toEqual(ids);
  await expect(parts.locator('.board-piece-role')).toHaveText(['Shirt', 'Necktie', 'Suspenders', 'Trousers']);
  await click(page, family.locator('[data-use-style=colored-shirts]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#current-title')).toHaveText('Mint Shirt, Tie and Suspenders');
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', key);
  const preview = await screen(page, page.locator('#look-photo .supplied-worn-preview img'));
  expect(await preview.evaluate(async (img: HTMLImageElement) => {
    await img.decode(); return [img.naturalWidth, img.naturalHeight, getComputedStyle(img).objectFit];
  })).toEqual([756, 1344, 'contain']);
  const delivered = await page.request.get((await preview.getAttribute('src'))!);
  expect(delivered.ok()).toBe(true);
  expect(createHash('sha256').update(await delivered.body()).digest('hex')).toBe(photoHash);

  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(ids[1]);
  const card = await boardCard(page, boardKey);
  await expect(card.locator('img')).toHaveCount(4);
  await expect(card.locator('[data-supplied-worn-key]')).toHaveCount(0);
  await click(page, card);
  await expect(page.locator('#board-preview-label')).toContainText('SUPPLIED STYLING PHOTO');
  const pending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(request).toMatchObject({
    selection: { garmentIds: ids, requestedHem: 'tucked', matchedOutfitKey: key },
    imageGeneration: { status: 'use-supplied-reference', eligible: false, automaticGeneration: false },
    preview: { kind: 'owner-supplied-worn-reference', image: { webPath: photo }, sourceSHA256: photoHash },
    template: null,
  });
  expect(request.selection.pieces[2]).toMatchObject({ id: ids[2], name: 'Black Clip-on Suspenders' });
  await page.getByRole('button', { name: 'View supplied styling photo' }).click();
  await expect(page.locator('#look-photo [data-supplied-worn-key]')).toHaveAttribute('data-supplied-worn-key', boardKey);
  await click(page, page.locator('#save-look'));
  await openOptions(page); await page.locator('#export-data').click();
  const handoff = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const data = JSON.parse(await readFile((await (await handoff).path())!, 'utf8'));
  expect(data.outfitChoices.find((choice: { key: string }) => choice.key === key)).toMatchObject({
    garmentIds: ids, saved: true, artworkAvailable: false, template: null, modelPreview: request.modelPreview,
    label: expect.stringContaining('Black Clip-on Suspenders'),
  });

  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  await click(page, page.locator('[data-nav="saved"]:visible').first());
  const savedPending = page.waitForEvent('download');
  await click(page, page.locator('#export-looks'));
  const saved = JSON.parse(await readFile((await (await savedPending).path())!, 'utf8'));
  expect(saved.outfits).toMatchObject([{
    topId: ids[0], bottomId: ids[3], description: expect.stringContaining('Black Clip-on Suspenders'),
  }]);
  expect(saved.imageCoverage.combinations.find((choice: { key: string }) => choice.key === boardKey)).toMatchObject({
    name: 'Mint Shirt, Tie and Suspenders', garmentIds: ids, privateOutfitKeys: [key],
    modelPreview: { sourcePhoto: photo, sourceSHA256: photoHash },
  });
});

for (const id of ids.slice(1, 3)) {
  test(`${id} onboarding finds its separate accessory and exact four-piece look`, async ({ page }) => {
    await enterCollection(page);
    await page.locator('[data-category=accessory]').click();
    expect(await page.locator('#garments [data-garment]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual([...ids.slice(1, 3), silverGrayDupattaId].sort());
    await click(page, page.locator('[data-collection-type=business-casual-accessories]'));
    expect(await page.locator('#garments [data-garment]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual(ids.slice(1, 3).sort());
    if (id === ids[2]) {
      await page.locator('#search').fill('suspenders');
      await expect(page.locator('#garments [data-garment]')).toHaveCount(1);
      await expect(page.locator(`#garments [data-garment="${id}"] .garment-info`)).toHaveText('Black Clip-on Suspenders');
    }
    await click(page, await verifyProduct(page, id));
    await openPanel(page, 'preview');
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(1);
    const choice = page.locator(`#garment-looks-list [data-garment-look="${key}"]`);
    await expect(choice).toHaveCount(1);
    await click(page, choice);
    expect(await page.locator('#selected-look [data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece'))))
      .toEqual(ids);
    await expect(page.locator('#look-photo [data-supplied-worn-key]')).toHaveAttribute('data-supplied-worn-key', boardKey);
  });
}

test('charcoal-tailored-trousers onboarding keeps its matching product and reports a worn photo failure without substitution', async ({ page }) => {
  await enterCollection(page);
  await page.locator('[data-category=bottom]').click();
  await click(page, page.locator('[data-collection-type=tailored-trousers]'));
  await expect(page.locator('#garments [data-garment]')).toHaveCount(1);
  await verifyProduct(page, ids[3]);
  await page.route('**/styling/business-casual-braces-v1.png*', route => route.abort());
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(boardKey);
  const result = page.locator('#compare-left-result');
  await result.scrollIntoViewIfNeeded();
  await expect(result.locator('.image-failure')).toBeVisible();
  await expect(result.locator('.image-failure')).toContainText('Supplied styling photo unavailable. No substitute used');
  await expect(result.locator('canvas,.outfit-board')).toHaveCount(0);
  await page.locator('#compare-display').selectOption('board');
  expect(await result.locator('[data-board-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-board-piece'))))
    .toEqual(ids);
});
