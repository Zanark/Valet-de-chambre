import { wardrobeCounts } from '../wardrobe-counts';
import { expect, test } from '@playwright/test';
import { boardCard, bounds, enter, expectPreviewNotes, expectedOutlinedProduct, setTheme } from './viewport-helpers';
import { outfitCatalogue } from '../../src/outfit-catalogue';

test('every outfit board decodes exactly its registered reusable garment rasters', { tag: '@onboarding-inventory' }, async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await expect(page.locator('#boards-count')).toContainText(`${wardrobeCounts.groups} of ${wardrobeCounts.groups}`);
  const keys = new Set<string>(), resources = new Set<string>();
  const boards = await page.locator('#board-grid').evaluate(async grid => {
    const select = document.querySelector<HTMLSelectElement>('#boards-page')!;
    const pages = select.options.length, results = [], decoded = new Set<string>();
    for (let index = 0; index < pages; index++) {
      select.value = String(index);
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      const nodes = [...grid.querySelectorAll<HTMLElement>('.outfit-board')];
      const images = nodes.flatMap(node => [...node.querySelectorAll('img')]);
      await Promise.all(images.map(async image => {
        image.loading = 'eager';
        if (!image.complete) await new Promise<void>((resolve, reject) => {
          image.addEventListener('load', () => resolve(), { once: true });
          image.addEventListener('error', () => reject(new Error(`Board image failed: ${image.src}`)), { once: true });
        });
      }));
      // Check every card's load, but decode each shared raster resource only once.
      for (const image of images) if (!decoded.has(image.src)) {
        await image.decode();
        decoded.add(image.src);
      }
      results.push(...nodes.map(node => ({
        key: node.dataset.boardRecipe!,
        pieces: [...node.querySelectorAll<HTMLElement>('[data-board-piece]')].map(piece => piece.dataset.boardPiece!),
        images: [...node.querySelectorAll('img')].map(image => ({ src: image.src, width: image.naturalWidth, height: image.naturalHeight })),
      })));
    }
    return results;
  });
  const expectedProducts = new Map([...new Set(boards.flatMap(board => board.pieces))].map(id =>
    [id, expectedOutlinedProduct(id, page.url())]));
  const failures: string[] = [];
  for (const board of boards) {
    if (keys.has(board.key)) failures.push(`Duplicate board: ${board.key}`);
    keys.add(board.key);
    if (board.pieces.join('--') !== board.key.replace(/--(?:tucked|untucked|layered)$/, '')) {
      failures.push(`Incorrect piece order: ${board.key}`);
    }
    if (board.images.length !== board.pieces.length) failures.push(`Incorrect image count: ${board.key}`);
    for (const [position, image] of board.images.entries()) {
      const expected = expectedProducts.get(board.pieces[position]);
      if (!expected || image.src !== expected.url || image.width !== expected.image.width || image.height !== expected.image.height) {
        failures.push(`Incorrect raster: ${board.key} piece ${position + 1} (${image.src}, ${image.width}x${image.height})`);
      }
      resources.add(image.src);
    }
  }
  expect(failures.slice(0, 10)).toEqual([]);
  expect(keys.size).toBe(wardrobeCounts.groups); expect(resources.size).toBe(wardrobeCounts.outfitPieces);
  await page.locator('#board-editorial').selectOption('available');
  await expect(page.locator('#boards-count')).toContainText(`${outfitCatalogue().filter(group => group.variants.some(variant => variant.images)).length} of ${wardrobeCounts.groups}`);
  await page.locator('#board-editorial').selectOption('missing');
  await expect(page.locator('#boards-count')).toContainText(`${outfitCatalogue().filter(group => group.variants.some(variant => !variant.images)).length} of ${wardrobeCounts.groups}`);
});

