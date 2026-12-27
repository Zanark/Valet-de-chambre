import { expect, test, type Locator, type Page } from '@playwright/test';
import { bounds, choosePieces, click, enter, openOptions, openPanel, openStyle, screen, select, setTheme } from './viewport-helpers';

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

test('all corrected covers preserve exact native photographic pixels outside their original word region', async ({ page }) => {
  await page.goto('./');
  const results = await page.evaluate(async () => {
    const receipt: { outputs: { path?: string; source?: { path: string }; wordRegion?: [number, number, number, number] }[] } =
      await (await fetch('editorial/brand/v1/render.json')).json();
    const load = async (path: string) => {
      const image = new Image();
      image.src = path;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      context.drawImage(image, 0, 0);
      return { width: canvas.width, height: canvas.height,
        pixels: context.getImageData(0, 0, canvas.width, canvas.height).data };
    };
    const checked = [];
    for (const output of receipt.outputs) {
      if (!output.path || !output.source || !output.wordRegion) continue;
      const [source, corrected] = await Promise.all([
        load(output.source.path.replace(/^public\//, '')), load(output.path),
      ]);
      const [left, top, right, bottom] = output.wordRegion;
      let outside = 0, inside = 0;
      for (let pixel = 0; pixel < source.width * source.height; pixel++) {
        const index = pixel * 4;
        if (source.pixels[index] === corrected.pixels[index] &&
            source.pixels[index + 1] === corrected.pixels[index + 1] &&
            source.pixels[index + 2] === corrected.pixels[index + 2] &&
            source.pixels[index + 3] === corrected.pixels[index + 3]) continue;
        const x = pixel % source.width, y = Math.floor(pixel / source.width);
        if (x >= left && x < right && y >= top && y < bottom) inside++;
        else outside++;
      }
      checked.push({ path: output.path, sourceSize: [source.width, source.height],
        correctedSize: [corrected.width, corrected.height], outside, inside });
    }
    return checked;
  });
  expect(results).toHaveLength(56);
  for (const result of results) {
    expect(result.correctedSize, result.path).toEqual(result.sourceSize);
    expect(result.outside, result.path).toBe(0);
    expect(result.inside, result.path).toBeGreaterThan(0);
  }
});

test('the corrected Henley cover keeps its outfit and clean saved photograph across reload', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'texture');
  await family.locator('[data-gallery-top=texture]').selectOption('brown-waffle');
  await family.locator('[data-gallery-bottom=texture]').selectOption('blue-jeans');
  await select(page, family.locator('details[data-style-options] [data-gallery-hem]'), 'tucked');
  await click(page, family.locator('[data-use-style=texture]'));
  await click(page, page.locator('#combination-preview'));
  const cover = /editorial\/brand\/v1\/brown-waffle--blue-jeans--tucked\.webp\?v=[a-f0-9]{12}$/;
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', cover);
  await expect(page.locator('#current-title')).toHaveText('Cocoa and washed blue');
  await click(page, page.locator('#save-look'));
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card img')).toHaveAttribute('src',
    /editorial\/combinations\/editorial\/brown-waffle--blue-jeans--tucked\.webp\?v=/);
  await page.reload(); await enter(page);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', cover);
});

test('the repaired editorial loads its native master in the preview without filtering, changing hem or borrowing another outfit', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'lilac-tee', bottomId: 'blue-jeans', tuck: 'untucked' }, saved: [], theme: 'dark',
  })));
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 1920, height: 1350 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const image = page.locator('#look-photo img');
    await expect(image).toHaveAttribute('src', /editorial\/quality\/v1\/pastel-cover\.webp\?v=/);
    const rendered = await image.evaluate(async (node: HTMLImageElement) => {
      await node.decode();
      const box = node.getBoundingClientRect();
      return { width: node.naturalWidth, height: node.naturalHeight, displayed: box.width,
        filter: getComputedStyle(node).filter, opacity: getComputedStyle(node).opacity };
    });
    expect([rendered.width, rendered.height]).toEqual([1086, 1448]);
    expect(rendered.width).toBeGreaterThanOrEqual(rendered.displayed);
    expect(rendered.filter).toBe('none'); expect(rendered.opacity).toBe('1');
    await expect(page.locator('#current-title')).toHaveText('Pastel in motion');
    await bounds(page);
  }
  await page.reload(); await enter(page);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /quality\/v1\/pastel-cover/);
});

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

