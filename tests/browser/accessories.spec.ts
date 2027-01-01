import { expect, test } from '@playwright/test';
import { bodyAccessories } from '../../src/body-accessories';
import { enter, expectedCollectionProduct, openPanel } from './viewport-helpers';

test('Accessories shows exact sticker cards and opens distinct contained finger and wrist views by keyboard',
  { tag: '@onboarding-inventory' }, async ({ page }) => {
    test.setTimeout(90000);
    const wornRequests: string[] = [];
    page.on('request', request => {
      if (request.url().includes('/editorial/accessories/worn/')) wornRequests.push(new URL(request.url()).pathname);
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await openPanel(page, 'wardrobe');
    const gallery = page.locator('#garments');
    const selection = () => page.locator('#selected-look [data-selected-piece]').evaluateAll(pieces =>
      pieces.map(piece => piece.getAttribute('data-selected-piece')));
    const before = await selection();
    await expect(gallery.locator('[data-accessory-preview]')).toHaveCount(0);
    const tab = page.getByRole('button', { name: /^Accessories\b/ });
    await tab.focus(); await page.keyboard.press('Enter');
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.outfit-desk')).toBeHidden();
    await expect(page.locator('#collection-status')).toBeHidden();
    await expect(gallery.locator('[data-garment]')).toHaveCount(0);
    await page.locator('#collection-type-picker>summary').click();
    await expect(page.getByRole('button', { name: 'Rings 1', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Watches 11', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Necklaces\b/ })).toHaveCount(0);
    await page.locator('#collection-type-picker>summary').click();
    const cards = gallery.getByRole('button', { name: /^Preview / });
    await expect(cards.locator('.garment-info')).toHaveText(bodyAccessories.map(item => item.name));
    expect(await cards.evaluateAll(items => items.filter(item =>
      Math.abs(item.getBoundingClientRect().top - items[0].getBoundingClientRect().top) < 1).length)).toBe(6);
    for (const { id, name } of bodyAccessories) {
      const card = gallery.getByRole('button', { name: `Preview ${name}`, exact: true });
      await expect(card).toHaveAttribute('aria-haspopup', 'dialog');
      await expect(card).not.toHaveAttribute('aria-pressed', /.+/);
      const image = card.locator('img');
      const { image: product, url } = expectedCollectionProduct(id, page.url());
      const expected = new URL(url);
      expect(expected.pathname).toBe(`/Valet-de-chambre/editorial/accessories/products/${id}-sticker-v1.webp`);
      await expect(image).toHaveAttribute('src', `${expected.pathname}${expected.search}`);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(product.width);
    }
    expect(wornRequests).toEqual([]);

    for (const [id, name, key, label, landscape] of [
      ['silver-watch-ring', 'Silver Watch Ring', 'Enter', 'Finger close-up', false],
      ['carlington-aqua-steel', 'CARLINGTON Aqua Steel', 'Space', 'Wrist close-up', true],
    ] as const) {
      const card = gallery.getByRole('button', { name: `Preview ${name}`, exact: true });
      await card.focus(); await page.keyboard.press(key);
      const dialog = page.getByRole('dialog', { name, exact: true });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(label, { exact: true })).toBeVisible();
      const close = dialog.getByRole('button', { name: 'Close', exact: true });
      await expect(close).toBeFocused();
      const photo = dialog.locator('img');
      await expect(photo).toHaveAttribute('src', new RegExp(`/editorial/accessories/worn/${id}-worn-v1\\.webp(?:\\?v=[a-f0-9]{12})?$`));
      await expect(photo).toHaveCSS('object-fit', 'contain');
      await expect.poll(() => photo.evaluate((node, expectedLandscape) => {
        const { naturalWidth, naturalHeight } = node as HTMLImageElement;
        return naturalWidth > 0 && (naturalWidth > naturalHeight) === expectedLandscape;
      }, landscape)).toBe(true);
      await page.keyboard.press(key === 'Enter' ? 'Escape' : 'Enter');
      await expect(dialog).toBeHidden();
      await expect(card).toBeFocused();
    }
    const keyboardOpened = ['silver-watch-ring', 'carlington-aqua-steel'];
    const remaining = bodyAccessories.filter(item => !keyboardOpened.includes(item.id));
    for (const { id, name } of remaining) {
      await gallery.getByRole('button', { name: `Preview ${name}`, exact: true }).click();
      const dialog = page.getByRole('dialog', { name, exact: true });
      const photo = dialog.locator('img');
      await expect(photo).toHaveAttribute('src', new RegExp(`/editorial/accessories/worn/${id}-worn-v1\\.webp\\?v=[a-f0-9]{12}$`));
      await expect.poll(() => photo.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    }
    expect(wornRequests.map(path => path.split('/').at(-1))).toEqual(
      [...keyboardOpened, ...remaining.map(item => item.id)].map(id => `${id}-worn-v1.webp`));
    await page.getByRole('button', { name: /^All pieces\b/ }).click();
    expect(await selection()).toEqual(before);
  });

test('a failed accessory photograph remains item-specific and visible on mobile without falling back to another image',
  { tag: '@onboarding-inventory' }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route(/\/editorial\/accessories\/worn\/carlington-black-pattern-dial-worn-v1\.webp(?:\?|$)/,
      route => route.fulfill({ status: 404, body: 'Missing image' }));
    await page.goto('./'); await enter(page);
    await openPanel(page, 'wardrobe');
    await page.getByRole('button', { name: /^Accessories\b/ }).click();
    await page.getByRole('searchbox', { name: 'Search wardrobe' }).fill('wave pattern');
    const card = page.getByRole('button', { name: 'Preview CARLINGTON BLACK Pattern Dial', exact: true });
    await expect(page.locator('#garments .garment-card')).toHaveCount(1);
    await card.click();
    const dialog = page.getByRole('dialog', { name: 'CARLINGTON BLACK Pattern Dial' });
    await expect(dialog.getByText('Image unavailable. CARLINGTON BLACK Pattern Dial worn on a wrist')).toBeVisible();
    await expect(dialog.locator('img')).toBeHidden();
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(box.y + box.height).toBeLessThanOrEqual(740);
    await page.keyboard.press('Escape');
    await expect(card).toBeFocused();
    await page.getByRole('searchbox', { name: 'Search wardrobe' }).fill('mint-coloured');
    await page.getByRole('button', { name: 'Preview AmazFit GTR 2e', exact: true }).click();
    const next = page.getByRole('dialog', { name: 'AmazFit GTR 2e' });
    await expect(next.locator('.image-failure')).toBeHidden();
    await expect.poll(() => next.locator('img').evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });
