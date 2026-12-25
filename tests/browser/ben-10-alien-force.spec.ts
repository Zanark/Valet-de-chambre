import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import style from '../../src/ben-10-alien-force-style.json' with { type: 'json' };
import { bounds, choosePieces, click, enter, explorePiece, openOptions, openStyle } from './viewport-helpers';

test('ben-10-alien-force-jacket onboarding preserves two exact denim identities, unchanged native pixels, private ratings and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('#selection-clear'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.getByRole('combobox', { name: 'Explore a garment' })).toHaveCount(0);
  await expect(page.locator('#garment-looks-list [data-garment-look]')).toHaveCount(0);
  await explorePiece(page, style.garmentId);
  await expect(page.locator(`#selected-look [data-selected-piece="${style.garmentId}"]`)).toHaveCount(1);
  await expect(page.locator('#garment-looks-list [data-template-key]')).toHaveCount(2);
  await choosePieces(page, style.garmentId, 'indigo-cargo-jeans');
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', style.garmentId);
  const family = await openStyle(page, 'cosplay');
  const top = family.locator('[data-gallery-outer=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  const use = family.locator('[data-use-style=cosplay]');
  await top.selectOption(style.garmentId);
  await expect(top).toHaveAccessibleName('Top');
  await expect(family.locator('[data-gallery-top=cosplay]')).toBeHidden();
  await expect(family.locator('details[data-style-options] [data-gallery-hem]')).toBeHidden();
  expect((await bottom.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual([...style.bottomIds].sort());
  let fingerprint = '';
  for (const [index, bottomId] of style.bottomIds.entries()) {
    await openStyle(page, 'cosplay');
    await bottom.selectOption(bottomId);
    await expect(use).toHaveAttribute('data-outfit-key', `${style.garmentId}--${bottomId}`);
    await click(page, use);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"]`)).toHaveCount(1);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', style.garmentId);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
    await expect(page.locator('#current-description')).toContainText('black-denim geometry and colour');
    await expect(page.locator('#combine-cosplay-hem-control')).toBeHidden();
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', 'cosplay-ben-10-alien-force');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async element => {
      const output = element.querySelector('canvas')!;
      const { width, height } = output;
      const result = output.getContext('2d')!.getImageData(0, 0, width, height).data;
      const image = new Image(); image.crossOrigin = 'anonymous';
      image.src = new URL(element.getAttribute('data-template-photo')!, location.href).href;
      await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      const source = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
      let changed = 0;
      for (let offset = 0; offset < result.length; offset++) if (result[offset] !== source[offset]) changed++;
      const digest = await crypto.subtle.digest('SHA-256', result);
      return { changed, width, height, digest: Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('') };
    });
    expect(audit).toMatchObject({ changed: 0, width: 1086, height: 1448 });
    if (fingerprint) expect(audit.digest).toBe(fingerprint);
    else fingerprint = audit.digest;
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator(`#personal-rating-dialog input[value="${index + 4}"]`).check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText(`${index + 4}/5`);
    await click(page, page.locator('#save-look'));
  }
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('5/5');
  await expect(page.locator(`#selected-look [data-selected-piece="${style.garmentId}"] img`)).toHaveAttribute('src', new RegExp(`outlined/${style.garmentId}\\.webp\\?v=[a-f0-9]{12}`));
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(`${style.garmentId}--indigo-cargo-jeans--untucked`);
  await expect(page.locator('#compare-left-copy')).toContainText('Unchanged shared photograph');
  await expect(page.locator('#compare-left-copy')).toContainText('black-denim geometry and colour');
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(style.garmentId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(2);
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  for (const bottomId of style.bottomIds) {
    await click(page, page.locator(`[data-open-board="${style.garmentId}--${bottomId}--untucked"]`));
    await expect(page.locator('#board-explanation')).toContainText('one unchanged photograph');
    await expect(page.locator('#board-explanation')).toContainText('black-denim geometry and colour');
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({ garmentIds: [style.garmentId, bottomId], requestedHem: 'untucked', layerOrder: [style.garmentId] });
    expect(request.template).toMatchObject({ kind: 'shared-photographic-preview', fixedPhotograph: true, masks: {},
      crop: { width: 1086, height: 1448 } });
    expect(request.assessment.edition).toBe('valet-fashion-v37-ben-10-alien-force');
    expect(request.agentBrief.join(' ')).toContain('one owner-authorized unchanged Ben 10: Alien Force photograph');
    expect(request.imageGeneration).toMatchObject({ minimumPersonalRating: 3, automaticGeneration: false });
    await page.locator('#board-close').click();
  }
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved.filter((look: { topId: string }) => look.topId === style.garmentId)).toHaveLength(2);
  const choices = handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === style.garmentId);
  expect(choices.map((look: { personalRating: number }) => look.personalRating)).toEqual([4, 5]);
  expect(choices.every((look: { template: { kind: string; fixedPhotograph: boolean } }) =>
    look.template.kind === 'shared-photographic-preview' && look.template.fixedPhotograph)).toBe(true);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});

test('ben-10-alien-force-jacket onboarding keeps the new-editorial rating gate separate from its one-photo reuse exception', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(style.garmentId);
  await click(page, page.locator(`[data-open-board="${style.garmentId}--indigo-cargo-jeans--untucked"]`));
  for (const status of ['rate-first', 'below-threshold']) {
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.imageGeneration).toMatchObject({ status, eligible: false, minimumPersonalRating: 3, automaticGeneration: false });
    expect(request.template).toMatchObject({ fixedPhotograph: true, masks: {} });
    expect(request.agentBrief.join(' ')).toContain('explicit production authority');
    if (status === 'rate-first') {
      await page.locator('#board-close').click();
      await choosePieces(page, style.garmentId, 'indigo-cargo-jeans');
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await click(page, page.locator('#look-rating button.personal-rating'));
      await page.locator('#personal-rating-dialog input[value="2"]').check();
      await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await click(page, page.locator(`[data-open-board="${style.garmentId}--indigo-cargo-jeans--untucked"]`));
    }
  }
});