const releaseFixture = {
  sourceSha: 'a'.repeat(40),
  builtAt: '2026-01-20T19:00:00.000Z',
  workflowUrl: 'https://github.com/Zanark/Valet-de-chambre/actions/runs/1234',
};
const deploymentsApi = 'https://api.github.com/repos/Zanark/Valet-de-chambre/deployments';

test('options show a verified Pages release date directly above Editor’s note without changing keyboard focus', async ({ page }) => {
  let releaseReads = 0;
  await page.route('**/release-status.json', route => {
    releaseReads++;
    return route.fulfill({ json: releaseFixture });
  });
  await page.route(`${deploymentsApi}**`, route => {
    const url = new URL(route.request().url());
    const deployments = [2, 1].map(id => ({
      id, sha: releaseFixture.sourceSha, environment: 'github-pages', created_at: '2026-01-20T19:04:00Z',
    }));
    const status = {
      state: 'success', environment: 'github-pages', environment_url: 'https://zanark.github.io/Valet-de-chambre/',
      created_at: '2026-01-20T19:05:06Z', updated_at: '2026-01-21T08:00:00Z',
      log_url: `${releaseFixture.workflowUrl}/job/5678`,
    };
    let json: unknown;
    if (url.pathname.endsWith('/2/statuses')) {
      json = [{ ...status, log_url: status.log_url.replace('/1234/', '/1235/'), created_at: '2026-01-20T20:00:00Z' }];
    } else if (url.pathname.endsWith('/1/statuses')) {
      json = [{ ...status, state: 'inactive', created_at: '2026-01-21T08:00:00Z' }, status];
    } else {
      expect(url.searchParams.get('sha')).toBe(releaseFixture.sourceSha);
      expect(url.searchParams.get('environment')).toBe('github-pages');
      json = deployments;
    }
    return route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });

  await page.goto('./'); await enter(page);
  const toggle = page.getByRole('button', { name: /^(Open|Close) options menu$/ });
  const panel = page.getByRole('region', { name: 'Magazine options' });
  const row = page.locator('.editorial-menu-release-date');
  await expect(row).toBeHidden();
  expect(releaseReads).toBe(0);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 700 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await toggle.focus(); await page.keyboard.press('ArrowDown');
    const status = panel.getByRole('status').and(row);
    await expect(status).toHaveText('Last deployed: 21 Jan 2026, 00:35 IST');
    await expect(status.locator('time')).toHaveAttribute('datetime', '2026-01-20T19:05:06.000Z');
    await expect(panel.locator('.editorial-menu-release-date + #about-button')).toBeFocused();
    const [box, menu] = await Promise.all([status.boundingBox(), panel.boundingBox()]);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(menu!.y + menu!.height);
    expect(await panel.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(row).toBeHidden(); await expect(toggle).toBeFocused();
  }
  expect(releaseReads).toBe(1);
});

test('options distinguish a build timestamp from a deployment and show when neither is known', async ({ page }) => {
  await page.route('**/release-status.json', route => route.fulfill({ json: releaseFixture }));
  await page.route(`${deploymentsApi}**`, route => route.fulfill({
    status: 403, headers: { 'access-control-allow-origin': '*' },
  }));
  await page.goto('./'); await enter(page); await openOptions(page);
  const status = page.getByRole('region', { name: 'Magazine options' })
    .getByRole('status').and(page.locator('.editorial-menu-release-date'));
  await expect(status).toHaveText('Release built: 21 Jan 2026, 00:30 IST');
  await expect(status.locator('time')).toHaveAttribute('datetime', releaseFixture.builtAt);

  await page.unroute('**/release-status.json');
  await page.route('**/release-status.json', route => route.fulfill({ json: { ...releaseFixture, sourceSha: 'unknown' } }));
  await page.reload(); await enter(page); await openOptions(page);
  await expect(status).toHaveText('Last deployed: unavailable');
  await expect(status.locator('time')).toHaveCount(0);
});

