import { wardrobeCounts } from '../wardrobe-counts';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { wardrobe } from '../../src/wardrobe';
import { graphicTeeBottomIds } from '../../src/graphic-tees-data';
import { isSweatpant, sweatpantTopHems } from '../../src/sweatpants-data';
import { bounds, click, enter, screen, select, setTheme, tool } from './viewport-helpers';

for (const width of [1440, 390]) test(`Compare includes every Graphic Tee group and preserves honest unavailable previews at ${width}px`,
  { tag: '@onboarding-inventory' }, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.route('**/editorial/graphic-templates/artwork/berserk-red-graphic-tee-front.png', route => route.abort());
    await page.goto('./'); await enter(page);
    const previous = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const sweatpants = wardrobe.filter(isSweatpant).map(bottom => bottom.id);
    const expected = wardrobe.filter(garment => garment.model === 'graphic-tee').flatMap(top =>
      [...graphicTeeBottomIds, ...(sweatpantTopHems(top).length ? sweatpants : [])]
        .map(bottomId => `${top.id}--${bottomId}--untucked`));
    expect(await page.locator('#compare-left optgroup[label="Graphic Tees"] option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value).sort())).toEqual(expected.sort());
    await expect(page.locator('#compare-left option')).toHaveCount(wardrobeCounts.groups);
    const right = await page.locator('#compare-right-result').getAttribute('data-recipe');
    await page.locator('#compare-left').selectOption('berserk-red-graphic-tee--black-cargos--untucked');
    const result = page.locator('#compare-left-result');
    await expect(result.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'failed');
    await expect(result.locator('.template-error')).toContainText('Photographic preview unavailable');
    await expect(result.locator('canvas')).toBeHidden();
    await expect(result.locator('img, .outfit-board')).toHaveCount(0);
    await page.locator('#compare-display').selectOption('board');
    expect(await page.locator('#compare-left-result [data-board-piece]').evaluateAll(pieces =>
      pieces.map(piece => (piece as HTMLElement).dataset.boardPiece))).toEqual(['berserk-red-graphic-tee', 'black-cargos']);
    await expect(page.locator('#compare-right-result')).toHaveAttribute('data-recipe', right!);
    expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(previous);
  });

test('Compare follows The look before All outfits and changes only the chosen side without saving an outfit', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' }, saved: [], theme: 'dark',
  })));
  await page.goto('./'); await enter(page);
  await expect(page.locator('#outfit-compare img')).toHaveCount(0);
  const tabs = await page.locator('.panel-tabs button').evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset.panel));
  expect(tabs).toEqual(['wardrobe', 'combinations', 'preview', 'compare', 'boards']);
  const previous = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.locator('#compare-display')).toHaveValue('preview');
  await expect(page.locator('#compare-left-result [data-editorial-key]')).toHaveCount(1);
  await expect(page.locator('#compare-left')).toHaveValue('white-tee--black-cargos--tucked');
  await expect(page.locator('#compare-left option')).toHaveCount(wardrobeCounts.groups);
  const leftImage = (await page.locator('#compare-left-result img').elementHandle())!;
  await page.locator('#compare-right').selectOption('lilac-tee--blue-jeans--tucked');
  expect(await leftImage.evaluate(node => node.isConnected &&
    node === document.querySelector('#compare-left-result img'))).toBe(true);
  await page.locator('[data-panel=combinations]').click();
  await page.locator('button[data-panel=compare]').click();
  await expect(page.locator('#compare-right')).toHaveValue('lilac-tee--blue-jeans--tucked');
  await page.locator('#compare-swap').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#compare-left')).toHaveValue('lilac-tee--blue-jeans--tucked');
  await expect(page.locator('#compare-right')).toHaveValue('white-tee--black-cargos--tucked');
  await page.locator('#compare-right').selectOption('lilac-tee--blue-jeans--tucked');
  await expect(page.locator('#compare-status')).toContainText('Same outfit');
  expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toBe(previous);
});

