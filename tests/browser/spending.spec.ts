import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { garmentQuantity, wardrobe } from '../../src/wardrobe';
import { initialLife } from '../../src/life';
import { garmentCollectionType } from '../../src/collection-filters';
import { publishedSpending } from '../../src/published-spending';
import { bounds, click, enter, openOptions, openTools, screen, setTheme, tool } from './viewport-helpers';
import { privateState, readStored, restorePrivate } from './private-fixtures';

const toPaise = (amount: number) => Math.round(amount * 100);
const formatCurrency = (paise: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);

test('spending tags persist, distinguish zero and unknown, and disclose existing subcategory totals without shopping requests', async ({ page }) => {
  const [first, second, unknown] = wardrobe.map(garment => garment.id);
  const fixture = await spendingDefaultsWithUnknownCosts(page, [second, unknown]);
  const defaults = wardrobe.flatMap(({ id }) => {
    const amount = fixture[id]?.amountInr;
    return amount === undefined ? [] : [{ amount, quantity: garmentQuantity(id) }];
  });
  const owned = wardrobe.reduce((sum, { id }) => sum + garmentQuantity(id), 0);
  const initialTotal = defaults.reduce((paise, { amount, quantity }) => paise + toPaise(amount) * quantity, 0);
  const initialCount = defaults.reduce((sum, { quantity }) => sum + quantity, 0);
  const firstDefault = fixture[first]?.amountInr;
  if (firstDefault === undefined || toPaise(firstDefault) === 189050) {
    throw new Error('The initially selected garment needs a published cost distinct from the override.');
  }
  const updatedTotal = initialTotal + (189050 - toPaise(firstDefault)) * garmentQuantity(first);
  const updatedCount = initialCount + garmentQuantity(second);
  const shoppingRequests: string[] = [];
  page.on('request', request => { if (request.url().includes('independent-shop.example')) shoppingRequests.push(request.url()); });
  await openTools(page);
  await expect(page.locator('.topbar [id^=spending]')).toHaveCount(0);
  await expect(page.locator('#spending-overview')).toHaveCount(0);
  await tool(page, 'spending');
  await page.locator('#spending-owned').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#spending-dialog')).toBeVisible();
  await expect(page.locator('#spending-breakdown')).toContainText(`${owned - initialCount} unknown`);
  await page.getByRole('button', { name: 'Tag garment spending', exact: true }).click();
  await expect(page.locator('#spending-amount')).toBeFocused();
  await expect(page.locator('#spending-amount')).toHaveValue(String(firstDefault));
  await page.locator('#spending-amount').fill('1890.50');
  await page.locator('#spending-url').fill('https://independent-shop.example/p?size=L&colour=black#info');
  await page.locator('#spending-save').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  expect((await privateState(page)).garmentSpending[first]).toEqual({
    amountInr: 1890.5, shoppingUrl: 'https://independent-shop.example/p?size=L&colour=black#info',
  });
  await expect(page.locator('#spending-save')).toBeFocused();
  await click(page, page.locator(`[data-action=tag-spending][data-id="${second}"]`));
  await expect(page.locator('#spending-amount')).toHaveValue('');
  await page.locator('#spending-amount').fill('0'); await page.locator('#spending-save').click();
  await expect(page.locator('.spending-progress')).toContainText(`${updatedCount} of`);
  await expect(page.locator('#spending-overview .spending-metric-value')).toHaveText(formatCurrency(updatedTotal));
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('#spending-breakdown')).toContainText(
    `${updatedCount} costs recorded · ${owned - updatedCount} unknown. A known zero counts as recorded.`,
  );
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
  await expect(page.locator(`[data-spending-piece="${unknown}"]`)).toContainText('Cost unknown');
  await expect(page.locator(`[data-spending-piece="${first}"] a`)).toHaveAttribute('rel', 'noopener noreferrer');
  await page.locator('#spending-amount').fill(''); await page.locator('#spending-save').click();
  await expect(page.locator('.spending-progress')).toContainText(`${updatedCount} of`);
  await expect(page.locator(`[data-spending-piece="${first}"]`))
    .toContainText(formatCurrency(toPaise(firstDefault)));
  expect((await privateState(page)).garmentSpending[first]).not.toHaveProperty('amountInr');
  await page.locator('#spending-url').fill(''); await page.locator('#spending-save').click();
  await expect.poll(async () => (await privateState(page)).garmentSpending[first]).toBeUndefined();
  expect(shoppingRequests).toEqual([]);
  await tool(page, 'daily');
  await expect(page.locator('#spending-overview,#spending-dialog')).toHaveCount(0);
  await page.locator('.topbar [data-nav=studio]').click();
  await expect(page.locator('.topbar [id^=spending]')).toHaveCount(0);
});

