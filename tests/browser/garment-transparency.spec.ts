import { expect, test, type Locator, type Page } from '@playwright/test';
import { choosePieces, click, enter, openOptions, screen, select, setTheme, tool } from './viewport-helpers';
import { outfitImageCoverage } from '../../src/outfit-image-coverage';

async function backing(page: Page, value: number): Promise<void> {
  await page.locator('input[name=garmentTransparency]').evaluate((node: HTMLInputElement, value) => {
    node.value = String(value);
    node.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

async function surface(frame: Locator) {
  await expect(frame.locator(':scope > .garment-wallpaper')).toHaveCount(1);
  return frame.evaluate(node => ({
    background: getComputedStyle(node).backgroundColor,
    backing: Number(getComputedStyle(node, '::before').opacity),
    opacity: getComputedStyle(node).opacity,
    images: [...node.querySelectorAll('img')].map(image => ({
      source: image.getAttribute('src'), opacity: getComputedStyle(image).opacity, filter: getComputedStyle(image).filter,
    })),
    nestedBackings: node.querySelectorAll('.garment-product').length,
  }));
}

test('one backing reaches catalogue, opened boards, Compare, selection and private-tool consumers without fading content', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const selection = outfitImageCoverage().combinations.find(recipe => !recipe.supportedByApp)!;
  expect(selection).toBeDefined();
  await choosePieces(page, selection.garmentIds[0], selection.garmentIds.at(-1)!);
  if (selection.garmentIds.length === 3) await click(page, page.locator(`[data-garment="${selection.garmentIds[1]}"]`));
  await openOptions(page);
  const slider = page.getByRole('slider', { name: 'Garment background transparency' });
  await expect(slider).toHaveAttribute('max', '200');
  await expect(slider).toHaveAttribute('step', '1');
  await slider.focus(); await page.keyboard.press('End');
  await expect(slider).toHaveValue('200');
  await expect(slider).toHaveAttribute('aria-valuetext', /fully transparent/);
  await page.keyboard.press('ArrowLeft'); await expect(slider).toHaveValue('199');
  await expect(page.locator('.editorial-garment-setting output')).toHaveText('199%');
  await page.keyboard.press('Home'); await expect(slider).toHaveValue('0');
  await page.keyboard.press('Escape');

  const check = async (frame: Locator) => {
    await expect(frame).toBeVisible();
    let sources: string[] | undefined;
    for (const value of [0, 100, 200]) {
      await backing(page, value);
      const styles = await surface(frame);
      expect(styles.background).toBe('rgba(0, 0, 0, 0)');
      expect(styles.backing).toBe(1 - value / 200);
      expect(styles.opacity).toBe('1');
      expect(styles.nestedBackings).toBe(0);
      expect(styles.images.length).toBeGreaterThan(0);
      for (const image of styles.images) {
        expect(image.opacity).toBe('1'); expect(image.filter).toBe('none');
      }
      const current = styles.images.map(image => image.source!);
      if (sources) expect(current).toEqual(sources);
      sources = current;
    }
  };
  await page.locator('[data-panel=preview]').click();
  await check(page.locator('.selection-board .outfit-board'));
  await page.locator('[data-panel=boards]').click();
  await check(page.locator('#board-grid .outfit-board').first());
  await page.locator('#board-grid [data-open-board]').first().click();
  const detail = page.locator('#board-detail .outfit-board');
  await check(detail);
  await page.screenshot({ path: testInfo.outputPath('opened-board-clear.png') });
  await page.locator('#board-close').click();
  await page.locator('[data-panel=compare]').click();
  await page.locator('#compare-display').selectOption('board');
  await check(page.locator('#compare-left-result .outfit-board'));
  await check(page.locator('#compare-right-result .outfit-board'));
  await page.locator('.topbar [data-nav=tools]').click();
  await tool(page, 'board');
  await check(page.locator('.automatic-board .outfit-board'));
  await tool(page, 'combinations');
  await check(page.locator('.combination-card .outfit-board').first());
});

test('board pixels interpolate only the background, retaining opaque white cloth and its contour in both themes', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.locator('[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('white-tee--black-cargos--tucked');
  await page.locator('#compare-display').selectOption('board');
  const board = page.locator('#compare-left-result .outfit-board');
  const image = board.locator('[data-board-piece=white-tee] img');
  const sample = await image.evaluate(async (image: HTMLImageElement) => {
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const box = image.getBoundingClientRect();
    const scale = Math.min(box.width / canvas.width, box.height / canvas.height);
    // A native 3x3 patch can still blend with transparent neighbours when shrunk to one screen pixel.
    const radius = Math.ceil(1 / scale) + 1;
    const opaqueFootprint = (x: number, y: number): boolean => {
      for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
        if (pixels[((y + dy) * canvas.width + x + dx) * 4 + 3] !== 255) return false;
      }
      return true;
    };
    let contour = -1;
    for (let y = 20; y < canvas.height - 20 && contour < 0; y++) for (let x = 20; x < canvas.width - 20; x++) {
      const index = (y * canvas.width + x) * 4;
      if (pixels[index + 3] === 255 && Math.min(...pixels.slice(index, index + 3)) > 235
        && pixels[index - 80 + 3] < 20
        && opaqueFootprint(x, y)) {
        contour = index / 4; break;
      }
    }
    if (contour < 0) throw new Error('No opaque white contour found');
    const point = (x: number, y: number) => ({
      x: box.x + (box.width - canvas.width * scale) / 2 + x * scale,
      y: box.y + (box.height - canvas.height * scale) / 2 + y * scale,
    });
    return { cloth: point(300, 400), contour: point(contour % canvas.width + .5, Math.floor(contour / canvas.width) + .5) };
  });
  const box = (await board.boundingBox())!;
  const points = [{ x: box.x + 5, y: box.y + 5 }, sample.cloth, sample.contour];
  const pixels = async () => {
    const data = (await page.screenshot()).toString('base64');
    return page.evaluate(async ({ data, points }) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
      const scale = image.width / innerWidth;
      return points.map(point => [...context.getImageData(Math.floor(point.x * scale), Math.floor(point.y * scale), 1, 1).data].slice(0, 3));
    }, { data, points });
  };
  for (const theme of ['dark', 'light'] as const) {
    await setTheme(page, theme);
    await backing(page, 200); await surface(board);
    const clear = await pixels();
    const hidden = await page.addStyleTag({ content: '.issue-shell > :not(.ambient-wallpaper) { visibility:hidden!important }' });
    const wallpaper = await pixels(); await hidden.evaluate(node => node.parentNode!.removeChild(node));
    for (let channel = 0; channel < 3; channel++) expect(Math.abs(clear[0][channel] - wallpaper[0][channel])).toBeLessThanOrEqual(3);
    await backing(page, 0); const solid = await pixels();
    await backing(page, 100); const halfway = await pixels();
    for (let channel = 0; channel < 3; channel++) {
      expect(solid[0][channel]).toBeGreaterThan(240);
      expect(Math.abs(halfway[0][channel] - (solid[0][channel] + clear[0][channel]) / 2)).toBeLessThanOrEqual(3);
      expect(solid[1][channel]).toBe(clear[1][channel]);
      expect(halfway[1][channel]).toBe(clear[1][channel]);
      expect(Math.abs(solid[2][channel] - clear[2][channel])).toBeLessThanOrEqual(3);
      expect(Math.abs(halfway[2][channel] - clear[2][channel])).toBeLessThanOrEqual(3);
    }
    await backing(page, 200);
    await page.screenshot({ path: testInfo.outputPath(`compare-board-${theme}-clear.png`) });
  }
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  expect((await surface(board)).backing).toBe(1);
  await expect(board.locator(':scope > .garment-wallpaper')).toBeHidden();
  await session.send('Emulation.setEmulatedMedia', { features: [] });
  await session.detach();
  await page.emulateMedia({ forcedColors: 'active' });
  expect((await surface(board)).backing).toBe(1);
  await expect(board.locator(':scope > .garment-wallpaper')).toBeHidden();
});

