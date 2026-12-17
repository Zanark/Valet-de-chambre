import { expect, test, type Page } from '@playwright/test';
import { bounds, click, enter, openOptions, setTheme } from './viewport-helpers';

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
    host.append(surface); document.querySelector('#app')!.append(host);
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
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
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
    expect(Math.abs(right![0]! - left![0]!)).toBeGreaterThan(50);
    expect(Math.abs(after![0]! - before![0]!)).toBeLessThan(4);
    await page.locator('#search').fill('ribbed');
    await expect(page.locator('#garments .garment-card')).toHaveCount(1);
    await page.locator('#search').fill('');
  }
});

test('quiet gradient wallpaper changes with the theme without filtering clothes or adding motion', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const photo = await page.locator('#look-photo img').getAttribute('src');
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const wallpapers: string[] = [];
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const wallpaper = await page.locator('.issue-shell').evaluate(element => {
        const style = getComputedStyle(element, '::before');
        return {
          image: style.backgroundImage, position: style.position,
          pointerEvents: style.pointerEvents, animation: style.animationName,
          transition: style.transitionDuration, filter: style.filter,
        };
      });
      expect(wallpaper.image).toContain('linear-gradient(');
      expect(wallpaper.image).toContain('radial-gradient(');
      expect(wallpaper.image).not.toMatch(/url\(|repeating-/);
      expect(wallpaper.position).toBe('fixed');
      expect(wallpaper.pointerEvents).toBe('none');
      expect(wallpaper.animation).toBe('none');
      expect(wallpaper.transition).toBe('0s');
      expect(wallpaper.filter).toBe('none');
      wallpapers.push(wallpaper.image);
      await expect(page.locator('#look-photo img')).toHaveAttribute('src', photo!);
      expect(await page.locator('#look-photo img').evaluate(element => getComputedStyle(element).filter)).toBe('none');
      await bounds(page);
    }
    expect(wallpapers[0]).not.toBe(wallpapers[1]);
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
  await openOptions(page);
  const menu = page.getByRole('region', { name: 'Magazine options' });
  expect(await menu.evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
  expect(await menu.evaluate(element => getComputedStyle(element).backgroundColor)).not.toContain('rgba');
  await page.keyboard.press('Escape');
  await click(page, page.locator('#look-rating button.personal-rating'));
  expect(await page.locator('#personal-rating-dialog').evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
  await page.keyboard.press('Escape');
  await page.reload(); await enter(page);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-transparency:reduce)').matches)).toBe(true);
  expect((await material(page)).filter).toBe('none');
  expect((await material(page)).fill).toHaveLength(3);
  expect(await page.locator('.issue-shell').evaluate(element => getComputedStyle(element, '::before').display)).toBe('none');
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  const reducedDialog = await page.locator('#personal-rating-dialog').evaluate(element => ({
    filter: getComputedStyle(element).backdropFilter,
    fill: getComputedStyle(element).backgroundColor,
    choice: getComputedStyle(element.querySelector('label:has(input:checked)')!).backgroundColor,
  }));
  expect(reducedDialog.filter).toBe('none');
  expect(reducedDialog.fill).not.toContain('rgba');
  expect(reducedDialog.choice).not.toContain('rgba');
  await page.keyboard.press('Escape');
  await page.locator('#search').fill('jeans'); await expect(page.locator('#garments .garment-card')).toHaveCount(1);
  await session.send('Emulation.setEmulatedMedia', { features: [] }); await session.detach();
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' });
  expect((await material(page)).filter).toContain('blur(24px)');
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  expect((await material(page)).filter).toBe('none');
  expect(await page.locator('.issue-shell').evaluate(element => getComputedStyle(element, '::before').display)).toBe('none');
  await page.locator('#search').focus(); await expect(page.locator('#search')).toBeFocused();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(page.locator('#combination-pages .style-overview')).toHaveCount(4);
  await bounds(page);
});

