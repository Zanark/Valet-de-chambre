import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';
import { readFile } from 'node:fs/promises';

const photo = path.join(process.cwd(), 'public', 'editorial', 'lilac-tee.webp');
async function open(page: Page): Promise<void> {
  await page.goto('./');
  await page.getByRole('button', { name: 'Your tools', exact: true }).click();
  await expect(page.locator('#board-top')).toBeVisible();
}
async function tab(page: Page, name: string): Promise<void> {
  await page.locator('.tool-tabs').getByRole('button', { name, exact: true }).click();
}
test('real garment board, keyboard layout, comparisons and local photographs survive reload', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await open(page);
  const unexpectedRequests: string[] = [], origin = new URL(page.url()).origin;
  page.on('request', request => {
    if (request.url().startsWith('http') && (new URL(request.url()).origin !== origin || request.method() !== 'GET')) unexpectedRequests.push(request.url());
  });
  const piece = page.locator('[data-piece="0"]');
  await piece.focus(); await page.keyboard.press('ArrowRight');
  await expect(piece).toHaveAttribute('style', /left: 53%/);
  await page.locator('#board-form input').fill('A private <board>');
  await page.locator('#board-form button').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await page.locator('#compare-top').selectOption('red-tee');
  await page.getByRole('button', { name: 'Use the alternative', exact: true }).click();
  await expect(page.locator('#board-top')).toHaveValue('red-tee');
  await page.getByRole('button', { name: 'Open board', exact: true }).click();
  await expect(page.locator('#board-top')).toHaveValue('sand-tee');
  await page.getByText('Use your actual garment photographs', { exact: true }).click();
  const form = page.locator('#garment-photo-form');
  await form.locator('select').selectOption('sand-tee');
  await form.locator('input[type=file]').setInputFiles(photo);
  await form.locator('button').click();
  await expect(page.locator('[data-piece="0"] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.reload(); await page.getByRole('button', { name: 'Your tools', exact: true }).click();
  await expect(page.getByText('A private <board>', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open board', exact: true }).click();
  await expect(page.locator('[data-piece="0"]')).toHaveAttribute('style', /left:53%/);
  await expect(page.locator('[data-piece="0"] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  expect(errors).toEqual([]);
  expect(unexpectedRequests).toEqual([]);
});
test('actual-wear diary supports private images, notes, favourites, edits and photographic comparison', async ({ page }) => {
  await open(page); await tab(page, 'Wear diary');
  await expect(page.getByText('No wear entries match.', { exact: false })).toBeVisible();
  for (const [date, top, occasion] of [['2020-01-01', 'lilac-tee', 'First actual wear'], ['2020-01-02', 'red-tee', 'Second actual wear']]) {
    const form = page.locator('#diary-form');
    await form.getByLabel('Wear date').fill(date);
    await form.getByLabel('Worn top').selectOption(top);
    await form.getByLabel('Occasion', { exact: true }).fill(occasion);
    await form.locator('textarea').fill('<img src=x onerror=alert(1)> Nice contrast.');
    await form.locator('input[type=file]').setInputFiles(photo);
    await form.getByRole('button', { name: 'Log this wear' }).click();
    await expect(page.locator('[data-entry]')).toHaveCount(date.endsWith('02') ? 2 : 1);
  }
  await expect(page.locator('.user-note').first()).toContainText('<img src=x');
  await expect(page.locator('.user-note img')).toHaveCount(0);
  await page.locator('[data-entry]').first().getByRole('button', { name: 'Favourite', exact: true }).click();
  await page.getByLabel('Favourites only').check();
  await expect(page.locator('[data-entry]')).toHaveCount(1);
  await page.getByLabel('Favourites only').uncheck();
  const options = await page.locator('#compare-entry-0 option').evaluateAll(options => options.map(o => (o as HTMLOptionElement).value).filter(Boolean));
  await page.locator('#compare-entry-0').selectOption(options[0]);
  await page.locator('#compare-entry-1').selectOption(options[1]);
  await expect(page.locator('.actual-comparison img')).toHaveCount(2);
  await page.locator('[data-entry]').first().getByRole('button', { name: 'Edit entry', exact: true }).click();
  await page.locator('#diary-form textarea').fill('Updated actual-wear note.');
  await page.getByRole('button', { name: 'Update wear entry', exact: true }).click();
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await page.reload(); await page.getByRole('button', { name: 'Your tools', exact: true }).click(); await tab(page, 'Wear diary');
  await expect(page.getByText('Updated actual-wear note.', { exact: true })).toBeVisible();
  await expect(page.locator('[data-entry] .wear-photo')).toHaveCount(2);
  await page.locator('[data-entry] .wear-photo').first().evaluate(image => { (image as HTMLImageElement).src = 'data:image/jpeg;base64,QQ=='; });
  await expect(page.locator('.image-failure').filter({ hasText: 'Your local wearing photograph' })).toBeVisible();
});
test('daily assistant uses exclusions, explicit weather limits, wear history and real calendar state', async ({ page }) => {
  await open(page); await tab(page, 'Daily assistant');
  await page.locator('#daily-form [name=weather]').selectOption('hot');
  await page.getByRole('button', { name: 'Find my daily outfit', exact: true }).click();
  await expect(page.getByText('All five owned tops are long-sleeved.', { exact: false })).toBeVisible();
  const first = await page.locator('#tool-daily .tool-card').first().locator('h4').textContent();
  await page.getByRole('button', { name: 'Not today', exact: true }).first().click();
  await expect(page.locator('#tool-daily .tool-card').first().locator('h4')).not.toHaveText(first!);
  await page.getByRole('button', { name: 'Wore it on this date', exact: true }).first().click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await page.getByLabel('Washed blue jeans is in laundry').check();
  await page.getByLabel('Black cargo trousers is in laundry').check();
  await expect(page.getByText('No pairing meets these constraints.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wore it on this date', exact: true })).toHaveCount(0);
  const form = page.locator('#plan-form');
  await form.locator('[name=date]').fill('2030-01-01');
  await form.getByRole('button', { name: 'Add outfit to calendar' }).click();
  await expect(page.locator('.tool-row strong')).toHaveText('2030-01-01');
  await form.getByRole('button', { name: 'Add outfit to calendar' }).click();
  await expect(page.locator('.tool-error')).toContainText('already has a plan');
  await tab(page, 'Wear diary'); await expect(page.locator('[data-entry]')).toHaveCount(1);
});
test('inspiration is an editable local palette matcher, not fabricated image understanding', async ({ page }) => {
  await open(page); await tab(page, 'Recreate a look');
  await page.locator('#reference-form input').setInputFiles(photo);
  await page.getByRole('button', { name: 'Extract local colour swatches' }).click();
  await expect(page.locator('.swatches span')).toHaveCount(5);
  await expect(page.getByText('Frequent colours across the whole image', { exact: false })).toBeVisible();
  await page.locator('#inspiration-form textarea').fill('Relaxed lilac with a blazer and boots');
  await page.getByRole('button', { name: 'Recreate with owned pieces' }).click();
  await expect(page.locator('#tool-inspiration .tool-callout')).toContainText('blazer, boots');
  await expect(page.locator('#tool-inspiration .tool-card').first()).toContainText('Lilac long sleeve');
  await page.getByRole('button', { name: 'Put this match on my board' }).first().click();
  await expect(page.locator('#board-top')).toHaveValue('lilac-tee');
});
test('packing reports shortfalls, saves exact snapshots and puts bounded days on the calendar', async ({ page }) => {
  await open(page); await tab(page, 'Travel capsule');
  await page.locator('#capsule-form [name=days]').fill('4');
  await page.getByRole('button', { name: 'Build my capsule', exact: true }).click();
  await expect(page.locator('.capsule-result h4').first()).toContainText('3 of 4 days covered');
  await expect(page.locator('.capsule-result')).toContainText('cannot be fully covered');
  await page.getByRole('button', { name: 'Save packing list', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open packing snapshot', exact: true })).toHaveCount(1);
  await expect(page.locator('#capsule-form [name=days]')).toHaveValue('4');
  await page.reload(); await page.getByRole('button', { name: 'Your tools', exact: true }).click();
  await expect(page.locator('#board-top')).toBeVisible(); await tab(page, 'Travel capsule');
  await page.getByRole('button', { name: 'Open packing snapshot', exact: true }).click();
  await expect(page.locator('.capsule-result h4').first()).toContainText('3 of 4 days covered');
  await page.locator('#capsule-calendar-form [name=date]').fill('2030-04-10');
  await page.getByRole('button', { name: 'Put these days on my calendar' }).click();
  await tab(page, 'Daily assistant');
  await expect(page.locator('#tool-daily .tool-row strong')).toHaveCount(3);
  await expect(page.locator('#tool-daily .tool-row strong').last()).toHaveText('2030-04-12');
});
test('buy-or-skip detects an owned near-duplicate and never adds a considered purchase to inventory', async ({ page }) => {
  await open(page); await tab(page, 'Buy or skip?');
  await page.getByRole('button', { name: 'Compare before buying', exact: true }).click();
  await expect(page.locator('#tool-purchase .tool-callout')).toContainText('Probably skip');
  await expect(page.locator('#tool-purchase .tool-callout')).toContainText('Cloud white long sleeve');
  await expect(page.locator('#tool-purchase .tool-card')).toHaveCount(2);
  await page.locator('.tabs [data-nav=studio]').click();
  await expect(page.locator('.garment-card')).toHaveCount(7);
});
test('private backup restores photos and records but invalid or remote-image backups never replace data', async ({ page }) => {
  await open(page);
  await page.locator('#board-form input').fill('Backed up board'); await page.locator('#board-form button').click();
  await page.getByText('Private backup, restore and storage limits', { exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download private tools backup' }).click();
  const download = await pending, filename = await download.path();
  if (!filename) throw new Error('Backup download missing.');
  const backup = JSON.parse(await readFile(filename, 'utf8'));
  expect(backup.data.boards[0].name).toBe('Backed up board');
  await page.getByRole('button', { name: 'Delete board', exact: true }).click();
  await page.getByText('Private backup, restore and storage limits', { exact: true }).click();
  await page.locator('#restore-form input[type=file]').setInputFiles({ name: 'private.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await page.locator('#restore-form input[type=checkbox]').check();
  await page.getByRole('button', { name: 'Restore private tools backup', exact: true }).click();
  await expect(page.getByText('Backed up board', { exact: true })).toBeVisible();
  await page.getByText('Private backup, restore and storage limits', { exact: true }).click();
  backup.data.photos.reference = 'https://remote.example/photo.png';
  await page.locator('#restore-form input[type=file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await page.locator('#restore-form input[type=checkbox]').check();
  await page.getByRole('button', { name: 'Restore private tools backup', exact: true }).click();
  await expect(page.locator('.tool-error')).toContainText('invalid');
  await expect(page.getByText('Backed up board', { exact: true })).toBeVisible();
});
test('unavailable private storage retains explicit unsaved operation without breaking legacy wardrobe', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Private storage blocked', 'SecurityError'); } }); });
  await open(page);
  await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
  await page.locator('#board-form button').click();
  await expect(page.locator('.tool-message')).toContainText('not saved');
  await page.locator('.tabs [data-nav=studio]').click(); await page.locator('#save-look').click();
  await expect(page.locator('#save-look')).toContainText('Outfit saved');
});
test('private writes fail visibly, SVG is rejected, and narrow tool views stay inside the viewport', async ({ page }) => {
  await open(page);
  await page.getByText('Use your actual garment photographs', { exact: true }).click();
  await page.locator('#garment-photo-form input[type=file]').setInputFiles({ name: 'not-a-photo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>') });
  await page.locator('#garment-photo-form button').click();
  await expect(page.locator('.tool-error')).toContainText('SVG');
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Private quota full', 'QuotaExceededError'); }; });
  await page.locator('#board-form button').click();
  await expect(page.locator('#tools-view .notice')).toContainText('Not saved');
  await page.setViewportSize({ width: 320, height: 640 });
  for (const name of ['Outfit board', 'Wear diary', 'Daily assistant', 'Recreate a look', 'Travel capsule', 'Buy or skip?']) {
    await tab(page, name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.locator('#tools-view').screenshot({ path: '.local/screenshots/practical-mobile.png' });
});

test('a stale second tab cannot overwrite the first tab private wardrobe', async ({ page, context }) => {
  await open(page);
  const other = await context.newPage(); await open(other);
  await page.locator('#board-form input').fill('First tab persisted');
  await page.locator('#board-form button').click();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await other.locator('#board-form input').fill('Second tab unsaved draft');
  await other.locator('#board-form button').click();
  await expect(other.locator('#tools-view .notice')).toContainText('Another tab changed');
  await other.reload(); await other.getByRole('button', { name: 'Your tools', exact: true }).click();
  await expect(other.getByText('First tab persisted', { exact: true })).toBeVisible();
  await expect(other.getByText('Second tab unsaved draft', { exact: true })).toHaveCount(0);
});

test('unreadable private data remains untouched by subsequent unsaved edits', async ({ page }) => {
  await open(page);
  await page.evaluate(async () => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const tx = db.transaction('private', 'readwrite'); tx.objectStore('private').put({ version: 999, marker: 'preserve me' }, 'wardrobe');
    await new Promise<void>((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error); }); db.close();
  });
  await page.reload(); await page.getByRole('button', { name: 'Your tools', exact: true }).click();
  await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
  await page.locator('#board-form button').click();
  await expect(page.locator('.tool-message')).toContainText('not saved');
  const stored = await page.evaluate(async () => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const tx = db.transaction('private', 'readonly'), read = tx.objectStore('private').get('wardrobe');
    const result: unknown = await new Promise((resolve, reject) => { read.onsuccess = () => resolve(read.result); read.onerror = () => reject(read.error); });
    db.close(); return result;
  });
  expect(stored).toEqual({ version: 999, marker: 'preserve me' });
});
