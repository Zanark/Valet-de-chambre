import { expect, test, type Locator, type Page } from '@playwright/test';
import { fashionDirections } from '../../src/fashion';
import { initialLife } from '../../src/life';
import { outfitKey, wardrobe } from '../../src/wardrobe';
import { brownStraightJeansId } from '../../src/brown-straight-fit-jeans';
import { isSweatpant } from '../../src/sweatpants-data';
import { wardrobeCounts } from '../wardrobe-counts';
import { readFile } from 'node:fs/promises';
import { bounds, click, enter, expectPreviewNotes, openOptions, openStyle, screen, seedPrivateWardrobe, select, tool } from './viewport-helpers';
import { privateState, restoreLegacyOutfit } from './private-fixtures';

const current = (page: Page) => page.locator('#look-rating button.personal-rating');
const dialog = (page: Page) => page.locator('#personal-rating-dialog');
async function useSaved(page: Page, key: string): Promise<void> {
  await page.locator('[data-nav=saved]').click();
  const variant = page.locator(`select[data-saved-variant]:has(option[value="${key}"])`);
  if (await variant.count()) await select(page, variant, key);
  await click(page, page.locator(`[data-wear-saved="${key}"]`));
  await expect(current(page)).toHaveAttribute('data-personal-rating', key);
}
async function rate(page: Page, value: number): Promise<void> {
  await dialog(page).locator(`input[value="${value}"]`).check();
  await dialog(page).getByRole('button', { name: 'Save my rating', exact: true }).click();
}

test('Skater olive previews preserve charcoal and keep exact scores, saves and reload identity', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'grunge');
  const card = family.locator('[data-use-style=grunge]');
  const outer = family.locator('[data-gallery-outer=grunge]');
  const bottom = family.locator('[data-gallery-bottom=grunge]');
  const original = await page.locator('#look-photo img').getAttribute('src');
  await outer.selectOption('olive-half-sleeve');
  await expect(card).toHaveCount(1);
  for (const bottomId of ['black-cargos', 'blue-jeans']) {
    await bottom.selectOption(bottomId);
    await expect(card).toHaveAttribute('data-outfit-key', `white-tee--${bottomId}--light-olive`);
    await expect(card.locator('img')).toHaveAttribute('src', /--light-olive.webp/);
  }
  for (const bottomId of ['grey-pleated-joggers', 'olive-green-carpenter-jeans']) {
    await bottom.selectOption(bottomId);
    const preview = card.locator('[data-template-key]');
    await screen(page, preview);
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
  }
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await bottom.selectOption('black-cargos');
  await click(page, card);
  await expect(current(page)).toHaveAttribute('data-personal-rating', 'white-tee--black-cargos--light-olive');
  await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'Half sleeve over full sleeve.');
  await expect(page.locator('#selected-look [data-selected-piece=olive-half-sleeve]')).toContainText('Owned piece');
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await click(page, current(page)); await rate(page, 4);
  await click(page, page.locator('#save-look'));
  await select(page, outer, 'charcoal-half-sleeve');
  await expect(card.locator('img')).toHaveAttribute('src', /--charcoal.webp/);
  await expect(current(page)).toContainText('4/5');
  await click(page, card);
  await expect(current(page)).toHaveAttribute('data-personal-rating', 'white-tee--black-cargos--reference');
  await expect(current(page)).toContainText('Rate outfit');
  await page.locator('[data-nav=saved]').click();
  const saved = page.locator('.saved-card[data-outfit-key="white-tee--black-cargos--light-olive"]');
  await click(page, saved.getByRole('button', { name: /Use this outfit/ }));
  await page.reload(); await enter(page);
  await expect(current(page)).toContainText('4/5');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /--light-olive.webp/);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'grunge');
  await expect(outer).toHaveValue('olive-half-sleeve');
  await page.setViewportSize({ width: 320, height: 640 });
  const control = await screen(page, outer);
  const box = await control.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  expect(box!.height).toBeGreaterThanOrEqual(44);
});

