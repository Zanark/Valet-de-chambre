import { expect, test } from '@playwright/test';
import { boardCard, click, enter, expectPreviewNotes } from './viewport-helpers';

const palePanel = 'mehendi-kurta-silver-dupatta-pale-bottom-owner-5fb16e0b8807.png';
const routes = [
  ['cyan-silver-dupatta-trousers', false, 'mehendi-kurta-beige-pleated-joggers-v1.png', 'differ from the selected Silver-Grey Linen Trousers'],
  ['cyan-silver-dupatta-trousers', true, palePanel, 'differ from the selected Silver-Grey Linen Trousers'],
  ['beige-pleated-joggers', true, palePanel, 'differ from the selected Beige Pleated Joggers'],
  ['black-pleated-joggers', true, 'mehendi-kurta-silver-dupatta-black-bottom-owner-41333406f212.png', 'Unchanged right panel'],
] as const;

for (const [bottom, withDupatta, filename, note] of routes) {
  test(`Mehendi / ${bottom} ${withDupatta ? 'with' : 'without'} dupatta uses the supplied photo without changing the selection`, async ({ page }) => {
    if (bottom === 'beige-pleated-joggers') await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);

    const garmentIds = ['mehendi-kurta', ...(withDupatta ? ['silver-gray-dupatta'] : []), bottom];
    const variantKey = `${garmentIds.join('--')}--untucked`;
    const privateKey = `mehendi-kurta--${bottom}${withDupatta ? '--accessory-silver-gray-dupatta' : ''}`;
    const preview = `[data-supplied-worn-key="${variantKey}"]`;
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('traditional');
    await page.locator('#board-garment').selectOption('mehendi-kurta');
    const card = await boardCard(page, variantKey);
    await expect(card.locator('img')).toHaveCount(garmentIds.length);
    await expect(card.locator(`${preview}, canvas`)).toHaveCount(0);
    await click(page, card);

    await expect(page.locator('#board-preview-label')).toContainText('SUPPLIED STYLING PHOTO');
    const detail = page.locator('#board-detail');
    expect(await detail.locator('[data-board-piece]').evaluateAll(pieces =>
      pieces.map(piece => piece.getAttribute('data-board-piece')))).toEqual(garmentIds);
    const image = detail.locator(`${preview} img`);
    await image.scrollIntoViewIfNeeded();
    const photo = await image.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return { path: new URL(img.currentSrc).pathname, size: [img.naturalWidth, img.naturalHeight], fit: getComputedStyle(img).objectFit };
    });
    expect(photo.path).toMatch(new RegExp(`/editorial/styling/${filename.replace('.', '\\.')}$`));
    expect(photo.size).toEqual(withDupatta ? [672, 756] : [864, 1152]);
    expect(photo.fit).toBe('contain');

    await page.getByRole('button', { name: 'View supplied styling photo' }).click();
    await expect(page.locator(`#look-photo ${preview}`)).toBeVisible();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-bottom', bottom);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', privateKey);
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), note);
  });
}
