import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { bounds, click, enter, fill, openOptions, openStyle, screen, tool } from './viewport-helpers';

const current = (page: Page) => page.locator('#look-rating button.personal-rating');
const dialog = (page: Page) => page.locator('#personal-rating-dialog');
async function useSaved(page: Page, key: string): Promise<void> {
  await page.locator('[data-nav=saved]').click();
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
  const cargo = family.locator('[data-style=grunge]');
  const original = await page.locator('#look-photo img').getAttribute('src');
  await (await screen(page, family.getByRole('button', { name: 'Olive green', exact: true }))).focus();
  await page.keyboard.press('Space');
  for (const card of await family.locator('.style-card').all()) {
    await expect(card.locator('img')).toHaveAttribute('src', /--light-olive.webp/);
  }
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
  await expect(page.locator('.style-overview')).toHaveCount(4);
  await click(page, cargo);
  await expect(current(page)).toHaveAttribute('data-personal-rating', 'white-tee--black-cargos--light-olive');
  await expect(page.locator('#current-description')).toHaveText('Half sleeve over full sleeve.');
  await expect(page.locator('#selected-look [data-selected-piece=olive-half-sleeve]')).toContainText('Owned piece');
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await click(page, current(page)); await rate(page, 4);
  await click(page, page.locator('#save-look'));
  await click(page, family.getByRole('button', { name: 'Charcoal', exact: true }));
  await expect(cargo.locator('img')).toHaveAttribute('src', /--charcoal.webp/);
  await expect(current(page)).toContainText('4/5');
  await click(page, cargo);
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
  await expect(family.getByRole('button', { name: 'Olive green', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 320, height: 640 });
  const oliveButton = await screen(page, family.getByRole('button', { name: 'Olive green', exact: true }));
  const buttonBounds = await oliveButton.boundingBox();
  expect(buttonBounds!.x).toBeGreaterThanOrEqual(0);
  expect(buttonBounds!.x + buttonBounds!.width).toBeLessThanOrEqual(320);
  expect(buttonBounds!.height).toBeGreaterThanOrEqual(44);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.locator('[data-nav=tools]').click(); await tool(page, 'diary');
  await fill(page, page.locator('#diary-form [name=date]'), '2020-01-01');
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }));
  await expect(page.locator('#diary-form [name=shortSleeveColor]')).toHaveValue('light-olive');
  await (await screen(page, page.locator('#diary-form [name=bottomId]'))).selectOption('blue-jeans');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
  await openOptions(page);
  await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const filename = await (await pending).path();
  if (!filename) throw new Error('No olive reference handoff download.');
  const exported = JSON.parse(await readFile(filename, 'utf8'));
  expect(exported.privateTools.diary[0]).toMatchObject({ topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'light-olive', layered: true });
  expect(exported.session.wardrobe.outerByStyle).toEqual({ grunge: 'light-olive' });
  await page.keyboard.press('Escape');
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }));
  await (await screen(page, page.locator('#diary-form [name=topId]'))).selectOption('grey-ribbed');
  await expect(page.locator('#diary-form [name=shortSleeveColor]')).toHaveValue('');
  await expect(page.locator('#diary-form [name=layered]')).toHaveValue('');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
});

test('personal ratings edit, cancel, remove and persist across random and reopened saved outfits independently of AI', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await expect(current(page)).toBeEnabled();
  await page.locator('[data-nav=random]').click();
  await page.locator('#random-pick').click();
  await expect(page.locator('#random-pick')).toBeEnabled();
  const random = page.locator('#random-result button.personal-rating');
  const score = await page.locator('#random-result .fashion-score').getAttribute('data-score');
  const key = await random.getAttribute('data-personal-rating');
  await random.click();
  await expect(dialog(page).locator('input:checked')).toHaveCount(0);
  await expect(dialog(page).getByRole('button', { name: 'Save my rating' })).toBeDisabled();
  await rate(page, 1);
  await expect(dialog(page)).toBeHidden();
  await expect(random).toContainText('1/5'); await expect(random).toBeFocused();
  await expect(page.locator('#random-result .fashion-score')).toHaveAttribute('data-score', score!);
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
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score', score!);
});