test('legacy olive-layer records retain their exact pieces and style identity in the private handoff', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'grunge');
  await family.locator('[data-gallery-outer=grunge]').selectOption('olive-half-sleeve');
  await family.locator('[data-gallery-bottom=grunge]').selectOption('blue-jeans');
  await click(page, family.locator('[data-use-style=grunge]'));
  await page.locator('[data-nav=tools]').click();
  await restoreLegacyOutfit(page, { topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'light-olive', layered: true }, 'Preserved olive-layer fixture');
  await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece=olive-half-sleeve]')).toHaveCount(1);
  await openOptions(page);
  await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const filename = await (await pending).path();
  if (!filename) throw new Error('No olive reference handoff download.');
  const exported = JSON.parse(await readFile(filename, 'utf8'));
  expect(exported.privateTools.diary[0]).toMatchObject({ topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'light-olive', layered: true });
  expect(exported.session.wardrobe.styleLooks.grunge).toEqual({
    outfit: { topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'light-olive', layered: true },
  });
  await page.keyboard.press('Escape');
  await expect(page.locator('#diary-form,#plan-form')).toHaveCount(0);
});

test('personal ratings edit, cancel, remove and persist across random and reopened saved outfits independently of AI', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await expect(current(page)).toBeEnabled();
  await page.locator('[data-nav=random]').click();
  await page.locator('#random-pick').click();
  await expect(page.locator('#random-pick')).toBeEnabled();
  const random = page.locator('#random-result button.personal-rating');
  const score = await page.locator('#random-result .fashion-score').getAttribute('data-score');
  const key = await random.getAttribute('data-personal-rating');
  const expectUnchangedAssessment = async (badge: Locator) => {
    if (score !== null) {
      await expect(badge).toHaveAttribute('data-score', score);
    } else {
      await expect(badge).not.toHaveAttribute('data-score');
      await expect(badge).toContainText('Editorial assessment pending');
    }
  };
  await random.click();
  await expect(dialog(page).locator('input:checked')).toHaveCount(0);
  await expect(dialog(page).getByRole('button', { name: 'Save my rating' })).toBeDisabled();
  await rate(page, 1);
  await expect(dialog(page)).toBeHidden();
  await expect(random).toContainText('1/5'); await expect(random).toBeFocused();
  await expectUnchangedAssessment(page.locator('#random-result .fashion-score'));
  await page.locator('#random-open').click();
  await expect(current(page)).toHaveAttribute('data-personal-rating', key!);
  await expect(current(page)).toContainText('1/5');
  await click(page, page.locator('#save-look'));
  await page.locator('[data-nav=saved]').click();
  await useSaved(page, key!);
  await click(page, current(page)); await rate(page, 5);
  await expect(current(page)).toContainText('5/5'); await expect(current(page)).toBeFocused();
  await page.reload(); await enter(page);
  await expect(current(page)).toContainText('5/5');
  await click(page, current(page));
  await expect(dialog(page).locator('input[value="5"]')).toBeChecked();
  await dialog(page).locator('input[value="2"]').check();
  await page.keyboard.press('Escape');
  await expect(current(page)).toContainText('5/5');
  await expect(current(page)).toBeFocused();
  await current(page).click();
  await dialog(page).getByRole('button', { name: 'Remove my rating' }).click();
  await expect(dialog(page)).toBeHidden(); await expect(current(page)).toContainText('Rate outfit');
  await page.reload(); await enter(page);
  await expect(current(page)).toBeEnabled(); await expect(current(page)).toContainText('Rate outfit');
  await expectUnchangedAssessment(page.locator('#look-rating .fashion-score'));
});

test('one layered style keeps cargo and denim ratings, saves and AI scores independent', async ({ page }) => {
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const keys: string[] = [], scores: string[] = [];
  const bottoms = ['black-cargos', 'blue-jeans'];
  for (const [index, bottomId] of bottoms.entries()) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'grunge');
    await family.locator('[data-gallery-outer=grunge]').selectOption('charcoal-half-sleeve');
    await family.locator('[data-gallery-top=grunge]').selectOption('white-tee');
    await family.locator('[data-gallery-bottom=grunge]').selectOption(bottomId);
    const card = family.locator('[data-use-style=grunge]');
    scores.push((await family.locator('[data-style-scores] .fashion-score').getAttribute('data-score'))!);
    await click(page, card);
    await click(page, page.locator('#combination-preview'));
    keys.push((await current(page).getAttribute('data-personal-rating'))!);
    await expect(current(page)).toContainText('Rate outfit');
    await click(page, current(page)); await rate(page, index ? 5 : 1);
    await click(page, page.locator('#save-look'));
  }
  expect(new Set(keys).size).toBe(2);
  await page.reload(); await enter(page); await expect(current(page)).toBeEnabled();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'grunge');
  const badges = family.locator('[data-style-scores]');
  for (const [index, bottomId] of bottoms.entries()) {
    await family.locator('[data-gallery-bottom=grunge]').selectOption(bottomId);
    await expect(badges.locator('.personal-rating')).toContainText(index ? '5/5' : '1/5');
    await expect(badges.locator('.fashion-score')).toHaveAttribute('data-score', scores[index]);
    await expect(badges.locator('.personal-rating')).toHaveAttribute('data-personal-rating', keys[index]);
  }
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(2);
  for (const [index, key] of keys.entries()) {
    await useSaved(page, key);
    await expect(current(page)).toContainText(index ? '5/5' : '1/5');
  }
});

