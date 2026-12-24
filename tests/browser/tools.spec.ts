import { wardrobeCounts } from '../wardrobe-counts';
import { expect, test } from '@playwright/test';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { initialLife } from '../../src/life';
import { wardrobe } from '../../src/wardrobe';
import { privateState, readStored, restoreLegacyOutfit, restorePrivate } from './private-fixtures';
import { bounds, click, enter, openTools, screen, select, setTheme, tool } from './viewport-helpers';

const photo = path.join(process.cwd(), 'public', 'editorial', 'garments', 'transparent', 'sand-tee.webp');

test('colour guide exposes contextual research, exact scores and keyboard-returning breakdowns in both themes', async ({ page, baseURL }) => {
  const externalRequests: string[] = [], origin = new URL(baseURL!).origin;
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) externalRequests.push(request.url());
  });
  await openTools(page);
  await page.locator('[data-tool=colour]').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#tool-colour')).toBeVisible();
  const context = page.locator('#colour-context');
  await screen(page, context); await context.focus(); await page.keyboard.press('End');
  await expect(context).toHaveValue('all'); await expect(context).toBeFocused();
  await expect(page.locator('#tool-colour [data-palette]')).toHaveCount(14);
  for (const theme of ['dark', 'light'] as const) {
    await setTheme(page, theme);
    const badge = page.locator('[data-palette=white-olive] button.fashion-score');
    await screen(page, badge); await badge.focus(); await page.keyboard.press('Enter');
    await expect(page.locator('#fashion-dialog')).toBeVisible();
    await expect(page.locator('#fashion-dialog')).toContainText('artwork is not created');
    await expect(page.locator('#fashion-dialog .score-components>div')).toHaveCount(5);
    await page.keyboard.press('Escape'); await expect(badge).toBeFocused(); await bounds(page);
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

test('automatic tools contain neither questionnaires nor repeated optional maintenance forms', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await openTools(page);
  await expect(page.locator('#tool-daily .tool-card')).toHaveCount(6);
  await expect(page.locator('#tool-daily')).toContainText('even before your first rating');
  for (const id of ['board', 'diary', 'daily', 'inspiration', 'capsule', 'purchase', 'colour']) {
    await tool(page, id);
    expect(await page.locator('.tool-content form').evaluateAll(forms => forms.map(form => form.id).sort()))
      .toEqual([]);
    await expect(page.locator('.tool-content input[type=date],.tool-content textarea,.tool-content input[type=number]')).toHaveCount(0);
    await expect(page.locator('.tool-content [data-laundry]')).toHaveCount(0);
  }
  await tool(page, 'purchase');
  await expect(page.locator('#tool-purchase')).toContainText('not evidence that you need to buy anything');
  await expect(page.locator('.automatic-stats')).toContainText(String(wardrobeCounts.groups));
  expect((await privateState(page)).diary).toEqual([]);
});

