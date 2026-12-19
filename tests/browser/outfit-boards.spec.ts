import { expect, test } from '@playwright/test';
import { bounds, enter, setTheme } from './viewport-helpers';

test('all205 outfit boards decode every exact garment using only15 reusable raster resources', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await expect(page.locator('#boards-count')).toContainText('205 of 205');
  const keys = new Set<string>(), resources = new Set<string>();
  const pages = await page.locator('#boards-page option').count();
  for (let index = 0; index < pages; index++) {
    await page.locator('#boards-page').selectOption(String(index));
    const result = await page.locator('#board-grid .outfit-board').evaluateAll(async nodes => {
      const images = nodes.flatMap(node => [...node.querySelectorAll('img')]);
      await Promise.all(images.map(async image => { image.loading = 'eager'; await image.decode(); }));
      return nodes.map(node => ({
        key: (node as HTMLElement).dataset.boardRecipe!,
        pieces: [...node.querySelectorAll<HTMLElement>('[data-board-piece]')].map(piece => piece.dataset.boardPiece!),
        images: [...node.querySelectorAll('img')].map(image => ({ src: image.src, width: image.naturalWidth, height: image.naturalHeight })),
      }));
    });
    for (const board of result) {
      expect(keys.has(board.key)).toBe(false); keys.add(board.key);
      expect(board.pieces.join('--')).toBe(board.key.replace(/--(?:tucked|untucked|layered)$/, ''));
      expect(board.images).toHaveLength(board.pieces.length);
      for (const [position, image] of board.images.entries()) {
        expect(image.src).toContain(`/editorial/garments/transparent/${board.pieces[position]}.webp`);
        expect([image.width, image.height]).toEqual([600, 800]);
        resources.add(image.src);
      }
    }
  }
  expect(keys.size).toBe(205); expect(resources.size).toBe(15);
  await page.locator('#board-editorial').selectOption('available');
  await expect(page.locator('#boards-count')).toContainText('57 of 205');
  await page.locator('#board-editorial').selectOption('missing');
  await expect(page.locator('#boards-count')).toContainText('148 of 205');
});

test('a previously unsupported layer has a complete board and opens its exact unsaved pieces without overwriting private outfit state', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const previous = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('red-tee');
  await page.locator('#board-mode').selectOption('layered');
  const card = page.locator('[data-open-board="red-tee--white-half-sleeve--black-cargos--layered"]');
  await card.scrollIntoViewIfNeeded(); await card.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#board-dialog')).toBeVisible();
  await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(3);
  await expect(page.locator('#board-model')).toBeHidden();
  await expect(page.locator('#board-explanation')).toContainText('does not yet support it');
  await page.getByRole('button', { name: 'Use these pieces', exact: true }).click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
  await expect(page.locator('#selection-board [data-board-piece]')).toHaveCount(3);
  await expect(page.locator('#selection-board')).toContainText('Not a worn-fit image');
  await expect(page.locator('#look-rating .fashion-score')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(previous);
});

test('an exact hem keeps its model editorial and keyboard dismissal returns to the selected board', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('white-tee');
  await page.locator('#board-mode').selectOption('long');
  await page.locator('#board-hem').selectOption('untucked');
  const card = page.locator('[data-open-board="white-tee--black-cargos--untucked"]');
  await card.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#board-model')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
  await page.keyboard.press('Enter');
  await page.locator('#board-model').click();
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /white-tee--black-cargos--untucked\.webp/);
  await expect(page.locator('.workspace')).toHaveAttribute('data-panel', 'preview');
});

test('board filters, details and empty states remain reachable on narrow, short and wide screens in both themes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('#board-mode').selectOption('layered');
      await page.locator('#board-hem').selectOption('tucked');
      await expect(page.locator('#board-grid')).toContainText('No boards match');
      await page.locator('#board-hem').selectOption('');
      await page.locator('#board-mode').selectOption('');
      const card = page.locator('#board-grid [data-open-board]').first();
      await card.scrollIntoViewIfNeeded(); await card.click();
      await expect(page.locator('#board-dialog')).toBeVisible();
      const dialog = (await page.locator('#board-dialog').boundingBox())!;
      expect(dialog.x).toBeGreaterThanOrEqual(0);
      expect(dialog.x + dialog.width).toBeLessThanOrEqual(viewport.width);
      await page.locator('#board-close').click();
      await bounds(page);
    }
  }
});

test('a failed board image is explicit and never replaced with a model, drawing or different garment', async ({ page }) => {
  await page.route('**/editorial/garments/transparent/charcoal-tee.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  const piece = page.locator('#board-grid [data-board-piece="charcoal-tee"]').first();
  await piece.scrollIntoViewIfNeeded();
  await expect(piece.locator('.image-failure')).toBeVisible();
  await expect(piece.locator('.image-failure')).toContainText('No substitute used');
  await expect(piece.locator('svg,canvas')).toHaveCount(0);
});
