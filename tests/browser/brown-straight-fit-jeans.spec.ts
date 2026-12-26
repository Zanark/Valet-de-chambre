import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { brownStraightJeansId as bottomId } from '../../src/brown-straight-fit-jeans';
import type { preferenceExport } from '../../src/preferences-export';
import { boardCard, click, enter, expectedOutlinedProduct, expectPreviewNotes, openOptions, openPanel, openStyle, setTheme, tool } from './viewport-helpers';

async function exportJson(page: Page, button: string) {
  const pending = page.waitForEvent('download');
  await click(page, page.locator(button));
  return JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
}

test(`${bottomId} onboarding keeps standalone hems, a durable exact rating and both exports`, async ({ page }) => {
  test.setTimeout(60_000);
  const baseKey = `white-tee--${bottomId}`;
  const tucked = `${baseKey}--tucked`, untucked = `${baseKey}--untucked`;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const product = expectedOutlinedProduct(bottomId, page.url());
  const style = await openStyle(page, 'minimal');
  const selection = page.locator('#selected-look');
  const originalBottom = await selection.getAttribute('data-bottom');
  await style.getByRole('combobox', { name: 'Top', exact: true }).selectOption('white-tee');
  await style.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption(bottomId);
  const use = style.locator('[data-use-style=minimal]');
  await expect(use).toHaveAttribute('data-outfit-key', baseKey);
  await expect(use).toHaveAttribute('aria-pressed', 'false');
  await expect(selection).toHaveAttribute('data-bottom', originalBottom!);
  await click(page, use);
  await openPanel(page, 'preview');
  await expect(selection).toHaveAttribute('data-bottom', bottomId);
  await expect(selection.locator(`[data-selected-piece="${bottomId}"] img`)).toHaveJSProperty('src', product.url);
  const preview = page.locator('#look-photo [data-template-key]');
  await expect(preview).toHaveAttribute('data-template-key', tucked);
  await expect(preview).toHaveAttribute('data-template-ready', 'true');
  await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'retains its own cut, seams and pockets');

  await click(page, page.locator('#look-rating button.personal-rating'));
  const rating = page.locator('#personal-rating-dialog');
  await expect(rating).toHaveAttribute('data-outfit', baseKey);
  await rating.locator('input[value="4"]').check();
  await rating.getByRole('button', { name: 'Save my rating' }).click();
  await click(page, page.locator('#save-look'));
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await page.reload(); await enter(page); await openPanel(page, 'preview');
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');

  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(tucked);
  const comparePreview = page.locator('#compare-left-result [data-template-key]');
  await expect(comparePreview).toHaveAttribute('data-template-family', 'full-tucked');
  const tuckedPhoto = await comparePreview.getAttribute('data-template-photo');
  await page.locator('#compare-left-hem').selectOption(untucked);
  await expect(comparePreview).toHaveAttribute('data-template-key', untucked);
  await expect(comparePreview).toHaveAttribute('data-template-ready', 'true');
  await expect(comparePreview).not.toHaveAttribute('data-template-photo', tuckedPhoto!);

  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-mode').selectOption('long');
  await page.locator('#board-garment').selectOption(bottomId);
  await page.locator('#board-hem').selectOption('tucked');
  const card = await boardCard(page, tucked);
  await expect(card.locator('canvas')).toHaveCount(0);
  await click(page, card);
  const request = await exportJson(page, '#board-export');
  expect(request).toMatchObject({
    selection: { garmentIds: ['white-tee', bottomId], matchedOutfitKey: baseKey, requestedHem: 'tucked', status: 'catalogued' },
    assessment: null, template: { style: 'full-tucked', generatedImageFiles: 0 },
    imageGeneration: { personalRating: 4, automaticGeneration: false },
  });
  expect(request.selection.pieces[1].reference.url).toBe(product.url);
  await page.keyboard.press('Escape');

  await openOptions(page); await page.locator('#export-data').click();
  const handoff = await exportJson(page, '#download-preferences') as ReturnType<typeof preferenceExport>;
  expect(handoff.outfitChoices.find(row => row.key === baseKey)).toMatchObject({ personalRating: 4, saved: true, fashionAssessment: null });
  expect(handoff.outfitChoices.find(row => row.key === untucked)).toMatchObject({ personalRating: null, saved: false });
  const board = handoff.imageCoverage.combinations.find(row => row.key === tucked)!;
  expect(board.board.pieces.at(-1)).toMatchObject({
    garmentId: bottomId, image: { revision: product.image.sha256.slice(0, 12) },
  });
});

test(`${bottomId} onboarding keeps the exact Skater layer and published Spending on a phone`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page); await setTheme(page, 'dark');
  const product = expectedOutlinedProduct(bottomId, page.url());
  const layer = await openStyle(page, 'grunge');
  await layer.getByRole('combobox', { name: 'Outer', exact: true }).selectOption('navy-half-sleeve');
  await layer.getByRole('combobox', { name: 'Inner', exact: true }).selectOption('lilac-tee');
  await layer.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption(bottomId);
  const use = layer.locator('[data-use-style=grunge]');
  await expect(use).toHaveAttribute('data-outfit-key', `lilac-tee--${bottomId}--navy-blue`);
  await click(page, use);
  await openPanel(page, 'preview');
  const recipe = `lilac-tee--navy-half-sleeve--${bottomId}--layered`;
  const preview = page.locator('#look-photo [data-template-key]');
  await expect(preview).toHaveAttribute('data-template-key', recipe);
  await expect(preview).toHaveAttribute('data-template-ready', 'true');
  const actual = await preview.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let brown = 0;
    for (let y = canvas.height * .58 | 0; y < canvas.height * .84; y++) {
      for (let x = canvas.width * .3 | 0; x < canvas.width * .7; x++) {
        const offset = (y * canvas.width + x) * 4;
        if (data[offset] > data[offset + 1] + 8 && data[offset + 1] > data[offset + 2] + 5 && data[offset + 2] < 105) brown++;
      }
    }
    return brown;
  });
  expect(actual).toBeGreaterThan(3000);
  await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"] img`)).toHaveJSProperty('src', product.url);

  await page.locator('.tabs [data-nav=tools]').click();
  await tool(page, 'spending');
  await page.locator('#spending-category').selectOption('straight-fit-jeans');
  const piece = page.locator(`[data-spending-piece="${bottomId}"]`);
  await piece.scrollIntoViewIfNeeded();
  await expect(piece).toContainText('455');
  await expect(piece.locator('img')).toHaveJSProperty('src', product.url);
  await expect(piece.locator('a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0DVZQK3BT');
});
