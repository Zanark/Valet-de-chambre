import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import yuji from '../../src/yuji-style.json' with { type: 'json' };
import { bounds, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

test('yuji-itadori-hoodie onboarding preserves three restricted bottoms, bottom-only pixels, private keys and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  const top = family.locator('[data-gallery-outer=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  const use = family.locator('[data-use-style=cosplay]');
  await top.selectOption(yuji.garmentId);
  await expect(top).toHaveAccessibleName('Top');
  await expect(family.locator('[data-gallery-top=cosplay]')).toBeHidden();
  expect((await bottom.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual([...yuji.bottomIds].sort());
  await mkdir('.local/garment-onboarding/yuji-itadori-hoodie/rendered', { recursive: true });
  for (const bottomId of yuji.bottomIds) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    await openStyle(page, 'cosplay');
    await bottom.selectOption(bottomId);
    await expect(use).toHaveAttribute('data-outfit-key', `${yuji.garmentId}--${bottomId}`);
    await click(page, use);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"]`)).toHaveCount(1);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', yuji.garmentId);
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'two gold neck buttons');
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', 'cosplay-yuji-itadori-untucked');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async element => {
      const output = element.querySelector('canvas')!;
      const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      const decode = async (path: string) => {
        const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        return canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const mask = await decode('editorial/cosplay-templates/yuji-itadori-bottom-mask.png');
      let changed = 0, outsideChanged = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          changed++; if (mask[offset] === 0) outsideChanged++;
        }
      }
      return { changed, outsideChanged, png: output.toDataURL('image/png').split(',')[1] };
    });
    expect(audit.changed).toBeGreaterThan(3000);
    expect(audit.outsideChanged).toBe(0);
    await writeFile(`.local/garment-onboarding/yuji-itadori-hoodie/rendered/${bottomId}.png`, Buffer.from(audit.png, 'base64'));
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  }
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator(`#selected-look [data-selected-piece="${yuji.garmentId}"] img`)).toHaveAttribute('src', /outlined\/yuji-itadori-hoodie\.webp\?v=/);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  for (const bottomId of yuji.bottomIds) {
    await page.locator('#compare-left').selectOption(`${yuji.garmentId}--${bottomId}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  }
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(yuji.garmentId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(3);
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  await click(page, page.locator(`[data-open-board="${yuji.garmentId}--indigo-cargo-jeans--untucked"]`));
  const requestPending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await requestPending).path())!, 'utf8'));
  expect(request.selection).toMatchObject({ garmentIds: [yuji.garmentId, 'indigo-cargo-jeans'], requestedHem: 'untucked', layerOrder: [yuji.garmentId] });
  expect(request.template).toMatchObject({ kind: 'masked-photographic-colour-preview', fixedPhotograph: false, masks: { bottom: 'editorial/cosplay-templates/yuji-itadori-bottom-mask.png' } });
  expect(request.assessment.edition).toBe('valet-fashion-v35-yuji-itadori');
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ topId: yuji.garmentId, bottomId: 'indigo-cargo-jeans' }));
  const choices = handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === yuji.garmentId);
  expect(choices.map((look: { outfit: { bottomId: string } }) => look.outfit.bottomId)).toEqual(yuji.bottomIds);
  expect(choices.every((look: { personalRating: number; template: { kind: string; fixedPhotograph: boolean } }) =>
    look.personalRating === 4 && look.template.kind === 'masked-photographic-colour-preview' && !look.template.fixedPhotograph)).toBe(true);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});
