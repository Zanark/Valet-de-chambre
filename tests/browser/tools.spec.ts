import { expect, test } from '@playwright/test';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { bounds, click, enter, fill, openTools, screen, select, setTheme, tool } from './viewport-helpers';

const photo = path.join(process.cwd(), 'public', 'editorial', 'lilac-tee.webp');

test('colour guide exposes contextual research, exact scores and keyboard-returning breakdowns in both themes', async ({ page, baseURL }) => {
  const externalRequests: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) externalRequests.push(request.url());
  });
  await openTools(page);
  await page.locator('[data-tool=colour]').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#tool-colour')).toBeVisible();
  const context = page.locator('#colour-context');
  await screen(page, context); await context.focus(); await page.keyboard.press('End');
  await expect(context).toHaveValue('all');
  await expect(context).toBeFocused();
  await expect(page.locator('#tool-colour [data-palette]')).toHaveCount(14);
  for (const theme of ['dark', 'light'] as const) {
    await setTheme(page, theme);
    const badge = page.locator('[data-palette=white-olive] button.fashion-score');
    await screen(page, badge); await badge.focus(); await page.keyboard.press('Enter');
    await expect(page.locator('#fashion-dialog')).toBeVisible();
    await expect(page.locator('#fashion-dialog')).toContainText('artwork is not created');
    await expect(page.locator('#fashion-dialog .score-components>div')).toHaveCount(5);
    await page.keyboard.press('Escape');
    await expect(badge).toBeFocused();
    await bounds(page);
  }
  await expect(page.locator('#tool-colour')).toContainText('not a claim that the hues cannot coexist');
  await expect(page.locator('#tool-colour')).toContainText('Indexed extract reviewed; direct page returned403');
  await expect(page.locator('#tool-colour a[href^="https:"]').first()).toHaveAttribute('rel', 'noopener noreferrer');
  await screen(page, context); await context.focus(); await context.selectOption('formal');
  await expect(context).toBeFocused();
  await expect(page.locator('[data-palette=brown-blue-tailored]')).toHaveCount(1);
  await expect(page.locator('[data-palette=white-black]')).toHaveCount(0);
  await expect(page.locator('[data-palette=brown-blue-tailored] .fashion-score')).toHaveCount(0);
  expect(externalRequests).toEqual([]);
});

test('restricted white-over-lilac layering clears when a diary bottom or calendar top becomes incompatible', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
      outfit: { topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' },
      saved: [], theme: 'light',
    }));
  });
  await openTools(page); await tool(page, 'diary');
  await expect(page.locator('#diary-form [name=shortSleeveColor]')).toHaveValue('cloud-white');
  await select(page, page.locator('#diary-form [name=bottomId]'), 'black-cargos');
  await expect(page.locator('#diary-form [name=layered]')).toHaveValue('');
  await expect(page.locator('#diary-form [name=shortSleeveColor]')).toHaveValue('');
  await fill(page, page.locator('#diary-form [name=date]'), '2020-01-01');
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await tool(page, 'daily');
  await expect(page.locator('#plan-form [name=shortSleeveColor]')).toHaveValue('cloud-white');
  await select(page, page.locator('#plan-form [name=topId]'), 'white-tee');
  await expect(page.locator('#plan-form [name=layered]')).toHaveValue('');
  await expect(page.locator('#plan-form [name=shortSleeveColor]')).toHaveValue('');
  await fill(page, page.locator('#plan-form [name=date]'), '2030-01-01');
  await click(page, page.getByRole('button', { name: 'Add outfit to calendar', includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
});

test('unconfirmed layered references survive boards, diary edits and calendar reloads without colour choices', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('valet-wardrobe-v1')) localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
      outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'white' }, saved: [], theme: 'light',
    }));
  });
  await page.goto('./'); await enter(page);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'unconfirmed');
  await page.locator('[data-nav=tools]').click();
  await fill(page, page.locator('#board-form input'), 'Unconfirmed layered study');
  await click(page, page.locator('#board-form button'));
  await expect(page.locator('[data-action=load-board]').locator('../..')).toContainText('historical unconfirmed colour study');
  await expect(page.locator('[data-action=load-board]').locator('../..').locator('.fashion-score')).toHaveAttribute('data-score-basis', 'reference');
  await tool(page, 'diary');
  await expect(page.locator('#diary-form select[name=shortSleeveColor]')).toHaveCount(0);
  await fill(page, page.locator('#diary-form [name=date]'), '2020-01-01');
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await expect(page.locator('[data-entry]')).toHaveCount(1);
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }).first());
  await expect(page.locator('#diary-form [name=layered]')).toHaveValue('true');
  await fill(page, page.locator('#diary-form textarea'), 'Still two tops.');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
  await tool(page, 'daily');
  await fill(page, page.locator('#plan-form [name=date]'), '2030-01-01');
  await expect(page.locator('#plan-form select[name=shortSleeveColor]')).toHaveCount(0);
  await click(page, page.locator('#plan-form button'));
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click();
  await click(page, page.getByRole('button', { name: 'Open board', exact: true, includeHidden: true }));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /combinations\/layered\/grey-ribbed--black-cargos--white/);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'layered');
  await tool(page, 'diary');
  await expect(page.locator('[data-entry] h4')).toContainText(['historical unconfirmed colour study']);
  await expect(page.locator('[data-entry] .fashion-score')).toHaveAttribute('data-score-basis', 'reference');
  await expect(page.getByText('Still two tops.', { exact: true })).toHaveCount(1);
  await tool(page, 'daily');
  await expect(page.locator('[data-action=delete-plan]').locator('../..')).toContainText('historical unconfirmed colour study');
  await expect(page.locator('[data-action=delete-plan]').locator('..').locator('.fashion-score')).toHaveAttribute('data-score-basis', 'reference');
});

