import { wardrobeCounts } from '../wardrobe-counts';
import { fashionDirections } from '../../src/fashion';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { initialLife, today, type LifeState } from '../../src/life';
import { bounds, click, enter, openOptions, screen, select, tool } from './viewport-helpers';

async function downloaded(page: Page) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my data', exact: true }).click();
  const download = await pending, path = await download.path();
  if (!path) throw new Error('No preference handoff download.');
  expect(download.suggestedFilename()).toMatch(/^valet-preferences-.+\.json$/);
  return JSON.parse(await readFile(path, 'utf8'));
}

async function stored(page: Page): Promise<LifeState> {
  return page.evaluate(() => new Promise<LifeState>((resolve, reject) => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, transaction = db.transaction('private', 'readonly');
      const record = transaction.objectStore('private').get('wardrobe');
      transaction.oncomplete = () => { db.close(); resolve(record.result); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    };
  }));
}

test('one private handoff preserves exact ratings, saves, legacy collections, settings and optional garment-photo drafts', { tag: '@onboarding-inventory' }, async ({ page }) => {
  const unknown = { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true };
  const charcoal = { ...unknown, shortSleeveColor: 'charcoal' as const };
  const a = 'grey-ribbed--black-cargos--reference', b = 'grey-ribbed--black-cargos--charcoal';
  const preferences = { outfit: unknown, saved: [{ ...charcoal, id: b }], theme: 'dark' };
  await page.addInitScript(preferences => {
    if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify(preferences));
    localStorage.setItem('outside-valet-fixture', 'not-part-of-the-app');
  }, preferences);
  await page.goto('./'); await enter(page);
  await expect(page.locator('#look-rating button.personal-rating')).toBeEnabled();
  const data = initialLife();
  data.revision = 7; data.ratings = { [a]: 1, [b]: 4 };
  data.diary = [{ ...unknown, id: 'wear-fixture', date: today(), occasion: 'Fixture', note: 'Private diary fixture', verdict: 'again', favorite: true, photo: 'wear:fixture' }];
  data.boards = [{ ...charcoal, id: 'board-fixture', name: 'Fixture board', positions: [20, 30, 60, 70] }];
  data.laundry = ['white-tee'];
  data.blocked = ['red-tee--black-cargos'];
  data.skipped = [{ date: today(), key: 'sand-tee--black-cargos' }];
  data.plans = [{ topId: 'red-tee', bottomId: 'blue-jeans', date: '2030-01-05', note: 'Private plan fixture' }];
  data.capsules = [{ id: 'capsule-fixture', name: 'Fixture trip', garments: ['red-tee', 'black-cargos'], outfits: [{ topId: 'red-tee', bottomId: 'black-cargos' }], requested: 1, possible: 1 }];
  data.referenceColors = ['#aabbcc'];
  await page.evaluate(data => new Promise<void>((resolve, reject) => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    data.photos = { 'wear:fixture': canvas.toDataURL('image/jpeg') };
    const request = indexedDB.open('valet-private-wardrobe', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, transaction = db.transaction('private', 'readwrite');
      transaction.objectStore('private').put(data, 'wardrobe');
      transaction.oncomplete = () => { db.close(); resolve(); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    };
  }), data);
  await page.reload(); await enter(page);
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('1/5');
  await click(page, page.locator('#save-look'));
  await click(page, page.locator('button[data-panel=wardrobe]'));
  await page.locator('#search').fill('ribbed');
  await page.locator('[data-category=top]').click();
  await page.locator('[data-nav=tools]').click();
  await tool(page, 'photos');
  await select(page, page.locator('#garment-photo-form [name=garment]'), 'grey-ribbed');
  await (await screen(page, page.locator('#garment-photo-form [name=photo]'))).setInputFiles({
    name: 'pending-fixture.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('UNSUBMITTED-PHOTO-CONTENTS'),
  });
  await tool(page, 'daily');
  const before = await stored(page);
  const mainBefore = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await openOptions(page);
  await page.getByRole('button', { name: 'Export my data', exact: true }).click();
  await expect(page.locator('#export-photos')).not.toBeChecked();
  const result = await downloaded(page);
  expect(result.format).toBe('valet-preference-handoff');
  expect(result.preferences).toEqual(JSON.parse(mainBefore!));
  expect(result.preferences.saved).toHaveLength(2);
  expect(result.privateTools).toEqual({ ...before, photos: {} });
  expect(result.privacy.omittedPhotoKeys).toEqual(['wear:fixture']);
  expect(result.session.wardrobe).toMatchObject({ view: 'tools', search: 'ribbed', category: 'top' });
  expect(result.session.tools.activeTool).toBe('daily');
  expect(result.session.tools).toMatchObject({ automatic: true, inputPolicy: 'owned-garments-and-outfit-ratings' });
  expect(result.session.tools.formDrafts['garment-photo-form']).toContainEqual(expect.objectContaining({ name: 'garment', value: 'grey-ribbed' }));
  expect(result.session.tools.formDrafts['garment-photo-form']).toContainEqual(expect.objectContaining({ name: 'photo', value: [expect.objectContaining({ name: 'pending-fixture.jpg', bytes: 26 })] }));
  expect(Object.keys(result.session.tools.formDrafts).sort()).toEqual(['garment-photo-form', 'restore-form', 'spending-import-form']);
  expect(result.outfitChoices.find((look: { key: string }) => look.key === a)).toMatchObject({ personalRating: 1, saved: true, favoriteWearEntryIds: ['wear-fixture'] });
  expect(result.outfitChoices.find((look: { key: string }) => look.key === b)).toMatchObject({ personalRating: 4, saved: true, favoriteWearEntryIds: [] });
  expect(result.outfitChoices).toHaveLength(wardrobeCounts.privateKeys);
  expect(result.outfitChoices.find((look: { key: string }) => look.key === a).fashionAssessment.reference).toBe(false);
  expect(result.assessmentRubric).toHaveLength(5);
  expect(result.imageCoverage.summary).toMatchObject({
    styledPhotoTarget: wardrobeCounts.variants, availablePhotos: 57, missingPhotos: wardrobeCounts.missingPhotos,
    supportedStyledCombinations: wardrobeCounts.supported, missingWithinApp: wardrobeCounts.missingSupported, requiresAppSupport: wardrobeCounts.prospective,
  });
  expect(result.imageCoverage.combinations).toHaveLength(wardrobeCounts.variants);
  expect(result.imageCoverage.styleOverviewImages.map((overview: { styleId: string }) => overview.styleId))
    .toEqual(fashionDirections.filter(style => style.overviewArt).map(style => style.id));
  expect(result.imageCoverage.styleOverviewImages).toEqual(expect.arrayContaining([
    expect.objectContaining({
      styleId: 'grunge',
      coverageKey: 'sand-tee--charcoal-half-sleeve--black-cargos--layered',
      image: expect.objectContaining({
        repositoryPath: 'public/editorial/styles/skater-flip-cargo-v2.webp',
        webPath: 'editorial/styles/skater-flip-cargo-v2.webp',
      }),
    }),
    ...[
      ['minimal', 'full-sleeve-flowers-denim', 'lilac-tee--blue-jeans--tucked'],
      ['texture', 'henley-metro-cargo-v2', 'brown-waffle--black-cargos--tucked'],
      ['oversized-half-sleeve', 'half-sleeve-gaming-cargo-v2', 'charcoal-half-sleeve--black-cargos--tucked'],
      ['indian-traditional-wear', 'indian-traditional-diwali-v1', 'yellow-kurta--beige-pleated-joggers--untucked'],
    ].map(([styleId, name, coverageKey]) => expect.objectContaining({
      styleId, coverageKey, image: expect.objectContaining({ webPath: `editorial/styles/${name}.webp` }),
    })),
  ]));
  expect(result.imageCoverage.combinations.find((item: { key: string }) => item.key === 'red-tee--white-half-sleeve--black-cargos--layered')).toMatchObject({
    supportedByApp: false, missingReason: 'composition-not-supported', images: null,
  });
  const covered = result.imageCoverage.combinations.find((item: { key: string }) => item.key === 'grey-ribbed--charcoal-half-sleeve--black-cargos--layered');
  expect(covered.privateOutfitKeys).toEqual(expect.arrayContaining([a, b]));
  const repaired = result.imageCoverage.combinations.find((item: { key: string }) => item.key === 'lilac-tee--blue-jeans--untucked');
  expect(repaired.images.clean.webPath).toBe('editorial/quality/v1/pastel-clean.webp');
  expect(repaired.images.cover.webPath).toBe('editorial/quality/v1/pastel-cover.webp');
  for (const image of [covered.images.clean, covered.images.cover, repaired.images.clean, repaired.images.cover, ...result.imageCoverage.styleOverviewImages.map((overview: { image: { webPath: string; revision: string } }) => overview.image)]) {
    const response = await page.request.get(`${image.webPath}?v=${image.revision}`);
    expect(response.ok()).toBe(true);
    expect(image.webPath).toMatch(/\.(png|webp)$/);
    expect(response.headers()['content-type']).toBe(image.webPath.endsWith('.png') ? 'image/png' : 'image/webp');
  }
  expect(JSON.stringify(result)).not.toContain('outside-valet-fixture');
  expect(JSON.stringify(result)).not.toContain('UNSUBMITTED-PHOTO-CONTENTS');
  await expect(page.locator('#export-status')).toContainText('Download requested');
  await page.locator('#export-photos').check();
  const withPhotos = await downloaded(page);
  expect(withPhotos.privateTools).toEqual(before);
  expect(withPhotos.privacy.omittedPhotoKeys).toEqual([]);
  expect(await stored(page)).toEqual(before);
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(mainBefore);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  await click(page, page.locator('[data-nav="saved"]:visible').first());
  const savedPending = page.waitForEvent('download');
  await click(page, page.locator('#export-looks'));
  const savedDownload = await savedPending, savedPath = await savedDownload.path();
  if (!savedPath) throw new Error('No Saved-outfits download.');
  const savedExport = JSON.parse(await readFile(savedPath, 'utf8'));
  expect(savedExport.outfits).toHaveLength(2);
  expect(savedExport.imageCoverage).toEqual(result.imageCoverage);
});

