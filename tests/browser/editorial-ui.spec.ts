import { expect, test, type Page } from '@playwright/test';
import { bounds, choosePieces, click, enter, openOptions, openStyle, setTheme } from './viewport-helpers';

async function surface(page: Page) {
  return page.evaluate(() => {
    const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    const effectiveOpacity = (selector: string) => {
      let opacity = 1;
      for (let node = document.querySelector(selector); node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
      return opacity;
    };
    const fill = style('.wardrobe').backgroundColor.match(/[\d.]+/g)!.map(Number);
    return {
      alpha: fill[3] ?? 1,
      strength: document.querySelector<HTMLElement>('#app')!.style.getPropertyValue('--editorial-surface-strength'),
      ink: style('#current-title').color,
      textOpacity: style('#current-title').opacity,
      deskOpacity: style('.outfit-desk').opacity,
      photoOpacity: style('#look-photo img').opacity,
      effectivePhotoOpacity: effectiveOpacity('#look-photo img'),
      effectiveTextOpacity: effectiveOpacity('#current-title'),
      photoFilter: style('#look-photo img').filter,
      photo: document.querySelector('#look-photo img')!.getAttribute('src'),
    };
  });
}

test('options support keyboard entry, Escape, outside dismissal and dialog return focus while theme stays outside', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const toggle = page.getByRole('button', { name: /^(Open|Close) options menu$/ });
  const panel = page.getByRole('region', { name: 'Magazine options' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
  await expect(page.locator('#about-button,#export-data')).toHaveCount(2);
  await expect(page.locator('#about-button')).toBeHidden();
  await expect(page.locator('#export-data')).toBeHidden();
  expect(await page.locator('#theme').evaluate(node => node.closest('.editorial-menu') === null)).toBe(true);
  const image = await page.locator('#look-photo img').getAttribute('src');
  await toggle.focus(); await page.keyboard.press('ArrowDown');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#about-button')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden(); await expect(toggle).toBeFocused();
  await openOptions(page);
  await page.locator('#current-title').click();
  await expect(panel).toBeHidden();
  await openOptions(page);
  await page.locator('#theme').click();
  await expect(panel).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.palette-veil')).toHaveCount(0);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  for (const [action, dialog] of [['#about-button', '#about-dialog'], ['#export-data', '#export-dialog']]) {
    await openOptions(page);
    await page.locator(action!).click();
    await expect(panel).toBeHidden();
    await expect(page.locator(dialog!)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(dialog!)).toBeHidden(); await expect(toggle).toBeFocused();
  }
  await page.reload(); await enter(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the modest masthead keeps a fixed navbar and balanced breathing room without covering navigation', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [
    { width: 1440, height: 900 }, { width: 390, height: 844 },
    { width: 320, height: 700 }, { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    const header = await page.locator('.topbar').evaluate(node => {
      const box = node.getBoundingClientRect();
      const brand = node.querySelector('.wordmark')!.getBoundingClientRect();
      const tools = node.querySelector('.header-tools')!.getBoundingClientRect();
      const navigation = node.querySelector('.tabs')!.getBoundingClientRect();
      return {
        left: brand.left - box.left, right: box.right - tools.right,
        top: brand.top - box.top, bottom: box.bottom - navigation.bottom, height: box.height,
        fontSize: parseFloat(getComputedStyle(node.querySelector('.wordmark')!).fontSize),
        brandRight: brand.right, toolsLeft: tools.left,
        brandBottom: brand.bottom, toolsTop: tools.top,
        brandWidth: brand.width, brandScrollWidth: node.querySelector('.wordmark')!.scrollWidth,
      };
    });
    expect(header.left).toBeGreaterThanOrEqual(19);
    expect(header.right).toBeGreaterThanOrEqual(19);
    expect(header.height).toBe(viewport.height <= 500 ? 64 : viewport.width <= 600 ? 88 : 92);
    expect(header.fontSize).toBeLessThanOrEqual(28);
    expect(header.top).toBeGreaterThanOrEqual(0);
    expect(header.bottom).toBeGreaterThanOrEqual(0);
    expect(header.brandScrollWidth).toBeLessThanOrEqual(header.brandWidth + 1);
    expect(header.brandRight <= header.toolsLeft || header.brandBottom <= header.toolsTop).toBe(true);
    for (const button of await page.locator('.topbar .tabs button').all()) {
      await expect(button).toBeVisible();
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    for (const [view, selector] of [
      ['studio', '.wardrobe'], ['random', '#random-view'],
      ['saved', '.saved-view'], ['tools', '#tools-view'],
    ]) {
      await page.locator(`.topbar [data-nav=${view}]`).click();
      const padding = await page.locator(selector!).evaluate(node => {
        const style = getComputedStyle(node);
        return [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat);
      });
      expect(padding.every(value => value >= 19)).toBe(true);
      expect(new Set(padding).size).toBe(1);
      await bounds(page);
    }
    if (viewport.height <= 700) {
      const workspace = page.getByRole('main', { name: 'Wardrobe workspace' });
      const end = await workspace.evaluate(node => node.scrollHeight - node.clientHeight);
      await workspace.focus(); await page.keyboard.press('End');
      await expect.poll(() => workspace.evaluate(node => node.scrollTop)).toBe(end);
      await page.keyboard.press('Home');
      await expect.poll(() => workspace.evaluate(node => node.scrollTop)).toBe(0);
    }
    await openOptions(page);
    await page.locator('#about-button').click();
    const dialog = page.locator('#about-dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(node => parseFloat(getComputedStyle(node).paddingLeft))).toBeGreaterThanOrEqual(19);
    await page.keyboard.press('Escape');
    await page.locator('.topbar [data-nav=studio]').click();
  }
});

test('0%, default 100% and 200% change only glass strength and survive reloads in both themes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    const baseline = await surface(page);
    for (const value of [100, 0, 200]) {
      await openOptions(page);
      const range = page.getByRole('slider', { name: 'Glass opacity strength' });
      await range.focus();
      await page.keyboard.press('Home');
      if (value === 200) await page.keyboard.press('End');
      if (value === 100) for (let i = 0; i < 100; i++) await page.keyboard.press('ArrowRight');
      await expect(range).toHaveValue(String(value));
      await expect(range).toHaveAttribute('aria-valuetext', `${value}%${value === 100 ? ', default' : ''}`);
      await expect(page.locator('.editorial-surface-heading output')).toHaveText(`${value}%`);
      const current = await surface(page);
      expect(current.strength).toBe(String(value / 100));
      expect(current.alpha).toBeCloseTo(value === 0 ? 0 : value === 200 ? 1 : theme === 'light' ? .64 : .68, 2);
      expect({ ...current, alpha: baseline.alpha, strength: baseline.strength }).toEqual(baseline);
      expect(current.textOpacity).toBe('1'); expect(current.deskOpacity).toBe('1');
      expect(current.photoOpacity).toBe('1'); expect(current.photoFilter).toBe('none');
      expect(current.effectivePhotoOpacity).toBe(1); expect(current.effectiveTextOpacity).toBe(1);
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).surfaceStrength)).toBe(value);
      await page.keyboard.press('Escape');
      await page.reload(); await enter(page);
      expect((await surface(page)).strength).toBe(String(value / 100));
      await openOptions(page);
      await expect(page.getByRole('slider', { name: 'Glass opacity strength' })).toHaveValue(String(value));
      await page.keyboard.press('Escape');
    }
  }
});