test('untucked Henley keeps its exact image, rating and save while legacy records survive comprehensive export', async ({ page }) => {
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const base = 'brown-waffle--blue-jeans';
  for (const index of [0, 1]) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'texture');
    await family.locator('[data-gallery-top=texture]').selectOption('brown-waffle');
    await family.locator('[data-gallery-bottom=texture]').selectOption('blue-jeans');
    await select(page, family.locator('details[data-style-options] [data-gallery-hem]'), index ? 'untucked' : 'tucked');
    const card = family.locator('[data-use-style=texture]');
    await click(page, card); await click(page, page.locator('#combination-preview'));
    await expect(current(page)).toHaveAttribute('data-personal-rating', `${base}${index ? '--untucked' : ''}`);
    await expect(page.locator('#look-photo img')).toHaveAttribute('src',
      new RegExp(`editorial/brand/v1/${base}--${index ? 'untucked' : 'tucked'}\\.webp`));
    await click(page, current(page)); await rate(page, index ? 5 : 1);
    await click(page, page.locator('#save-look'));
  }
  await page.reload(); await enter(page); await expect(current(page)).toContainText('5/5');
  await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'Untucked styling');
  await page.locator('[data-nav=tools]').click();
  await restoreLegacyOutfit(page, { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' }, 'Still untucked.');
  await openOptions(page);
  await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const filename = await (await pending).path();
  if (!filename) throw new Error('No preference handoff download.');
  const result = JSON.parse(await readFile(filename, 'utf8'));
  expect(result.preferences.outfit.tuck).toBe('untucked');
  expect(result.session.wardrobe.styleLooks.texture).toEqual({
    outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' },
  });
  expect(result.preferences.saved).toHaveLength(2);
  expect(result.privateTools.ratings).toEqual({ [base]: 1, [`${base}--untucked`]: 5 });
  for (const name of ['diary', 'plans', 'boards']) expect(result.privateTools[name][0].tuck).toBe('untucked');
  expect(result.privateTools.diary[0].note).toBe('Still untucked.');
  expect(result.inventory.some((g: { id: string }) => g.id === 'olive-ribbed')).toBe(false);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
});

test('legacy tucked and untucked Henley saves share a card but reopen their separate ratings', async ({ page }) => {
  const base = 'brown-waffle--blue-jeans';
  await page.addInitScript(() => {
    if (localStorage.getItem('valet-wardrobe-v1')) return;
    localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
      outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' },
      theme: 'light',
      saved: [
        { id: 'brown-waffle--blue-jeans', topId: 'brown-waffle', bottomId: 'blue-jeans' },
        { id: 'brown-waffle--blue-jeans--untucked', topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' },
      ],
    }));
  });
  const state = initialLife();
  state.ratings = { [base]: 1, [`${base}--untucked`]: 5 };
  await seedPrivateWardrobe(page, state);
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('#saved-grid .saved-card')).toHaveCount(1);
  await expect(page.locator('#saved-count')).toHaveText('1');
  await useSaved(page, base); await expect(current(page)).toContainText('1/5');
  await useSaved(page, `${base}--untucked`); await expect(current(page)).toContainText('5/5');
});

