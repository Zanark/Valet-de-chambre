import { expect, test, type Page } from '@playwright/test';
import { bounds, click, enter } from './viewport-helpers';

async function material(page: Page) {
  return page.locator('.wardrobe').evaluate(element => {
    const style = getComputedStyle(element);
    const swatch = document.createElement('span');
    element.append(swatch);
    const resolve = (value: string) => {
      swatch.style.color = value;
      return getComputedStyle(swatch).color.match(/[\d.]+/g)!.map(Number);
    };
    const result = {
      fill: style.backgroundColor.match(/[\d.]+/g)!.map(Number),
      ink: resolve('var(--ink)'), muted: resolve('var(--muted)'),
      sheen: resolve('var(--glass-sheen)'), filter: style.backdropFilter,
      foregroundFilter: style.filter, opacity: style.opacity,
      ambientHits: getComputedStyle(document.querySelector('.issue-shell')!, '::before').pointerEvents,
    };
    swatch.remove();
    return result;
  });
}

function contrast(a: number[], b: number[]): number {
  const luminance = (rgb: number[]) => rgb.slice(0, 3).map(value => value / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index]!, 0);
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

async function probe(page: Page): Promise<number[][]> {
  await page.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'glass-probe';
    host.style.cssText = 'position:fixed;z-index:10000;left:20px;top:100px;width:160px;height:120px;background:linear-gradient(to right,#000 50%,#fff 50%)';
    const surface = document.createElement('div');
    surface.className = 'wardrobe';
    surface.style.cssText = 'display:block;width:100%;height:100%;padding:0;border:0;border-radius:0';
    host.append(surface); document.body.append(host);
  });
  const image = await page.locator('#glass-probe').screenshot({ animations: 'disabled' });
  const samples = await page.evaluate(async base64 => {
    const image = new Image(); image.src = `data:image/png;base64,${base64}`; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
    return [30, 79, 80, 130].map(x => [...context.getImageData(x, 90, 1, 1).data].slice(0, 3));
  }, image.toString('base64'));
  await page.locator('#glass-probe').evaluate(element => element.remove());
  return samples;
}

test('frost actually softens backdrop pixels while sharp ink retains contrast in both themes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#theme').click();
    const style = await material(page);
    expect(style.filter).toContain('blur(24px)');
    expect(style.foregroundFilter).toBe('none'); expect(style.opacity).toBe('1');
    expect(style.ambientHits).toBe('none');
    expect(style.fill[3]).toBeGreaterThan(0); expect(style.fill[3]).toBeLessThan(1);
    for (const background of [0, 255]) {
      for (const glint of [0, style.sheen[3]!]) {
        const base = style.fill.slice(0, 3).map(value => value * style.fill[3]! + background * (1 - style.fill[3]!));
        const composite = base.map((value, index) => value * (1 - glint) + style.sheen[index]! * glint);
        expect(contrast(style.ink, composite)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(style.muted, composite)).toBeGreaterThanOrEqual(4.5);
      }
    }
    const [left, before, after, right] = await probe(page);
    expect(Math.abs(right![0]! - left![0]!)).toBeGreaterThan(8);
    expect(Math.abs(after![0]! - before![0]!)).toBeLessThan(4);
    await page.locator('#search').fill('ribbed');
    await expect(page.locator('#garments .garment-card')).toHaveCount(2);
    await page.locator('#search').fill('');
  }
});

test('solid fallback, reduced transparency, forced colors and reduced motion remain independent', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
        const rule = sheet.cssRules[index];
        if (rule instanceof CSSSupportsRule && rule.conditionText.includes('backdrop-filter') && rule.cssText.includes('--glass-fill')) sheet.deleteRule(index);
      }
    }
  });
  expect((await material(page)).filter).toBe('none');
  expect((await material(page)).fill).toHaveLength(3);
  const [left, , , right] = await probe(page);
  expect(left).toEqual(right);
  await page.reload(); await enter(page);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-transparency:reduce)').matches)).toBe(true);
  expect((await material(page)).filter).toBe('none');
  expect((await material(page)).fill).toHaveLength(3);
  expect(await page.locator('.issue-shell').evaluate(element => getComputedStyle(element, '::before').display)).toBe('none');
  await page.locator('#search').fill('jeans'); await expect(page.locator('#garments .garment-card')).toHaveCount(1);
  await session.send('Emulation.setEmulatedMedia', { features: [] }); await session.detach();
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' });
  expect((await material(page)).filter).toContain('blur(24px)');
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  expect((await material(page)).filter).toBe('none');
  await page.locator('#search').focus(); await expect(page.locator('#search')).toBeFocused();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(page.locator('#combination-pages .style-card')).toHaveCount(8);
  await bounds(page);
});

test('glass preserves responsive galleries, photo clarity and solid keyboard-accessible dialogs', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.locator('#theme').click();
      await page.locator('.tabs [data-nav=studio]').click();
      for (const panel of ['wardrobe', 'combinations', 'stylist']) {
        await page.locator(`.panel-tabs [data-panel=${panel}]`).click(); await bounds(page);
      }
      await click(page, page.locator('#look-rating button.personal-rating'));
      const dialog = page.locator('#personal-rating-dialog');
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
      await dialog.locator('input[value="1"]').focus(); await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('input[value="2"]')).toBeChecked();
      expect(await page.locator('#look-scene').evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
      await page.keyboard.press('Escape');
      await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click(); await bounds(page);
    }
  }
});