async function spendingDefaultsWithUnknownCosts(page: Page, ids: string[]) {
  const fixture = { ...publishedSpending };
  const edits = ids.flatMap(id => {
    const original = fixture[id];
    if (original?.amountInr === undefined) return [];
    const { amountInr: _, ...tag } = original;
    fixture[id] = tag;
    const row = (value: object) => JSON.stringify({ [id]: value }).slice(1, -1);
    return [{ id, before: row(original), after: row(tag) }];
  });
  if (!edits.length) return fixture;

  await page.route(url => url.pathname.endsWith('/config/garment-spending.json'), route => route.fulfill({
    contentType: 'application/javascript',
    body: `export default ${JSON.stringify({ garmentSpending: fixture })};`,
  }));
  // Production inlines the config. Replace only the exact published rows in this page's response.
  await page.route(url => /\/assets\/index-[\w-]+\.js$/.test(url.pathname), async route => {
    const response = await route.fetch();
    let body = await response.text();
    const encodings = [
      (row: string) => row,
      (row: string) => row.replace(/"(amountInr|shoppingUrl)":/g, '$1:'),
      (row: string) => JSON.stringify(row).slice(1, -1),
    ];
    for (const { id, before, after } of edits) {
      const matches = encodings.map(encode => [encode(before), encode(after)] as const).filter(([row]) => body.includes(row));
      if (matches.length !== 1 || body.indexOf(matches[0][0]) !== body.lastIndexOf(matches[0][0])) {
        throw new Error(`Spending fixture expected exactly one embedded published row for ${id}.`);
      }
      const [original, replacement] = matches[0];
      body = body.replace(original, () => replacement);
    }
    await route.fulfill({ status: response.status(), contentType: 'application/javascript', body });
  });
  return fixture;
}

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

