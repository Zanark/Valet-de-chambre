import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import style from '../../src/spider-man-stitched-style.json' with { type: 'json' };
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { bounds, click, enter, openOptions, openStyle } from './viewport-helpers';

test('spider-man-stitched-top onboarding preserves attached red sleeves across exact cargo choices, private state and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'minimal');
  await expect(family.locator(`[data-style="${style.id}"]`)).toHaveCount(1);
  await expect(family.locator(`[data-cosplay-inner="${style.id}"]`)).toHaveCount(0);
  expect(await family.locator(`[data-cosplay-bottom="${style.id}"] option`).evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).toEqual(style.bottomIds);
  await mkdir('.local/garment-onboarding/spider-man-stitched-top/rendered', { recursive: true });
  for (const bottomId of style.bottomIds) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    await openStyle(page, 'minimal');
    await family.locator(`[data-cosplay-bottom="${style.id}"]`).selectOption(bottomId);
    await click(page, family.locator(`[data-style="${style.id}"]`));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"]`)).toHaveCount(1);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', style.garmentId);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
    await expect(page.locator('#current-description')).toContainText('ONE owned garment');
    await expect(page.locator('#current-description')).toContainText('permanently stitched');
    await expect(page.locator(`#selected-look [data-selected-piece="${style.garmentId}"] img`))
      .toHaveAttribute('src', /outlined\/spider-man-stitched-top\.webp\?v=[a-f0-9]{12}/);
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', 'cosplay-spider-man-stitched-untucked');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async (element, maskPath) => {
      const output = element.querySelector('canvas')!;
      const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      const decode = async (path: string) => {
        const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        return canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const mask = await decode(maskPath);
      let changed = 0, outsideChanged = 0, redSource = 0, redChanged = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        const different = [0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel]);
        if (different) { changed++; if (mask[offset] === 0) outsideChanged++; }
        if (source[offset] > 110 && source[offset] > source[offset + 1] * 2 && source[offset] > source[offset + 2] * 2) {
          redSource++; if (different) redChanged++;
        }
      }
      return { changed, outsideChanged, redSource, redChanged, png: output.toDataURL('image/png').split(',')[1] };
    }, templates['cosplay-spider-man-stitched'].masks.bottom);
    expect(audit.changed).toBeGreaterThan(5000);
    expect(audit.outsideChanged).toBe(0);
    expect(audit.redSource).toBeGreaterThan(5000);
    expect(audit.redChanged).toBe(0);
    await writeFile(`.local/garment-onboarding/spider-man-stitched-top/rendered/${bottomId}.png`, Buffer.from(audit.png, 'base64'));
  }
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(`${style.garmentId}--deep-charcoal-cargos--untucked`);
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#compare-left-copy')).toContainText('permanently');
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(style.garmentId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(3);
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  await click(page, page.locator(`[data-open-board="${style.garmentId}--deep-charcoal-cargos--untucked"]`));
  await expect(page.locator('#board-explanation')).toContainText('permanently stitched');
  const pendingRequest = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
  expect(request.selection).toMatchObject({
    garmentIds: [style.garmentId, 'deep-charcoal-cargos'], requestedHem: 'untucked', layerOrder: [style.garmentId],
  });
  expect(request.template).toMatchObject({
    kind: 'masked-photographic-colour-preview', fixedPhotograph: false,
    masks: { bottom: templates['cosplay-spider-man-stitched'].masks.bottom },
  });
  expect(Object.keys(request.template.masks)).toEqual(['bottom']);
  expect(request.assessment.edition).toBe('valet-fashion-v36-spider-man-stitched');
  expect(request.imageGeneration).toMatchObject({ personalRating: null, eligible: false, automaticGeneration: false });
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ topId: style.garmentId, bottomId: 'black-cargo-joggers' }));
  const choices = handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === style.garmentId);
  expect(choices).toHaveLength(6);
  expect(choices.filter((look: { outfit: { tuck?: string } }) => look.outfit.tuck !== 'tucked').every((look: { template: { masks: object }; fashionAssessment: { edition: string } }) =>
    Object.keys(look.template.masks).join() === 'bottom' && look.fashionAssessment.edition === 'valet-fashion-v36-spider-man-stitched')).toBe(true);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});

test('spider-man-stitched-top onboarding puts both hems in Full sleeves and keeps tucked private state separate', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const cosplay = await openStyle(page, 'cosplay');
  await expect(cosplay.locator(`[data-style="${style.id}"]`)).toHaveCount(0);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'minimal');
  await family.locator(`[data-cosplay-hem="${style.id}"]`).selectOption('tucked');
  const key = `${style.garmentId}--${style.defaultBottomId}--tucked`;
  await expect(family.locator(`[data-style="${style.id}"]`)).toHaveAttribute('data-outfit-key', key);
  await click(page, family.locator(`[data-style="${style.id}"]`));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#look-photo')).toContainText('Tucked model preview not available');
  await expect(page.locator('#look-photo [data-template-key], #look-photo img')).toHaveCount(0);
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="3"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('3/5');
  await expect(page.locator('#look-photo')).toContainText('Tucked model preview not available');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.locator(`#compare-left optgroup[label="Full sleeves"] option[value^="${style.garmentId}--"]`)).toHaveCount(3);
  await expect(page.locator(`#compare-left optgroup[label="Cosplay"] option[value^="${style.garmentId}--"]`)).toHaveCount(0);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-mode').selectOption('long');
  await page.locator('#board-garment').selectOption(style.garmentId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(3);
  await click(page, page.locator('#board-grid [data-open-board]').first());
  await page.locator('#board-variant').selectOption(`${style.garmentId}--${style.defaultBottomId}--tucked`);
  await expect(page.locator('#board-detail')).toContainText('Tucked model preview not available');
  const pendingRequest = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
  expect(request.selection.requestedHem).toBe('tucked');
  expect(request.template).toBeNull();
  expect(request.assessment.edition).toBe('valet-fashion-v38-spider-man-stitched-tucked');
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ topId: style.garmentId, bottomId: style.defaultBottomId, tuck: 'tucked' }));
  const choices = handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === style.garmentId);
  expect(choices.find((look: { key: string }) => look.key === key)).toMatchObject({ personalRating: 3, template: null });
  expect(choices.find((look: { key: string }) => look.key === key.replace('--tucked', ''))).toMatchObject({ personalRating: null });
});