test('confirmed charcoal half sleeves keep owned scores, ratings and saved hems separate from references', async ({ page }) => {
  const legacyKey = 'reference-short-tee--blue-jeans--charcoal';
  await page.addInitScript(() => {
    if (!localStorage.getItem('valet-wardrobe-v1')) {
      const outfit = { topId: 'reference-short-tee', bottomId: 'blue-jeans', shortSleeveColor: 'charcoal' };
      localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
        outfit, theme: 'light', saved: [{ ...outfit, id: 'reference-short-tee--blue-jeans--charcoal' }],
      }));
    }
  });
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'reference');
  await click(page, current(page)); await rate(page, 2);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  const garment = page.locator('[data-garment=charcoal-half-sleeve]');
  await expect(garment.locator('.garment-info')).toHaveText(wardrobe.find(item => item.id === 'charcoal-half-sleeve')!.name);
  await expect(garment).not.toContainText('Long sleeve');
  await click(page, garment);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'short');
  await expect(page.locator('#selected-look figure')).toHaveCount(2);
  await expect(page.locator('#lock-piece')).toBeEnabled();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'oversized-half-sleeve');
  const card = family.locator('[data-use-style=oversized-half-sleeve]');
  const hem = family.locator('details[data-style-options] [data-gallery-hem]');
  await expect(card).toHaveCount(1);
  await family.locator('[data-gallery-bottom=oversized-half-sleeve]').selectOption('blue-jeans');
  await select(page, hem, 'untucked');
  await click(page, card);
  const key = await card.getAttribute('data-outfit-key');
  if (!key) throw new Error('Owned half-sleeve card has no exact identity.');
  expect(key).not.toBe(legacyKey);
  await expect(family.locator('[data-style-scores] .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  const image = await card.locator('img').getAttribute('src');
  await click(page, page.locator('#combination-preview'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/charcoal-half-sleeve--blue-jeans--untucked\.webp\?v=[a-f0-9]{12}$/);
  await expect(current(page)).toHaveAttribute('data-personal-rating', key);
  await click(page, current(page)); await rate(page, 5);
  await click(page, page.locator('#save-look'));
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await select(page, hem, 'tucked');
  const tuckedKey = await card.getAttribute('data-outfit-key');
  const tuckedImage = await card.locator('img').getAttribute('src');
  expect(tuckedKey).toBeTruthy();
  expect(tuckedKey).not.toBe(key);
  expect(tuckedImage).not.toBe(image);
  await expect(current(page)).toHaveAttribute('data-personal-rating', key);
  await click(page, card);
  await click(page, page.locator('#combination-preview'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/charcoal-half-sleeve--blue-jeans--tucked\.webp\?v=[a-f0-9]{12}$/);
  await expect(current(page)).toHaveAttribute('data-personal-rating', tuckedKey!);
  await click(page, current(page)); await rate(page, 1);
  await click(page, page.locator('#save-look'));
  await click(page, page.locator('#look-rating [data-fashion-score]'));
  await expect(page.locator('#fashion-dialog .score-basis')).toHaveText('Owned pairing / AI editorial');
  await page.getByRole('button', { name: 'Close score', exact: true }).click();
  await expect.poll(async () => (await privateState(page)).ratings)
    .toEqual({ [legacyKey]: 2, [key]: 5, [tuckedKey!]: 1 });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).saved)).toHaveLength(3);
});