for (const { width, height, theme, forcedColors } of [
  { width: 1440, height: 1100, theme: 'light', forcedColors: 'none' },
  { width: 1440, height: 1100, theme: 'light', forcedColors: 'active' },
  { width: 320, height: 740, theme: 'light', forcedColors: 'none' },
  { width: 320, height: 740, theme: 'dark', forcedColors: 'none' },
] as const) {
  test(`Spending thumbnails stay within their cards at ${width}px (${theme}, forced colors ${forcedColors})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce', forcedColors });
    await openTools(page);
    const state = initialLife();
    state.photos = await page.evaluate(() => {
      const png = (width: number, height: number) => {
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillRect(0, 0, width, height);
        return canvas.toDataURL('image/png');
      };
      return { 'garment:white-tee': png(60, 960), 'garment:lilac-tee': png(480, 96) };
    });
    await restorePrivate(page, state);
    await tool(page, 'spending');
    await setTheme(page, theme);
    const card = (id: string) => page.locator(`[data-spending-piece="${id}"]`);
    const ids = ['white-tee', 'sand-tee', 'lilac-tee', 'gold-accents-trousers', 'cyan-silver-dupatta-trousers', 'teal-checked-necktie'];
    for (const id of ids) {
      const image = card(id).locator('img');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await image.evaluate((img: HTMLImageElement) => img.decode());
      if (state.photos[`garment:${id}`]) await expect(image).toHaveAttribute('src', state.photos[`garment:${id}`]);
    }
    const layout = await page.locator('.spending-piece').evaluateAll((pieces, ids) => pieces.flatMap((piece, index) => {
      const id = piece.getAttribute('data-spending-piece')!;
      if (!ids.includes(id)) return [];
      const bounds = piece.getBoundingClientRect(), slot = piece.querySelector('.spending-photo')!.getBoundingClientRect();
      const img = piece.querySelector('img')!, image = img.getBoundingClientRect();
      const label = piece.querySelector('strong')!.getBoundingClientRect();
      const nextRow = pieces.slice(index + 1).find(next => next.getBoundingClientRect().top > bounds.top + 1);
      return [{
        id, width: slot.width, ratioError: Math.abs(slot.height - slot.width * 4 / 3), fit: getComputedStyle(img).objectFit,
        spill: Math.max(slot.left - image.left, image.right - slot.right, slot.top - image.top, image.bottom - slot.bottom),
        labelGap: label.top - slot.bottom, labelStart: label.top - bounds.top, cardGap: bounds.bottom - label.bottom,
        rowGap: nextRow ? nextRow.getBoundingClientRect().top - image.bottom : null,
      }];
    }), ids);
    for (const { id, width, ratioError, fit, spill, labelGap, labelStart, cardGap, rowGap } of layout) {
      expect(width, id).toBeGreaterThan(0);
      expect(ratioError, id).toBeLessThanOrEqual(1);
      expect(fit, id).toBe('contain');
      expect(spill, id).toBeLessThanOrEqual(1);
      expect(labelGap, id).toBeGreaterThan(0);
      expect(labelStart, id).toBeCloseTo(layout[0].labelStart, 0);
      expect(cardGap, id).toBeGreaterThan(0);
      if (rowGap !== null) expect(rowGap, id).toBeGreaterThan(0);
    }
    await bounds(page);

    const tie = card('teal-checked-necktie');
    const slot = tie.locator('.spending-photo');
    const before = await slot.boundingBox();
    await tie.locator('img').evaluate((img: HTMLImageElement) => { img.src = 'data:image/png;base64,AAAA'; });
    const failure = slot.getByText('Image unavailable: Dark Teal Checked Necktie. No substitute used.', { exact: true });
    await expect(failure).toBeVisible();
    expect(await failure.boundingBox()).toEqual(before);
    expect(await slot.boundingBox()).toEqual(before);
    expect(await failure.evaluate(message => message.scrollHeight)).toBeLessThanOrEqual(before!.height + 1);

    await page.locator('#spending-filter').focus();
    await page.keyboard.press('Tab');
    const first = page.locator('.spending-piece button').first();
    await expect(first).toBeFocused();
    await expect(first).toHaveCSS('outline-style', 'solid');
    expect(await first.evaluate(button => {
      const { color, outlineColor } = getComputedStyle(button);
      return outlineColor !== color;
    })).toBe(true);
    const button = tie.getByRole('button', { name: /Dark Teal Checked Necktie/ });
    await button.focus();
    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#spending-amount')).toBeFocused();
  });
}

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

test('download and re-import a Spending-only export without other private data', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const state = initialLife();
  state.ratings = { 'sand-tee--black-cargos': 4 };
  state.referenceColors = ['#abcdef'];
  const url = 'https://spending-export.example/item?size=L#details';
  state.garmentSpending = { 'sand-tee': { amountInr: 0 }, 'white-tee': { shoppingUrl: url } };
  const requests: string[] = [];
  page.on('request', request => { if (request.url().includes('spending-export.example')) requests.push(request.url()); });
  await openTools(page); await restorePrivate(page, state); await tool(page, 'spending');
  const before = await privateState(page);
  const button = page.getByRole('button', { name: 'Export prices and links', exact: true });
  await button.focus();
  const pending = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  const download = await pending;
  expect(download.suggestedFilename()).toBe('valet-spending.json');
  const bytes = await readFile((await download.path())!);
  expect(JSON.parse(bytes.toString('utf8'))).toEqual({
    format: 'valet-spending-export', version: 1, garmentSpending: state.garmentSpending,
  });
  await expect(page.locator('.tool-message')).toContainText('Spending download prepared');
  await expect(button).toBeFocused();
  expect(await privateState(page)).toEqual(before);
  await click(page, page.getByRole('button', { name: 'Import from a Valet export', exact: true }));
  await page.getByLabel('Valet export file').setInputFiles({
    name: download.suggestedFilename(), mimeType: 'application/json', buffer: bytes,
  });
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-message')).toContainText('already matches');
  expect(await privateState(page)).toEqual(before);
  expect(requests).toEqual([]);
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
  const boxers = 'checked-boxer-shorts';
  const boxerUnitPrice = 123.45;
  const file = (link: string) => ({
    name: 'preferences.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'valet-preference-handoff', version: 1, privateTools: {
      version: 1, ratings: {}, garmentSpending: {
        'sand-tee': { shoppingUrl: link }, 'black-cargos': { amountInr: 0 }, [boxers]: { amountInr: boxerUnitPrice },
      },
    } })),
  });
  await input.setInputFiles(file('javascript:alert(1)'));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-error')).toContainText('invalid shopping link');
  expect(await privateState(page)).toEqual(before);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'private') {
        IDBObjectStore.prototype.put = original;
        throw new DOMException('Spending import quota fixture', 'QuotaExceededError');
      }
      return original.apply(this, args);
    };
  });
  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-error')).toContainText('Nothing was imported');
  expect(await privateState(page)).toEqual(before);

  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-message')).toContainText('Updated spending details for 3 garments');
  const after: typeof before = { ...before, revision: before.revision + 1, garmentSpending: {
    ...before.garmentSpending, 'sand-tee': { amountInr: 9, shoppingUrl }, 'black-cargos': { amountInr: 0 },
    [boxers]: { amountInr: boxerUnitPrice },
  } };
  expect(await privateState(page)).toEqual(after);
  await input.setInputFiles(file(shoppingUrl));
  await click(page, page.locator('#spending-import-submit'));
  await expect(page.locator('.tool-message')).toContainText('already matches');
  expect(await privateState(page)).toEqual(after);
  await openTools(page);
  await tool(page, 'spending');
  await expect(page.locator('[data-spending-piece="sand-tee"] a')).toHaveAttribute('href', shoppingUrl);
  await expect(page.locator(`[data-spending-piece="${boxers}"]`)).toContainText(`${formatCurrency(toPaise(boxerUnitPrice))} each`);
  const expectedTotal = wardrobe.reduce((paise, { id }) => {
    const unitPrice = after.garmentSpending[id]?.amountInr ?? publishedSpending[id]?.amountInr ?? 0;
    return paise + toPaise(unitPrice) * garmentQuantity(id);
  }, 0);
  await expect(page.locator('#spending-overview .spending-metric-value')).toHaveText(formatCurrency(expectedTotal));
  await click(page, page.locator('#spending-overview'));
  const boxerBreakdown = page.locator('#spending-breakdown [data-spending-category="boxer-shorts"]');
  await expect(boxerBreakdown).toContainText(`10 owned · ${formatCurrency(123450)} recorded`);
  await expect(boxerBreakdown).toContainText('10 costs recorded · 0 unknown');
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
  await expect(page.getByRole('button', { name: 'Export prices and links', exact: true })).toBeDisabled();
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

test('three Warm sand copies share one selectable Collection card and one per-item price', async ({ page }) => {
  const id = 'sand-half-sleeve';
  const name = 'Warm sand oversized half sleeve';
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill(name);
  const card = page.getByRole('button', { name: `Select ${name}`, exact: true });
  await expect(card).toHaveAttribute('data-garment', id);
  const badge = card.getByRole('img', { name: '3 owned copies', exact: true });
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText('3');
  const photo = card.locator('.garment-art picture img');
  await expect(photo).toHaveAttribute('src', /\/garments\/outlined\/sand-half-sleeve\.webp(?:\?|$)/);
  await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(card).toHaveAttribute('aria-pressed', 'false');
  await card.press('Enter');
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(`[data-selected-piece="${id}"]`)).toHaveCount(1);

  await page.locator('.topbar [data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await tool(page, 'spending');
  const record = page.locator(`[data-spending-piece="${id}"]`);
  await click(page, record.getByRole('button'));
  const amount = publishedSpending[id].amountInr!;
  await expect(page.getByLabel('Amount per item (INR, optional)')).toHaveValue(String(amount));
  await expect(record).toContainText(`${formatCurrency(toPaise(amount))} each`);
});

test('Anthracite and both cargo joggers share one card and one per-item price per design', async ({ page }) => {
  const counts = {
    'anthracite-grey-solid-oversized-tee': 3,
    'beige-cargo-joggers': 2,
    'black-cargo-joggers': 2,
  };
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  for (const [id, count] of Object.entries(counts)) {
    const garment = wardrobe.find(item => item.id === id)!;
    await page.locator('#search').fill(garment.name);
    const card = page.locator(`[data-garment="${id}"]`);
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('img', { name: `${count} owned copies`, exact: true })).toBeVisible();
  }

  await page.locator('.topbar [data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await tool(page, 'spending');
  for (const id of Object.keys(counts)) {
    const record = page.locator(`[data-spending-piece="${id}"]`);
    const amount = publishedSpending[id].amountInr!;
    await click(page, record.getByRole('button'));
    await expect(record).toContainText(`${formatCurrency(toPaise(amount))} each`);
    await expect(page.getByLabel('Amount per item (INR, optional)')).toHaveValue(String(amount));
  }
});

test('Mid blue, solid Sand, Algae green and warm off-white grey show two copies on each tee card', async ({ page }) => {
  const warmGrey = 'warm-off-white-grey-solid-oversized-tee';
  const ids = ['mid-blue-solid-oversized-tee', 'sand-solid-oversized-tee', 'algae-green-solid-oversized-tee', warmGrey];
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  for (const id of ids) {
    const garment = wardrobe.find(item => item.id === id)!;
    await page.locator('#search').fill(garment.name);
    const card = page.locator(`[data-garment="${id}"]`);
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('img', { name: '2 owned copies', exact: true })).toBeVisible();
  }
  await page.locator('.topbar [data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await tool(page, 'spending');
  for (const id of ids.slice(0, -1)) {
    const amount = publishedSpending[id].amountInr!;
    await expect(page.locator(`[data-spending-piece="${id}"]`)).toContainText(`${formatCurrency(toPaise(amount))} each`);
  }
  const record = page.locator(`[data-spending-piece="${warmGrey}"]`);
  await expect(record).toContainText('Cost unknown');
  await click(page, record.getByRole('button'));
  await expect(page.getByLabel('Amount per item (INR, optional)')).toHaveValue('');
});
