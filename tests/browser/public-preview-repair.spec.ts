import { expect, test } from '@playwright/test';
import { konohaLeafId } from '../../src/konoha-leaf-data';
import { click, enter, openStyle, select } from './viewport-helpers';

test('Konoha Styles and The look share registered photos with construction notes outside the image', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const missingEditorials: string[] = [];
  page.on('request', request => {
    if (/combinations\/(?:editorial|covers)\/konoha-leaf/.test(request.url())) missingEditorials.push(request.url());
  });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'minimal');
  await family.locator('[data-gallery-top=minimal]').selectOption(konohaLeafId);
  await family.locator('[data-gallery-bottom=minimal]').selectOption('olive-cargos');
  const card = family.locator('[data-use-style=minimal]');
  for (const hem of ['tucked', 'untucked']) {
    await select(page, family.locator('details[data-style-options] [data-gallery-hem]'), hem);
    await expect(card.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(card.locator('.style-art .template-construction-note')).toHaveCount(0);
    await expect(family.locator('details[data-style-options] [data-style-notes] .template-construction-note'))
      .toContainText('not a worn-fit photograph');
    await click(page, card);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', `konoha-leaf-${hem}-cargo`);
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('#look-photo img,#look-photo .template-construction-note')).toHaveCount(0);
    await expect(page.locator('#look-preview-context')).toContainText('without top recolouring');
    expect(await preview.locator('canvas').evaluate(canvas => getComputedStyle(canvas).objectFit)).toBe('contain');
    await page.locator('.panel-tabs [data-panel=combinations]').click();
  }
  expect(missingEditorials).toEqual([]);
});

test('an actual registered editorial failure remains visible without a template substitution', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const image = page.locator('#look-photo img');
  const source = await image.getAttribute('src');
  await page.route(new URL(source!, page.url()).href, route => route.abort());
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-photo .image-failure')).toBeVisible();
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', source!);
  await expect(page.locator('#look-photo [data-template-key],#look-photo canvas')).toHaveCount(0);
});
