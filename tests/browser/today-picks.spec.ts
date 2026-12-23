import { expect, test, type Page } from '@playwright/test';
import { initialLife, type LifeState } from '../../src/life';
import { outfitCombinations, outfitKey } from '../../src/wardrobe';
import { bounds, enter, setTheme } from './viewport-helpers';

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

test("Today's Pick gives the whole photograph and grouped notes room on large screens", async ({ page }) => {
  test.setTimeout(90000);
  const state = excludedWardrobe();
  state.ratings['white-tee--black-cargos--light-olive'] = 4;
  await seedPrivateWardrobe(page, state);
  await page.locator('[data-nav=random]').click();
  await page.locator('#random-pick').click();
  await expect(page.locator('#random-view')).toHaveAttribute('data-outfit', 'white-tee--black-cargos--light-olive');
  await expect(page.locator('.random-pieces dd')).toHaveText([
    'Cloud white long sleeve', 'Olive oversized half sleeve', 'Black cargo jeans',
  ]);
  for (const [width, height] of [[1440, 900], [1920, 1080], [2457, 1167], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await expect.poll(() => page.locator('#random-photo img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      const layout = await page.locator('#random-view').evaluate(root => {
        const photo = root.querySelector<HTMLImageElement>('#random-photo img')!;
        const box = photo.getBoundingClientRect(), copy = root.querySelector('.random-copy')!.getBoundingClientRect();
        const scale = Math.min(box.width / photo.naturalWidth, box.height / photo.naturalHeight);
        const badges = [...root.querySelectorAll('.score-pair>button')].map(button => button.getBoundingClientRect());
        return { photoWidth: photo.naturalWidth * scale, photoHeight: photo.naturalHeight * scale,
          copyWidth: copy.width, sideBySide: box.left >= copy.right, fit: getComputedStyle(photo).objectFit,
          alignedScores: Math.abs(badges[0]!.top - badges[1]!.top) < 1 && Math.abs(badges[0]!.width - badges[1]!.width) < 1,
          overflowing: [...root.querySelectorAll<HTMLElement>('.random-copy p,.random-copy dd,.random-copy button')].some(element => element.scrollWidth > element.clientWidth + 1) };
      });
      expect(layout.photoWidth).toBeGreaterThan(width >= 2400 ? 600 : width >= 1900 ? 500 : 400);
      expect(layout.photoHeight).toBeGreaterThan(height * .6);
      expect(layout.copyWidth).toBeLessThanOrEqual(672);
      expect(layout.sideBySide && layout.alignedScores).toBe(true);
      expect(layout.fit).toBe('contain');
      expect(layout.overflowing).toBe(false);
      await bounds(page);
    }
  }
});

for (const fixture of [
  { name: 'exact editorial', key: 'white-tee--black-cargos--light-olive', template: false },
  { name: 'masked photographic preview', key: outfitKey({ topId: 'charcoal-half-sleeve', bottomId: 'reddish-brown-carpenter-jeans', tuck: 'tucked' }), template: true },
]) test(`Today's Pick keeps its full ${fixture.name}, notes and keyboard actions reachable on phones and short screens`, async ({ page }) => {
  test.setTimeout(90000);
  const state = excludedWardrobe();
  state.ratings[fixture.key] = 4;
  await seedPrivateWardrobe(page, state);
  await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
  await expect(page.locator('#random-view')).toHaveAttribute('data-outfit', fixture.key);
  await expect(page.locator('#random-open')).toBeVisible();
  if (fixture.template) {
    await expect(page.locator('#random-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('#random-result .template-construction-note')).toContainText('Reused carpenter photograph');
    await expect(page.locator('#random-photo .template-construction-note')).toHaveCount(0);
  }
  for (const [width, height] of [[390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const image = page.locator(fixture.template ? '#random-photo canvas' : '#random-photo img');
      await image.scrollIntoViewIfNeeded();
      const photo = await image.boundingBox();
      expect(photo!.width).toBeGreaterThan(width < 760 ? width * .7 : 160);
      expect(photo!.height).toBeGreaterThan(width < 760 ? 300 : 220);
      await expect(page.getByRole('heading', { name: 'The pieces', exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Why this works', exact: true })).toBeVisible();
      const badge = page.locator('#random-result button.fashion-score');
      await badge.focus(); await page.keyboard.press('Enter');
      await expect(page.locator('#fashion-dialog')).toBeVisible();
      await page.keyboard.press('Escape'); await expect(badge).toBeFocused();
      await page.locator('#random-open').focus();
      const action = await page.locator('#random-open').boundingBox();
      expect(action!.y).toBeGreaterThanOrEqual(0);
      expect(action!.y + action!.height).toBeLessThanOrEqual(height);
      await bounds(page);
    }
  }
});

for (const phase of ['fresh', 'restored'] as const) test(`unrated and 3-5-star looks survive reload, avoid recent days and label unavoidable repeats with ${phase} history`, async ({ page }) => {
  const firstDay = phase === 'fresh' ? 18 : 20;
  await page.clock.setFixedTime(new Date(`2026-12-${firstDay}T12:00:00Z`));
  await page.addInitScript(() => { Math.random = () => 0; });
  const state = excludedWardrobe();
  const keys = ['white-tee--black-cargos', 'brown-waffle--blue-jeans--untucked',
    'olive-half-sleeve--black-cargos', 'white-tee--black-cargos--light-olive'];
  keys.slice(0, phase === 'fresh' ? 2 : 3).forEach((key, index) => { state.ratings[key] = index + 3; });
  if (phase === 'restored') {
    delete state.ratings[keys[3]];
    state.recommendationHistory = keys.slice(0, 2).map((key, index) => ({ date: `2026-12-${18 + index}`, key }));
  }
  await test.step('Seed the complete rating-only eligibility fixture', async () => seedPrivateWardrobe(page, state));
  const seen = new Set(phase === 'fresh' ? [] : keys.slice(0, 2));
  for (let day = firstDay; day <= firstDay + 1; day++) {
    await test.step(`Pick and reload day ${day}`, async () => {
      await page.clock.setFixedTime(new Date(`2026-12-${day}T12:00:00Z`));
      await page.locator('[data-nav=random]').click();
      await page.locator('#random-pick').click();
      await expect(page.locator('#random-pick')).toBeEnabled();
      const key = await page.locator('#random-view').getAttribute('data-outfit');
      expect(keys).toContain(key); expect(seen.has(key!)).toBe(false); seen.add(key!);
      await expect(page.locator('#random-status')).not.toContainText('This is a repeat');
      await expect(page.locator('#random-result .personal-rating')).not.toContainText(/1\/5|2\/5/);
      await page.reload(); await enter(page);
    });
  }
  expect([...seen].sort()).toEqual((phase === 'fresh' ? keys.slice(0, 2) : keys).sort());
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
