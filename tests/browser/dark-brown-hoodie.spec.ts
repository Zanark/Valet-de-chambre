import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { darkBrownHoodieEdition, darkBrownHoodieId } from '../../src/dark-brown-hoodie-data';
import style from '../../src/hoodie-style.json' with { type: 'json' };
import { bounds, choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

test('dark-brown-oversized-hoodie onboarding joins all scoped exact untucked pairs, masked previews, ratings, Compare and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, style.styleId);
  const top = family.locator(`select[data-gallery-top="${style.styleId}"]`);
  const bottom = family.locator(`select[data-gallery-bottom="${style.styleId}"]`);
  const card = family.locator(`button.style-card[data-use-style="${style.styleId}"]`);
  expect(await top.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).toEqual(style.garmentIds);
  expect(await bottom.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).toEqual(style.bottomIds);
  await expect(family.locator('label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves],[data-gallery-outer])')).toHaveCount(0);
  await mkdir('.local/garment-onboarding/dark-brown-oversized-hoodie/rendered', { recursive: true });

  for (const bottomId of style.bottomIds) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    await openStyle(page, style.styleId);
    await top.selectOption(darkBrownHoodieId);
    await bottom.selectOption(bottomId);
    await expect(card).toHaveAttribute('data-outfit-key', `${darkBrownHoodieId}--${bottomId}`);
    await click(page, card);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', darkBrownHoodieId);
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'untucked');
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', 'hoodie-untucked');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async element => {
      const output = element.querySelector('canvas')!;
      const { width, height } = output;
      const result = output.getContext('2d')!.getImageData(0, 0, width, height).data;
      const decode = async (path: string) => {
        const image = new Image(); image.crossOrigin = 'anonymous';
        image.src = new URL(path, location.href).href; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        return canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const top = await decode('editorial/template-masks/hoodie-joggers-top.png');
      const bottom = await decode('editorial/template-masks/hoodie-joggers-bottom.png');
      let changed = 0, outsideChanged = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          changed++; if (top[offset] === 0 && bottom[offset] === 0) outsideChanged++;
        }
      }
      return { changed, outsideChanged, width, height, png: output.toDataURL('image/png').split(',')[1] };
    });
    expect(audit.changed).toBeGreaterThan(3000);
    expect(audit.outsideChanged).toBe(0);
    expect([audit.width, audit.height]).toEqual([600, 800]);
    await writeFile(`.local/garment-onboarding/dark-brown-oversized-hoodie/rendered/${bottomId}.png`, Buffer.from(audit.png, 'base64'));
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  }
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator(`#selected-look [data-selected-piece="${darkBrownHoodieId}"] img`))
    .toHaveAttribute('src', /garments\/outlined\/dark-brown-oversized-hoodie\.webp\?v=84c550aa239d$/);

  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const exactKeys = style.bottomIds.map(id => `${darkBrownHoodieId}--${id}`);
  const options = await page.locator('#compare-left optgroup[label=Hoodies] option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value).filter(value => value.startsWith('dark-brown-oversized-hoodie--')));
  expect(options.sort()).toEqual(exactKeys.map(key => `${key}--untucked`).sort());
  for (const key of exactKeys) {
    await page.locator('#compare-left').selectOption(`${key}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  }

  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(darkBrownHoodieId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(style.bottomIds.length);
  await expect(page.locator('#board-grid canvas,#board-grid [data-template-key],#board-grid .outfit-editorial-frame')).toHaveCount(0);
  await click(page, page.locator(`[data-open-board="${exactKeys[3]}--untucked"]`));
  const requestPending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await requestPending).path())!, 'utf8'));
  expect(request.selection).toMatchObject({ garmentIds: [darkBrownHoodieId, style.bottomIds[3]],
    requestedHem: 'untucked', layerOrder: [darkBrownHoodieId] });
  expect(request.assessment.edition).toBe(darkBrownHoodieEdition);
  expect(request.template).toMatchObject({ style: 'hoodie-untucked', hem: 'untucked', generatedImageFiles: 0 });
  expect(request.selection.pieces[0].reference.url).toMatch(/dark-brown-oversized-hoodie\.webp\?v=84c550aa239d$/);
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string } }) => choice.outfit.topId === darkBrownHoodieId);
  expect(choices.map((choice: { key: string }) => choice.key)).toEqual(exactKeys);
  expect(choices.every((choice: { personalRating: number; artworkAvailable: boolean; template: { style: string; hem: string } }) =>
    choice.personalRating === 4 && !choice.artworkAvailable
      && choice.template.style === 'hoodie-untucked' && choice.template.hem === 'untucked')).toBe(true);
  expect(handoff.preferences.saved).toContainEqual({ topId: darkBrownHoodieId, bottomId: style.bottomIds.at(-1), id: exactKeys.at(-1) });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});

test('dark-brown-oversized-hoodie onboarding phone selection keeps raster failures visible and never invents unsupported denim styling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/editorial/garments/outlined/dark-brown-oversized-hoodie.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category=top]'));
  await click(page, page.locator('[data-collection-type=hoodies]'));
  const card = page.locator(`#garments [data-garment="${darkBrownHoodieId}"]`);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toContainText('Dark brown oversized hoodie');
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('svg,.garment-info > :not(strong)')).toHaveCount(0);
  await choosePieces(page, darkBrownHoodieId, 'blue-jeans');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#combination-empty-message')).toContainText('No compatible colour template exists');
  await expect(page.locator('#selection-board canvas,#look-rating [data-fashion-score]')).toHaveCount(0);
  await expect(page.locator('#save-look')).toBeHidden();
  await bounds(page);
});
