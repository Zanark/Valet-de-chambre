import { expect, type Page } from '@playwright/test';
import { initialLife, validateLife, type LifeState } from '../../src/life';
import type { Outfit } from '../../src/wardrobe';
import { click, screen, tool } from './viewport-helpers';

export async function readStored(page: Page): Promise<unknown> {
  return page.evaluate(async () => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const read = db.transaction('private', 'readonly').objectStore('private').get('wardrobe');
    const value = await new Promise<unknown>((resolve, reject) => {
      read.onsuccess = () => resolve(read.result); read.onerror = () => reject(read.error);
    });
    db.close(); return value;
  });
}
export async function privateState(page: Page): Promise<LifeState> {
  return validateLife((await readStored(page)) ?? initialLife());
}
export async function restorePrivate(page: Page, data: LifeState): Promise<void> {
  const revision = (await privateState(page)).revision;
  const previous = await page.locator('[data-tool][aria-pressed=true]').getAttribute('data-tool');
  await tool(page, 'backup');
  await (await screen(page, page.locator('#restore-form [name=backup]'))).setInputFiles({
    name: 'legacy-private-fixture.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'valet-private-tools', version: 1, data: validateLife(data) })),
  });
  await (await screen(page, page.locator('#restore-form [name=confirm]'))).check();
  await click(page, page.getByRole('button', { name: 'Restore private tools backup', exact: true }));
  await expect.poll(async () => (await privateState(page)).revision).toBe(revision + 1);
  await expect(page.locator('.tool-message')).toContainText('restored');
  if (previous && previous !== 'backup') await tool(page, previous);
}
export async function restoreLegacyOutfit(page: Page, look: Outfit, note: string): Promise<void> {
  const data = await privateState(page);
  data.diary = [{ ...look, id: 'legacy-wear', date: '2020-01-01', occasion: 'Historical fixture', note, verdict: 'again', favorite: true }];
  data.boards = [{ ...look, id: 'legacy-board', name: 'Historical fixture', positions: [50, 25, 50, 75] }];
  data.plans = [{ ...look, date: '2030-01-01', note }];
  await restorePrivate(page, data);
}