test('options open the GitHub repository in an isolated new tab from desktop and phone keyboards', async ({ page, context }) => {
  const repositoryUrl = 'https://github.com/Zanark/Valet-de-chambre';
  await context.route(repositoryUrl, route => route.fulfill({
    contentType: 'text/html', body: '<title>Repository navigation fixture</title>',
  }));
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const toggle = page.getByRole('button', { name: /^(Open|Close) options menu$/ });
      await toggle.focus(); await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Guided tutorial', exact: true })).toBeFocused();
      await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
      const repository = page.getByRole('link', { name: 'GitHub repository (opens in a new tab)' });
      await expect(repository).toBeFocused();
      await expect(repository).toHaveAttribute('href', repositoryUrl);
      const linkBox = await repository.boundingBox();
      const actionBox = await page.locator('#about-button').boundingBox();
      expect(linkBox!.height).toBeGreaterThanOrEqual(44);
      expect(linkBox!.x).toBeCloseTo(actionBox!.x, 0);
      const opened = context.waitForEvent('page');
      await page.keyboard.press('Enter');
      const tab = await opened;
      await tab.waitForURL(repositoryUrl);
      expect(await tab.evaluate(() => window.opener === null)).toBe(true);
      await tab.close();
      await page.keyboard.press('Escape');
    }
  }
});