for (const width of [1440, 390]) {
  test(`photos and backup have exclusive Tools workspaces and retain unsubmitted drafts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 }); await openTools(page);
    await tool(page, 'photos');
    await expect(page.locator('[data-tool=photos]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tool-picker')).toHaveValue('photos');
    await expect(page.locator('#garment-photo-form')).toBeVisible();
    await expect(page.locator('#restore-form')).toHaveCount(0);
    await select(page, page.locator('#garment-photo-form select'), 'sand-tee');
    await page.locator('#garment-photo-form input').setInputFiles(photo);
    await bounds(page);
    await tool(page, 'backup');
    await expect(page.locator('[data-tool=backup]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tool-picker')).toHaveValue('backup');
    await expect(page.locator('#restore-form')).toBeVisible();
    await expect(page.locator('#garment-photo-form')).toHaveCount(0);
    await page.locator('#restore-form [name=backup]').setInputFiles({
      name: 'pending-backup.json', mimeType: 'application/json', buffer: Buffer.from('{}'),
    });
    await (await screen(page, page.locator('#restore-form [name=confirm]'))).check();
    await bounds(page);
    for (const id of ['daily', 'pairings', 'combinations', 'diary', 'board', 'inspiration', 'capsule', 'purchase', 'inventory', 'colour', 'spending']) {
      await tool(page, id);
      await expect(page.locator('#garment-photo-form,#restore-form')).toHaveCount(0);
    }
    await tool(page, 'photos');
    await expect(page.locator('#garment-photo-form select')).toHaveValue('sand-tee');
    expect(await page.locator('#garment-photo-form input').evaluate((input: HTMLInputElement) => input.files?.[0]?.name)).toBe('sand-tee.webp');
    await tool(page, 'backup');
    await expect(page.locator('#restore-form [name=confirm]')).toBeChecked();
    expect(await page.locator('#restore-form [name=backup]').evaluate((input: HTMLInputElement) => input.files?.[0]?.name)).toBe('pending-backup.json');
    expect((await privateState(page)).photos).toEqual({});
  });
}

test('rating a suggestion updates personal ordering and exclusion without changing AI scores or losing keyboard focus', async ({ page }) => {
  await openTools(page);
  const first = page.locator('.tool-results .tool-card').first();
  const key = (await first.getAttribute('data-outfit'))!;
  const score = await first.locator('.fashion-score').getAttribute('data-score');
  await click(page, first.locator('.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="1"]').check();
  await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await expect(page.locator('#personal-rating-dialog')).toBeHidden();
  await expect(page.locator('.tool-content')).toBeFocused();
  await expect(page.locator(`.tool-results [data-outfit="${key}"]`)).toHaveCount(0);
  await tool(page, 'inspiration');
  const rated = page.locator(`.tool-card[data-outfit="${key}"]`);
  await expect(rated).toContainText('Excluded from automatic suggestions');
  await expect(rated.locator('.fashion-score')).toHaveAttribute('data-score', score!);
  await click(page, rated.locator('.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="5"]').check();
  await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await expect(page.locator('#personal-rating-dialog')).toBeHidden();
  await expect(rated.locator('.personal-rating')).toBeFocused();
  expect(await rated.locator('.personal-rating').evaluate(button => (button as HTMLButtonElement).tabIndex)).toBe(0);
  await tool(page, 'daily');
  await expect(page.locator('.tool-card').first()).toHaveAttribute('data-outfit', key);
  await expect(page.locator('.tool-card').first().locator('.personal-rating')).toContainText('5/5');
  await expect(page.locator('.tool-card').first().locator('.fashion-score')).toHaveAttribute('data-score', score!);
  await tool(page, 'pairings');
  const pairing = page.locator('#recommendation .personal-rating');
  const pairingKey = await pairing.getAttribute('data-personal-rating');
  await click(page, pairing);
  await page.locator('#personal-rating-dialog input[value="1"]').check();
  await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await expect(page.locator('#personal-rating-dialog')).toBeHidden();
  await expect(pairing).not.toHaveAttribute('data-personal-rating', pairingKey!);
  await expect(page.locator('#stylist-pages')).toBeFocused();
});

test('rotation is generated without creating diary, calendar or issued-pick records', async ({ page }) => {
  await openTools(page);
  const before = await privateState(page);
  await tool(page, 'diary');
  await expect(page.locator('#tool-diary')).toContainText('not a wear diary');
  await expect(page.locator('#tool-diary .tool-card')).toHaveCount(7);
  const identities = await page.locator('#tool-diary .tool-card').evaluateAll(cards => cards.map(card => card.getAttribute('data-outfit')));
  expect(new Set(identities).size).toBe(7);
  await expect(page.locator('#tool-diary')).toContainText('not a record of what you wore');
  await tool(page, 'daily'); await tool(page, 'diary');
  expect(await privateState(page)).toEqual(before);
});

test('current photographic board includes every owned layer without naming or saving a board', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'light-olive' },
    saved: [], theme: 'light',
  })));
  await openTools(page); await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece]')).toHaveCount(3);
  await expect(page.locator('.automatic-board [data-board-piece=olive-half-sleeve] img')).toHaveAttribute('src', /garments\/outlined\/olive-half-sleeve\.webp/);
  await expect(page.locator('.automatic-board .board-piece-role')).toHaveText(['Inner', 'Outer', 'Trousers']);
  await expect(page.locator('#board-form')).toHaveCount(0);
  await bounds(page);
});

test('small wardrobe is ready without trip answers and never claims travel or laundry coverage', async ({ page }) => {
  await openTools(page); await tool(page, 'capsule');
  const pieces = await page.locator('.automatic-piece-list li').count();
  expect(pieces).toBeGreaterThanOrEqual(2); expect(pieces).toBeLessThanOrEqual(4);
  expect(await page.locator('#tool-capsule .tool-card').count()).toBeGreaterThan(0);
  await expect(page.locator('#tool-capsule')).toContainText('not a claim about weather, trip coverage');
  expect((await privateState(page)).capsules).toEqual([]);
});

test('legacy diary, blocks, laundry and plans survive but cannot suppress current rating-only suggestions', async ({ page }) => {
  await openTools(page);
  await restoreLegacyOutfit(page, { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'white' }, '<img src=x onerror=alert(1)> Historical note');
  const data = await privateState(page);
  data.laundry = wardrobe.map(garment => garment.id);
  data.blocked = ['sand-tee--black-cargos', 'white-tee--blue-jeans'];
  data.skipped = [{ date: '2020-01-01', key: 'sand-tee--black-cargos' }];
  await restorePrivate(page, data);
  const before = await privateState(page);
  for (const id of ['daily', 'diary', 'capsule']) {
    await tool(page, id); expect(await page.locator(`#tool-${id} .tool-card`).count()).toBeGreaterThan(0);
    await expect(page.locator('.tool-content [onerror]')).toHaveCount(0);
  }
  await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
  await expect(page.locator('#random-result .personal-rating')).toHaveCount(1);
  const after = await privateState(page);
  for (const name of ['diary', 'boards', 'plans', 'laundry', 'blocked', 'skipped', 'capsules', 'photos'] as const) expect(after[name]).toEqual(before[name]);
});