test('glass preserves responsive galleries, photo clarity and frosted keyboard-accessible dialogs', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('.tabs [data-nav=studio]').click();
      for (const panel of ['wardrobe', 'combinations', 'stylist']) {
        await page.locator(`.panel-tabs [data-panel=${panel}]`).click(); await bounds(page);
      }
      await click(page, page.locator('#look-rating button.personal-rating'));
      const dialog = page.locator('#personal-rating-dialog');
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate(element => getComputedStyle(element).backdropFilter)).toContain('blur(24px)');
      await dialog.locator('input[value="1"]').focus(); await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('input[value="2"]')).toBeChecked();
      expect(await page.locator('#look-scene').evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
      await page.keyboard.press('Escape');
      await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
      await expect(page.locator('#random-pick')).toBeEnabled(); await bounds(page);
    }
  }
});

test('rating and export dialogs fit their content instead of filling a tall viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const [action, id] of [
      ['#look-rating button.personal-rating', '#personal-rating-dialog'],
      ['#look-rating button.fashion-score', '#fashion-dialog'],
      ['#export-data', '#export-dialog'],
    ]) {
      if (action === '#export-data') await openOptions(page);
      await click(page, page.locator(action!));
      const dialog = page.locator(id!);
      await expect(dialog).toBeVisible();
      const geometry = await dialog.evaluate(element => {
        const box = element.getBoundingClientRect();
        const children = [...element.children].filter(child => child.checkVisibility());
        return {
          height: box.height,
          unused: box.bottom - children.at(-1)!.getBoundingClientRect().bottom,
          filter: getComputedStyle(element).backdropFilter,
        };
      });
      expect(geometry.height).toBeLessThan(1100);
      expect(geometry.unused).toBeLessThan(48);
      expect(geometry.filter).toContain('blur(24px)');
      await page.keyboard.press('Escape');
    }
  }
});

test('Collection is three columns where comfortable and panel labels share the navbar font', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [
    { width: 1920, height: 1080, columns: 3 },
    { width: 1440, height: 900, columns: 3 },
    { width: 768, height: 1024, columns: 3 },
    { width: 390, height: 844, columns: 2 },
  ]) {
    await page.setViewportSize(viewport);
    await page.locator('button[data-panel=wardrobe]').click();
    await expect.poll(() => page.locator('#garments').evaluate(element =>
      getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(viewport.columns);
    const type = await page.evaluate(() => ({
      nav: getComputedStyle(document.querySelector('.tabs button')!).fontFamily,
      panels: [...document.querySelectorAll('.panel-tabs button')].map(element => getComputedStyle(element).fontFamily),
      logo: [...document.querySelectorAll('.wordmark .brand-word')].map(element => element.textContent),
      connector: document.querySelector('.wordmark small')?.textContent,
    }));
    expect(type.panels.every(font => font === type.nav)).toBe(true);
    expect(type.logo).toEqual(['VALET', 'CHAMBRE']);
    expect(type.connector).toBe('de');
    await bounds(page);
  }
});

test('cards, controls and preview use the same material without extra opaque frames', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    await page.locator('button[data-panel=wardrobe]').click();
    const presentation = await page.evaluate(() => {
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      return {
        cardEdge: style('.garment-card').borderTopColor,
        cardFill: style('.garment-card').backgroundColor,
        searchFill: style('.search').backgroundColor,
        deskFill: style('.outfit-desk').backgroundColor,
        panelFill: style('.wardrobe').backgroundColor,
        titleInk: style('.outfit-caption h2').color,
        ink: style('.wardrobe').color,
        wall: style('.studio-scene').getPropertyValue('--scene-wall').trim(),
      };
    });
    expect(presentation.cardEdge).toBe('rgba(0, 0, 0, 0)');
    expect(presentation.cardFill).toContain('rgba');
    expect(presentation.searchFill).toContain('rgba');
    expect(presentation.deskFill).toBe(presentation.panelFill);
    expect(presentation.titleInk).toBe(presentation.ink);
    expect(presentation.wall).not.toBe('#e9e8e3');
    if (theme === 'dark') expect(Number.parseInt(presentation.wall.slice(1, 3), 16)).toBeLessThan(140);
    await page.locator('[data-nav=tools]').click();
    const field = page.locator('#board-top');
    await expect(field).toBeAttached();
    expect(await field.evaluate(element => getComputedStyle(element).backgroundColor)).toContain('rgba');
    await page.locator('.tabs [data-nav=studio]').click();
  }
});
