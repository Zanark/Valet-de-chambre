import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import prepared from '../../public/editorial/garments/solid-oversized-v1/manifest.json' with { type: 'json' };
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { boardCard, chooseShacket, click, enter, openStyle, select, tool } from './viewport-helpers';

const standaloneStyle = 'oversized-half-sleeve';
const standaloneBottom = 'blue-jeans';
const shacketStyle = 'autumn-shacket';
const shacket = 'navy-corduroy-shacket';
const shacketBottom = 'black-cargos';
const productPath = (path: string) => `editorial/garments/solid-oversized-v1/${path}`;

async function expectPlainRenderedColour(preview: Locator, photo: string, masks: { top?: string; outer?: string; bottom?: string }, role: 'top' | 'outer', brown: boolean) {
  await expect(preview).toHaveAttribute('data-template-photo', photo);
  const result = await preview.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, { photo, masks, role }) => {
    async function pixels(path: string) {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.src = new URL(path, document.baseURI).href; await img.decode();
      const copy = document.createElement('canvas');
      copy.width = img.naturalWidth; copy.height = img.naturalHeight;
      const context = copy.getContext('2d')!; context.drawImage(img, 0, 0);
      return context.getImageData(0, 0, copy.width, copy.height).data;
    }
    const [original, target, ...protectedMasks] = await Promise.all([
      pixels(photo), pixels(masks[role]!), ...Object.values(masks).map(path => pixels(path!)),
    ]);
    const actual = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let unchangedRegion = 0, outsideChanges = 0, samples = 0;
    const sums = [0, 0, 0], shades = new Set<number>();
    for (let offset = 0; offset < actual.length; offset += 4) {
      if (protectedMasks.every(mask => mask[offset] === 0)) {
        unchangedRegion++;
        if ([0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel])) outsideChanges++;
      }
      if (target[offset] < 250) continue;
      samples++;
      for (let channel = 0; channel < 3; channel++) sums[channel] += actual[offset + channel];
      shades.add(actual[offset]);
    }
    return { unchangedRegion, outsideChanges, samples, rgb: sums.map(sum => sum / samples), shades: shades.size };
  }, { photo, masks, role });
  expect(result.unchangedRegion).toBeGreaterThan(10000);
  expect(result.outsideChanges).toBe(0);
  expect(result.samples).toBeGreaterThan(1000);
  expect(result.shades).toBeGreaterThan(10);
  const [red, green, blue] = result.rgb;
  if (brown) {
    expect(red - green).toBeGreaterThan(15);
    expect(green - blue).toBeGreaterThan(4);
  } else {
    expect(Math.max(red, green, blue) - Math.min(red, green, blue)).toBeLessThan(8);
    expect(Math.max(red, green, blue)).toBeLessThan(75);
  }
}

for (const [index, product] of prepared.garments.entries()) {
  const phone = index % 2 === 1;
  const brown = product.id === 'warm-brown-solid-oversized-tee';
  const newPlain = brown || product.id === 'black-solid-oversized-tee';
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
      if (newPlain) {
        const base = templates[`half-${hem}-jeans`];
        await expectPlainRenderedColour(preview, base.photo, base.masks, 'top', brown);
        if (hem === 'tucked') await expect(preview.locator('canvas')).toHaveAttribute('aria-description', /retains the charcoal base/);
      }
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

    if (newPlain) {
      await page.locator('.topbar [data-nav=tools]').click();
      await tool(page, 'spending');
      const spendingPiece = page.locator(`[data-spending-piece="${product.id}"]`);
      await expect(spendingPiece).toContainText('₹999.00');
      await expect(spendingPiece.locator('a')).toHaveCount(0);
    }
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
