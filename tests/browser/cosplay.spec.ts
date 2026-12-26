import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import cosplay from '../../src/cosplay-style.json' with { type: 'json' };
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import raimon from '../../src/raimon-style.json' with { type: 'json' };
import naruto from '../../src/naruto-style.json' with { type: 'json' };
import kakashi from '../../src/kakashi-style.json' with { type: 'json' };
import { standaloneCostumeLooks } from '../../src/standalone-cosplay';
import { cosplayHems } from '../../src/cosplay-hems';
import { eepyGraphicTeeId, graphicTeeEntries } from '../../src/graphic-tees-data';
import { outfitGarmentIds, outfitKey, validOutfit, type Outfit } from '../../src/wardrobe';
import { bounds, choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle, setTheme } from './viewport-helpers';

const bases: Record<string, { masks: { top?: string; bottom?: string } }> = templates;
const cosplayCombinationCount = cosplay.looks.reduce((sum, recipe) => sum + recipe.innerIds.length * recipe.bottomIds.length, 0)
  + standaloneCostumeLooks.reduce((sum, look) => sum + look.bottomIds.length, 0);
const cosplayVariantCount = cosplay.looks.reduce((sum, recipe) => sum + recipe.innerIds.length * recipe.bottomIds.length * cosplayHems(recipe).length, 0)
  + standaloneCostumeLooks.reduce((sum, look) => sum + look.bottomIds.length, 0);

for (const { config, edition } of [
  { config: naruto, edition: 'valet-fashion-v32-naruto' },
  { config: kakashi, edition: 'valet-fashion-v33-kakashi' },
]) {
test(`${config.garmentId} onboarding keeps one unchanged photo across black cargo selections, private state and both exports`, async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  const primary = family.locator('[data-gallery-outer=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  const use = family.locator('[data-use-style=cosplay]');
  await primary.selectOption(config.garmentId);
  await expect(use).toHaveCount(1);
  await expect(primary).toHaveAccessibleName('Top');
  await expect(family.locator('[data-gallery-top=cosplay]')).toBeHidden();
  expect((await bottom.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual([...config.bottomIds].sort());
  let first = '';
  await mkdir(`.local/garment-onboarding/${config.garmentId}/rendered`, { recursive: true });
  for (const bottomId of config.bottomIds) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    await openStyle(page, 'cosplay');
    await bottom.selectOption(bottomId);
    await expect(use).toHaveAttribute('data-outfit-key', `${config.garmentId}--${bottomId}`);
    await click(page, use);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"]`)).toHaveCount(1);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', config.garmentId);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'does not change or recolour');
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', `cosplay-${config.id}-untucked`);
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async element => {
      const output = element.querySelector('canvas')!;
      const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      const image = new Image(); image.src = new URL(element.getAttribute('data-template-photo')!, location.href).href;
      await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      const source = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      let changed = 0;
      for (let offset = 0; offset < result.length; offset++) if (result[offset] !== source[offset]) changed++;
      return { changed, png: output.toDataURL('image/png').split(',')[1] };
    });
    expect(audit.changed).toBe(0);
    if (first) expect(audit.png).toBe(first);
    else {
      first = audit.png;
      await writeFile(`.local/garment-onboarding/${config.garmentId}/rendered/unchanged-preview.png`, Buffer.from(first, 'base64'));
    }
  }
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator(`#selected-look [data-selected-piece="${config.garmentId}"] img`)).toHaveAttribute('src', new RegExp(`outlined/${config.garmentId}\\.webp\\?v=`));
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(`${config.garmentId}--black-cargos--untucked`);
  await expect(page.locator('#compare-left-copy')).toContainText('Unchanged shared photograph');
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(config.garmentId);
  await expect(page.locator('#board-grid [data-open-board]')).toHaveCount(2);
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  await click(page, page.locator(`[data-open-board="${config.garmentId}--black-cargos--untucked"]`));
  await expectPreviewNotes(page, page.locator('#board-score button'), 'one unchanged photograph');
  const requestPending = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await requestPending).path())!, 'utf8'));
  expect(request.selection).toMatchObject({ garmentIds: [config.garmentId, 'black-cargos'], requestedHem: 'untucked', layerOrder: [config.garmentId] });
  expect(request.template).toMatchObject({ kind: 'shared-photographic-preview', fixedPhotograph: true, masks: {} });
  expect(request.agentBrief.join(' ')).toContain('Reuse the unchanged shared photograph for both permitted black cargos');
  expect(request.assessment.edition).toBe(edition);
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ topId: config.garmentId, bottomId: config.defaultBottomId }));
  const choices = handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === config.garmentId);
  expect(choices).toHaveLength(2);
  expect(choices.every((look: { template: { kind: string; fixedPhotograph: boolean } }) =>
    look.template.kind === 'shared-photographic-preview' && look.template.fixedPhotograph)).toBe(true);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});
}