test('owned half-sleeve handoffs preserve legacy records and reload each saved hem with its own rating', async ({ page }) => {
  const legacy = { topId: 'reference-short-tee', bottomId: 'blue-jeans', shortSleeveColor: 'charcoal' as const };
  const untucked = { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans', tuck: 'untucked' as const };
  const tucked = { ...untucked, tuck: 'tucked' as const };
  const legacyKey = outfitKey(legacy), key = outfitKey(untucked), tuckedKey = outfitKey(tucked);
  await page.addInitScript(preferences => {
    if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify(preferences));
  }, { outfit: tucked, theme: 'light', saved: [
    { ...legacy, id: legacyKey }, { ...untucked, id: key }, { ...tucked, id: tuckedKey },
  ] });
  const state = initialLife();
  state.ratings = { [legacyKey]: 2, [key]: 5, [tuckedKey]: 1 };
  await seedPrivateWardrobe(page, state);
  await page.locator('[data-nav=tools]').click();
  await restoreLegacyOutfit(page, { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans', tuck: 'tucked' }, 'Owned half sleeve, tucked.');
  await openOptions(page);
  await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const filename = await (await pending).path();
  if (!filename) throw new Error('No owned half-sleeve handoff download.');
  const result = JSON.parse(await readFile(filename, 'utf8'));
  expect(result.preferences.outfit.topId).toBe('charcoal-half-sleeve');
  expect(result.preferences.outfit.tuck).toBe('tucked');
  expect(result.preferences.saved).toHaveLength(3);
  expect(result.privateTools.diary[0].topId).toBe('charcoal-half-sleeve');
  expect(result.privateTools.diary[0].tuck).toBe('tucked');
  expect(result.privateTools.ratings).toEqual({ [legacyKey]: 2, [key]: 5, [tuckedKey!]: 1 });
  expect(result.inventory.filter((item: { model: string }) => item.model === 'short-sleeve')).toEqual(
    wardrobe.filter(item => item.model === 'short-sleeve').map(item =>
      expect.objectContaining({ id: item.id, size: null })));
  const owned = result.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === 'charcoal-half-sleeve');
  const supportedChoices = (wardrobeCounts.ordinaryBottoms + wardrobeCounts.carpenters) * 2
    + wardrobeCounts.sweatpantLooksWith('charcoal-half-sleeve');
  expect(owned).toHaveLength(supportedChoices);
  const reviewed = owned.filter((look: { outfit: { bottomId: string } }) => ['black-cargos', 'blue-jeans'].includes(look.outfit.bottomId));
  expect(reviewed).toHaveLength(4);
  expect(reviewed.every((look: { mode: string; fashionAssessment: { reference: boolean } }) =>
    look.mode === 'short' && !look.fashionAssessment.reference)).toBe(true);
  type UnpicturedChoice = { key: string; outfit: { bottomId: string }; artworkAvailable: boolean; fashionAssessment: { reference: boolean } | null };
  const unpictured: UnpicturedChoice[] = owned.filter((look: UnpicturedChoice) => !look.artworkAvailable);
  expect(unpictured).toHaveLength(supportedChoices - 4);
  const unscored = unpictured.filter(look => look.outfit.bottomId === brownStraightJeansId);
  expect(unscored.map(look => look.key).sort()).toEqual([
    outfitKey({ ...untucked, bottomId: brownStraightJeansId }),
    outfitKey({ ...tucked, bottomId: brownStraightJeansId }),
  ].sort());
  expect(unscored.every(look => look.fashionAssessment === null)).toBe(true);
  const sweatpants = wardrobe.filter(isSweatpant).map(bottom => bottom.id);
  const boardOnly = unpictured.filter(look => sweatpants.includes(look.outfit.bottomId));
  expect(boardOnly.map(look => look.key).sort()).toEqual(sweatpants.flatMap(bottomId => [
    outfitKey({ ...untucked, bottomId }), outfitKey({ ...tucked, bottomId }),
  ]).sort());
  for (const look of boardOnly) expect(look).toMatchObject({
    template: null, modelPreview: { status: 'sweatpants-board-only' },
  });
  expect(unpictured.filter(look => look.outfit.bottomId !== brownStraightJeansId && !sweatpants.includes(look.outfit.bottomId))
    .every(look => look.fashionAssessment?.reference === false)).toBe(true);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  await page.reload(); await enter(page); await page.locator('[data-nav=saved]').click();
  for (const [savedKey, rating] of [[key, '5/5'], [tuckedKey!, '1/5'], [legacyKey, '2/5']]) {
    await useSaved(page, savedKey); await expect(current(page)).toContainText(rating);
  }
  await useSaved(page, key);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'oversized-half-sleeve');
  const card = family.locator('[data-use-style=oversized-half-sleeve]');
  await expect(family.locator('details[data-style-options] [data-gallery-hem]')).toHaveValue('untucked');
  await expect(card).toHaveAttribute('data-outfit-key', key);
});

