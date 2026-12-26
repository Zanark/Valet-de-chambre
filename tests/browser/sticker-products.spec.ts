import { expect, test } from '@playwright/test';
import { enter, openTools, screen, tool } from './viewport-helpers';
import ribbedProduct from '../../public/editorial/garments/sources/olive-ribbed-shacket-supplied-20261227-v1.json' with { type: 'json' };

const garmentUrl = (path: string) => `/Valet-de-chambre/editorial/garments/${path}`;
const versionedEdition = ({ path, sha256 }: { path: string; sha256: string }) =>
  `${path.replace(/^editorial\/garments\//, '')}?v=${sha256.slice(0, 12)}`;
const stickers = [
  {
    id: ribbedProduct.id,
    name: 'Olive ribbed shacket',
    outlined: versionedEdition(ribbedProduct.editions.outlined),
    matte: versionedEdition(ribbedProduct.editions.transparent),
  },
  {
    id: 'black-white-checked-collared-shirt',
    name: 'Black / white checked collared shirt',
    outlined: 'outlined/black-white-checked-collared-shirt-ironed-20261225-sticker-v1.webp?v=b9cbffd88e83',
    matte: 'transparent/black-white-checked-collared-shirt-ironed-20261225-clean-v4.webp?v=7f37bea0481c',
  },
  {
    id: 'washed-blue-snap-collared-shirt',
    name: 'Washed-blue cotton snap shirt',
    outlined: 'outlined/washed-blue-snap-collared-shirt-ironed-20261225-sticker-v1.webp?v=5a63f2a1feda',
    matte: 'transparent/washed-blue-snap-collared-shirt-ironed-20261225-clean-v4.webp?v=5eb5cf6d31f8',
  },
  {
    id: 'chainsaw-white-graphic-tee',
    name: 'White Chainsaw Man graphic tee',
    outlined: 'graphic-stickers-v1/chainsaw-white-graphic-tee-sticker-smooth-v2.webp?v=a5b2fbae3e22',
    matte: 'graphic-stickers-v1/chainsaw-white-graphic-tee-transparent.webp?v=40da77654b65',
  },
  {
    id: 'grey-floral-collared-shirt',
    name: 'Grey floral collared shirt',
    outlined: 'outlined/grey-floral-collared-shirt-owner-sticker-v2.webp?v=161ea9d322de',
    matte: 'transparent/grey-floral-collared-shirt-owner-transparent-v2.webp?v=ca5e87f35329',
  },
];
const floralSha = 'dc97351b6222f2b43a73a26920efab9a47c1805343d8f1d87a6418c4ae7fac10';

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`Collection shows the corrected sticker products and names at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' });
    await enter(page);
    await page.locator('.panel-tabs [data-panel=wardrobe]').click();

    const cardFor = async (id: string, name: string) => {
      await page.getByRole('searchbox', { name: 'Search wardrobe' }).fill(name);
      const card = page.locator(`#garments [data-garment="${id}"]`);
      await expect(card.getByText(name, { exact: true })).toBeVisible();
      return card;
    };

    for (const { id, name, outlined, matte } of stickers) await test.step(name, async () => {
      const card = await cardFor(id, name);
      const image = await screen(page, card.locator('img'));
      await expect(image).toHaveJSProperty('currentSrc', new URL(garmentUrl(outlined), page.url()).href);
      const { corners, whiteBorder, darkOutside } = await image.evaluate(async (product: HTMLImageElement, matteUrl) => {
        await product.decode();
        const { naturalWidth: width, naturalHeight: height } = product;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d')!;
        context.drawImage(product, 0, 0);
        const pixels = context.getImageData(0, 0, width, height).data;
        const corners = [pixels[3], pixels[width * 4 - 1],
          pixels[(height - 1) * width * 4 + 3], pixels[pixels.length - 1]];

        const matte = new Image();
        matte.crossOrigin = 'anonymous';
        matte.src = matteUrl;
        await matte.decode();
        if (matte.naturalWidth !== width || matte.naturalHeight !== height) {
          throw new Error('The sticker and borderless product must share the same canvas.');
        }
        context.clearRect(0, 0, width, height);
        context.drawImage(matte, 0, 0);
        const cutout = context.getImageData(0, 0, width, height).data;
        let whiteBorder = 0, darkOutside = 0;
        // Count only white pixels outside the garment, not its white fabric or print.
        for (let i = 0; i < pixels.length; i += 4) {
          if (cutout[i + 3] !== 0 || pixels[i + 3] < 221) continue;
          if (pixels[i + 3] === 255 && pixels[i] === 255 && pixels[i + 1] === 255 && pixels[i + 2] === 255) whiteBorder++;
          if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) < 130) darkOutside++;
        }
        return { corners, whiteBorder, darkOutside };
      }, garmentUrl(matte));
      expect(corners).toEqual([0, 0, 0, 0]);
      expect(whiteBorder).toBeGreaterThan(0);
      if (id === ribbedProduct.id) expect(darkOutside).toBe(0);
    });

    await cardFor('green-red-lineart-graphic-tee', 'Berserk White outline and red text');

    const sha256 = await page.evaluate(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`The retained floral image returned ${response.status}.`);
      const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
      return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    }, garmentUrl(`grey-floral-collared-shirt-owner-v1.png?v=${floralSha.slice(0, 12)}`));
    expect(sha256).toBe(floralSha);
  });
}

test('the Olive ribbed shacket fills its product card comparably to the olive checked shacket', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTools(page);
  await tool(page, 'spending');
  await page.locator('#spending-category').selectOption('shackets');

  for (const surface of ['spending', 'collection']) {
    if (surface === 'collection') {
      await page.locator('.tabs [data-nav=studio]').click();
      await page.locator('.panel-tabs [data-panel=wardrobe]').click();
      await page.locator('#collection-type-picker>summary').click();
      await page.locator('[data-collection-type=shackets]').click();
    }
    const metrics = [];
    for (const id of ['olive-black-checked-shacket', 'olive-ribbed-shacket']) {
      const image = surface === 'spending' ? page.locator(`[data-spending-piece="${id}"] img`)
        : await screen(page, page.locator(`#garments [data-garment="${id}"] img`));
      await image.scrollIntoViewIfNeeded();
      metrics.push(await image.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        const response = await fetch(element.currentSrc);
        if (!response.ok) throw new Error(`Product image failed: ${response.status}`);
        const bitmap = await createImageBitmap(await response.blob());
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(bitmap, 0, 0);
        bitmap.close();
        const { width, height } = element.getBoundingClientRect();
        const scale = Math.min(width / canvas.width, height / canvas.height);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let firstRow = canvas.height, lastRow = -1, area = 0;
        for (let alpha = 3; alpha < pixels.length; alpha += 4) {
          if (pixels[alpha] < 128) continue;
          const row = Math.floor((alpha >> 2) / canvas.width);
          firstRow = Math.min(firstRow, row);
          lastRow = Math.max(lastRow, row);
          area++;
        }
        return { height: (lastRow - firstRow + 1) * scale, area: area * scale ** 2 };
      }));
    }
    const [checked, ribbed] = metrics;
    expect(ribbed.height / checked.height, `${surface} silhouette height`).toBeGreaterThanOrEqual(.95);
    expect(ribbed.height / checked.height, `${surface} silhouette height`).toBeLessThanOrEqual(1.05);
    expect(ribbed.area / checked.area, `${surface} silhouette coverage`).toBeGreaterThanOrEqual(.9);
    expect(ribbed.area / checked.area, `${surface} silhouette coverage`).toBeLessThanOrEqual(1.1);
  }
});
