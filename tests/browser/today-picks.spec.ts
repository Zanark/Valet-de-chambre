import { expect, test, type Page } from '@playwright/test';
import { initialLife, type LifeState } from '../../src/life';
import { outfitCombinations, outfitKey } from '../../src/wardrobe';
import { enter } from './viewport-helpers';

async function seedPrivateWardrobe(page: Page, state: LifeState): Promise<void> {
  await page.goto('./'); await enter(page);
  await expect(page.locator('#random-pick')).toBeEnabled();
  await page.evaluate(data => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, tx = db.transaction('private', 'readwrite');
      tx.objectStore('private').put(data, 'wardrobe');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }), state);
  await page.reload(); await enter(page);
  await expect(page.locator('#random-pick')).toBeEnabled();
}

function excludedWardrobe(): LifeState {
  const state = initialLife();
  state.ratings = Object.fromEntries(outfitCombinations().map(look => [outfitKey(look), 1]));
  return state;
}

test('unrated and 3-5-star looks survive reload, avoid recent days and label unavoidable repeats', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-18T12:00:00Z'));
  await page.addInitScript(() => { Math.random = () => 0; });
  const state = excludedWardrobe();
  const keys = ['white-tee--black-cargos', 'brown-waffle--blue-jeans--untucked',
    'olive-half-sleeve--black-cargos', 'white-tee--black-cargos--light-olive'];
  keys.slice(0, 3).forEach((key, index) => { state.ratings[key] = index + 3; });
  delete state.ratings[keys[3]];
  await seedPrivateWardrobe(page, state);
  const seen = new Set<string>();
  for (let day = 18; day <= 21; day++) {
    await page.clock.setFixedTime(new Date(`2026-12-${day}T12:00:00Z`));
    await page.locator('[data-nav=random]').click();
    await page.locator('#random-pick').click();
    await expect(page.locator('#random-pick')).toBeEnabled();
    const key = await page.locator('#random-view').getAttribute('data-outfit');
    expect(keys).toContain(key); expect(seen.has(key!)).toBe(false); seen.add(key!);
    await expect(page.locator('#random-status')).not.toContainText('This is a repeat');
    await expect(page.locator('#random-result .personal-rating')).not.toContainText(/1\/5|2\/5/);
    await page.reload(); await enter(page);
  }
  expect([...seen].sort()).toEqual(keys.sort());
  await page.locator('[data-nav=random]').click();
  await page.locator('#random-pick').click();
  await expect(page.locator('#random-status')).toContainText('This is a repeat');
});

test('all disliked looks yield an honest empty state rather than a replacement or stale photograph', async ({ page }) => {
  await seedPrivateWardrobe(page, excludedWardrobe());
  const previous = await page.locator('#look-photo img').getAttribute('src');
  await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
  await expect(page.locator('#random-result')).toContainText('No eligible outfit');
  await expect(page.locator('#random-open')).toBeHidden();
  await expect(page.locator('#random-photo img')).toHaveCount(0);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', previous!);
});

test('unreadable ratings fail closed; an unsaved history remains visibly visit-only', async ({ page, context }) => {
  const blocked = await context.newPage();
  await blocked.addInitScript(() => Object.defineProperty(window, 'indexedDB', {
    get() { throw new DOMException('Blocked', 'SecurityError'); },
  }));
  await blocked.goto('./'); await enter(blocked);
  await blocked.locator('[data-nav=random]').click(); await blocked.locator('#random-pick').click();
  await expect(blocked.locator('#random-status')).toContainText('saved ratings could not be read');
  await expect(blocked.locator('#random-photo img')).toHaveCount(0);
  await blocked.close();
  const state = excludedWardrobe(), key = 'olive-half-sleeve--black-cargos';
  state.ratings[key] = 4;
  await seedPrivateWardrobe(page, state);
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError'); }; });
  await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
  await expect(page.locator('#random-view')).toHaveAttribute('data-outfit', key);
  await expect(page.locator('#random-status')).toContainText('Not saved');
  await expect(page.locator('#random-status')).toContainText('this visit only');
});