test('raimon-jersey onboarding preserves all scoped standalone Fire Tornado previews, private ratings and exact exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  const primary = family.locator('[data-gallery-outer=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  const use = family.locator('[data-use-style=cosplay]');
  await primary.selectOption(raimon.garmentId);
  await expect(primary).toHaveAccessibleName('Top');
  await expect(family.locator('[data-gallery-top=cosplay]')).toBeHidden();
  expect((await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).sort())
    .toEqual([...raimon.bottomIds].sort());
  await mkdir('.local/garment-onboarding/raimon-jersey/rendered', { recursive: true });
  for (const bottomId of raimon.bottomIds) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    await openStyle(page, 'cosplay');
    await bottom.selectOption(bottomId);
    await expect(use).toHaveAttribute('data-outfit-key', `${raimon.garmentId}--${bottomId}`);
    await click(page, use);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', raimon.garmentId);
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'jersey alone, untucked', 'including for denim');
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-family', 'cosplay-goenji-shuuya-untucked');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const audit = await preview.evaluate(async (element, maskPath) => {
      const canvas = element.querySelector('canvas')!;
      const result = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      const decode = async (path: string) => {
        const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
        const temporary = document.createElement('canvas'); temporary.width = 600; temporary.height = 800;
        temporary.getContext('2d')!.drawImage(image, 0, 0);
        return temporary.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const mask = await decode(maskPath);
      let changed = 0, outsideChanged = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          changed++; if (mask[offset] === 0) outsideChanged++;
        }
      }
      return { changed, outsideChanged, png: canvas.toDataURL('image/png').split(',')[1] };
    }, bases['cosplay-goenji-shuuya'].masks.bottom!);
    expect(audit.changed).toBeGreaterThan(3000);
    expect(audit.outsideChanged).toBe(0);
    await writeFile(`.local/garment-onboarding/raimon-jersey/rendered/${bottomId}.png`, Buffer.from(audit.png, 'base64'));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'cosplay');
  await bottom.selectOption(raimon.defaultBottomId);
  await click(page, use);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.locator('#compare-left optgroup[label=Cosplay] option')).toHaveCount(cosplayCombinationCount);
  await page.locator('#compare-left').selectOption(`${raimon.garmentId}--${raimon.defaultBottomId}--untucked`);
  await expectPreviewNotes(page, page.locator('#compare-left-copy button'), 'baggy gathered-cuff');
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ topId: raimon.garmentId, bottomId: raimon.defaultBottomId }));
  expect(handoff.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === raimon.garmentId)).toHaveLength(raimon.bottomIds.length);
  await page.keyboard.press('Escape');
  await setTheme(page, 'dark');
  await bounds(page);
});

test('@onboarding-inventory Cosplay keeps one preview and fitting named costume controls without introductory paragraphs', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  await expect(family.locator('.style-controls > p,.style-controls > fieldset > p')).toHaveCount(0);
  await expect(family.locator('[data-use-style=cosplay]')).toHaveCount(1);
  const primary = family.locator('[data-gallery-outer=cosplay]');
  const inner = family.locator('[data-gallery-top=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  await primary.selectOption('ben-ten-classic-half-sleeve');
  await expect(primary).toHaveAccessibleName('Outer');
  await expect(inner).toHaveAccessibleName('Inner');
  await expect(bottom).toHaveAccessibleName('Bottom');
  expect((await primary.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).sort())
    .toEqual([...cosplay.looks.map(look => look.outerId), ...standaloneCostumeLooks.map(look => look.garmentId)].sort());
  await page.evaluate(() => document.fonts.ready);
  for (const width of [640, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const controls = [await primary.boundingBox(), await inner.boundingBox(), await bottom.boundingBox()];
    expect(controls.every(box => box !== null && box.x >= 0 && box.x + box.width <= width + 1)).toBe(true);
    await bounds(page);
  }
});

test('long Cosplay garment names remain complete inside narrow Collection cards in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.evaluate(() => document.fonts.ready);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const name of ['Ben 10 Omniverse oversized half sleeve', 'Albedo Omniverse oversized half sleeve']) {
      const label = page.locator('#garments .garment-info').filter({ hasText: name });
      await expect(label).toHaveCount(1);
      const size = await label.evaluate(element => ({
        width: element.clientWidth, textWidth: element.scrollWidth,
      }));
      expect(size.width).toBeGreaterThan(0);
      expect(size.textWidth).toBeLessThanOrEqual(size.width + 2);
    }
    await bounds(page);
  }
});

