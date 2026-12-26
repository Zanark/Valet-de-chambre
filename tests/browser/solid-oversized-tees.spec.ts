import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import prepared from '../../public/editorial/garments/solid-oversized-v1/manifest.json' with { type: 'json' };
import { boardCard, chooseShacket, click, enter, openStyle, select } from './viewport-helpers';

const standaloneStyle = 'oversized-half-sleeve';
const standaloneBottom = 'blue-jeans';
const shacketStyle = 'autumn-shacket';
const shacket = 'navy-corduroy-shacket';
const shacketBottom = 'black-cargos';
const productPath = (path: string) => `editorial/garments/solid-oversized-v1/${path}`;

for (const [index, product] of prepared.garments.entries()) {
  const phone = index % 2 === 1;
  test(`${product.id} onboarding shows the prepared product, both standalone hems and a navy shacket on ${phone ? 'phone' : 'desktop'}`, async ({ page }) => {
    await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1440, height: 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);

    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    await page.locator('#search').fill(product.name);
    const garment = page.locator(`#garments [data-garment="${product.id}"]`);
    const image = garment.locator('img');
    const edition = product.editions.outlined;
    const url = new URL(`${productPath(edition.path)}?v=${edition.sha256.slice(0, 12)}`, page.url());
    await image.scrollIntoViewIfNeeded();
    const decoded = await image.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      const { naturalWidth: width, naturalHeight: height, currentSrc: src } = img;
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const context = canvas.getContext('2d')!;
      context.drawImage(img, 0, 0);
      return { src, width, height, corner: context.getImageData(0, 0, 1, 1).data[3],
        fabric: context.getImageData(Math.floor(width / 2), Math.floor(height / 2), 1, 1).data[3] };
    });
    expect(decoded).toEqual({ src: url.href, width: edition.width, height: edition.height, corner: 0, fabric: 255 });

    await click(page, garment);
    await expect(garment).toHaveAttribute('aria-pressed', 'true');
    const pieces = page.locator('#selected-look [data-selected-piece]');
    const selectedIds = () => pieces.evaluateAll(figures => figures.map(figure => figure.getAttribute('data-selected-piece')));
    const beforeBrowse = await selectedIds();
    expect(beforeBrowse).toContain(product.id);
    const description = page.locator('#current-description');
    const originalDescription = await description.textContent();

    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const half = await openStyle(page, standaloneStyle);
    await half.getByRole('combobox', { name: 'Top', exact: true }).selectOption(product.id);
    await half.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption(standaloneBottom);
    const card = half.locator(`[data-use-style="${standaloneStyle}"]`);
    const photos: (string | null)[] = [];
    for (const hem of ['untucked', 'tucked'] as const) {
      await select(page, half.locator(`[data-gallery-hem="${standaloneStyle}"]`), hem);
      const composition = `${product.id}--${standaloneBottom}`;
      await expect(card).toHaveAttribute('data-outfit-key', hem === 'tucked' ? `${composition}--tucked` : composition);
      await expect(card).toHaveAttribute('aria-pressed', 'false');
      await card.scrollIntoViewIfNeeded();
      const preview = card.locator(`[data-template-key="${composition}--${hem}"]`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      photos.push(await preview.getAttribute('data-template-photo'));
      expect(await selectedIds()).toEqual(beforeBrowse);
      await expect(description).toHaveText(originalDescription!);
    }
    expect(photos[0]).toBeTruthy();
    expect(photos[1]).toBeTruthy();
    expect(photos[1]).not.toBe(photos[0]);
    await click(page, card);
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(await selectedIds()).toEqual([product.id, standaloneBottom]);

    const autumn = await openStyle(page, shacketStyle);
    await autumn.getByRole('combobox', { name: 'Outer', exact: true }).selectOption(shacket);
    await autumn.getByRole('combobox', { name: 'Inner', exact: true }).selectOption(product.id);
    await autumn.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption(shacketBottom);
    const layer = autumn.locator(`[data-use-style="${shacketStyle}"]`);
    const privateKey = `${product.id}--${shacketBottom}--outer-${shacket}`;
    await expect(layer).toHaveAttribute('data-outfit-key', privateKey);
    expect(await selectedIds()).toEqual([product.id, standaloneBottom]);
    await click(page, layer);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    expect(await selectedIds()).toEqual([product.id, shacket, shacketBottom]);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', privateKey);
    const preview = page.locator(`#look-photo [data-template-key="${product.id}--${shacket}--${shacketBottom}--layered"]`);
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator(`#selected-look [data-selected-piece="${product.id}"] img`))
      .toHaveAttribute('src', `${url.pathname}${url.search}`);
  });
}

test('A short ringer inner keeps the navy shacket rating and product revision in its exact combination request', async ({ page }) => {
  const product = prepared.garments.find(garment => garment.id === 'brown-ringer-oversized-tee')!;
  const ordered = [product.id, shacket, shacketBottom];
  const privateKey = `${product.id}--${shacketBottom}--outer-${shacket}`;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await enter(page);
  await chooseShacket(page, shacket, product.id);
  const rating = page.locator('#look-rating button.personal-rating');
  await expect(rating).toHaveAttribute('data-personal-rating', privateKey);
  await click(page, rating);
  const dialog = page.locator('#personal-rating-dialog');
  await dialog.locator('input[value="4"]').check();
  await dialog.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await expect(rating).toContainText('4/5');

  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(product.id);
  await page.locator('#board-mode').selectOption('layered');
  await click(page, await boardCard(page, `${ordered.join('--')}--layered`));
  const pending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(request.selection).toMatchObject({
    garmentIds: ordered, outerId: shacket, requestedOutfitKey: privateKey, layerOrder: [product.id, shacket],
  });
  const edition = product.editions.outlined;
  expect(request.selection.pieces).toContainEqual(expect.objectContaining({
    id: product.id,
    reference: expect.objectContaining({ repositoryPath: `public/${productPath(edition.path)}`, revision: edition.sha256.slice(0, 12) }),
  }));
  expect(request.imageGeneration).toMatchObject({ personalRating: 4, eligible: true, automaticGeneration: false });
  expect(request.template).toMatchObject({
    garmentIds: ordered, generatedImageFiles: 0, contrastTrim: { role: 'top', color: product.contrastTrim },
  });
});