test('board arrangement, comparisons and actual garment photos persist across paginated screens', async ({ page }) => {
  await openTools(page);
  const piece = page.locator('[data-piece="0"]');
  await expect(piece.locator('img')).toHaveAttribute('src', /\/editorial\/garments\/transparent\/sand-tee\.webp\?v=[a-f0-9]{12}$/);
  await (await screen(page, piece)).focus(); await page.keyboard.press('ArrowRight');
  await expect(piece).toHaveAttribute('style', /left: 53%/);
  await fill(page, page.locator('#board-form input'), 'A private <board>');
  await click(page, page.locator('#board-form button'));
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await select(page, page.locator('#compare-top'), 'red-tee');
  await click(page, page.getByRole('button', { name: 'Use the alternative', exact: true, includeHidden: true }));
  await expect(page.locator('#board-top')).toHaveValue('red-tee');
  await click(page, page.getByRole('button', { name: 'Open board', exact: true, includeHidden: true }));
  await expect(page.locator('#board-top')).toHaveValue('sand-tee');
  await select(page, page.locator('#garment-photo-form select'), 'sand-tee');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles(photo);
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click();
  await expect(page.locator('[data-piece="0"] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await click(page, page.getByRole('button', { name: 'Open board', exact: true, includeHidden: true }));
  await expect(page.locator('[data-piece="0"]')).toHaveAttribute('style', /left:53%/);
  await bounds(page);
  await page.locator('.topbar [data-nav=studio]').click();
  await expect(page.locator('[data-garment=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('sand-tee');
  await expect(page.locator('#board-grid [data-board-piece=sand-tee] img').first()).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.locator('#board-grid [data-open-board]').first().click();
  await expect(page.locator('#board-detail [data-board-piece=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
});

test('a late image layout does not return to a focused field on a hidden tool screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openTools(page); await tool(page, 'diary');
  const result = await page.evaluate(() => {
    const source = document.querySelector<HTMLInputElement>('#diary-form [name=date]')!;
    const target = [...document.querySelectorAll<HTMLButtonElement>('#diary-form button')]
      .find(button => button.textContent === 'Log this wear')!;
    const navigation = document.querySelector<HTMLSelectElement>('#tools-view .screen-pager select')!;
    const sourcePage = source.closest<HTMLElement>('[data-screen]')!.dataset.screen!;
    const targetPage = target.closest<HTMLElement>('[data-screen]')!.dataset.screen!;
    navigation.value = sourcePage;
    navigation.dispatchEvent(new Event('change', { bubbles: true }));
    source.focus();
    navigation.value = targetPage;
    navigation.dispatchEvent(new Event('change', { bubbles: true }));
    const before = target.checkVisibility();
    const hiddenFocus = document.activeElement === source && !source.checkVisibility();
    const image = document.createElement('img');
    image.hidden = true;
    document.querySelector('.tool-content')!.append(image);
    image.dispatchEvent(new Event('load'));
    image.remove();
    return { sourcePage, targetPage, before, hiddenFocus, after: target.checkVisibility() };
  });
  expect(result.sourcePage).not.toBe(result.targetPage);
  expect(result.before).toBe(true);
  expect(result.hiddenFocus).toBe(true);
  expect(result.after).toBe(true);
  await bounds(page);
});

test('diary forms retain fields across screens, escape notes, edit favourites and compare actual photos', async ({ page }) => {
  await openTools(page); await tool(page, 'diary');
  for (const date of ['2020-01-01', '2020-01-02']) {
    await fill(page, page.locator('#diary-form [name=date]'), date);
    await fill(page, page.locator('#diary-form [name=occasion]'), `Actual wear ${date}`);
    await fill(page, page.locator('#diary-form textarea'), '<img src=x onerror=alert(1)> Nice contrast.');
    await (await screen(page, page.locator('#diary-form input[type=file]'))).setInputFiles(photo);
    await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
    await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  }
  await expect(page.locator('[data-entry]')).toHaveCount(2);
  await expect(page.locator('.user-note img')).toHaveCount(0);
  await click(page, page.getByRole('button', { name: 'Favourite', exact: true, includeHidden: true }).first());
  await (await screen(page, page.getByLabel('Favourites only'))).check();
  await expect(page.locator('[data-entry]')).toHaveCount(1);
  await (await screen(page, page.getByLabel('Favourites only'))).uncheck();
  const options = await page.locator('#compare-entry-0 option').evaluateAll(nodes => nodes.map(n => (n as HTMLOptionElement).value).filter(Boolean));
  await select(page, page.locator('#compare-entry-0'), options[0]);
  await select(page, page.locator('#compare-entry-1'), options[1]);
  await expect(page.locator('.actual-comparison img')).toHaveCount(2);
  await click(page, page.getByRole('button', { name: 'Edit entry', exact: true, includeHidden: true }).first());
  await fill(page, page.locator('#diary-form textarea'), 'Updated actual-wear note.');
  await click(page, page.getByRole('button', { name: 'Update wear entry', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click(); await tool(page, 'diary');
  await expect(page.getByText('Updated actual-wear note.', { exact: true })).toHaveCount(1);
  await expect(page.locator('[data-entry] .wear-photo')).toHaveCount(2);
});

test('long unbroken diary notes and photographed comparisons remain fully reachable without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openTools(page); await tool(page, 'diary');
  const note = 'x'.repeat(1199) + 'z';
  await fill(page, page.locator('#diary-form textarea'), note);
  await (await screen(page, page.locator('#diary-form input[type=file]'))).setInputFiles(photo);
  await click(page, page.getByRole('button', { name: 'Log this wear', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  const id = await page.locator('[data-entry]').getAttribute('data-entry');
  await select(page, page.locator('#compare-entry-0'), id!);
  await select(page, page.locator('#compare-entry-1'), id!);
  expect((await page.locator('[data-entry] .user-note').allTextContents()).join('').replaceAll(' ', '')).toBe(note);
  for (const size of [{ width: 320, height: 640 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(size);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await screen(page, page.locator('#compare-entry-0'));
    await page.locator('.actual-comparison img').evaluateAll(images => Promise.all(images.map(image => (image as HTMLImageElement).decode())));
    await bounds(page);
    const navigation = page.locator('#tools-view .screen-pager select');
    const count = await navigation.locator('option').count();
    for (let index = 0; index < count; index++) { await navigation.selectOption(String(index)); await bounds(page); }
  }
});

test('daily exclusions, weather limits and calendar collisions survive the new presentation', async ({ page }) => {
  await openTools(page); await tool(page, 'daily');
  await select(page, page.locator('#daily-form [name=weather]'), 'hot');
  await click(page, page.getByRole('button', { name: 'Find my daily outfit', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-callout')).toContainText('long-sleeved');
  const first = await page.locator('.tool-card h4').first().textContent();
  await click(page, page.getByRole('button', { name: 'Not today', exact: true, includeHidden: true }).first());
  await expect(page.locator('.tool-card h4').first()).not.toHaveText(first!);
  await click(page, page.getByRole('button', { name: 'Wore it on this date', exact: true, includeHidden: true }).first());
  await (await screen(page, page.getByLabel('Washed blue jeans is in laundry'))).check();
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await (await screen(page, page.getByLabel('Black cargo trousers is in laundry'))).check();
  await expect(page.getByText('No pairing meets these constraints.', { exact: false })).toHaveCount(1);
  await fill(page, page.locator('#plan-form [name=date]'), '2030-01-01');
  await click(page, page.getByRole('button', { name: 'Add outfit to calendar', includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await click(page, page.getByRole('button', { name: 'Add outfit to calendar', includeHidden: true }));
  await expect(page.locator('.tool-error')).toContainText('already has a plan');
  await tool(page, 'diary'); await expect(page.locator('[data-entry]')).toHaveCount(1);
});

test('local inspiration swatches and manual missing-item matches remain available', async ({ page }) => {
  await openTools(page); await tool(page, 'inspiration');
  await (await screen(page, page.locator('#reference-form input'))).setInputFiles(photo);
  await click(page, page.getByRole('button', { name: 'Extract local colour swatches', includeHidden: true }));
  await expect(page.locator('.swatches span')).toHaveCount(5);
  await fill(page, page.locator('#inspiration-form textarea'), 'Lilac with a blazer and boots');
  await click(page, page.getByRole('button', { name: 'Recreate with owned pieces', includeHidden: true }));
  await expect(page.locator('.tool-callout')).toContainText('blazer, boots');
  await click(page, page.getByRole('button', { name: 'Put this match on my board', includeHidden: true }).first());
  await expect(page.locator('#board-top')).toHaveValue('lilac-tee');
});

test('capsules keep exact shortfalls, form drafts, saved snapshots and calendar dates', async ({ page }) => {
  await openTools(page); await tool(page, 'capsule');
  await fill(page, page.locator('#capsule-form [name=days]'), '4');
  await click(page, page.getByRole('button', { name: 'Build my capsule', exact: true, includeHidden: true }));
  await expect(page.locator('.capsule-result h4').first()).toContainText('3 of 4 days covered');
  await expect(page.locator('#capsule-form [name=days]')).toHaveValue('4');
  await click(page, page.getByRole('button', { name: 'Save packing list', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  await fill(page, page.locator('#capsule-calendar-form [name=date]'), '2030-04-10');
  await click(page, page.getByRole('button', { name: 'Put these days on my calendar', includeHidden: true }));
  await expect(page.locator('.tool-message')).toHaveText('Changes kept in this browser.');
  await tool(page, 'daily'); await expect(page.locator('.tool-row>strong')).toHaveCount(3);
  await expect(page.locator('.tool-row>strong').last()).toHaveText('2030-04-12');
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click(); await tool(page, 'capsule');
  await click(page, page.getByRole('button', { name: 'Open packing snapshot', exact: true, includeHidden: true }));
  await expect(page.locator('.capsule-result h4').first()).toContainText('3 of 4 days covered');
});

test('purchase comparison remains conditional and does not invent owned garments', async ({ page }) => {
  await openTools(page); await tool(page, 'purchase');
  await click(page, page.getByRole('button', { name: 'Compare before buying', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-callout')).toContainText('Probably skip');
  await expect(page.locator('.tool-callout')).toContainText('Cloud white long sleeve');
  await expect(page.locator('.tool-card')).toHaveCount(5);
  await page.locator('.tabs [data-nav=studio]').click(); await expect(page.locator('.garment-card')).toHaveCount(15);
});

test('backup screens restore valid private records and reject remote-image replacement', async ({ page }) => {
  await openTools(page); await fill(page, page.locator('#board-form input'), 'Backed up board');
  await click(page, page.locator('#board-form button')); await expect(page.locator('.tool-message')).toContainText('in this browser');
  const pending = page.waitForEvent('download');
  await click(page, page.getByRole('button', { name: 'Download private tools backup', includeHidden: true }));
  const filename = await (await pending).path(); if (!filename) throw new Error('No backup download.');
  const backup = JSON.parse(await readFile(filename, 'utf8'));
  expect(backup.data.boards[0].name).toBe('Backed up board');
  await click(page, page.getByRole('button', { name: 'Delete board', exact: true, includeHidden: true }));
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  for (const valid of [true, false]) {
    if (!valid) backup.data.photos.reference = 'https://remote.example/photo.png';
    await (await screen(page, page.locator('#restore-form input[type=file]'))).setInputFiles({
      name: 'private.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
    });
    await (await screen(page, page.locator('#restore-form input[type=checkbox]'))).check();
    await click(page, page.getByRole('button', { name: 'Restore private tools backup', exact: true, includeHidden: true }));
    if (valid) await expect(page.locator('.tool-message')).toContainText('restored');
    else await expect(page.locator('.tool-error')).toContainText('invalid');
    await expect(page.getByText('Backed up board', { exact: true })).toHaveCount(1);
  }
});

test('unavailable storage and write failures are explicit, not disguised as persistence', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Blocked', 'SecurityError'); } }); });
  await openTools(page); await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
  await click(page, page.locator('#board-form button')); await expect(page.locator('.tool-message')).toContainText('not saved');
  await page.locator('.tabs [data-nav=studio]').click(); await page.locator('#save-look').click();
  await expect(page.locator('#save-look')).toContainText('Outfit saved');
});

test('SVG input is rejected and private quota failure leaves an explicit unsaved warning', async ({ page }) => {
  await openTools(page);
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles({
    name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  });
  await click(page, page.locator('#garment-photo-form button')); await expect(page.locator('.tool-error')).toContainText('SVG');
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError'); }; });
  await click(page, page.locator('#board-form button')); await expect(page.locator('#tools-view .notice')).toContainText('Not saved');
});

test('a stale second tab cannot overwrite a committed first-tab board', async ({ page, context }) => {
  await openTools(page); const other = await context.newPage(); await openTools(other);
  await fill(page, page.locator('#board-form input'), 'First tab persisted');
  await click(page, page.locator('#board-form button')); await expect(page.locator('.tool-message')).toContainText('in this browser');
  await fill(other, other.locator('#board-form input'), 'Second tab draft');
  await click(other, other.locator('#board-form button')); await expect(other.locator('#tools-view .notice')).toContainText('Another tab changed');
});

test('required fields reveal their screen and next-screen keyboard focus is retained', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 }); await openTools(page);
  await fill(page, page.locator('#board-form input'), '');
  await click(page, page.locator('#board-form button'));
  await expect(page.locator('#board-form input')).toBeFocused();
  await expect(page.locator('.tool-message')).toBeHidden();
  const next = page.locator('#tools-view .screen-pager [data-page-step="1"]');
  await next.focus(); await page.keyboard.press('Enter');
  await expect(next).toBeFocused(); await bounds(page);
});

test('corrupt private state is not replaced by an unsaved paginated edit', async ({ page }) => {
  await openTools(page);
  await page.evaluate(async () => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const tx = db.transaction('private', 'readwrite'); tx.objectStore('private').put({ version: 999, marker: 'preserve me' }, 'wardrobe');
    await new Promise<void>((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error); }); db.close();
  });
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click();
  await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
  await click(page, page.locator('#board-form button')); await expect(page.locator('.tool-message')).toContainText('not saved');
  const stored = await page.evaluate(async () => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const read = db.transaction('private', 'readonly').objectStore('private').get('wardrobe');
    const value = await new Promise<unknown>((resolve, reject) => { read.onsuccess = () => resolve(read.result); read.onerror = () => reject(read.error); });
    db.close(); return value;
  });
  expect(stored).toEqual({ version: 999, marker: 'preserve me' });
});

for (const size of [{ width: 320, height: 640 }, { width: 844, height: 390 }]) {
  test(`every tool screen remains reachable without scrolling at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size); await openTools(page);
    for (const id of ['board', 'diary', 'daily', 'inspiration', 'capsule', 'purchase', 'colour']) {
      await tool(page, id);
      await expect.poll(() => page.locator('#tools-view .screen-pager option').count()).toBeGreaterThan(0);
      const count = await page.locator('#tools-view .screen-pager option').count();
      for (let index = 0; index < count; index++) {
        await page.locator('#tools-view .screen-pager select').selectOption(String(index));
        await bounds(page);
      }
    }
    await page.mouse.wheel(200, 800); expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
  });
}
