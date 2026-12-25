import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { initialPreferences } from '../../src/storage';
import { initialLife, rateOutfit } from '../../src/life';
import { outfitKey } from '../../src/wardrobe';
import { enter, openOptions, seedPrivateWardrobe } from './viewport-helpers';

for (const id of ['blue-ivory-checked-shacket', 'olive-black-checked-shacket']) {
  test(`${id} onboarding recovers retired closed ratings without requesting rejected photographs`, async ({ page }) => {
    const look = { topId: id, bottomId: 'black-cargos' }, key = outfitKey(look);
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: key }] };
    const state = initialLife(); rateOutfit(state, look, 4);
    const rejected: string[] = [], errors: string[] = [];
    page.on('request', request => {
      if (/templates\/(?:blue-ivory-check|olive-check)\/(?:open|closed)/.test(request.url())) rejected.push(request.url());
    });
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(data => {
      if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify(data));
    }, preferences);
    await seedPrivateWardrobe(page, state);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-photo .template-error')).toContainText('Historical closed styling is retired');
    await expect(page.locator('#look-photo canvas,#look-photo img')).toHaveCount(0);
    await expect(page.locator('#look-rating button.personal-rating')).toHaveAttribute('data-personal-rating', key);
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await page.reload(); await enter(page);
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download'); await page.locator('#download-preferences').click();
    const exported = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(exported.preferences.outfit).toEqual(look);
    expect(exported.preferences.saved).toContainEqual({ ...look, id: key });
    expect(exported.privateTools.ratings[key]).toBe(4);
    expect(exported.outfitChoices.some((choice: { key: string }) => choice.key === key)).toBe(false);
    expect(exported.retiredOutfitChoices.find((choice: { key: string }) => choice.key === key))
      .toMatchObject({ retired: true, selectable: false, template: null, personalRating: 4, saved: true });
    expect(errors).toEqual([]);
    expect(rejected).toEqual([]);
  });
}