test('comparison defaults to recoloured models for unpictured layers and preserves explicit boards and private photos', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('button[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('red-tee--white-half-sleeve--black-cargos--layered');
  await expect(page.locator('#compare-display')).toHaveValue('preview');
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#compare-left-result canvas')).toHaveAccessibleName(/Brick red.*White.*Black.*not exact fit/);
  await expect(page.locator('#compare-left-result .template-label')).toHaveCount(0);
  await page.locator('#compare-display').selectOption('editorial');
  await expect(page.locator('#compare-left-copy .compare-kind')).toContainText('model editorial not created');
  await page.locator('#compare-display').selectOption('board');
  expect(await page.locator('#compare-left-result [data-board-piece]').evaluateAll(nodes =>
    nodes.map(node => (node as HTMLElement).dataset.boardPiece))).toEqual(['red-tee', 'white-half-sleeve', 'black-cargos']);
  await page.locator('[data-nav=tools]').first().click();
  await tool(page, 'photos');
  await select(page, page.locator('#garment-photo-form select'), 'red-tee');
  await (await screen(page, page.locator('#garment-photo-form input'))).setInputFiles(
    path.join(process.cwd(), 'public', 'editorial', 'garments', 'transparent', 'red-tee.webp'));
  await click(page, page.locator('#garment-photo-form button'));
  await expect(page.locator('.tool-message')).toContainText('Garment photo kept in this browser.');
  await page.locator('.topbar [data-nav=studio]').click();
  await page.locator('button[data-panel=compare]').click();
  await expect(page.locator('#compare-left')).toHaveValue('red-tee--white-half-sleeve--black-cargos--layered');
  await expect(page.locator('#compare-left-result [data-board-piece=red-tee] img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.locator('#compare-display').selectOption('board');
  await expect(page.locator('#compare-right-result .outfit-board')).toHaveCount(1);
});

test('failed recoloured comparison previews remain visible failures without a silent board or editorial substitution', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.route('**/editorial/**', route => route.abort());
  await page.locator('button[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('pink-clay-sweatshirt--brown-cargo-joggers--untucked');
  await expect(page.locator('#compare-left-result .template-error')).toBeVisible();
  await expect(page.locator('#compare-left-result canvas')).toBeHidden();
  await expect(page.locator('#compare-left-result .outfit-board,#compare-left-result [data-editorial-key]')).toHaveCount(0);
  await page.unroute('**/editorial/**');
  await page.locator('#compare-display').selectOption('board');
  await expect(page.locator('#compare-left-result [data-board-piece]')).toHaveCount(2);
});

test('failed comparison images stay explicit and garment boards remain available without substituting another outfit', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.route('**/editorial/**', route => route.abort());
  await page.locator('button[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('white-tee--black-cargos--tucked');
  await expect(page.locator('#compare-left-result .image-failure')).toBeVisible();
  await expect(page.locator('#compare-left-result .image-failure')).toContainText('Model editorial unavailable');
  await page.unroute('**/editorial/**');
  await page.locator('#compare-display').selectOption('board');
  await expect(page.locator('#compare-left-result [data-board-piece]')).toHaveCount(2);
  await expect(page.locator('#compare-left-result [data-board-piece=white-tee] img')).toHaveAttribute('src', /outlined\/white-tee\.webp/);
  await expect(page.locator('#compare-left-result svg,#compare-left-result canvas')).toHaveCount(0);
});

test('two comparison columns and all controls remain reachable on narrow and short screens in both themes', async ({ page }) => {
  const viewports = [{ width: 1440, height: 900 }, { width: 320, height: 568 }, { width: 844, height: 390 }];
  await page.setViewportSize(viewports[0]);
  await page.goto('./'); await enter(page);
  await page.locator('button[data-panel=compare]').click();
  // Settle each palette once, reusing the last viewport to start the next pass.
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const viewport of theme === 'light' ? viewports : [...viewports].reverse()) {
      const current = page.viewportSize();
      if (current?.width !== viewport.width || current?.height !== viewport.height) await page.setViewportSize(viewport);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      for (const display of ['preview', 'editorial', 'board']) {
        await page.locator('#compare-display').selectOption(display);
        const [left, right] = await Promise.all(['left', 'right'].map(async side =>
          (await page.locator(`[data-compare-side=${side}]`).boundingBox())!));
        expect(left.x + left.width).toBeLessThanOrEqual(right.x);
        expect(left.y).toBeCloseTo(right.y);
        expect(right.x + right.width).toBeLessThanOrEqual(viewport.width);
        for (const side of ['left', 'right']) {
          await page.locator(`#compare-${side}`).focus();
          await expect(page.locator(`#compare-${side}`)).toBeFocused();
          for (const image of await page.locator(`#compare-${side}-result img`).all()) {
            await image.scrollIntoViewIfNeeded();
            await image.evaluate((image: HTMLImageElement) => image.decode());
          }
        }
        await bounds(page);
      }
    }
  }
});

