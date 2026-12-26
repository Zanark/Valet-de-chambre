import { expect, test } from '@playwright/test';
import style from '../../src/hoodie-style.json' with { type: 'json' };
import { wardrobe } from '../../src/wardrobe';
import { choosePieces, click, enter, expectPreviewNotes, openStyle } from './viewport-helpers';

test('clean hoodie products decode their new editions and preserve selected-piece references', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category="top"]'));
  await click(page, page.locator('[data-collection-type="hoodies"]'));
  for (const id of style.garmentIds) {
    const image = page.locator(`#garments [data-garment="${id}"] img`);
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute('src', new RegExp(id === 'dark-brown-oversized-hoodie'
      ? `garments/outlined/${id}\\.webp\\?v=[a-f0-9]{12}$`
      : `revisions/${id}-clean-v2-outlined\\.webp\\?v=[a-f0-9]{12}$`));
    await expect.poll(() => image.evaluate(node => [(node as HTMLImageElement).naturalWidth, (node as HTMLImageElement).naturalHeight]))
      .toEqual([600, 800]);
  }
  await choosePieces(page, 'pink-oversized-hoodie', 'grey-cargo-joggers');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece="pink-oversized-hoodie"] img'))
    .toHaveAttribute('src', /revisions\/pink-oversized-hoodie-clean-v2-outlined\.webp\?v=[a-f0-9]{12}$/);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
});

test('black-oversized-hoodie onboarding keeps Hoodie Fever controls jogger-only and rejects unsupported mixed styles', async ({ page }) => {
  test.skip(![...style.garmentIds, ...style.bottomIds].every(id => wardrobe.some(garment => garment.id === id)),
    'The scoped reviewed Hoodie Fever entries have not all been installed.');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category="top"]'));
  await click(page, page.locator('[data-collection-type="hoodies"]'));
  expect(await page.locator('#garments [data-garment]').evaluateAll(cards => cards.map(card => (card as HTMLElement).dataset.garment).sort()))
    .toEqual([...style.garmentIds].sort());
  await expect(page.locator('#garments .garment-info > :not(strong)')).toHaveCount(0);
  await expect(page.locator('[data-collection-type="cargo-joggers"]')).toHaveCount(0);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'hoodie-fever');
  await expect(family.locator('summary img')).toHaveAttribute('src', /styles\/hoodie-fever-freeze\.webp/);
  await expect(family.locator('label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves],[data-gallery-outer])')).toHaveCount(0);
  const preview = family.locator('button.style-card[data-use-style="hoodie-fever"]');
  await expect(family.locator('.style-card')).toHaveCount(1);
  const top = family.locator('select[data-gallery-top="hoodie-fever"]');
  const bottom = family.locator('select[data-gallery-bottom="hoodie-fever"]');
  await expect(top).toHaveCount(1);
  await expect(bottom).toHaveCount(1);
  expect(await top.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
    .toEqual([...style.garmentIds].sort());
  expect(await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
    .toEqual([...style.bottomIds].sort());
  await top.selectOption('pink-oversized-hoodie');
  await bottom.selectOption('beige-cargo-joggers');
  const key = 'pink-oversized-hoodie--beige-cargo-joggers';
  await expect(preview).toHaveAttribute('data-outfit-key', key);
  await click(page, preview);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'hoodie');
  await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'untucked');
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-family', 'hoodie-untucked');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  const restored = await openStyle(page, 'hoodie-fever');
  await expect(restored.locator('[data-gallery-top="hoodie-fever"]')).toHaveValue('pink-oversized-hoodie');
  await expect(restored.locator('[data-gallery-bottom="hoodie-fever"]')).toHaveValue('beige-cargo-joggers');
  await expect(preview).toHaveAttribute('data-outfit-key', key);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!));
  expect(saved.outfit).toEqual({ topId: 'pink-oversized-hoodie', bottomId: 'beige-cargo-joggers' });
  expect(saved.saved).toContainEqual({ ...saved.outfit, id: key });
  await page.locator('.topbar [data-nav=saved]').click();
  await expect(page.locator(`#saved-grid [data-saved-combination="${key}"] [data-template-key]`)).toHaveAttribute('data-template-ready', 'true');
  await page.locator('.topbar [data-nav=studio]').click();

  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  expect(await page.locator('#compare-left optgroup[label=Hoodies] option').count())
    .toBe(style.garmentIds.length * style.bottomIds.length);
  await page.locator('#compare-left').selectOption(`${key}--untucked`);
  await expect(page.locator('#compare-left-hem-label')).toBeHidden();
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#compare-left-copy')).toContainText('Untucked styling');
  await choosePieces(page, 'white-tee', 'grey-cargo-joggers');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#combination-empty-message')).toContainText('outside the supported styles');
  await expect(page.locator('#selection-board canvas,#look-rating [data-fashion-score]')).toHaveCount(0);
  await expect(page.locator('#save-look')).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit)).toEqual(saved.outfit);
});
