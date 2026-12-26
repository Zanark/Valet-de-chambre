import { expect, test } from '@playwright/test';
import { outfitKey } from '../../src/wardrobe';
import { boardCard, bounds, click, enter, openStyle, select } from './viewport-helpers';

const graphic = {
  topId: 'red-tee', bottomId: 'black-cargo-joggers', layered: true,
  shortSleeveColor: 'owned-berserk-red-graphic-tee',
} as const;
const graphicKey = outfitKey(graphic);
const graphicRecipe = 'red-tee--berserk-red-graphic-tee--black-cargo-joggers--tucked';
const printNote = 'Exact supplied front print is composited only inside the tee mask';

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`layered graphic explanation belongs only to its Fashion Score at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(({ outfit, key }) => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
      outfit, saved: [{ ...outfit, id: key }], theme: 'dark',
    })), { outfit: graphic, key: graphicKey });
    await page.goto('./'); await enter(page);
    await page.locator('button[data-panel=preview]').click();

    const caption = page.locator('.cover-caption');
    const score = page.locator('#look-rating button.fashion-score');
    await expect(caption.locator('h2')).toBeVisible();
    await expect(caption).toHaveText(await caption.locator('h2').textContent() ?? '');
    await expect(page.locator(`#look-photo [data-template-key="${graphicRecipe}"]`)).toHaveAttribute('data-template-ready', 'true');
    await expect(score).toHaveAttribute('data-fashion-score', graphicKey);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', graphicKey);

    const dialog = page.getByRole('dialog', { name: 'Fashion score' });
    await score.scrollIntoViewIfNeeded(); await score.focus(); await page.keyboard.press('Enter');
    await expect(dialog.locator('#fashion-outfit')).toContainText(/Brick red.*Berserk.*Black.*cargo joggers/);
    await expect(dialog.locator('#fashion-preview-notes')).toContainText('Half sleeve over full sleeve.');
    await expect(dialog.locator('#fashion-preview-notes')).toContainText(printNote);
    const copy = dialog.getByRole('region', { name: 'Fashion score details' });
    await copy.focus(); await page.keyboard.press('End');
    await expect.poll(() => copy.evaluate(node => Math.abs(node.scrollHeight - node.clientHeight - node.scrollTop))).toBeLessThan(2);
    await expect(dialog.getByRole('button', { name: 'Close score' })).toBeInViewport();
    await bounds(page);
    await page.keyboard.press('Escape');
    await expect(score).toBeFocused();
    await expect(dialog).toBeHidden();

    await page.locator('[data-nav=saved]').click();
    const saved = page.locator(`.saved-card[data-outfit-key="${graphicKey}"]`);
    await expect(saved).not.toContainText(printNote);
    await click(page, saved.getByRole('button', { name: 'Fashion score' }));
    await expect(dialog.locator('#fashion-preview-notes')).toContainText(printNote);
    await page.keyboard.press('Escape');
    await expect(saved.getByRole('button', { name: 'Fashion score' })).toBeFocused();
  });
}

test('pending scores open notes for the exact hem from Styles, Compare, All outfits and private tools', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const dialog = page.getByRole('dialog', { name: 'Fashion score' });
  const inspect = async (hem: 'Tucked' | 'Untucked') => {
    await expect(dialog.locator('#fashion-outfit')).toContainText(new RegExp(`Forest.*blue.*${hem}$`, 'i'));
    await expect(dialog.locator('#fashion-breakdown')).toContainText('Editorial assessment pending.');
    await expect(dialog.locator('.score-total,.score-components')).toHaveCount(0);
    await expect(dialog.locator('#fashion-preview-notes')).toContainText(`${hem} standalone polo`);
  };

  const family = await openStyle(page, 'oversized-polo-shirts');
  await family.getByRole('combobox', { name: 'Top', exact: true }).selectOption('forest-polo');
  await family.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption('blue-jeans');
  await select(page, family.locator('[data-gallery-hem]'), 'untucked');
  const tile = family.locator('[data-use-style]');
  const score = family.locator('[data-style-scores] button.fashion-score');
  await expect(tile.locator('button')).toHaveCount(0);
  await expect(score).toHaveAttribute('data-fashion-score', 'forest-polo--blue-jeans--untucked');
  await expect(score).not.toHaveAttribute('data-score', /.+/);
  await click(page, score); await inspect('Untucked'); await page.keyboard.press('Escape');
  await expect(score).toBeFocused();
  await click(page, tile);

  await page.locator('button[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('forest-polo--blue-jeans--tucked');
  await page.locator('#compare-right').selectOption('forest-polo--blue-jeans--tucked');
  await page.locator('#compare-right-hem').selectOption('forest-polo--blue-jeans--untucked');
  for (const [side, hem] of [['left', 'Tucked'], ['right', 'Untucked']] as const) {
    const trigger = page.locator(`#compare-${side}-copy button`);
    await trigger.focus(); await page.keyboard.press('Enter');
    await inspect(hem); await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();
  }

  await page.locator('button[data-panel=boards]').click();
  await page.locator('#board-garment').selectOption('forest-polo');
  const board = await boardCard(page, 'forest-polo--blue-jeans--tucked');
  await expect(board.locator('canvas, .board-hem, button')).toHaveCount(0);
  await click(page, board);
  await page.locator('#board-variant').selectOption('forest-polo--blue-jeans--untucked');
  await click(page, page.locator('#board-score button')); await inspect('Untucked');
  await page.keyboard.press('Escape');
  await expect(page.locator('#board-dialog')).toBeVisible();
  await expect(page.locator('#board-score button')).toBeFocused();

  await click(page, page.locator('#board-review'));
  const card = page.locator('[data-combination="forest-polo--blue-jeans"]');
  await expect(card.getByRole('button', { name: 'Save rating' })).toBeEnabled();
  await click(page, card.getByRole('button', { name: 'Fashion score' }));
  await inspect('Tucked');
  await page.keyboard.press('Escape');
  await expect(card.getByRole('button', { name: 'Fashion score' })).toBeFocused();
});

test('checked shacket notes follow the preview sleeve choice without applying the outfit', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const original = await page.locator('#look-rating [data-fashion-score]').getAttribute('data-fashion-score');
  const family = await openStyle(page, 'autumn-shacket');
  await family.locator('[data-gallery-outer]').selectOption('olive-black-checked-shacket');
  const trigger = family.locator('[data-style-scores] button');
  for (const sleeves of ['rolled', 'straight'] as const) {
    await select(page, family.locator('[data-gallery-sleeves]'), sleeves);
    await expect(family.locator('[data-use-style] [data-template-key]')).toHaveAttribute('data-template-sleeves', sleeves);
    await click(page, trigger);
    await expect(page.locator('#fashion-preview-notes')).toContainText(new RegExp(`open outer, ${sleeves} outer sleeves`));
    await page.keyboard.press('Escape');
    await expect(page.locator('#look-rating [data-fashion-score]')).toHaveAttribute('data-fashion-score', original!);
  }
});
