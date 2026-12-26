import { expect, test } from '@playwright/test';
import collaredProducts from '../../src/collared-shirts-products.json' with { type: 'json' };
import { enter, screen } from './viewport-helpers';

const garmentUrl = (path: string) => `/Valet-de-chambre/editorial/garments/${path}`;
const stickers = [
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
];
const floralId = 'grey-floral-collared-shirt';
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
      const { corners, whiteBorder } = await image.evaluate(async (product: HTMLImageElement, matteUrl) => {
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
        let whiteBorder = 0;
        // Count only white pixels outside the garment, not its white fabric or print.
        for (let i = 0; i < pixels.length; i += 4) {
          if (cutout[i + 3] === 0 && pixels[i + 3] === 255
            && pixels[i] === 255 && pixels[i + 1] === 255 && pixels[i + 2] === 255) whiteBorder++;
        }
        return { corners, whiteBorder };
      }, garmentUrl(matte));
      expect(corners).toEqual([0, 0, 0, 0]);
      expect(whiteBorder).toBeGreaterThan(0);
    });

    await cardFor('green-red-lineart-graphic-tee', 'Berserk White outline and red text');

    if (collaredProducts.garments.some(product => product.id === floralId)) {
      const card = await cardFor(floralId, 'Grey floral collared shirt');
      const image = await screen(page, card.locator('img'));
      const url = garmentUrl(`${floralId}-owner-v1.png?v=${floralSha.slice(0, 12)}`);
      await expect(image).toHaveJSProperty('currentSrc', new URL(url, page.url()).href);
      const sha256 = await image.evaluate(async (product: HTMLImageElement) => {
        await product.decode();
        const response = await fetch(product.currentSrc);
        if (!response.ok) throw new Error(`The retained floral image returned ${response.status}.`);
        const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      });
      expect(sha256).toBe(floralSha);
    }
  });
}
