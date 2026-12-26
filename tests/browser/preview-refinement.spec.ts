import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { bounds, click, enter, expectPreviewNotes, openStyle, setTheme } from './viewport-helpers';

const reviewDirectory = join('.local', 'preview-review');

test('tablet preview keeps both readable scores beside the Saved heart', async ({ page }) => {
  for (const width of [701, 768, 1050]) {
    await page.setViewportSize({ width, height: 1024 });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const buttons = await page.locator('.outfit-caption :is(.fashion-score,.personal-rating,#save-look)').evaluateAll(elements =>
      elements.map(element => {
        const box = element.getBoundingClientRect();
        return { width: box.width, left: box.left, right: box.right, top: box.top,
          scrollWidth: element.scrollWidth, clientWidth: element.clientWidth };
      }));
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button.width).toBeGreaterThanOrEqual(44);
      expect(button.left).toBeGreaterThanOrEqual(0);
      expect(button.right).toBeLessThanOrEqual(width);
      expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 2);
      expect(Math.abs(button.top - buttons[0].top)).toBeLessThan(1);
    }
  }
});

async function spiderMan(page: Page): Promise<void> {
  const family = await openStyle(page, 'cosplay');
  await family.locator('[data-gallery-outer=cosplay]').selectOption('spider-man-half-sleeve');
  await click(page, family.locator('[data-use-style=cosplay]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
}

for (const id of ['mint-mandarin-popover-shirt', 'olive-green-mandarin-collar-shirt']) {
  test(`${id} construction notes stay in Fashion Score and leave space for the photograph in short landscape`, async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const family = await openStyle(page, 'mandarin-collar');
    await family.locator('[data-gallery-top=mandarin-collar]').selectOption(id);
    await family.locator('[data-gallery-bottom=mandarin-collar]').selectOption('black-cargos');
    await click(page, family.locator('[data-use-style=mandarin-collar]'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('.cover-caption')).not.toContainText('approximate');
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), /approximate|approximation/i);
    await page.locator('#save-look').scrollIntoViewIfNeeded();
    const photo = await page.locator('#look-photo').boundingBox();
    expect(photo!.height).toBeGreaterThan(100);
    await expect(page.locator('#save-look')).toBeInViewport();
    await expect(page.locator('#look-photo .image-failure')).toHaveCount(0);
  });
}

