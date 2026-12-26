import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { traditionalStyleId } from '../../src/traditional-wear-data';
import { boardCard, click, enter, expectedOutlinedProduct, openOptions, openStyle, screen } from './viewport-helpers';

const choices = [
  ['black-kurta', 'Black Kurta', ['black-kurta-pajama']],
  ['yellow-kurta', 'Yellow Kurta', ['beige-pleated-joggers']],
  ['mehendi-kurta', 'Mehendi Kurta', ['black-pleated-joggers', 'beige-pleated-joggers']],
  ['full-size-sherwani', 'Full Size Sherwani', ['burgundy-sherwani-trousers']],
  ['vest-jacket-sherwani', 'Vest Jacket Sherwani', ['pink-sherwani-trousers']],
  ['gold-accents-kurta', 'Gold Accents', ['gold-accents-trousers']],
  ['cyan-silver-dupatta-kurta', 'Cyan with a Silver Dupatta', ['cyan-silver-dupatta-trousers']],
] as const;

const compareStyling: Record<string, string> = {
  'mehendi-kurta': 'Black jutti',
  'gold-accents-kurta': 'Warm tan mojari',
  'cyan-silver-dupatta-kurta': 'Pewter-grey jutti',
};

for (const [index, [id, name, bottoms]] of choices.entries()) {
  test(`${id} onboarding retains the authorized set, garment references and exact rating identity`, async ({ page }) => {
    await page.setViewportSize(index % 2 ? { width: 390, height: 844 } : { width: 1440, height: 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, traditionalStyleId);
    const thumbnail = family.locator(':scope > summary img');
    await expect(thumbnail).toHaveAttribute('src', /styles\/indian-traditional-diwali-v1\.webp\?v=ccee95140276$/);
    await expect(thumbnail).toHaveAttribute('alt', /kaju katli.*Yellow Kurta.*beige pleated joggers.*diyas/);
    await expect(thumbnail).toHaveCSS('object-fit', 'contain');
    if (id === 'yellow-kurta') {
      await screen(page, thumbnail);
      expect(await thumbnail.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      })).toEqual([1024, 1536]);
    }
    const top = family.getByRole('combobox', { name: 'Top', exact: true });
    const bottom = family.getByRole('combobox', { name: 'Bottom', exact: true });
    const optionIds = (selector: typeof top) => selector.locator('option').evaluateAll(nodes =>
      nodes.map(node => (node as HTMLOptionElement).value));
    expect(await optionIds(top)).toEqual(choices.map(([id]) => id));
    await top.selectOption(id);
    expect(await optionIds(bottom)).toEqual([...bottoms]);
    if (bottoms.length > 1) await bottom.selectOption(bottoms[0]);
    else await expect(bottom).toBeDisabled();
    await expect(family.getByRole('combobox', { name: 'Outer', exact: true })).toHaveCount(0);
    await expect(family.getByRole('combobox', { name: 'Hem', exact: true })).toHaveCount(0);
    const tile = family.locator(`[data-use-style="${traditionalStyleId}"]`);
    const key = `${id}--${bottoms[0]}`;
    await expect(tile).toHaveAttribute('data-outfit-key', key);
    const title = tile.locator('.style-info > strong');
    await expect(title).toContainText(name);
    await expect(title).toBeVisible();
    if (bottoms.length > 1) {
      await bottom.selectOption(bottoms[1]!);
      await expect(tile).toHaveAttribute('data-outfit-key', `${id}--${bottoms[1]}`);
      await bottom.selectOption(bottoms[0]);
    }
    await click(page, tile);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', id);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-bottom', bottoms[0]);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', key);
    await expect(page.locator('#look-photo [data-board-piece]')).toHaveCount(2);
    await expect(page.locator('#look-photo canvas,#look-photo .outfit-editorial-frame')).toHaveCount(0);
    for (const pieceId of [id, bottoms[0]]) {
      const image = page.locator(`#look-photo [data-board-piece="${pieceId}"] img`);
      await screen(page, image);
      const actual = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.currentSrc, img.naturalWidth, img.naturalHeight];
      });
      const expected = expectedOutlinedProduct(pieceId, page.url());
      expect(actual).toEqual([expected.url, expected.image.width, expected.image.height]);
    }

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('traditional');
    await page.locator('#board-garment').selectOption(id);
    await expect(page.locator('#boards-count')).toHaveText(new RegExp(`^${bottoms.length} of `));
    await click(page, await boardCard(page, `${key}--untucked`));
    await expect(page.locator('#board-preview-label')).toContainText('NOT A WORN PHOTO');
    await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(2);
    const footwear = compareStyling[id];
    if (footwear) {
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(request).toMatchObject({
        selection: { garmentIds: [id, bottoms[0]], requestedHem: 'untucked', matchedOutfitKey: key },
        template: null, modelPreview: { status: 'traditional-product-only', sourcePhoto: null },
        imageGeneration: { eligible: false, automaticGeneration: false, personalRating: null },
      });
      await click(page, page.locator('#board-close'));
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      await page.locator('#compare-left').selectOption(`${key}--untucked`);
      await expect(page.locator('#compare-left-result [data-board-piece]')).toHaveCount(2);
      await expect(page.locator('#compare-left-copy')).toContainText(footwear);
      await openOptions(page); await page.locator('#export-data').click();
      const handoff = page.waitForEvent('download');
      await page.locator('#download-preferences').click();
      const data = JSON.parse(await readFile((await (await handoff).path())!, 'utf8'));
      const exported = data.outfitChoices.filter((choice: { mode: string }) => choice.mode === 'traditional');
      expect(exported.map((choice: { key: string }) => choice.key).sort())
        .toEqual(choices.flatMap(([topId, , bottomIds]) => bottomIds.map(bottomId => `${topId}--${bottomId}`)).sort());
      expect(exported.every((choice: { template: unknown; modelPreview: { status: string } }) =>
        !choice.template && choice.modelPreview.status === 'traditional-product-only')).toBe(true);
    }
  });
}
