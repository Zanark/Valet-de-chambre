import { expect, test, type Page } from '@playwright/test';
import { describeOutfit, outfitKey, type Outfit } from '../../src/wardrobe';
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

test('Saved aligns five-across and keyboard-paged cards with mixed titles, previews and controls', async ({ page }) => {
  const short = { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'light-olive' } as const;
  const long = { topId: 'white-tee', bottomId: 'olive-green-pleated-joggers', outerId: 'black-corduroy-shacket' };
  const fallback = { topId: 'grey-ribbed', bottomId: 'deep-charcoal-cargos', shortSleeveColor: 'brown' } as const;
  const variant = { topId: 'red-tee', bottomId: 'black-cargos' };
  const failed = { topId: 'grey-ribbed', bottomId: 'blue-jeans' };
  const layered = { topId: 'sand-tee', bottomId: 'black-cargos', layered: true } as const;
  const last = { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' } as const;
  const looks: Outfit[] = [short, long, fallback, variant, { ...variant, tuck: 'untucked' }, failed, layered, last];
  await page.setViewportSize({ width: 2457, height: 1167 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/combinations/editorial/grey-ribbed--blue-jeans--tucked.webp*', route => route.abort());
  await page.addInitScript(saved => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: saved[0], saved, theme: 'light',
  })), looks.map(look => ({ ...look, id: outfitKey(look) })));
  await page.goto('./'); await enter(page); await page.locator('[data-nav=saved]').click();

  const gallery = page.getByRole('region', { name: 'Saved outfits' });
  const cards = gallery.locator('.saved-card');
  const card = (look: Outfit) => cards.filter({ has: page.getByRole('heading', { name: describeOutfit(look).title, exact: true }) });
  await expect(cards).toHaveCount(7);
  await expect.poll(() => card(short).locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(card(long).locator('[data-template-ready="true"] canvas')).toBeVisible();
  await expect(card(fallback)).toContainText('Editorial preview not created');
  await expect(card(failed).locator('.image-failure')).toBeVisible();
  await expect(gallery.getByRole('combobox', { name: 'Saved styling variant' })).toHaveCount(1);

  for (const viewport of [{ width: 2457, height: 1167 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(viewport);
    const layout = await cards.evaluateAll(items => items.map(item => {
      const box = item.getBoundingClientRect();
      const art = item.querySelector('.saved-art')!.getBoundingClientRect();
      const controlTop = (selector: string) => item.querySelector(selector)!.getBoundingClientRect().top - box.top;
      const media = item.querySelector('canvas, img');
      const variant = item.querySelector('select')?.getBoundingClientRect();
      const score = item.querySelector('[data-fashion-score]')!.getBoundingClientRect();
      return { x: box.x, top: box.top, bottom: box.bottom, height: box.height, ratio: art.width / art.height,
        use: controlTop('[data-wear-saved]'), remove: controlTop('[data-remove]'), score: score.top - box.top,
        variantAligned: !variant || (Math.abs(variant.top - score.top) < 1 && variant.left >= score.right),
        fit: media && getComputedStyle(media).objectFit };
    }));
    const [first] = layout;
    for (const item of layout) {
      expect(item.height).toBeCloseTo(first.height, 0);
      expect(item.use).toBeCloseTo(first.use, 0);
      expect(item.remove).toBeCloseTo(first.remove, 0);
      expect(item.score).toBeCloseTo(first.score, 0);
      expect(item.variantAligned).toBe(true);
      expect(item.ratio).toBeCloseTo(3 / 4, 2);
      if (item.fit) expect(item.fit).toBe('contain');
    }
    if (viewport.width > 2000) {
      expect(new Set(layout.slice(0, 5).map(item => item.x)).size).toBe(5);
      expect(layout.slice(0, 5).every(item => item.bottom === first.bottom)).toBe(true);
      expect(layout[5].top).toBeGreaterThan(first.bottom);
    } else {
      expect(new Set(layout.map(item => item.x)).size).toBe(1);
      const fullTitle = describeOutfit(long).title;
      await expect(card(long).getByRole('heading', { name: fullTitle, exact: true })).toHaveAttribute('title', fullTitle);
    }
    if (viewport.width === 320) {
      const title = card(layered).getByRole('heading', { name: 'The layered edit.', exact: true });
      await expect(title).toHaveAttribute('title', 'The layered edit.');
      for (const theme of ['light', 'dark'] as const) {
        await setTheme(page, theme);
        const overflow = await title.evaluate(async node => {
          await document.fonts.ready;
          return node.scrollHeight - node.clientHeight;
        });
        expect(overflow, `${theme} Saved title overflow`).toBeLessThanOrEqual(2);
      }
    }
    if (viewport.width === 390) {
      await gallery.focus();
      await page.keyboard.press('Home');
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
      await page.keyboard.press('PageDown');
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
      await page.keyboard.press('End');
      await expect(card(last).getByRole('button', { name: 'Fashion score' })).toBeInViewport();
    }
    await bounds(page);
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