test('shared pictures keep separate personal ratings and private backups validate, restore and normalize older data', async ({ page }) => {
  const base = 'grey-ribbed--black-cargos', unknown = `${base}--reference`, charcoal = `${base}--charcoal`;
  await page.addInitScript(() => {
    if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
      outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true }, theme: 'light',
      saved: [{ topId: 'grey-ribbed', bottomId: 'black-cargos', shortSleeveColor: 'charcoal', id: 'grey-ribbed--black-cargos--charcoal' }],
    }));
  });
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const image = await page.locator('#look-photo img').getAttribute('src');
  await click(page, current(page));
  await expect(dialog(page)).toContainText("1-2 stars excludes this owned look from Today's Pick");
  await expect(dialog(page)).not.toContainText('historical illustration remains a reference');
  await rate(page, 1);
  await click(page, page.locator('#save-look')); await page.locator('[data-nav=saved]').click();
  const other = page.locator(`.saved-card[data-outfit-key="${charcoal}"]`);
  expect(image).toMatch(/brand\/v1\/grey-ribbed--black-cargos--charcoal\.webp\?v=[a-f0-9]{12}$/);
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await select(page, page.locator('[data-saved-variant]'), charcoal);
  await expect(other.locator('img')).toHaveAttribute('src', /editorial\/grey-ribbed--black-cargos--charcoal\.webp\?v=[a-f0-9]{12}$/);
  await useSaved(page, charcoal); await expect(current(page)).toContainText('Rate outfit');
  await click(page, current(page)); await rate(page, 4);
  await page.locator('[data-nav=tools]').click();
  await tool(page, 'backup');
  const pending = page.waitForEvent('download');
  await click(page, page.getByRole('button', { name: 'Download private tools backup', includeHidden: true }));
  const filename = await (await pending).path(); if (!filename) throw new Error('No private backup download.');
  const backup = JSON.parse(await readFile(filename, 'utf8'));
  expect(backup.data.ratings).toEqual({ [unknown]: 1, [charcoal]: 4 });
  for (const kind of ['invalid', 'valid', 'older']) {
    const candidate = structuredClone(backup);
    if (kind === 'invalid') candidate.data.ratings[unknown] = 0;
    if (kind === 'older') delete candidate.data.ratings;
    await (await screen(page, page.locator('#restore-form [name=backup]'))).setInputFiles({
      name: `${kind}.json`, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(candidate)),
    });
    await (await screen(page, page.locator('#restore-form [name=confirm]'))).check();
    await click(page, page.getByRole('button', { name: 'Restore private tools backup', exact: true, includeHidden: true }));
    if (kind === 'invalid') await expect(page.locator('.tool-error')).toContainText('invalid');
    else await expect(page.locator('.tool-message')).toContainText('restored');
    await page.locator('[data-nav=saved]').click();
    await useSaved(page, charcoal);
    await expect(current(page)).toContainText(kind === 'older' ? 'Rate outfit' : '4/5');
    await useSaved(page, unknown);
    await expect(current(page)).toContainText(kind === 'older' ? 'Rate outfit' : '1/5');
    await expect(page.locator('.saved-card')).toHaveCount(1);
    await page.locator('[data-nav=tools]').click();
  }
});

for (const failure of ['unavailable', 'quota']) {
  test(`personal ${failure} storage never reports a durable score`, async ({ page }) => {
    if (failure === 'unavailable') await page.addInitScript(() => {
      Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
    });
    await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
    if (failure === 'quota') await page.evaluate(() => {
      IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError'); };
    });
    await click(page, current(page)); await rate(page, 2);
    await expect(dialog(page)).toBeVisible();
    await expect(page.locator('#personal-rating-status')).toHaveAttribute('role', 'alert');
    await expect(page.locator('#personal-rating-status')).toContainText(/this visit only|Not saved/);
    await dialog(page).getByRole('button', { name: 'Close rating' }).click();
    await expect(current(page)).toContainText('2/5'); await expect(current(page)).toContainText('Not saved');
    await page.reload(); await enter(page);
    await expect(current(page)).toBeEnabled(); await expect(current(page)).toContainText('Rate outfit');
  });
}

test('a stale rating cannot overwrite a committed rating from another tab', async ({ page, context }) => {
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const other = await context.newPage();
  await other.goto('./'); await enter(other); await expect(current(other)).toBeEnabled();
  await click(page, current(page)); await rate(page, 1); await expect(dialog(page)).toBeHidden();
  await click(other, current(other)); await rate(other, 5);
  await expect(other.locator('#personal-rating-status')).toContainText('Another tab changed');
  await dialog(other).getByRole('button', { name: 'Close rating' }).click();
  await expect(current(other)).toContainText('Not saved');
  await other.reload(); await enter(other); await expect(current(other)).toContainText('1/5');
  await page.reload(); await enter(page); await expect(current(page)).toContainText('1/5');
});

test('personal rating choices remain keyboard accessible on phones and short landscape', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
    expect((await page.locator('#look-photo').boundingBox())!.height).toBeGreaterThan(100);
    await bounds(page); await click(page, current(page));
    await expect(dialog(page).locator('input[value="1"]')).toBeFocused();
    await expect(dialog(page).locator('input:checked')).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
    await expect(dialog(page).locator('input[value="2"]')).toBeChecked();
    const box = await dialog(page).boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
    expect(await dialog(page).evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await page.keyboard.press('Escape'); await expect(current(page)).toBeFocused();
    await bounds(page);
  }
});