for (const viewport of [
  { width: 2457, height: 1200 }, { width: 1440, height: 1100 },
  { width: 1024, height: 768 }, { width: 768, height: 1024 },
  { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 },
]) test(`comparison uses the workspace width and keeps both complete pictures fixed while controls scroll at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize(viewport);
  await page.goto('./'); await enter(page);
  await page.locator('button[data-panel=compare]').click();
  await page.locator('#compare-left').selectOption('white-tee--black-cargos--tucked');
  await page.locator('#compare-right').selectOption('pink-clay-sweatshirt--brown-cargo-joggers--untucked');
  await expect(page.locator('#compare-right-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  for (const theme of ['light', 'dark'] as const) await test.step(theme, async () => {
      await setTheme(page, theme);
      const photos = page.locator('.compare-art .image-frame>img,.compare-art .outfit-template>canvas');
      await photos.evaluateAll(async images => Promise.all(images.filter(image => image instanceof HTMLImageElement).map(image => (image as HTMLImageElement).decode())));
      const frames = await photos.evaluateAll(images => images.map(image => {
        const art = image.closest('.compare-art')!.getBoundingClientRect();
        const frame = image.parentElement!.getBoundingClientRect();
        const photo = image.getBoundingClientRect();
        const styles = getComputedStyle(image);
        return {
          art: { left: art.left, right: art.right, top: art.top, bottom: art.bottom },
          frame: { left: frame.left, right: frame.right, top: frame.top, bottom: frame.bottom },
          photo: { left: photo.left, right: photo.right, top: photo.top, bottom: photo.bottom },
          width: frame.width, height: frame.height, fit: styles.objectFit,
        };
      }));
      expect(frames).toHaveLength(2);
      for (const frame of frames) {
        expect(frame.fit).toBe('contain');
        for (const box of [frame.frame, frame.photo]) {
          expect(box.left).toBeGreaterThanOrEqual(frame.art.left - 1);
          expect(box.right).toBeLessThanOrEqual(frame.art.right + 1);
          expect(box.top).toBeGreaterThanOrEqual(frame.art.top - 1);
          expect(box.bottom).toBeLessThanOrEqual(frame.art.bottom + 1);
        }
        expect(frame.height).toBeGreaterThan(70);
        expect(frame.frame.top).toBeGreaterThanOrEqual(0);
        expect(frame.frame.bottom).toBeLessThanOrEqual(viewport.height);
        expect(frame.frame.left).toBeGreaterThanOrEqual(0);
        expect(frame.frame.right).toBeLessThanOrEqual(viewport.width);
        expect(Math.abs(frame.width / frame.height - .75)).toBeLessThan(.01);
      }
      expect(frames[0].frame.right).toBeLessThan(frames[1].frame.left);
      expect(Math.abs(frames[0].frame.top - frames[1].frame.top)).toBeLessThanOrEqual(1);
      const workspace = (await page.locator('.workspace').boundingBox())!;
      const comparison = (await page.locator('#outfit-compare').boundingBox())!;
      expect(comparison.width).toBeGreaterThanOrEqual(workspace.width - 2);
      expect(comparison.y + comparison.height).toBeLessThanOrEqual(viewport.height);
      expect(await page.locator('#outfit-compare').evaluate(node => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1);
      for (const side of ['left', 'right']) {
        const hem = page.locator(`#compare-${side}-hem`);
        const control = await hem.isVisible() ? hem : page.locator(`#compare-${side}`);
        await control.focus();
        await expect(control).toBeFocused();
        await page.locator(`[data-compare-side=${side}] .compare-controls`).evaluate(node => { node.scrollTop = node.scrollHeight; });
      }
      const fixed = await photos.evaluateAll(images => images.map(image => image.getBoundingClientRect().top));
      expect(fixed).toEqual(frames.map(frame => frame.photo.top));
      await page.locator('#compare-right').selectOption('red-tee--white-half-sleeve--black-cargos--layered');
      await expect(page.locator('#compare-right-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
      await expect(page.locator('#compare-right-hem-label')).toBeHidden();
      await expect(page.locator('#compare-left-hem-label')).toBeVisible();
      const leftResult = (await page.locator('#compare-left-result').boundingBox())!;
      const rightResult = (await page.locator('#compare-right-result').boundingBox())!;
      expect(leftResult.y).toBeCloseTo(rightResult.y);
      expect((await page.locator('#compare-left-result .compare-art').boundingBox())!.y)
        .toBeCloseTo((await page.locator('#compare-right-result .compare-art').boundingBox())!.y);
      await page.locator('#compare-display').selectOption('board');
      const boardImages = page.locator('#compare-right-result [data-board-piece] img');
      await expect(boardImages).toHaveCount(3);
      for (const image of await boardImages.all()) {
        await image.evaluate((node: HTMLImageElement) => node.decode());
        const box = (await image.boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
        expect(await image.evaluate(node => getComputedStyle(node).objectFit)).toBe('contain');
      }
      if (theme === 'dark' && [2457, 390, 844].includes(viewport.width)) {
        await page.screenshot({ path: testInfo.outputPath(`compare-${viewport.width}x${viewport.height}.png`) });
      }
      await page.locator('#compare-right').selectOption('pink-clay-sweatshirt--brown-cargo-joggers--untucked');
      await page.locator('#compare-display').selectOption('preview');
      await expect(page.locator('#compare-right-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  });
});
