import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { wardrobe } from '../../src/wardrobe';
import { initialLife } from '../../src/life';
import { garmentCollectionType } from '../../src/collection-filters';
import { publishedSpending } from '../../src/published-spending';
import { bounds, click, enter, openOptions, openTools, screen, setTheme, tool } from './viewport-helpers';
import { privateState, readStored, restorePrivate } from './private-fixtures';

const toPaise = (amount: number) => Math.round(amount * 100);
const formatCurrency = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);

test('spending tags persist, distinguish zero and unknown, and disclose existing subcategory totals without shopping requests', async ({ page }) => {
  const [first, second] = wardrobe.map(garment => garment.id);
  const unknown = wardrobe.find(({ id }) => id !== first && id !== second && publishedSpending[id]?.amountInr === undefined)!;
  const defaults = Object.values(publishedSpending).flatMap(tag => tag.amountInr === undefined ? [] : [tag.amountInr]);
  const initialTotal = defaults.reduce((paise, amount) => paise + toPaise(amount), 0);
  const initialCount = defaults.length;
  const firstDefault = publishedSpending[first]?.amountInr;
  const secondDefault = publishedSpending[second]?.amountInr;
  const updatedTotal = initialTotal + 189050 - toPaise(firstDefault ?? 0) - toPaise(secondDefault ?? 0);
  const updatedCount = initialCount + Number(firstDefault === undefined) + Number(secondDefault === undefined);
  const shoppingRequests: string[] = [];
  page.on('request', request => { if (request.url().includes('independent-shop.example')) shoppingRequests.push(request.url()); });
  await openTools(page);
  await expect(page.locator('.topbar [id^=spending]')).toHaveCount(0);
  await expect(page.locator('#spending-overview')).toHaveCount(0);
  await tool(page, 'spending');
  await page.locator('#spending-owned').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#spending-dialog')).toBeVisible();
  await expect(page.locator('#spending-breakdown')).toContainText(`${wardrobe.length - initialCount} unknown`);
  await page.getByRole('button', { name: 'Tag garment spending', exact: true }).click();
  await expect(page.locator('#spending-amount')).toBeFocused();
  await page.locator('#spending-amount').fill('1890.50');
  await page.locator('#spending-url').fill('https://independent-shop.example/p?size=L&colour=black#info');
  await page.locator('#spending-save').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  expect((await privateState(page)).garmentSpending[first]).toEqual({
    amountInr: 1890.5, shoppingUrl: 'https://independent-shop.example/p?size=L&colour=black#info',
  });
  await expect(page.locator('#spending-save')).toBeFocused();
  await click(page, page.locator(`[data-action=tag-spending][data-id="${second}"]`));
  await expect(page.locator('#spending-amount')).toHaveValue(String(secondDefault ?? ''));
  await page.locator('#spending-amount').fill('0'); await page.locator('#spending-save').click();
  await expect(page.locator('.spending-progress')).toContainText(`${updatedCount} of`);
  await expect(page.locator('#spending-overview .spending-metric-value')).toHaveText(formatCurrency(updatedTotal));
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('#spending-breakdown')).toContainText(`${updatedCount} costs recorded`);
  await expect(page.locator('#spending-breakdown [data-spending-category]')).toHaveCount(new Set(wardrobe.map(garmentCollectionType)).size);
  await page.keyboard.press('Escape');
  await expect(page.locator('#spending-overview')).toBeFocused();
  await page.reload(); await enter(page);
  await page.locator('.topbar [data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await tool(page, 'spending');
  await click(page, page.locator('#spending-overview'));
  await page.getByRole('button', { name: 'Tag garment spending', exact: true }).click();
  await expect(page.locator('#spending-amount')).toHaveValue('1890.5');
  await expect(page.locator(`[data-spending-piece="${second}"]`)).toContainText(formatCurrency(0));
  await expect(page.locator(`[data-spending-piece="${unknown.id}"]`)).toContainText('Cost unknown');
  await expect(page.locator(`[data-spending-piece="${first}"] a`)).toHaveAttribute('rel', 'noopener noreferrer');
  await page.locator('#spending-amount').fill(''); await page.locator('#spending-save').click();
  await expect(page.locator('.spending-progress')).toContainText(`${updatedCount - Number(firstDefault === undefined)} of`);
  await expect(page.locator(`[data-spending-piece="${first}"]`))
    .toContainText(firstDefault === undefined ? 'Cost unknown' : formatCurrency(toPaise(firstDefault)));
  expect((await privateState(page)).garmentSpending[first]).not.toHaveProperty('amountInr');
  await page.locator('#spending-url').fill(''); await page.locator('#spending-save').click();
  await expect.poll(async () => (await privateState(page)).garmentSpending[first]).toBeUndefined();
  expect(shoppingRequests).toEqual([]);
  await tool(page, 'daily');
  await expect(page.locator('#spending-overview,#spending-dialog')).toHaveCount(0);
  await page.locator('.topbar [data-nav=studio]').click();
  await expect(page.locator('.topbar [id^=spending]')).toHaveCount(0);
});