test('actual garment-photo overrides persist across the automatic tools, Collection and all-outfit boards', async ({ page }) => {
  await openTools(page); await tool(page, 'photos');
  await select(page, page.locator('#garment-photo-form select'), 'sand-tee');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles(photo);
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toHaveText('Garment photo kept in this browser.');
  await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.reload(); await enter(page); await page.locator('[data-nav=tools]').click(); await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.locator('.topbar [data-nav=studio]').click();
  await expect(page.locator('[data-garment=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('sand-tee');
  await expect(page.locator('#board-grid [data-board-piece=sand-tee] img').first()).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.locator('#board-grid [data-open-board]').first().click();
  await expect(page.locator('#board-detail [data-board-piece=sand-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
});

test('photo workspace clears submitted files and refreshes local-photo removal controls', async ({ page }) => {
  await openTools(page); await tool(page, 'photos');
  await select(page, page.locator('#garment-photo-form select'), 'sand-tee');
  await page.locator('#garment-photo-form input').setInputFiles(photo);
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toContainText('kept in this browser');
  await expect(page.locator('#garment-photo-form input')).toHaveValue('');
  await expect(page.locator('#garment-photo-form button')).toBeEnabled();
  const remove = page.locator('[data-action=remove-photo][data-id="garment:sand-tee"]');
  await click(page, remove);
  await expect(page.locator('.tool-message')).toContainText('removed');
  await expect(remove).toHaveCount(0);
  expect((await privateState(page)).photos['garment:sand-tee']).toBeUndefined();
  await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece=sand-tee] img')).not.toHaveAttribute('src', /^data:/);
});

test('late image loads retain native scroll and focus, and paging returns focus to a usable control', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 }); await openTools(page);
  const button = page.getByRole('button', { name: 'More looks', exact: true });
  await screen(page, button); await button.focus();
  const result = await page.locator('.tool-content').evaluate(host => {
    const before = host.scrollTop, focus = document.activeElement;
    const image = document.createElement('img'); image.hidden = true; host.append(image);
    image.dispatchEvent(new Event('load')); image.remove();
    return { before, after: host.scrollTop, focusRetained: document.activeElement === focus };
  });
  expect(result.before).toBeGreaterThan(0); expect(result.after).toBe(result.before); expect(result.focusRetained).toBe(true);
  await page.evaluate(() => {
    const disabled = Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, 'disabled')!;
    Object.defineProperty(HTMLButtonElement.prototype, 'disabled', {
      ...disabled,
      set(this: HTMLButtonElement, value: boolean) {
        const focused = document.activeElement === this;
        disabled.set!.call(this, value);
        if (value && focused) this.blur();
      },
    });
  });
  await page.keyboard.press('Enter');
  await expect(page.locator('.tool-pages')).toContainText('Page 2');
  await expect(page.getByRole('button', { name: 'More looks', exact: true })).toBeFocused();
  expect(await page.locator('.tool-content').evaluate(host => host.scrollTop)).toBe(0);
  await bounds(page);
  await page.evaluate(() => {
    document.addEventListener('click', () => document.querySelector<HTMLElement>('.topbar [data-nav=studio]')!.focus(), { once: true });
  });
  await page.keyboard.press('Enter');
  await expect(page.locator('.tool-pages')).toContainText('Page 3');
  await expect(page.locator('.topbar [data-nav=studio]')).toBeFocused();
});

