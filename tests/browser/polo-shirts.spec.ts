import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { poloItems, poloStyleId } from '../../src/polo-data';
import { boardCard, click, enter, expectedOutlinedProduct, openOptions, openStyle, screen, select } from './viewport-helpers';

const bottoms = ['blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans', 'beige-pleated-joggers',
  'black-pleated-joggers', 'navy-blue-pleated-joggers', 'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers'];

for (const [index, { garment }] of poloItems.entries()) {
  test(`${garment.id} onboarding keeps the supplied picture, scoped bottoms and both hems`, async ({ page }) => {
    const phone = index === 1;
    await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1440, height: 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);

    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    await page.locator('[data-category=top]').click();
    await click(page, page.locator(`[data-collection-type="${poloStyleId}"]`));
    const products = page.locator('#garments [data-garment]');
    await expect(products).toHaveCount(3);
    const image = products.filter({ hasText: garment.name }).locator('img');
    await expect(image).toHaveCount(1);
    await screen(page, image);
    const expected = expectedOutlinedProduct(garment.id, page.url());
    const decoded = await image.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return [img.currentSrc, img.naturalWidth, img.naturalHeight];
    });
    expect(decoded).toEqual([expected.url, 864, 1152]);
    await expect(image).toHaveAttribute('alt', `Owner-supplied garment image: ${garment.name}`);

    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, poloStyleId);
    const overview = family.locator(':scope > summary img');
    await expect(overview).toHaveAttribute('src', /styles\/oversized-polos-golf-v1\.webp\?v=d5079e844b61$/);
    await expect(overview).toHaveAttribute('alt', /tucked Golf Green polo and beige pleated joggers/);
    await expect(overview).toHaveCSS('object-fit', 'contain');
    await expect(family.locator(':scope > summary small')).toHaveText('Tucked or untucked with straight-fit jeans or pleated joggers.');
    const top = family.getByRole('combobox', { name: 'Top', exact: true });
    const bottom = family.getByRole('combobox', { name: 'Bottom', exact: true });
    const hem = family.locator(`[data-gallery-hem="${poloStyleId}"]`);
    const card = family.locator(`[data-use-style="${poloStyleId}"]`);
    await expect(family.getByRole('combobox')).toHaveCount(2);
    const allowed = await bottom.locator('option').evaluateAll(options => options.map(node => (node as HTMLOptionElement).value));
    expect(allowed.slice().sort()).toEqual([...bottoms].sort());
    await expect(card).toHaveAttribute('data-outfit-key', 'golf-green-polo--beige-pleated-joggers');
    await top.selectOption(garment.id);
    await bottom.selectOption('blue-jeans');
    const key = `${garment.id}--blue-jeans`;
    await expect(card).toHaveAttribute('data-outfit-key', key);
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await expect(card.locator('img')).toHaveAttribute('src', `${new URL(expected.url).pathname}${new URL(expected.url).search}`);
    await select(page, hem, 'untucked');
    await expect(card).toHaveAttribute('data-outfit-key', `${key}--untucked`);
    await expect(family.getByRole('combobox', { name: 'Outer', exact: true })).toHaveCount(0);
    await click(page, card);

    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', garment.id);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-bottom', 'blue-jeans');
    await expect(page.locator('#look-photo .outfit-board [data-board-piece]')).toHaveCount(2);
    await expect(page.locator('#look-photo canvas,#look-photo .outfit-editorial-frame')).toHaveCount(0);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', `${key}--untucked`);

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('polo');
    await page.locator('#board-garment').selectOption(garment.id);
    await expect(page.locator('#boards-count')).toContainText('9 of');
    await page.locator('#board-hem').selectOption('untucked');
    await click(page, await boardCard(page, `${key}--untucked`));
    await expect(page.locator('#board-preview-label')).toContainText('NOT A WORN PHOTO');
    await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(2);
    if (index === 0) {
      const requestDownload = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await requestDownload).path())!, 'utf8'));
      expect(request).toMatchObject({
        selection: { garmentIds: [garment.id, 'blue-jeans'], requestedHem: 'untucked', matchedOutfitKey: `${key}--untucked` },
        template: null, modelPreview: { status: 'polo-product-only', sourcePhoto: null },
        imageGeneration: { eligible: false, automaticGeneration: false, personalRating: null },
      });
      expect(request.selection.pieces[0].reference.url).toBe(expected.url);
      await click(page, page.locator('#board-close'));
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      await page.locator('#compare-left').selectOption(`${key}--tucked`);
      await page.locator('#compare-left-hem').selectOption(`${key}--untucked`);
      await expect(page.locator('#compare-left-result [data-board-piece]')).toHaveCount(2);
      await expect(page.locator('#compare-left-result canvas,#compare-left-result .outfit-editorial-frame')).toHaveCount(0);
      await openOptions(page); await page.locator('#export-data').click();
      const handoffDownload = page.waitForEvent('download');
      await page.locator('#download-preferences').click();
      const handoff = JSON.parse(await readFile((await (await handoffDownload).path())!, 'utf8'));
      const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string } }) => choice.outfit.topId === garment.id);
      expect(choices).toHaveLength(18);
      expect(choices.every((choice: { template: unknown; modelPreview: { status: string } }) =>
        !choice.template && choice.modelPreview.status === 'polo-product-only')).toBe(true);
    }
  });
}