for (const size of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 1280, height: 720 }]) {
  test(`preview photograph, caption, score row and hem fit without scrolling at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await spiderMan(page);
    await expect(page.locator('#combine-outer,#combine-outer-help,#look-mode,#look-disclosure,.cover-sheet > .look-bottom')).toHaveCount(0);
    await expect(page.locator('.cover-sheet')).not.toContainText('Outer hem');
    await expect(page.getByRole('combobox', { name: 'Outfit hem', exact: true })).toBeVisible();
    for (const panel of ['wardrobe', 'preview']) for (const hem of ['untucked', 'tucked']) {
      await page.locator(`.panel-tabs [data-panel=${panel}]`).click();
      await page.locator('#combine-cosplay-hem').selectOption(hem);
      await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
      const layout = await page.evaluate(() => {
        const selectors = ['.cover-sheet', '#look-scene', '.outfit-caption', '#current-title',
          '#look-rating .fashion-score', '#look-rating .personal-rating',
          '#save-look', '#combine-cosplay-hem'];
        const rects = selectors.map(selector => {
          const element = document.querySelector<HTMLElement>(selector)!;
          const box = element.getBoundingClientRect();
          return { selector, top: box.top, bottom: box.bottom, left: box.left, right: box.right, height: box.height,
            clipped: element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1 };
        });
        const hosts = ['html', 'body', '.outfit-desk', '.cover-sheet',
          ...(document.querySelector<HTMLElement>('.workspace')!.dataset.panel === 'preview' ? ['.issue-shell main', '.workspace'] : [])].map(selector => {
          const element = document.querySelector<HTMLElement>(selector)!;
          const before = element.scrollTop;
          element.scrollTop = 10000;
          const scrolled = element.scrollTop;
          element.scrollTop = before;
          return { selector, overflow: element.scrollHeight - element.clientHeight, scrolled };
        });
        const canvas = document.querySelector('#look-photo canvas')!;
        return { rects, hosts, canvasFit: getComputedStyle(canvas).objectFit };
      });
      for (const box of layout.rects) {
        expect(box.top, box.selector).toBeGreaterThanOrEqual(0);
        expect(box.bottom, box.selector).toBeLessThanOrEqual(size.height);
        expect(box.left, box.selector).toBeGreaterThanOrEqual(0);
        expect(box.right, box.selector).toBeLessThanOrEqual(size.width);
        expect(box.clipped, box.selector).toBe(false);
      }
      for (const host of layout.hosts) {
        expect(host.overflow, `${host.selector} overflow`).toBeLessThanOrEqual(1);
        expect(host.scrolled, `${host.selector} scrolled`).toBe(0);
      }
      const photo = layout.rects[1], caption = layout.rects[2];
      expect(photo.height).toBeGreaterThan(180);
      expect(photo.bottom).toBeLessThanOrEqual(caption.top);
      const score = layout.rects.find(rect => rect.selector === '#look-rating .fashion-score')!;
      const rating = layout.rects.find(rect => rect.selector === '#look-rating .personal-rating')!;
      const heart = layout.rects.find(rect => rect.selector === '#save-look')!;
      expect(Math.abs(score.top - rating.top)).toBeLessThan(1);
      expect(Math.abs(score.top - heart.top)).toBeLessThan(1);
      expect(layout.canvasFit).toBe('contain');
      const hemBox = layout.rects.find(rect => rect.selector === '#combine-cosplay-hem')!;
      expect(hemBox.height).toBeGreaterThanOrEqual(44);
      expect(hemBox.height).toBeLessThanOrEqual(52);
      await bounds(page);
      if (hem === 'tucked') {
        await mkdir(reviewDirectory, { recursive: true });
        await page.screenshot({ path: join(reviewDirectory, `${panel}-${size.width}x${size.height}.png`) });
      }
    }
    await mkdir(reviewDirectory, { recursive: true });
    await page.screenshot({ path: join(reviewDirectory, `${size.width}x${size.height}.png`) });
  });
}

test('outline heart toggles exact Saved variants with keyboard and reload without changing ratings', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page); await spiderMan(page);
  const heart = page.locator('#save-look'), rating = page.locator('#look-rating .personal-rating');
  const untucked = await rating.getAttribute('data-personal-rating');
  await click(page, rating);
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
  await expect(page.locator('#personal-rating-dialog')).not.toBeVisible();
  await expect(rating).toContainText('4/5');
  await expect(rating).toBeFocused();
  await expect(heart).toHaveAccessibleName('Save outfit');
  await heart.focus(); await expect(heart).toBeFocused(); await page.keyboard.press('Space');
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await expect(heart).toHaveText('Saved');
  expect(await heart.locator('svg').evaluate(node => getComputedStyle(node).fill)).not.toBe('none');
  await page.locator('#combine-cosplay-hem').selectOption('tucked');
  const tucked = await rating.getAttribute('data-personal-rating');
  expect(tucked).not.toBe(untucked);
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  await heart.click();
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#combine-cosplay-hem').selectOption('untucked');
  await expect(rating).toContainText('4/5');
  await expect(heart).toHaveAccessibleName('Remove outfit from Saved');
  await heart.focus(); await expect(heart).toBeFocused(); await page.keyboard.press('Enter');
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  expect(await heart.locator('svg').evaluate(node => getComputedStyle(node).fill)).toBe('none');
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  await expect(rating).toContainText('4/5');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).saved.map((look: { id: string }) => look.id));
  expect(saved).toContain(tucked);
  expect(saved).not.toContain(untucked);
});

test('ratings retain numeric labels and differentiated high-contrast colours in both themes and narrow preview stays usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./'); await enter(page); await spiderMan(page);
  const badge = page.locator('#look-rating .personal-rating');
  await expect(badge).toHaveAttribute('data-rating', 'unrated');
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    const backgrounds = new Set<string>();
    for (const value of [1, 2, 3, 4, 5]) {
      await click(page, badge);
      await page.locator(`#personal-rating-dialog input[value="${value}"]`).check();
      await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
      await expect(badge).toHaveAttribute('data-rating', String(value));
      await expect(badge).toHaveAccessibleName(new RegExp(`${value} out of 5`));
      const colours = await badge.evaluate(node => {
        const css = getComputedStyle(node);
        const luminance = (colour: string) => {
          const rgb = colour.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => value / 255)
            .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
          return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
        };
        const ink = luminance(css.color), paper = luminance(css.backgroundColor);
        return { background: css.backgroundColor, contrast: (Math.max(ink, paper) + .05) / (Math.min(ink, paper) + .05) };
      });
      backgrounds.add(colours.background);
      expect(colours.contrast).toBeGreaterThanOrEqual(4.5);
    }
    expect(backgrounds.size).toBe(5);
  }
  await click(page, page.locator('#save-look'));
  await expect(page.locator('#save-look')).toHaveText('Saved');
  await mkdir(reviewDirectory, { recursive: true });
  await page.screenshot({ path: join(reviewDirectory, '390x844.png') });
  await bounds(page);
});

test('heart storage failure stays visibly visit-only for both save and removal', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'valet-wardrobe-v1') throw new DOMException('Full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.goto('./'); await enter(page);
  for (const pressed of ['true', 'false']) {
    await page.locator(`.panel-tabs [data-panel=${pressed === 'true' ? 'wardrobe' : 'preview'}]`).click();
    await page.locator('#save-look').click();
    await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', pressed);
    await expect(page.locator('#storage-notice')).toBeVisible();
    await expect(page.locator('#storage-notice')).toContainText('visit only');
    await expect(page.locator('#toast')).toContainText('for this visit only');
    const box = await page.locator('.cover-sheet').boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(768);
    expect(await page.locator('.cover-sheet').evaluate(element => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);
  }
});