test('backups preserve legacy records and reject remote-image replacement without changing existing data', async ({ page }) => {
  await openTools(page);
  await restoreLegacyOutfit(page, { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' }, 'Retained history');
  const before = await privateState(page);
  await tool(page, 'backup');
  const pending = page.waitForEvent('download');
  await click(page, page.getByRole('button', { name: 'Download private tools backup', exact: true, includeHidden: true }));
  const filename = await (await pending).path(); if (!filename) throw new Error('No backup download.');
  const backup = JSON.parse(await readFile(filename, 'utf8'));
  expect(backup.data).toEqual(before);
  backup.data.photos.reference = 'https://remote.example/photo.png';
  await (await screen(page, page.locator('#restore-form input[type=file]'))).setInputFiles({
    name: 'invalid-private.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
  await (await screen(page, page.locator('#restore-form input[type=checkbox]'))).check();
  await click(page, page.getByRole('button', { name: 'Restore private tools backup', exact: true }));
  await expect(page.locator('.tool-error')).toContainText('invalid');
  expect(await privateState(page)).toEqual(before);
});

test('unreadable private storage pauses personalised tools without breaking the separate Saved collection', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Blocked', 'SecurityError'); } }); });
  await openTools(page);
  await expect(page.locator('#tools-view .notice')).toContainText('Existing data was not replaced');
  await expect(page.locator('#tool-daily')).toContainText('suggestions are paused');
  await expect(page.locator('#tool-daily .tool-card')).toHaveCount(0);
  await tool(page, 'backup');
  await expect(page.locator('#restore-form')).toBeVisible();
  await expect(page.locator('#garment-photo-form')).toHaveCount(0);
  await page.locator('.tabs [data-nav=studio]').click(); await click(page, page.locator('#save-look'));
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
});

test('SVG garment input is rejected and photo quota failures remain visibly unsaved', async ({ page }) => {
  await openTools(page); await tool(page, 'photos');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles({
    name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  });
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-error')).toContainText('SVG');
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError'); }; });
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles(photo);
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('#tools-view .notice')).toContainText('Not saved');
  await expect(page.locator('#tools-view .notice')).toContainText('this visit only');
});

test('a stale second tab cannot overwrite a committed first-tab garment photo', async ({ page, context }) => {
  await openTools(page); const other = await context.newPage(); await openTools(other);
  for (const target of [page, other]) {
    await tool(target, 'photos');
    await (await screen(target, target.locator('#garment-photo-form input'))).setInputFiles(photo);
  }
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toContainText('in this browser');
  const before = await privateState(page);
  await click(other, other.locator('#garment-photo-form button'));
  await expect(other.locator('#tools-view .notice')).toContainText('Another tab changed');
  expect(await privateState(page)).toEqual(before);
});

test('optional photo requirements and backup navigation retain keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 }); await openTools(page);
  await tool(page, 'photos');
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('#garment-photo-form input')).toBeFocused();
  await expect(page.locator('.tool-message')).toBeHidden();
  await page.locator('.tool-picker [data-open-backup]').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#backup-heading')).toBeFocused();
  await expect(page.locator('#restore-form')).toBeVisible(); await bounds(page);
});

test('corrupt private state is not replaced by a visit-only photo change', async ({ page }) => {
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
  await tool(page, 'photos');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles(photo);
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toContainText('not saved');
  expect(await readStored(page)).toEqual({ version: 999, marker: 'preserve me' });
});

test('all-disliked inventories show no fabricated substitute and ratings remain recoverable', async ({ page }) => {
  await openTools(page);
  const data = initialLife();
  const { outfitCombinations, outfitKey } = await import('../../src/wardrobe');
  data.ratings = Object.fromEntries(outfitCombinations().map(look => [outfitKey(look), 1]));
  await restorePrivate(page, data);
  for (const id of ['daily', 'diary', 'capsule', 'purchase']) {
    await tool(page, id); await expect(page.locator(`#tool-${id} .tool-card`)).toHaveCount(0);
    await expect(page.locator(`#tool-${id}`)).toContainText('nothing excluded is silently substituted');
  }
  await tool(page, 'inspiration');
  expect(await page.locator('.tool-card .personal-rating').count()).toBeGreaterThan(0);
});

for (const size of [{ width: 320, height: 640 }, { width: 844, height: 390 }]) {
  test(`every automatic tool remains keyboard scrollable at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size); await openTools(page);
    for (const id of ['board', 'diary', 'daily', 'inspiration', 'capsule', 'purchase', 'colour']) {
      await tool(page, id); const workspace = page.locator(`#tool-${id}`);
      await expect(workspace).toHaveAttribute('tabindex', '0');
      await bounds(page); await workspace.focus(); await page.keyboard.press('End');
      await expect.poll(() => workspace.evaluate(element => element.scrollTop)).toBeGreaterThan(0); await bounds(page);
    }
    await page.mouse.wheel(200, 800); expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
  });
}