test('the enlarged masthead keeps a fixed navbar and balanced breathing room without covering navigation', async ({ page }) => {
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
    const headerInset = viewport.width <= 400 ? 8 : 19;
    expect(header.left).toBeGreaterThanOrEqual(headerInset);
    expect(header.right).toBeGreaterThanOrEqual(headerInset);
    expect(header.height).toBe(viewport.height <= 500 ? 64 : viewport.width <= 600 ? 88 : 92);
    const previousFont = viewport.height <= 500 ? 18 : viewport.width <= 600 ? Math.min(20, Math.max(12, viewport.width * .038)) : 28;
    expect(header.fontSize).toBeCloseTo(previousFont * 1.5, 2);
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
      if (view === 'studio') {
        expect(padding[0]).toBe(viewport.width <= 600 ? 20 : 30);
        expect(padding[2]).toBe(4);
        expect(padding[1]).toBeGreaterThanOrEqual(19);
        expect(padding[3]).toBe(padding[1]);
      } else {
        expect(padding.every(value => value >= 19)).toBe(true);
        expect(new Set(padding).size).toBe(1);
      }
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

test('the 1.5x logo preserves navbar dimensions and clear controls at responsive boundaries in both themes', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const viewport of [
      { width: 2457, height: 1100 }, { width: 1440, height: 900 },
      { width: 1281, height: 900 }, { width: 1280, height: 900 },
      { width: 1051, height: 768 }, { width: 1050, height: 768 },
      { width: 768, height: 1024 }, { width: 760, height: 1024 },
      { width: 601, height: 844 }, { width: 600, height: 844 },
      { width: 401, height: 844 }, { width: 400, height: 844 },
      { width: 390, height: 844 }, { width: 320, height: 568 },
      { width: 844, height: 390 },
      { width: 600, height: 390 }, { width: 640, height: 390 },
      { width: 568, height: 320 },
    ]) {
      await page.setViewportSize(viewport);
      await page.evaluate(() => document.fonts.ready);
      const header = await page.locator('.topbar').evaluate(node => {
        const rect = (element: Element) => {
          const box = element.getBoundingClientRect();
          return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height };
        };
        const brand = node.querySelector('.wordmark')!;
        const controls = [...node.querySelectorAll('button')].map(rect).filter(box => box.width > 0 && box.height > 0);
        const box = rect(node), logo = rect(brand);
        const overlaps = (a: typeof box, b: typeof box) =>
          a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
        const labelsFit = [...node.querySelectorAll('.tabs button')].every(button => {
          const target = rect(button);
          const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
          for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(text);
            if ([...range.getClientRects()].some(label => label.width > 0 && label.height > 0 &&
              (label.left < target.left - 1 || label.right > target.right + 1 ||
                label.top < target.top - 1 || label.bottom > target.bottom + 1))) return false;
          }
          return true;
        });
        return {
          box, logo, controls, labelsFit, font: parseFloat(getComputedStyle(brand).fontSize),
          text: brand.textContent!.replace(/\s/g, ''), transform: getComputedStyle(brand).transform,
          collisions: controls.some(control => overlaps(logo, control)) ||
            controls.some((control, index) => controls.slice(index + 1).some(other => overlaps(control, other))),
        };
      });
      const label = `${theme} ${viewport.width}x${viewport.height}`;
      const previousFont = viewport.height <= 500 ? 18 : viewport.width <= 600 ? Math.min(20, Math.max(12, viewport.width * .038)) : 28;
      const gutter = Math.min(40, Math.max(20, viewport.width * .024));
      expect(header.font, label).toBeCloseTo(previousFont * 1.5, 2);
      expect(header.box.height, label).toBe(viewport.height <= 500 ? 64 : viewport.width <= 600 ? 88 : viewport.width <= 1050 ? 86 : 92);
      expect(header.box.left, label).toBeCloseTo(gutter, 1);
      expect(header.box.width, label).toBeCloseTo(viewport.width - 2 * gutter, 1);
      expect(header.text, label).toBe('VALETdeCHAMBRE');
      expect(header.transform, label).toBe('none');
      expect(header.collisions, label).toBe(false);
      expect(header.labelsFit, label).toBe(true);
      for (const box of [header.logo, ...header.controls]) {
        expect(box.left, label).toBeGreaterThanOrEqual(header.box.left - 1);
        expect(box.right, label).toBeLessThanOrEqual(header.box.right + 1);
        expect(box.top, label).toBeGreaterThanOrEqual(header.box.top - 1);
        expect(box.bottom, label).toBeLessThanOrEqual(header.box.bottom + 1);
      }
      for (const control of header.controls) {
        expect(control.width, label).toBeGreaterThanOrEqual(44);
        expect(control.height, label).toBeGreaterThanOrEqual(44);
      }
      await expect(page.locator('.topbar .theme-sun')).toHaveCount(1);
      await expect(page.locator('.topbar .theme-moon')).toHaveCount(1);
    }
  }
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.locator('.topbar .theme-toggle-label')).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) {
  test(`0%, default 100% and 200% change only glass strength and survive ${theme}-theme reloads`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await setTheme(page, theme);
    const baseline = await surface(page);
    for (const value of [100, 0, 200]) {
      await openOptions(page);
      const range = page.getByRole('slider', { name: 'Glass opacity strength' });
      await range.focus();
      await page.keyboard.press('Home');
      if (value === 200) await page.keyboard.press('End');
      if (value === 100) {
        await page.keyboard.press('ArrowRight');
        await expect(range).toHaveValue('1');
        await page.keyboard.press('Home');
        for (let i = 0; i < 5; i++) await page.keyboard.press('PageUp');
      }
      await expect(range).toHaveValue(String(value));
      await expect(range).toHaveAttribute('aria-valuetext', `${value}%${value === 100 ? ', default' : ''}`);
      await expect(page.locator('.editorial-glass-setting output')).toHaveText(`${value}%`);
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
  });
}