test('one layered style keeps cargo and denim ratings, saves and AI scores independent', async ({ page }) => {
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const keys: string[] = [], scores: string[] = [];
  for (const [index, variant] of ['grunge', 'skater'].entries()) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'grunge');
    await click(page, family.getByRole('button', { name: 'Charcoal', exact: true }));
    const card = family.locator(`[data-style="${variant}"]`);
    scores.push((await card.locator('.fashion-score').getAttribute('data-score'))!);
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
  await openStyle(page, 'grunge');
  for (const [index, variant] of ['grunge', 'skater'].entries()) {
    const card = page.locator(`[data-style-family=grunge] [data-style="${variant}"]`);
    await expect(card.locator('.personal-rating')).toContainText(index ? '5/5' : '1/5');
    await expect(card.locator('.fashion-score')).toHaveAttribute('data-score', scores[index]);
    await expect(card.locator('.personal-rating')).toHaveAttribute('data-personal-rating', keys[index]);
  }
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(2);
  for (const [index, key] of keys.entries()) {
    await useSaved(page, key);
    await expect(current(page)).toContainText(index ? '5/5' : '1/5');
  }
});

test('untucked Henley has its own image, rating and save and survives diary, calendar and comprehensive export', async ({ page }) => {
  await page.goto('./'); await enter(page); await expect(current(page)).toBeEnabled();
  const base = 'brown-waffle--blue-jeans';
  for (const index of [0, 1]) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'texture');
    await click(page, family.getByRole('button', { name: index ? 'Untucked' : 'Tucked', exact: true }));
    const card = family.locator('[data-style=texture]');
    await click(page, card); await click(page, page.locator('#combination-preview'));
    await expect(current(page)).toHaveAttribute('data-personal-rating', `${base}${index ? '--untucked' : ''}`);
    await expect(page.locator('#look-photo img')).toHaveAttribute('src',
      new RegExp(`editorial/brand/v1/${base}--${index ? 'untucked' : 'tucked'}\\.webp`));
    await click(page, current(page)); await rate(page, index ? 5 : 1);
    await click(page, page.locator('#save-look'));
  }
  await page.reload(); await enter(page); await expect(current(page)).toContainText('5/5');
  await expect(page.locator('#current-description')).toContainText('Untucked');
  await page.locator('[data-nav=tools]').click();
  await fill(page, page.locator('#board-form input'), 'Untucked fixture');
  await click(page, page.locator('#board-form button'));
  await tool(page, 'diary');
  await expect(page.locator('#diary-form [name=tuck]')).toHaveValue('untucked');
  await fill(page, page.locator('#diary-form [name=date]'), '2020-01-01');
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }));
  await expect(page.locator('#diary-form [name=tuck]')).toHaveValue('untucked');
  await fill(page, page.locator('#diary-form textarea'), 'Still untucked.');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
  await tool(page, 'daily');
  await fill(page, page.locator('#plan-form [name=date]'), '2030-01-01');
  await click(page, page.locator('#plan-form button'));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await openOptions(page);
  await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const filename = await (await pending).path();
  if (!filename) throw new Error('No preference handoff download.');
  const result = JSON.parse(await readFile(filename, 'utf8'));
  expect(result.preferences.outfit.tuck).toBe('untucked');
  expect(result.session.wardrobe.untuckedByStyle).toEqual({ minimal: false, texture: true, 'oversized-half-sleeve': false });
  expect(result.preferences.saved).toHaveLength(2);
  expect(result.privateTools.ratings).toEqual({ [base]: 1, [`${base}--untucked`]: 5 });
  for (const name of ['diary', 'plans', 'boards']) expect(result.privateTools[name][0].tuck).toBe('untucked');
  expect(result.privateTools.diary[0].note).toBe('Still untucked.');
  expect(result.inventory.some((g: { id: string }) => g.id === 'olive-ribbed')).toBe(false);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  await page.reload(); await enter(page); await page.locator('[data-nav=saved]').click();
  await useSaved(page, base); await expect(current(page)).toContainText('1/5');
  await useSaved(page, `${base}--untucked`); await expect(current(page)).toContainText('5/5');
});