test('clean galleries open lettered covers with an independent, keyboard-interactive assessment bar below', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /combinations\/covers\/white-tee--black-cargos--tucked\.webp\?v=[a-f0-9]{12}$/);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(page.locator('[data-style=minimal] img')).toHaveAttribute('src', /combinations\/editorial\/white-tee--black-cargos--tucked\.webp\?v=[a-f0-9]{12}$/);
  const skater = await openStyle(page, 'grunge');
  await click(page, skater.getByRole('button', { name: 'White over lilac / denim', exact: true }));
  await expect(page.locator('[data-style=skater] img')).toHaveAttribute('src', /combinations\/editorial\/lilac-tee--blue-jeans--cloud-white\.webp\?v=[a-f0-9]{12}$/);
  await click(page, page.locator('#combination-preview'));
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.locator('.outfit-desk').evaluate(node => {
      const box = (selector: string) => {
        const rect = node.querySelector(selector)!.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      };
      return { photo: box('#look-scene'), bar: box('.outfit-caption'), score: box('.fashion-score'),
        caption: box('.cover-caption'), rating: box('.personal-rating') };
    });
    expect(geometry.photo.width / geometry.photo.height).toBeCloseTo(3 / 4, 2);
    expect(geometry.bar.top).toBeGreaterThanOrEqual(geometry.photo.bottom);
    expect(geometry.score.right).toBeLessThanOrEqual(geometry.caption.left);
    expect(geometry.caption.right).toBeLessThanOrEqual(geometry.rating.left);
    for (const [selector, dialog] of [['.fashion-score', '#fashion-dialog'], ['.personal-rating', '#personal-rating-dialog']]) {
      const button = page.locator(`#look-rating ${selector}`);
      await button.scrollIntoViewIfNeeded(); await button.focus(); await page.keyboard.press('Enter');
      await expect(page.locator(dialog)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    expect(await page.locator('#look-scene').evaluate(node => getComputedStyle(node, '::before').display)).toBe('none');
  }
  await click(page, page.locator('#save-look'));
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card img')).toHaveAttribute('src', /combinations\/editorial\//);
});