test('visit-only choices export with storage warnings, while a failed download reports an error without claiming completion', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['indexedDB', 'localStorage']) Object.defineProperty(window, name, { get() { throw new DOMException('Blocked fixture', 'SecurityError'); } });
  });
  await page.goto('./'); await enter(page);
  const rating = page.locator('#look-rating button.personal-rating');
  await expect(rating).toBeEnabled(); await click(page, rating);
  await page.locator('#personal-rating-dialog input[value="2"]').check();
  await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await page.getByRole('button', { name: 'Close rating' }).click();
  await click(page, page.locator('#save-look'));
  await openOptions(page);
  await page.getByRole('button', { name: 'Export my data', exact: true }).click();
  const result = await downloaded(page);
  expect(result.preferences.saved).toHaveLength(1);
  expect(Object.values(result.privateTools.ratings)).toEqual([2]);
  expect(result.storageWarnings).toHaveLength(2);
  expect(result.storageWarnings.join(' ')).toContain('visit only');
  await expect(page.locator('#export-status')).toContainText('Storage warnings');
  await page.evaluate(() => { URL.createObjectURL = () => { throw new Error('Download fixture failure'); }; });
  const downloads: string[] = [];
  page.on('download', download => downloads.push(download.suggestedFilename()));
  await page.getByRole('button', { name: 'Download my data', exact: true }).click();
  await expect(page.locator('#export-status')).toHaveAttribute('role', 'alert');
  await expect(page.locator('#export-status')).toContainText('Export failed. Download fixture failure');
  expect(downloads).toEqual([]);
});