test('garment transparency fades only the grainy backing, keeps white cloth opaque and persists independently', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  const image = page.locator('[data-garment=white-tee] img');
  const source = await image.getAttribute('src');
  const pixels = await image.evaluate(async (node: HTMLImageElement) => {
    await node.decode();
    const canvas = document.createElement('canvas');
    canvas.width = node.naturalWidth; canvas.height = node.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(node, 0, 0);
    return { corner: [...context.getImageData(0, 0, 1, 1).data], cloth: [...context.getImageData(300, 400, 1, 1).data] };
  });
  expect(pixels.corner[3]).toBe(0);
  expect(pixels.cloth[3]).toBe(255);
  expect(Math.min(...pixels.cloth.slice(0, 3))).toBeGreaterThan(180);
  for (const [theme, value] of [['light', 200], ['dark', 100], ['dark', 0]] as const) {
    await setTheme(page, theme);
    await openOptions(page);
    const slider = page.getByRole('slider', { name: 'Garment background transparency' });
    await slider.focus();
    await page.keyboard.press('Home');
    if (value === 200) await page.keyboard.press('End');
    if (value === 100) {
      await page.keyboard.press('ArrowRight');
      await expect(slider).toHaveValue('1');
      await page.keyboard.press('Home');
      for (let i = 0; i < 5; i++) await page.keyboard.press('PageUp');
    }
    await expect(slider).toHaveValue(String(value));
    const styles = await page.locator('[data-garment=white-tee] .garment-product').evaluate(node => ({
      backing: getComputedStyle(node, '::before').opacity,
      grain: getComputedStyle(node, '::before').backgroundImage,
      animation: getComputedStyle(node, '::before').animationName,
      image: getComputedStyle(node.querySelector('img')!).opacity,
      frame: getComputedStyle(node).opacity,
    }));
    expect(Number(styles.backing)).toBeCloseTo(1 - value / 200);
    expect(styles.grain).toContain('/editorial/grain.png');
    expect(styles.animation).toBe('none');
    expect(styles.image).toBe('1'); expect(styles.frame).toBe('1');
    await expect(image).toHaveAttribute('src', source!);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).garmentTransparency)).toBe(value);
    await page.keyboard.press('Escape');
    await page.reload(); await enter(page);
    await openOptions(page);
    await expect(slider).toHaveValue(String(value));
    await page.keyboard.press('Escape');
  }
  await bounds(page);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.locator('[data-garment=white-tee] .garment-product')).toHaveCSS('opacity', '1');
  expect(await page.locator('[data-garment=white-tee] .garment-product').evaluate(node => getComputedStyle(node, '::before').opacity)).toBe('1');
});

test('backing settings report blocked persistence rather than pretending the choice was saved', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Blocked fixture', 'QuotaExceededError'); };
  });
  await page.goto('./'); await enter(page); await openOptions(page);
  const slider = page.getByRole('slider', { name: 'Garment background transparency' });
  await slider.focus(); await page.keyboard.press('End');
  await expect(slider).toHaveValue('200');
  await expect(page.locator('#storage-notice')).toBeVisible();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
});