for (const recipe of cosplay.looks.filter(look => !('hems' in look))) {
  test(`${recipe.outerId} onboarding preserves every allowed layer, photographic graphic and exact named export`, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const family = await openStyle(page, 'cosplay');
    const primary = family.locator('[data-gallery-outer=cosplay]');
    const inner = family.locator('[data-gallery-top=cosplay]');
    const bottom = family.locator('[data-gallery-bottom=cosplay]');
    const card = family.locator('[data-use-style=cosplay]');
    await primary.selectOption(recipe.outerId);
    await expect(family.locator('details[data-style-options] [data-gallery-hem]')).toBeHidden();
    await expect(family.locator('summary img')).toHaveAttribute('src', /cosplay-classic-omnitrix\.webp\?v=/);
    expect(await inner.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(recipe.innerIds);
    expect((await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).sort())
      .toEqual([...recipe.bottomIds].sort());
    await mkdir('.local/garment-onboarding/cosplay/rendered', { recursive: true });
    for (const topId of recipe.innerIds) for (const bottomId of recipe.bottomIds) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      await openStyle(page, 'cosplay');
      if (recipe.innerIds.length === 1) await expect(inner).toHaveValue(topId);
      else await inner.selectOption(topId);
      await bottom.selectOption(bottomId);
      const key = `${topId}--${bottomId}--outer-${recipe.outerId}`;
      await expect(card).toHaveAttribute('data-outfit-key', key);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), /untucked/i);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      const preview = page.locator('#look-photo [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', `cosplay-${recipe.id}`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      const audit = await preview.evaluate(async (element, maskPaths) => {
        const output = element.querySelector('canvas')!;
        const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        const decode = async (path: string) => {
          const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
          const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
          canvas.getContext('2d')!.drawImage(image, 0, 0);
          return canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        };
        const source = await decode(element.getAttribute('data-template-photo')!);
        const masks = await Promise.all(maskPaths.map(decode));
        let changed = 0, outsideChanged = 0;
        for (let offset = 0; offset < result.length; offset += 4) {
          const different = [0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel]);
          if (different) { changed++; if (!masks.some(mask => mask[offset] > 0)) outsideChanged++; }
        }
        return { changed, outsideChanged, png: output.toDataURL('image/png').split(',')[1] };
      }, Object.values(bases[`cosplay-${recipe.id}`].masks));
      expect(audit.outsideChanged).toBe(0);
      expect(audit.changed).toBeGreaterThan(20000);
      await writeFile(`.local/garment-onboarding/cosplay/rendered/${key}.png`, Buffer.from(audit.png, 'base64'));
    }
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await expect(page.locator('#compare-left optgroup[label=Cosplay] option')).toHaveCount(cosplayCombinationCount);
    const boardKey = `${recipe.defaultInnerId}--${recipe.outerId}--${recipe.defaultBottomId}--untucked`;
    await page.locator('#compare-left').selectOption(boardKey);
    await expect(page.locator('#compare-left-copy h4')).toContainText(recipe.name);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('cosplay');
    await page.locator('#board-garment').selectOption(recipe.outerId);
    await expect(page.locator('#boards-count')).toContainText(`${recipe.innerIds.length * recipe.bottomIds.length} of `);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const board = page.locator(`[data-open-board="${boardKey}"]`);
    const pages = await page.locator('#boards-page option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
    for (const value of pages) {
      await page.locator('#boards-page').selectOption(value);
      if (await board.count()) break;
    }
    await click(page, board);
    await expect(page.locator('#board-title')).toContainText(recipe.name);
    await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('#board-detail .board-hem')).not.toContainText('Inner tucked');
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({
      garmentIds: [recipe.defaultInnerId, recipe.outerId, recipe.defaultBottomId],
      requestedHem: 'untucked', layerOrder: [recipe.defaultInnerId, recipe.outerId],
    });
    expect(request.assessment.edition).toBe('valet-fashion-v30-cosplay');
    expect(request.template.style).toBe(`cosplay-${recipe.id}`);
    expect(request.imageGeneration).toMatchObject({ personalRating: null, eligible: false, automaticGeneration: false });
    await click(page, page.locator('#board-close'));
    await bounds(page);
  });
}