test('finance forms, products, keyboard filters and overview remain usable on a reduced-motion phone in both themes', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTools(page); await tool(page, 'spending');
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    await bounds(page);
    await expect(page.locator('.topbar [id^=spending]')).toHaveCount(0);
    await expect(page.locator('#tool-spending #spending-overview')).toHaveCount(1);
    const category = page.locator('#spending-category');
    await (await screen(page, category)).focus();
    await category.selectOption(garmentCollectionType(wardrobe[0]));
    await expect(category).toBeFocused();
    await expect(page.locator('.spending-piece')).toHaveCount(wardrobe.filter(garment => garmentCollectionType(garment) === garmentCollectionType(wardrobe[0])).length);
    await expect(page.locator('.spending-piece img').first()).toHaveAttribute('src', /garments\/outlined\/.+\.webp/);
    await click(page, page.locator('#spending-overview'));
    await expect(page.locator('#spending-dialog')).toBeVisible();
    await bounds(page);
    await page.screenshot({ path: testInfo.outputPath(`spending-overview-${theme}.png`) });
    await page.locator('#spending-breakdown').focus(); await page.keyboard.press('End');
    await expect.poll(() => page.locator('#spending-breakdown').evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    await expect(page.locator('#spending-open-tags')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(page.locator('#spending-overview')).toBeFocused();
  }
  await click(page, page.locator('.spending-piece button').first());
  await page.locator('#spending-url').fill('javascript:alert(1)'); await page.locator('#spending-save').click();
  await expect(page.locator('.tool-error')).toContainText('http://');
  await expect(page.locator('#spending-url')).toHaveValue('javascript:alert(1)');
  expect(await readStored(page)).toBeUndefined();
  await page.locator('#spending-url').fill(''); await page.locator('#spending-amount').fill('0.29');
  await page.locator('#spending-save').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  const image = page.locator('.spending-piece .image-frame').first();
  await image.locator('img').evaluate(element => element.dispatchEvent(new Event('error')));
  await expect(image.locator('.image-failure')).toBeVisible();
  await page.locator('#tool-spending').evaluate(element => { element.scrollTop = 0; });
  await page.screenshot({ path: testInfo.outputPath('spending-editor-phone.png') });
});

test('private backup and preference handoff include finance and every legacy field; old backups normalize without erasure', async ({ page }) => {
  await openTools(page);
  const state = initialLife(), outfit = { topId: 'sand-tee', bottomId: 'black-cargos' };
  state.diary = [{ ...outfit, id: 'legacy-wear', date: '2020-01-01', occasion: 'Fixture', note: 'Retain', verdict: 'again', favorite: true }];
  state.boards = [{ ...outfit, id: 'legacy-board', name: 'Retain', positions: [20, 30, 60, 70] }];
  state.laundry = ['white-tee']; state.blocked = ['sand-tee--black-cargos'];
  state.skipped = [{ date: '2020-01-01', key: 'sand-tee--black-cargos' }];
  state.plans = [{ ...outfit, date: '2030-01-01', note: 'Retain' }];
  state.capsules = [{ id: 'legacy-capsule', name: 'Retain', garments: ['sand-tee', 'black-cargos'], outfits: [outfit], requested: 1, possible: 1 }];
  state.referenceColors = ['#abcdef']; state.ratings = { 'sand-tee--black-cargos': 4 };
  state.recommendationHistory = [{ date: '2020-01-01', key: 'sand-tee--black-cargos' }];
  state.photos = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    return { 'garment:sand-tee': canvas.toDataURL('image/png') };
  });
  await restorePrivate(page, state); await tool(page, 'spending');
  await expect(page.locator('[data-spending-piece="sand-tee"] img')).toHaveAttribute('src', /^data:image\/png;base64,/);
  await page.locator('#spending-amount').fill('42.35'); await page.locator('#spending-url').fill('http://any-shop.example/p');
  await page.locator('#spending-save').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  const kept = await privateState(page);
  await tool(page, 'backup');
  const backupPending = page.waitForEvent('download');
  await click(page, page.getByRole('button', { name: 'Download private tools backup', exact: true }));
  const backup = await backupPending, backupPath = (await backup.path())!;
  const raw = JSON.parse(await readFile(backupPath, 'utf8'));
  expect(raw.data).toEqual(kept);
  await restorePrivate(page, raw.data);
  const restored = await privateState(page);
  expect(restored).toEqual({ ...kept, revision: kept.revision + 1 });
  await openOptions(page); await page.getByRole('button', { name: 'Export my data', exact: true }).click();
  await page.locator('#export-photos').check();
  const exportPending = page.waitForEvent('download'); await page.locator('#download-preferences').click();
  const handoff = await exportPending;
  expect(JSON.parse(await readFile((await handoff.path())!, 'utf8')).privateTools).toEqual(restored);
  await page.getByRole('button', { name: 'Close export', exact: true }).click();
  const { garmentSpending: _, ...old } = restored;
  await (await screen(page, page.locator('#restore-form [name=backup]'))).setInputFiles({
    name: 'older.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'valet-private-tools', version: 1, data: old })),
  });
  await page.locator('#restore-form [name=confirm]').check();
  await click(page, page.getByRole('button', { name: 'Restore private tools backup', exact: true }));
  await expect.poll(async () => (await privateState(page)).revision).toBe(restored.revision + 1);
  expect(await privateState(page)).toEqual({ ...old, revision: restored.revision + 1, garmentSpending: {} });
});