test('left panels stay sharp, preview stays rounded and scrollbar-free galleries remain scrollable', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    for (const [panel, selector] of [['wardrobe', '.wardrobe'], ['combinations', '.combinations'], ['stylist', '.stylist']]) {
      await page.locator(`.panel-tabs [data-panel=${panel}]`).click();
      const radii = await page.locator(selector!).evaluate(node => {
        const style = getComputedStyle(node);
        return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius];
      });
      expect(radii).toEqual(['0px', '0px', '0px', '0px']);
      await bounds(page);
    }
    expect(await page.locator('.outfit-desk').evaluate(node => getComputedStyle(node).borderRadius)).toBe('16px');
    for (const [panel, selector] of [['wardrobe', '#garments'], ['combinations', '#combination-pages']]) {
      await page.locator(`.panel-tabs [data-panel=${panel}]`).click();
      const gallery = page.locator(selector!);
      expect(await gallery.evaluate(node => ({
        hidden: getComputedStyle(node).scrollbarWidth,
        overflow: getComputedStyle(node).overflowY,
        scrollable: node.scrollHeight > node.clientHeight,
      }))).toEqual({ hidden: 'none', overflow: 'auto', scrollable: true });
      await gallery.focus(); await page.keyboard.press('Home');
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
      await page.keyboard.press('PageDown');
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
      await page.keyboard.press('Home');
      await gallery.hover(); await page.mouse.wheel(0, 400);
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    }
    await choosePieces(page, 'white-tee', 'black-cargos');
    await click(page, page.locator('[data-garment=charcoal-half-sleeve]'));
    await page.locator('.panel-tabs [data-panel=preview]').evaluate(node => {
      if (node.checkVisibility()) (node as HTMLButtonElement).click();
    });
    const rail = page.locator('#selected-look');
    expect(await rail.evaluate(node => getComputedStyle(node).scrollbarWidth)).toBe('none');
    if (await rail.evaluate(node => node.scrollHeight > node.clientHeight)) {
      await rail.focus(); await page.keyboard.press('End');
      await expect.poll(() => rail.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
  }
});

test('reduced transparency and forced colors override the slider without changing owned photographs', async ({ page }) => {
  await page.goto('./'); await enter(page); await openOptions(page);
  const range = page.getByRole('slider', { name: 'Glass opacity strength' });
  await range.focus(); await page.keyboard.press('Home');
  const image = await page.locator('#look-photo img').getAttribute('src');
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-transparency:reduce)').matches)).toBe(true);
    const menu = page.getByRole('region', { name: 'Magazine options' });
    expect(await menu.evaluate(node => getComputedStyle(node).backdropFilter)).toBe('none');
    expect(await menu.evaluate(node => getComputedStyle(node).backgroundColor)).not.toContain('rgba');
    expect(await page.locator('#look-scene').evaluate(node => getComputedStyle(node, '::before').display)).toBe('none');
    await range.focus(); await page.keyboard.press('End');
    expect(await menu.evaluate(node => getComputedStyle(node).backdropFilter)).toBe('none');
    await session.send('Emulation.setEmulatedMedia', { features: [] });
  } finally { await session.detach(); }
  await page.emulateMedia({ forcedColors: 'active' });
  const menu = page.getByRole('region', { name: 'Magazine options' });
  expect(await menu.evaluate(node => getComputedStyle(node).backdropFilter)).toBe('none');
  expect(await menu.evaluate(node => getComputedStyle(node).boxShadow)).toBe('none');
  await range.focus(); await expect(range).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open options menu' })).toBeFocused();
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
});

test('a surface-setting write failure keeps the visit usable and visibly reports that it was not persisted', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const before = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full fixture', 'QuotaExceededError'); };
  });
  await openOptions(page);
  const range = page.getByRole('slider', { name: 'Glass opacity strength' });
  await range.focus(); await page.keyboard.press('Home');
  await expect(range).toHaveValue('0');
  await expect(page.locator('#storage-notice')).toBeVisible();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(before);
  await page.reload(); await enter(page); await openOptions(page);
  await expect(page.getByRole('slider', { name: 'Glass opacity strength' })).toHaveValue('100');
});