test('green-cargo-joggers onboarding preserves phone Classic rating, Saved and the private handoff without admitting charcoal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  const primary = family.locator('[data-gallery-outer=cosplay]');
  const preview = family.locator('[data-use-style=cosplay]');
  await primary.selectOption('ben-ten-classic-half-sleeve');
  await click(page, preview);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('[data-selected-piece=green-cargo-joggers] img')).toHaveAttribute('src', /outlined\/green-cargo-joggers\.webp\?v=/);
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', 'ben-ten-classic-half-sleeve');
  await openStyle(page, 'cosplay');
  await primary.selectOption('ben-ten-omniverse-half-sleeve');
  await click(page, preview);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('[data-selected-piece=brown-cargo-joggers]')).toBeVisible();
  await openStyle(page, 'cosplay');
  await primary.selectOption('ben-ten-classic-half-sleeve');
  await click(page, preview);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('[data-selected-piece=green-cargo-joggers]')).toBeVisible();
  await choosePieces(page, 'black-henley', 'black-cargos');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('[data-selected-piece=black-cargos]')).toBeVisible();
  await openStyle(page, 'cosplay');
  await primary.selectOption('ben-ten-classic-half-sleeve');
  await click(page, preview);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({
    topId: 'black-henley', outerId: 'ben-ten-classic-half-sleeve', bottomId: 'green-cargo-joggers',
  }));
  const greenChoices: { key: string; outfit: Outfit; garmentIds: string[]; personalRating: number | null;
    artworkAvailable: boolean; template: unknown; modelPreview: unknown }[] =
    handoff.outfitChoices.filter((look: { outfit: Outfit }) => look.outfit.bottomId === 'green-cargo-joggers');
  const classicKey = 'black-henley--green-cargo-joggers--outer-ben-ten-classic-half-sleeve';
  const classicChoices = greenChoices.filter(choice => choice.outfit.outerId === 'ben-ten-classic-half-sleeve');
  expect(classicChoices).toHaveLength(1);
  expect(classicChoices[0]).toMatchObject({ key: classicKey, personalRating: 4,
    outfit: { topId: 'black-henley', outerId: 'ben-ten-classic-half-sleeve', bottomId: 'green-cargo-joggers' } });
  expect(classicChoices.some(choice => choice.outfit.topId === 'charcoal-tee')).toBe(false);
  const graphicKeys = graphicTeeEntries.flatMap(entry => [
    ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
  ])
    .filter(key => key.split('--')[1] === 'green-cargo-joggers');
  const graphicChoices = greenChoices.filter(choice => graphicKeys.includes(choice.key));
  expect(graphicChoices.map(choice => choice.key).sort()).toEqual([...graphicKeys].sort());
  expect(greenChoices.map(choice => choice.key).sort()).toEqual([classicKey, ...graphicKeys].sort());
  for (const choice of graphicChoices) {
    expect(validOutfit(choice.outfit)).toBe(true);
    expect(outfitKey(choice.outfit)).toBe(choice.key);
    expect(choice.garmentIds).toEqual(outfitGarmentIds(choice.outfit));
    expect(choice.outfit.outerId).toBeUndefined();
    expect(choice.personalRating).toBeNull();
    expect(choice.artworkAvailable).toBe(false);
    const styling = { graphicTeeHem: 'untucked', innerHem: choice.outfit.layered ? 'tucked' : null,
      generatedImageFiles: 0 };
    if (choice.garmentIds.includes(eepyGraphicTeeId)) {
      expect(choice.template).toBeNull();
      expect(choice.modelPreview).toMatchObject({ ...styling, status: 'graphic-product-only',
        family: null, sourcePhoto: null, artwork: [], artworkSide: 'front', printPreserving: false,
        limits: expect.stringContaining('No worn preview was requested') });
      continue;
    }
    const family = choice.outfit.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
    expect(choice.template).toMatchObject({ style: family, generatedImageFiles: 0 });
    expect(choice.modelPreview).toMatchObject({ ...styling, status: 'ready-masked-photographic-template',
      family, printPreserving: true });
  }
  expect(handoff.imageCoverage.combinations.filter((look: { cosplayId: string | null }) =>
    look.cosplayId && look.cosplayId !== 'spider-man-stitched')).toHaveLength(cosplayVariantCount);
  await page.keyboard.press('Escape');
  await bounds(page);
});