test('model photographs and stored local photo overrides retain their source and full opacity at every backing level', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('white-tee--black-cargos--tucked');
  const model = page.locator('#compare-left-result img');
  const modelSource = await model.getAttribute('src');
  for (const value of [0, 100, 200]) {
    await backing(page, value);
    await expect(model).toHaveAttribute('src', modelSource!);
    await expect(model).toHaveCSS('opacity', '1');
    await expect(model).toHaveCSS('filter', 'none');
    await expect(page.locator('#compare-left-result .garment-wallpaper')).toHaveCount(0);
  }
  await page.locator('.topbar [data-nav=tools]').click();
  await tool(page, 'photos');
  const fixture = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#d52a73'; context.fillRect(0, 0, 64, 64);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await select(page, page.locator('#garment-photo-form select'), 'sand-tee');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles({
    name: 'local-photo-fixture.png', mimeType: 'image/png', buffer: Buffer.from(fixture, 'base64'),
  });
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toContainText('Garment photo kept in this browser.');
  await tool(page, 'board');
  const local = page.locator('.automatic-board [data-board-piece=sand-tee] img');
  const source = await local.getAttribute('src');
  expect(source).toMatch(/^data:image\/jpeg;base64,/);
  for (const value of [0, 100, 200]) {
    await backing(page, value);
    await expect(local).toHaveAttribute('src', source!);
    await expect(local).toHaveCSS('opacity', '1');
    await expect(local).toHaveCSS('filter', 'none');
    await expect(local.locator('..')).not.toHaveClass(/garment-product/);
  }
  await page.reload(); await enter(page);
  await page.locator('.topbar [data-nav=tools]').click(); await tool(page, 'board');
  await expect(page.locator('.automatic-board [data-board-piece=sand-tee] img')).toHaveAttribute('src', source!);
});

test('legacy saved transparency migrates once and persists the scale, while malformed settings report a read failure', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
        outfit: { topId: 'white-tee', bottomId: 'black-cargos' }, saved: [], theme: 'dark',
        garmentTransparency: 50, surfaceStrength: 175, perlinStrength: 19,
      }));
      sessionStorage.setItem('seeded', 'true');
    }
  });
  await page.goto('./'); await enter(page); await openOptions(page);
  const slider = page.getByRole('slider', { name: 'Garment background transparency' });
  await expect(slider).toHaveValue('100');
  await expect(slider).toHaveAttribute('aria-valuetext', /halfway transparent/);
  await expect(page.getByRole('slider', { name: 'Glass opacity strength' })).toHaveValue('175');
  await expect(page.getByRole('slider', { name: 'Perlin noise strength' })).toHaveValue('19');
  await slider.focus(); await page.keyboard.press('ArrowRight');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!));
  expect(saved.garmentTransparency).toBe(101); expect(saved.garmentTransparencyScale).toBe(200);
  await page.reload(); await enter(page); await openOptions(page); await expect(slider).toHaveValue('101');
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('valet-wardrobe-v1')!);
    localStorage.setItem('valet-wardrobe-v1', JSON.stringify({ ...state, garmentTransparency: 201 }));
  });
  await page.reload(); await enter(page);
  await expect(page.locator('#storage-notice')).toBeVisible();
  await expect(page.locator('#storage-notice')).toContainText('could not be read');
});
