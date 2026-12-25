import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { deepBlackJeansId } from '../../src/deep-black-straight-jeans-data';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { photoTemplateFor } from '../../src/outfit-template';
import { choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

const recipes = outfitCatalogue().flatMap(group => group.variants)
  .filter(recipe => recipe.garmentIds.includes(deepBlackJeansId));

for (const width of [1440, 390]) test(`deep-black-straight-jeans onboarding plain denim selection, exact previews, saved rating and exports at ${width}`, async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const style = await openStyle(page, 'minimal');
  await expect(style.locator(`[data-gallery-bottom=minimal] option[value="${deepBlackJeansId}"]`)).toHaveCount(1);
  await choosePieces(page, 'white-tee', deepBlackJeansId);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator(`#selected-look [data-selected-piece="${deepBlackJeansId}"] img`))
    .toHaveAttribute('src', /outlined\/deep-black-straight-jeans.webp\?v=483f8b9af254$/);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const keys = await page.locator('#compare-left option').evaluateAll(options => options
    .map(option => (option as HTMLOptionElement).value).filter(value => value.includes('--deep-black-straight-jeans')));
  expect(keys.sort()).toEqual(recipes.map(recipe => recipe.key).sort());
  if (width === 1440) {
    const selected = new Map<string, typeof recipes[number]>();
    for (const recipe of recipes.filter(recipe => recipe.supportedByApp)) {
      const family = photoTemplateFor(recipe).family;
      if (!selected.has(family)) selected.set(family, recipe);
    }
    await mkdir('.local/garment-onboarding/deep-black-straight-jeans/rendered', { recursive: true });
    for (const [family, recipe] of selected) {
      await page.locator('#compare-left').selectOption(recipe.key);
      const preview = page.locator('#compare-left-result [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      const audit = await preview.evaluate(async (element, masks) => {
        const canvas = element.querySelector('canvas')!;
        const result = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href; await image.decode();
          const surface = document.createElement('canvas'); surface.width = canvas.width; surface.height = canvas.height;
          surface.getContext('2d')!.drawImage(image, 0, 0);
          return surface.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const source = await decode(element.getAttribute('data-template-photo')!);
        const regions = await Promise.all(Object.values(masks).map(path => decode(path!)));
        const bottom = await decode(masks.bottom!);
        let outsideChanged = 0, bottomChanged = 0;
        for (let offset = 0; offset < result.length; offset += 4) if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          if (bottom[offset] > 0) bottomChanged++;
          if (regions.every(mask => mask[offset] === 0)) outsideChanged++;
        }
        return { outsideChanged, bottomChanged, png: canvas.toDataURL('image/png').split(',')[1] };
      }, photoTemplateFor(recipe).masks);
      expect(audit.outsideChanged).toBe(0); expect(audit.bottomChanged).toBeGreaterThan(3000);
      await writeFile(`.local/garment-onboarding/deep-black-straight-jeans/rendered/${family}.png`, Buffer.from(audit.png, 'base64'));
    }
  }
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.inventory.find((garment: { id: string }) => garment.id === deepBlackJeansId)).toBeTruthy();
});