test('import prices and shopping links without replacing other private data', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const requests: string[] = [];
  page.on('request', request => { if (request.url().includes('import-shop.example')) requests.push(request.url()); });
  await openTools(page);
  const state = initialLife();
  state.ratings = { 'sand-tee--black-cargos': 4 };
  state.garmentSpending = { 'sand-tee': { amountInr: 9 }, 'white-tee': { amountInr: 16 } };
  await restorePrivate(page, state);
  const before = await privateState(page);
  const preferences = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await tool(page, 'spending');
  await click(page, page.getByRole('button', { name: 'Import from a Valet export', exact: true }));
  const input = page.getByLabel('Valet export file');
  await expect(input).toBeFocused();
  const shoppingUrl = 'https://import-shop.example/p?colour=black&size=L#details';
  const file = (link: string) => ({
    name: 'preferences.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'valet-preference-handoff', version: 1, privateTools: {
      version: 1, ratings: {}, garmentSpending: { 'sand-tee': { shoppingUrl: link }, 'black-cargos': { amountInr: 0 } },
    } })),
  });
  await input.setInputFiles(file('javascript:alert(1)'));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-error')).toContainText('invalid shopping link');
  expect(await privateState(page)).toEqual(before);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'private') throw new DOMException('Spending import quota fixture', 'QuotaExceededError');
      return original.apply(this, args);
    };
  });
  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-error')).toContainText('Nothing was imported');
  expect(await privateState(page)).toEqual(before);

  await openTools(page);
  await tool(page, 'backup');
  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-message')).toContainText('Updated spending details for 2 garments');
  const after = { ...before, revision: before.revision + 1, garmentSpending: {
    ...before.garmentSpending, 'sand-tee': { amountInr: 9, shoppingUrl }, 'black-cargos': { amountInr: 0 },
  } };
  expect(await privateState(page)).toEqual(after);
  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-message')).toContainText('already matches');
  expect(await privateState(page)).toEqual(after);
  await openTools(page);
  await tool(page, 'spending');
  await expect(page.locator('[data-spending-piece="sand-tee"] a')).toHaveAttribute('href', shoppingUrl);
  const untouchedDefaults = Object.entries(publishedSpending)
    .filter(([id]) => !Object.hasOwn(after.garmentSpending, id))
    .reduce((paise, [, tag]) => paise + toPaise(tag.amountInr ?? 0), 0);
  await expect(page.locator('#spending-overview .spending-metric-value')).toHaveText(formatCurrency(untouchedDefaults + 2500));
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toEqual(preferences);
  expect(requests).toEqual([]);
});

test('write failure keeps a visible visit-only draft without overwriting durable legacy data', async ({ page }) => {
  await openTools(page); await restorePrivate(page, initialLife()); await tool(page, 'spending');
  const before = await privateState(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'private') throw new DOMException('Finance quota fixture', 'QuotaExceededError');
      return put.apply(this, args);
    };
  });
  await page.locator('#spending-amount').fill('350'); await page.locator('#spending-save').click();
  await expect(page.locator('#tools-view .notice')).toContainText('Not saved');
  await expect(page.locator('.spending-overview-state')).toContainText('Not saved');
  expect(await privateState(page)).toEqual(before);
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('#spending-breakdown')).toContainText('Finance quota fixture');
  await page.keyboard.press('Escape');
  await expect(page.locator('#spending-amount')).toHaveValue('350');
});

test('unreadable private storage never pretends that unknown spending is zero', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Blocked fixture', 'SecurityError'); } }));
  await openTools(page); await tool(page, 'spending');
  await expect(page.locator('#spending-overview')).toContainText('Unavailable');
  await expect(page.locator('.spending-progress')).toContainText('unavailable');
  await expect(page.locator('#spending-save')).toBeDisabled();
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('#spending-breakdown')).toContainText('no zero spending total is assumed');
});

test('a stale spending editor cannot overwrite another tab’s committed price', async ({ page, context }) => {
  await openTools(page); await tool(page, 'spending');
  const second = await context.newPage();
  await openTools(second); await tool(second, 'spending');
  await page.locator('#spending-amount').fill('123'); await page.locator('#spending-save').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  const committed = await privateState(page);
  await second.locator('#spending-amount').fill('567'); await second.locator('#spending-save').click();
  await expect(second.locator('#tools-view .notice')).toContainText('Another tab');
  await expect(second.locator('#spending-overview')).toContainText('Unavailable');
  await expect(second.locator('#spending-save')).toBeDisabled();
  expect(await privateState(second)).toEqual(committed);
  await second.close();
});
