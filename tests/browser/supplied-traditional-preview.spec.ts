import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { suppliedTraditionalPhotos } from '../fixtures/supplied-traditional-photos';
import { boardCard, click, enter, screen } from './viewport-helpers';

for (const [index, { outfit, garmentIds, key, hash }] of suppliedTraditionalPhotos.entries()) {
  test(`${garmentIds.join(' / ')} uses its exact supplied model photo`, async ({ page }) => {
    if (index % 2) await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);
    const variant = `${garmentIds.join('--')}--untucked`;
    const selector = `[data-supplied-worn-key="${variant}"]`;

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('traditional');
    await page.locator('#board-garment').selectOption(outfit.topId);
    const card = await boardCard(page, variant);
    await expect(card.locator('img')).toHaveCount(garmentIds.length);
    await expect(card.locator('[data-supplied-worn-key], canvas')).toHaveCount(0);
    await click(page, card);

    await expect(page.locator('#board-preview-label')).toContainText('SUPPLIED STYLING PHOTO');
    const detail = page.locator('#board-detail');
    await expect(detail.locator('[data-board-piece]')).toHaveCount(garmentIds.length);
    const photo = await screen(page, detail.locator(`${selector} img`));
    const url = await photo.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return { url: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight, fit: getComputedStyle(image).objectFit };
    });
    expect(url).toMatchObject({ width: 864, height: 1152, fit: 'contain' });
    expect(new URL(url.url).searchParams.get('v')).toBe(hash.slice(0, 12));
    const response = await page.request.get(url.url);
    expect(response.ok()).toBe(true);
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(hash);

    await page.getByRole('button', { name: 'View supplied styling photo' }).click();
    await expect(page.locator(`#look-photo ${selector}`)).toBeVisible();
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', key);
  });
}

test('a failed supplied Traditional Wear image never substitutes the former template', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(url => url.pathname.includes('/editorial/styling/mehendi-kurta-black-pleated-joggers-worn-v1.png'),
    route => route.abort());
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await enter(page);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption('mehendi-kurta--black-pleated-joggers--untucked');
  const result = page.locator('#compare-left-result');
  await result.scrollIntoViewIfNeeded();
  await expect(result.locator('.image-failure')).toContainText('Supplied styling photo unavailable. No substitute used');
  await expect(result.locator('.image-failure')).toBeVisible();
  await expect(result.locator('canvas, .outfit-board')).toHaveCount(0);
  await page.locator('#compare-display').selectOption('board');
  await expect(result.locator('[data-board-piece]')).toHaveCount(2);
});