test('confirmed charcoal half sleeves keep their owned score, rating and diary separate from historical references', async ({ page }) => {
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
  await expect(garment).toContainText('Size unknown');
  await expect(garment).not.toContainText('Long sleeve');
  await click(page, garment);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'short');
  await expect(page.locator('#selected-look figure')).toHaveCount(2);
  await expect(page.locator('#lock-piece')).toBeEnabled();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'oversized-half-sleeve');
  await expect(family.locator('.style-card')).toHaveCount(2);
  await expect(family.getByRole('group')).toHaveCount(1);
  await click(page, family.getByRole('button', { name: 'Untucked', exact: true }));
  const card = family.locator('[data-style=half-denim]');
  await click(page, card);
  const key = await card.getAttribute('data-outfit-key');
  if (!key) throw new Error('Owned half-sleeve card has no exact identity.');
  expect(key).not.toBe(legacyKey);
  await expect(card.locator('.fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  const image = await card.locator('img').getAttribute('src');
  await click(page, page.locator('#combination-preview'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/charcoal-half-sleeve--blue-jeans--untucked\.webp\?v=[a-f0-9]{12}$/);
  await expect(current(page)).toHaveAttribute('data-personal-rating', key);
  await click(page, current(page)); await rate(page, 5);
  await click(page, page.locator('#save-look'));
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await click(page, family.getByRole('button', { name: 'Tucked', exact: true }));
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
  await page.locator('[data-nav=tools]').click();
  await tool(page, 'diary');
  await fill(page, page.locator('#diary-form [name=date]'), '2020-01-01');
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }));
  await expect(page.locator('#diary-form [name=tuck]')).toHaveValue('tucked');
  await fill(page, page.locator('#diary-form textarea'), 'Owned half sleeve, tucked.');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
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
  expect(result.inventory.filter((item: { model: string }) => item.model === 'short-sleeve')).toEqual([
    expect.objectContaining({ id: 'charcoal-half-sleeve', size: null }),
    expect.objectContaining({ id: 'olive-half-sleeve', size: null }),
    expect.objectContaining({ id: 'white-half-sleeve', size: null }),
  ]);
  const owned = result.outfitChoices.filter((look: { outfit: { topId: string } }) => look.outfit.topId === 'charcoal-half-sleeve');
  expect(owned).toHaveLength(10);
  const reviewed = owned.filter((look: { outfit: { bottomId: string } }) => ['black-cargos', 'blue-jeans'].includes(look.outfit.bottomId));
  expect(reviewed).toHaveLength(4);
  expect(reviewed.every((look: { mode: string; fashionAssessment: { reference: boolean } }) =>
    look.mode === 'short' && !look.fashionAssessment.reference)).toBe(true);
  expect(owned.filter((look: { artworkAvailable: boolean }) => !look.artworkAvailable)).toHaveLength(6);
  expect(owned.filter((look: { artworkAvailable: boolean }) => !look.artworkAvailable)
    .every((look: { fashionAssessment: { reference: boolean } }) => look.fashionAssessment?.reference === false)).toBe(true);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  await page.reload(); await enter(page); await page.locator('[data-nav=saved]').click();
  for (const [savedKey, rating] of [[key, '5/5'], [tuckedKey!, '1/5'], [legacyKey, '2/5']]) {
    await useSaved(page, savedKey); await expect(current(page)).toContainText(rating);
  }
  await useSaved(page, key);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'oversized-half-sleeve');
  await expect(family.getByRole('button', { name: 'Untucked', exact: true })).toHaveAttribute('aria-pressed', 'true');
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
  await expect(other.locator('img')).toHaveAttribute('src', /editorial\/grey-ribbed--black-cargos--charcoal\.webp\?v=[a-f0-9]{12}$/);
  await useSaved(page, charcoal); await expect(current(page)).toContainText('Rate outfit');
  await click(page, current(page)); await rate(page, 4);
  await page.locator('[data-nav=tools]').click();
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
    await expect(page.locator('.saved-card')).toHaveCount(2);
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
