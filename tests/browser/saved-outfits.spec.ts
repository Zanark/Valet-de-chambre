import { expect, test, type Page } from '@playwright/test';
import { bounds, enter, setTheme } from './viewport-helpers';

test('Saved combines two legacy hem records into one card with an exact keyboard variant switch', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' }, theme: 'light',
    saved: [
      { topId: 'white-tee', bottomId: 'black-cargos', id: 'white-tee--black-cargos' },
      { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked', id: 'white-tee--black-cargos--untucked' },
    ],
  })));
  await page.goto('./'); await enter(page); await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  const before = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  const variant = page.locator('[data-saved-variant]');
  await variant.focus(); await variant.selectOption('white-tee--black-cargos--untucked');
  await expect(variant).toBeFocused();
  await expect(page.locator('.saved-card img')).toHaveAttribute('src', /white-tee--black-cargos--untucked\.webp/);
  await expect(page.locator('[data-wear-saved]')).toHaveAttribute('data-wear-saved', 'white-tee--black-cargos--untucked');
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(before);
  await page.locator('.saved-card [data-remove]').click();
  await expect(page.locator('.saved-card')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).saved)).toEqual([]);
});

async function savedWardrobe(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (localStorage.getItem('valet-wardrobe-v1')) return;
    const saved = [
      { topId: 'grey-ribbed', bottomId: 'black-cargos', shortSleeveColor: 'charcoal', id: 'grey-ribbed--black-cargos--charcoal' },
      { topId: 'red-tee', bottomId: 'black-cargos', id: 'red-tee--black-cargos' },
      { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked', id: 'brown-waffle--blue-jeans--untucked' },
    ];
    localStorage.setItem('valet-wardrobe-v1', JSON.stringify({ outfit: saved[0], saved, theme: 'light' }));
  });
  await page.goto('./'); await enter(page);
  await page.locator('[data-nav=saved]').click();
}

test('Saved outfits use portrait-width cards and one spacious title/action row', async ({ page }) => {
  test.setTimeout(90000);
  await savedWardrobe(page);
  for (const [width, height] of [[2457, 1167], [1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      for (const card of await page.locator('.saved-card').all()) {
        await card.scrollIntoViewIfNeeded();
        const image = card.locator('img');
        await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(600);
        const layout = await card.evaluate(root => {
          const box = root.getBoundingClientRect(), image = root.querySelector('img')!.getBoundingClientRect();
          const row = root.querySelector('.saved-actions')!, title = row.querySelector('h3')!.getBoundingClientRect();
          const buttons = [...row.querySelectorAll('button')].map(node => node.getBoundingClientRect());
          return { width: box.width, imageWidth: image.width, imageHeight: image.height, inset: image.left - box.left,
            sameRow: buttons.every(button => Math.abs((button.top + button.bottom - title.top - title.bottom) / 2) < 1),
            targets: buttons.every(button => button.width >= 44 && button.height >= 44),
            textFits: [...root.querySelectorAll<HTMLElement>('h3,button')].every(node => node.scrollWidth <= node.clientWidth + 1) };
        });
        expect(layout.width).toBeLessThanOrEqual(380);
        expect(layout.inset).toBeGreaterThanOrEqual(16);
        expect(layout.width - layout.imageWidth).toBeLessThanOrEqual(34);
        expect(layout.imageWidth / layout.imageHeight).toBeCloseTo(.75, 2);
        expect(layout.sameRow && layout.targets && layout.textFits).toBe(true);
        await expect(card.locator(':scope>p,.score-pair')).toHaveCount(0);
      }
      const gallery = page.locator('#saved-grid');
      if (await gallery.evaluate(root => root.scrollHeight > root.clientHeight + 1)) {
        await gallery.evaluate(root => { root.scrollTop = 0; });
        await gallery.focus(); await page.keyboard.press('End');
        await expect.poll(() => gallery.evaluate(root => root.scrollTop)).toBeGreaterThan(0);
      }
      await bounds(page);
    }
  }
});

test('Saved outfit keyboard use and removal preserve exact identity across reload and image failures', async ({ page }) => {
  await savedWardrobe(page);
  const key = 'grey-ribbed--black-cargos--charcoal';
  const card = page.locator(`.saved-card[data-outfit-key="${key}"]`);
  await card.getByRole('button', { name: 'Use this outfit', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#look-rating .personal-rating')).toHaveAttribute('data-personal-rating', key);
  await page.locator('[data-nav=saved]').click();
  await card.locator('[data-remove]').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('.saved-card')).toHaveCount(2);
  await expect(page.locator('.saved-card').first().locator('[data-remove]')).toBeFocused();
  await page.route('**/editorial/combinations/**', route => route.abort());
  await page.reload(); await enter(page); await page.locator('[data-nav=saved]').click();
  await expect(card).toHaveCount(0);
  await expect(page.locator('.saved-card .image-failure')).toHaveCount(2);
  for (let count = 2; count; count--) {
    const remove = page.locator('.saved-card [data-remove]').first();
    await remove.focus(); await page.keyboard.press('Enter');
    await expect(page.locator('.saved-card')).toHaveCount(count - 1);
  }
  await expect(page.locator('.saved-empty button')).toBeFocused();
  await expect(page.locator('#export-looks')).toBeDisabled();
});