test('a previously unsupported layer has a complete board and opens its exact unsaved pieces without overwriting private outfit state', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const previous = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('red-tee');
  await page.locator('#board-mode').selectOption('layered');
  const card = await boardCard(page, 'red-tee--white-half-sleeve--black-cargos--layered');
  await card.scrollIntoViewIfNeeded(); await card.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#board-dialog')).toBeVisible();
  await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(3);
  await expect(page.locator('#board-model')).toBeHidden();
  const trigger = page.locator('#board-score button');
  await trigger.focus(); await page.keyboard.press('Enter');
  const score = page.locator('#fashion-dialog');
  await expect(score).toContainText('does not yet support this board-only combination');
  await expect(score.locator('.score-total')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#board-dialog')).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: 'Use these pieces', exact: true }).click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
  await expect(page.locator('#selection-board [data-board-piece]')).toHaveCount(3);
  await expectPreviewNotes(page, page.locator('#selection-board button'), 'not a worn image or simulated drape');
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

for (const selection of [
  { key: 'white-tee--light-grey-jeans--tucked', garment: 'white-tee', mode: 'long', hem: 'tucked', pieces: 2 },
  { key: 'red-tee--white-half-sleeve--black-cargos--layered', garment: 'red-tee', mode: 'layered', hem: '', pieces: 3 },
]) {
  test(`unpictured preview keeps ${selection.key} images and labels in normal readable flow`, async ({ page }) => {
    test.setTimeout(120000);
    await page.goto('./'); await enter(page);
    await setTheme(page, 'dark');
    const previous = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(selection.garment);
    await page.locator('#board-mode').selectOption(selection.mode);
    await page.locator('#board-hem').selectOption(selection.hem);
    await (await boardCard(page, selection.key)).click();
    await page.locator('#board-use').click();
    const board = page.locator('#selection-board .outfit-board');
    await expect(board.locator('[data-board-piece]')).toHaveCount(selection.pieces);
    for (const viewport of [{ width: 1440, height: 1100 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(viewport);
      for (const theme of ['light', 'dark'] as const) {
        await setTheme(page, theme);
        const layout = await board.evaluate(async element => {
          const rect = (node: Element) => {
            const r = node.getBoundingClientRect();
            return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
          };
          const pieces = await Promise.all([...element.querySelectorAll<HTMLElement>('[data-board-piece]')].map(async piece => {
            const image = piece.querySelector('img')!;
            image.loading = 'eager'; await image.decode();
            return { box: rect(piece), image: rect(image), role: rect(piece.querySelector('.board-piece-role')!),
              label: rect(piece.querySelector('strong')!), position: getComputedStyle(piece).position };
          }));
          const scene = element.closest('.studio-scene')!;
          const content = scene.querySelector('.combination-empty')!;
          return { board: rect(element), scene: rect(scene), content: rect(content), flow: getComputedStyle(content).position,
            ink: getComputedStyle(element).color, headingInk: getComputedStyle(scene.querySelector('h3')!).color, pieces };
        });
        expect(layout.flow).toBe('static');
        expect(layout.ink).toBe(layout.headingInk);
        expect(Math.abs(layout.scene.height - layout.content.height)).toBeLessThan(2);
        for (const piece of layout.pieces) {
          expect(piece.position).toBe('static');
          expect(piece.image.width).toBeGreaterThan(70);
          expect(piece.image.height / piece.image.width).toBeCloseTo(4 / 3, 1);
          expect(piece.role.y).toBeGreaterThanOrEqual(piece.image.bottom - 1);
          expect(piece.label.y).toBeGreaterThanOrEqual(piece.role.bottom - 1);
          expect(piece.label.bottom).toBeLessThanOrEqual(piece.box.bottom + 1);
          expect(piece.box.x).toBeGreaterThanOrEqual(layout.board.x - 1);
          expect(piece.box.right).toBeLessThanOrEqual(layout.board.right + 1);
        }
        for (let i = 0; i < layout.pieces.length; i++) {
          for (let j = i + 1; j < layout.pieces.length; j++) {
            const a = layout.pieces[i]!.box, b = layout.pieces[j]!.box;
            expect(a.right <= b.x + 1 || b.right <= a.x + 1 || a.bottom <= b.y + 1 || b.bottom <= a.y + 1).toBe(true);
          }
        }
        for (const image of await board.locator('img').all()) {
          await image.scrollIntoViewIfNeeded();
          await expect(image).toBeInViewport();
        }
        await page.locator('#export-combination').scrollIntoViewIfNeeded();
        await expect(page.locator('#export-combination')).toBeInViewport();
        await bounds(page);
      }
    }
    expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(previous);
  });
}

test('board filters, details and empty states remain reachable on narrow, short and wide screens in both themes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('#board-mode').selectOption('layered');
      await page.locator('#board-hem').selectOption('tucked');
      await page.locator('#board-garment').selectOption('black-oversized-hoodie');
      await expect(page.locator('#board-grid')).toContainText('No boards match');
      await page.locator('#board-garment').selectOption('');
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
  await page.route('**/editorial/garments/outlined/charcoal-tee.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  const piece = page.locator('#board-grid [data-board-piece="charcoal-tee"]').first();
  await piece.scrollIntoViewIfNeeded();
  await expect(piece.locator('.image-failure')).toBeVisible();
  await expect(piece.locator('.image-failure')).toContainText('No substitute used');
  await expect(piece.locator('svg,canvas')).toHaveCount(0);
});