test('export refuses a loading private store rather than downloading a misleading empty snapshot', async ({ page }) => {
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    let first = true;
    IDBFactory.prototype.open = function(name, version) {
      const request = version === undefined ? open.call(this, name) : open.call(this, name, version);
      if (first) {
        first = false;
        request.addEventListener('success', event => {
          event.stopImmediatePropagation();
          window.addEventListener('release-valet-storage-fixture', () => request.dispatchEvent(new Event('success')), { once: true });
        }, { once: true });
      }
      return request;
    };
  });
  await page.goto('./'); await enter(page);
  await expect(page.locator('#look-rating button.personal-rating')).toBeDisabled();
  await openOptions(page);
  await page.getByRole('button', { name: 'Export my data', exact: true }).click();
  const downloads: string[] = [];
  page.on('download', download => downloads.push(download.suggestedFilename()));
  await page.getByRole('button', { name: 'Download my data', exact: true }).click();
  await expect(page.locator('#export-status')).toHaveAttribute('role', 'alert');
  await expect(page.locator('#export-status')).toContainText('loading or busy');
  expect(downloads).toEqual([]);
  await page.evaluate(() => window.dispatchEvent(new Event('release-valet-storage-fixture')));
  await expect(page.locator('#look-rating button.personal-rating')).toBeEnabled();
  const result = await downloaded(page);
  expect(result.privateTools.ratings).toEqual({});
});

test('export dialog and its keyboard path fit desktop, phones and short landscape without changing the current outfit', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./'); await enter(page);
    await expect(page.locator('#look-rating button.personal-rating')).toBeEnabled();
    await bounds(page);
    const key = await page.locator('#look-rating button.personal-rating').getAttribute('data-personal-rating');
    await openOptions(page);
    const trigger = page.getByRole('button', { name: 'Export my data', exact: true });
    await trigger.focus(); await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Close export', exact: true })).toBeFocused();
    const dialog = page.locator('#export-dialog'), box = await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await page.keyboard.press('Tab'); await expect(page.locator('#export-photos')).toBeFocused();
    await page.keyboard.press('Tab'); await expect(page.locator('#download-preferences')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open options menu' })).toBeFocused();
    await expect(page.locator('#look-rating button.personal-rating')).toHaveAttribute('data-personal-rating', key!);
    await bounds(page);
  }
});