test('clear garment corners show the viewport wallpaper through opaque cards while cloth and labels stay intact @local-visual-audit', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'sand-tee', bottomId: 'black-cargos', layered: true },
    saved: [], theme: 'dark', surfaceStrength: 200, garmentTransparency: 100,
  })));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('./'); await enter(page);
  await page.locator('#search').fill('white oversized half sleeve');
  const frame = page.locator('#garments .garment-product');
  await expect(frame).toHaveCount(1);
  await frame.locator('img').evaluate((node: HTMLImageElement) => node.decode());
  const transparency = async (value: number) => {
    await openOptions(page);
    await page.getByRole('slider', { name: 'Garment background transparency' }).evaluate((node: HTMLInputElement, value) => {
      node.value = String(value); node.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    await page.keyboard.press('Escape');
  };
  const pixels = async (points: { x: number; y: number }[]) => {
    const screenshot = await page.screenshot();
    return page.evaluate(async ({ data, points }) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
      const scale = image.width / innerWidth;
      return points.map(point => [...context.getImageData(Math.floor(point.x * scale), Math.floor(point.y * scale), 1, 1).data].slice(0, 3));
    }, { data: screenshot.toString('base64'), points });
  };
  const clearCorners = async (target: Locator) => {
    await screen(page, target);
    await target.scrollIntoViewIfNeeded();
    const box = (await target.boundingBox())!;
    const points = [
      { x: box.x + 8, y: box.y + 8 }, { x: box.x + box.width - 8, y: box.y + 8 },
      { x: box.x + 8, y: box.y + box.height - 8 }, { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    ];
    const clear = await pixels(points);
    const hidden = await page.addStyleTag({ content: '.issue-shell > :not(.ambient-wallpaper) { visibility: hidden !important; }' });
    const wallpaper = await pixels(points);
    await hidden.evaluate(node => node.parentNode!.removeChild(node));
    for (let point = 0; point < 3; point++) for (let channel = 0; channel < 3; channel++) {
      expect(Math.abs(clear[point]![channel]! - wallpaper[point]![channel]!)).toBeLessThanOrEqual(3);
    }
    return { points, clear };
  };
  for (const theme of ['dark', 'light'] as const) {
    await setTheme(page, theme);
    for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await frame.scrollIntoViewIfNeeded();
      await transparency(200);
      const { points, clear } = await clearCorners(frame);
      const label = page.locator('#garments .garment-info');
      await expect(label).toBeVisible(); await expect(label).toHaveCSS('opacity', '1');
      await transparency(0); const solid = await pixels(points);
      await transparency(100); const middle = await pixels(points);
      for (let channel = 0; channel < 3; channel++) {
        expect(solid[0]![channel]!).toBeGreaterThan(240);
        expect(Math.abs(middle[0]![channel]! - (solid[0]![channel]! + clear[0]![channel]!) / 2)).toBeLessThanOrEqual(3);
        expect(Math.abs(solid[3]![channel]! - clear[3]![channel]!)).toBeLessThanOrEqual(1);
        expect(Math.abs(middle[3]![channel]! - clear[3]![channel]!)).toBeLessThanOrEqual(1);
      }
      await bounds(page);
    }
  }
  await transparency(200);
  await choosePieces(page, 'white-tee', 'black-cargos');
  await clearCorners(page.locator('#selected-look .garment-product').first());
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await clearCorners(page.locator('#garments .garment-product').last());
  await page.locator('.topbar [data-nav=tools]').click();
  await clearCorners(page.locator('#tools-view .outfit-board .board-piece-photo').first());
  await page.locator('.topbar [data-nav=studio]').click();
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#search').fill('white oversized');
  await expect.poll(() => frame.evaluate(node => {
    const drift = (element: Element) => element.getAnimations({ subtree: true })
      .find(animation => animation instanceof CSSAnimation && animation.animationName === 'ambient-drift');
    const outer = drift(document.querySelector('.ambient-wallpaper')!), inner = drift(node);
    return outer?.playState === 'running' && inner?.playState === 'running'
      ? Math.abs(Number(outer.currentTime) - Number(inner.currentTime)) : Infinity;
  })).toBeLessThan(2);
  await page.locator('#issue').evaluate(node => node.style.setProperty('--preview-target-a', '#ff0022'));
  await page.locator('#search').fill('White oversized');
  await expect(frame.locator('.garment-wallpaper')).toBeVisible();
  await expect.poll(() => frame.evaluate(node => {
    const source = document.querySelector<HTMLElement>('.ambient-wallpaper')!;
    const window = node.querySelector<HTMLElement>('.garment-wallpaper')!;
    return {
      synchronized: getComputedStyle(source, '::before').getPropertyValue('--preview-a') === getComputedStyle(window, '::before').getPropertyValue('--preview-a'),
      sourceRunning: source.getAnimations({ subtree: true }).some(animation => animation instanceof CSSTransition && animation.transitionProperty === '--preview-a'),
      shellRunning: source.parentElement!.getAnimations().some(animation => animation instanceof CSSTransition && animation.transitionProperty === '--preview-a'),
    };
  })).toEqual({ synchronized: true, sourceRunning: true, shellRunning: false });
});

test('a pending garment drift start rejoins the source clock when motion resumes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' },
    saved: [], theme: 'dark', garmentTransparency: 100,
  })));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.locator('#search').fill('white oversized');
  await expect(page.locator('#garments .garment-product')).toHaveCount(1);
  await page.evaluate(() => {
    const getAnimations = Element.prototype.getAnimations;
    const delayed = new WeakSet<Animation>();
    Element.prototype.getAnimations = function (options) {
      const animations = getAnimations.call(this, options);
      if (this.matches('.garment-wallpaper') && this.parentElement?.matches('#garments .garment-product')) {
        for (const local of animations) if (local instanceof CSSAnimation && local.animationName === 'ambient-drift' && !delayed.has(local)) {
          delayed.add(local);
          const source = getAnimations.call(document.querySelector('.ambient-wallpaper')!, { subtree: true })
            .find(animation => animation instanceof CSSAnimation && animation.animationName === 'ambient-drift')!;
          Object.defineProperty(local, 'ready', { value: Promise.all([source.ready, local.ready]).then(() =>
            new Promise<Animation>(resolve => setTimeout(() => {
              local.startTime = Number(source.startTime) + 50;
              document.documentElement.dataset.delayedDriftStart = 'injected';
              resolve(local);
            }, 150))) });
        }
      }
      return animations;
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#search').fill('');
  await page.locator('#search').fill('White oversized');
  await expect(page.locator('html')).toHaveAttribute('data-delayed-drift-start', 'injected');
  await expect.poll(() => page.locator('#garments .garment-product').evaluate(node => {
    const drift = (element: Element) => element.getAnimations({ subtree: true })
      .find(animation => animation instanceof CSSAnimation && animation.animationName === 'ambient-drift');
    const source = drift(document.querySelector('.ambient-wallpaper')!), local = drift(node);
    return source?.playState === 'running' && local?.playState === 'running'
      ? Math.abs(Number(source.currentTime) - Number(local.currentTime)) : Infinity;
  })).toBeLessThan(2);
});

test('native dropdown options use opaque contrasting theme colours and preserve keyboard selection', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'texture');
  const bottom = family.locator('[data-gallery-bottom=texture]');
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    const popup = await bottom.evaluate(node => {
      const option = getComputedStyle(node.querySelector('option')!);
      return { ink: option.color, background: option.backgroundColor, scheme: getComputedStyle(node).colorScheme };
    });
    expect(popup.scheme).toBe(theme);
    expect(popup.background).toBe(theme === 'dark' ? 'rgb(35, 37, 33)' : 'rgb(244, 240, 232)');
    expect(popup.ink).toBe(theme === 'dark' ? 'rgb(245, 240, 229)' : 'rgb(36, 42, 40)');
    await bottom.selectOption('black-cargos');
    await bottom.focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    await expect(bottom).toHaveValue('deep-charcoal-cargos');
  }
  await page.emulateMedia({ forcedColors: 'active' });
  const forced = await bottom.evaluate(node => {
    const style = getComputedStyle(node.querySelector('option')!);
    return { ink: style.color, background: style.backgroundColor, adjust: style.forcedColorAdjust };
  });
  expect(forced.ink).not.toBe(forced.background);
  expect(forced.adjust).toBe('auto');
});

test('clean galleries open lettered covers with an independent, keyboard-interactive assessment bar below', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/white-tee--black-cargos--tucked\.webp\?v=[a-f0-9]{12}$/);
  const full = await openStyle(page, 'minimal');
  await expect(full.locator('[data-use-style=minimal] img')).toHaveAttribute('src', /combinations\/editorial\/white-tee--black-cargos--tucked\.webp\?v=[a-f0-9]{12}$/);
  const skater = await openStyle(page, 'grunge');
  await skater.locator('[data-gallery-outer=grunge]').selectOption('white-half-sleeve');
  await skater.locator('[data-gallery-bottom=grunge]').selectOption('blue-jeans');
  await expect(skater.locator('[data-use-style=grunge] img')).toHaveAttribute('src', /combinations\/editorial\/lilac-tee--blue-jeans--cloud-white\.webp\?v=[a-f0-9]{12}$/);
  await click(page, page.locator('#combination-preview'));
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.locator('.outfit-desk').evaluate(node => {
      const box = (selector: string) => {
        const rect = node.querySelector(selector)!.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      };
      return { photo: box('#look-scene'), bar: box('.outfit-caption'), score: box('.fashion-score'),
        caption: box('.cover-caption'), rating: box('.personal-rating'), heart: box('#save-look') };
    });
    expect(geometry.photo.width / geometry.photo.height).toBeCloseTo(3 / 4, 2);
    expect(geometry.bar.top).toBeGreaterThanOrEqual(geometry.photo.bottom);
    expect(geometry.caption.bottom).toBeLessThanOrEqual(geometry.score.top);
    expect(geometry.caption.bottom).toBeLessThanOrEqual(geometry.rating.top);
    expect(geometry.score.right).toBeLessThan(geometry.rating.left);
    expect(geometry.rating.right).toBeLessThan(geometry.heart.left);
    expect(geometry.score.width).toBeCloseTo(geometry.rating.width, 0);
    expect(geometry.caption.left).toBeCloseTo(geometry.score.left, 0);
    expect(geometry.caption.right).toBeCloseTo(geometry.heart.right, 0);
    expect(geometry.heart.top).toBeCloseTo(geometry.rating.top, 0);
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
      await openPanel(page, panel);
      const radii = await page.locator(selector!).evaluate(node => {
        const style = getComputedStyle(node);
        return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius];
      });
      expect(radii).toEqual(['0px', '0px', '0px', '0px']);
      await bounds(page);
    }
    expect(await page.locator('.outfit-desk').evaluate(node => getComputedStyle(node).borderRadius)).toBe('16px');
    for (const [panel, selector] of [['wardrobe', '#garments'], ['combinations', '#combination-pages']]) {
      await openPanel(page, panel);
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
      await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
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

test('Perlin strength controls only its static texture, persists and remains reachable on small screens', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const image = await page.locator('#look-photo img').getAttribute('src');
  const texture = page.locator('.ambient-perlin');
  await expect.poll(() => texture.evaluate(element => getComputedStyle(element).backgroundImage)).toContain('blob:');
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await openOptions(page);
    const range = page.getByRole('slider', { name: 'Perlin noise strength' });
    await range.focus(); await page.keyboard.press('End');
    await expect(range).toHaveValue('100');
    expect(await texture.evaluate(element => getComputedStyle(element).opacity)).toBe('0.5');
    await page.keyboard.press('Home');
    await expect(range).toHaveAttribute('aria-valuetext', '0%, off');
    expect(await texture.evaluate(element => getComputedStyle(element).opacity)).toBe('0');
    await expect(page.locator('.editorial-perlin-setting output')).toHaveText('0%');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open options menu' })).toBeFocused();
    await page.reload(); await enter(page);
    expect(await texture.evaluate(element => getComputedStyle(element).opacity)).toBe('0');
    await openOptions(page);
    await expect(page.getByRole('slider', { name: 'Perlin noise strength' })).toHaveValue('0');
    await page.keyboard.press('Escape');
    await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
    await bounds(page);
  }
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).perlinStrength)).toBe(0);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.locator('.ambient-wallpaper')).toBeHidden();
});

test('an unsaved Perlin adjustment reports storage failure and a generation failure preserves the gradient', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const before = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full fixture', 'QuotaExceededError'); };
  });
  await openOptions(page);
  const range = page.getByRole('slider', { name: 'Perlin noise strength' });
  await range.focus(); await page.keyboard.press('End');
  await expect(range).toHaveValue('100');
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(before);
  await page.reload(); await enter(page); await openOptions(page);
  await expect(range).toHaveValue('35');
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    let calls = 0;
    HTMLCanvasElement.prototype.toBlob = function (...args: Parameters<typeof original>) {
      if (++calls === 2) throw new Error('Perlin fixture');
      return original.apply(this, args);
    };
  });
  await page.reload(); await enter(page);
  await expect(page.locator('.toast')).toContainText('Perlin noise unavailable');
  expect(await page.locator('.ambient-wallpaper').evaluate(element => getComputedStyle(element, '::before').backgroundImage)).toContain('radial-gradient');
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
