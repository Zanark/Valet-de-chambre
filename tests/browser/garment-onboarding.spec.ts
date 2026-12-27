import { wardrobeCounts } from '../wardrobe-counts';
import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import registeredTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { wardrobe } from '../../src/wardrobe';
import { boardCard, click, enter, expectedOutlinedProduct, explorePiece, openStyle, setTheme } from './viewport-helpers';

async function expectDuskyBlue(template: Locator): Promise<void> {
  const photo = await template.getAttribute('data-template-photo');
  const base = Object.values(registeredTemplates).find(candidate => candidate.photo === photo);
  if (!base) throw new Error('No registered photographic base for colour verification.');
  const mask = 'outer' in base.masks ? base.masks.outer : 'top' in base.masks ? base.masks.top : undefined;
  if (!mask) throw new Error('No shirt mask for colour verification.');
  const samples = await template.evaluate(async (element, path) => {
    const canvas = element.querySelector('canvas')!;
    const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
    const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
    const surface = document.createElement('canvas'); surface.width = 600; surface.height = 800;
    const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
    const matte = context.getImageData(0, 0, 600, 800).data;
    const chroma: number[] = [], blue: number[] = [];
    for (let offset = 0; offset < actual.length; offset += 4) {
      if (matte[offset] < 250) continue;
      const channels = [actual[offset], actual[offset + 1], actual[offset + 2]];
      const maximum = Math.max(...channels);
      if (!maximum) continue;
      chroma.push((maximum - Math.min(...channels)) / maximum);
      blue.push(channels[2]);
    }
    chroma.sort((a, b) => a - b); blue.sort((a, b) => a - b);
    return { count: blue.length, chroma: chroma[Math.floor(chroma.length / 2)], blue: blue[Math.floor(blue.length / 2)] };
  }, mask);
  expect(samples.count).toBeGreaterThan(1000);
  expect(samples.chroma).toBeLessThan(.5);
  expect(samples.blue).toBeLessThan(140);
}

async function expectSmoothHenley(template: Locator, garmentId: string): Promise<void> {
  const photo = await template.getAttribute('data-template-photo');
  const base = Object.values(registeredTemplates).find(candidate => candidate.photo === photo);
  if (!base || !('smoothHenleyTopMask' in base)) throw new Error('No Henley photographic base and inner mask.');
  const result = await template.evaluate(async (element, registered) => {
    const read = async (path: string) => {
      const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
      const surface = document.createElement('canvas'); surface.width = 600; surface.height = 800;
      const context = surface.getContext('2d')!; context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, 600, 800).data;
    };
    const original = await read(registered.photo);
    const masks = await Promise.all(registered.maskPaths.map(read));
    const top = await read(registered.top);
    const actual = element.querySelector('canvas')!.getContext('2d')!.getImageData(0, 0, 600, 800).data;
    let outsideChanged = 0;
    const brightness: number[] = [], chroma: number[] = [];
    const red: number[] = [], green: number[] = [], blue: number[] = [];
    for (let offset = 0; offset < actual.length; offset += 4) {
      if (masks.every(mask => mask[offset] === 0)
        && [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel])) outsideChanged++;
      if (top[offset] < 250) continue;
      const channels = [actual[offset], actual[offset + 1], actual[offset + 2]];
      brightness.push(Math.max(...channels));
      chroma.push(Math.max(...channels) - Math.min(...channels));
      red.push(channels[0]); green.push(channels[1]); blue.push(channels[2]);
    }
    brightness.sort((a, b) => a - b); chroma.sort((a, b) => a - b);
    const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    return { outsideChanged, count: brightness.length, median: brightness[Math.floor(brightness.length / 2)],
      red: middle(red), green: middle(green), blue: middle(blue),
      chroma: chroma[Math.floor(chroma.length / 2)], shades: new Set(brightness).size };
  }, { photo: base.photo, maskPaths: [...Object.values(base.masks), base.smoothHenleyTopMask], top: base.smoothHenleyTopMask });
  expect(result.outsideChanged).toBe(0);
  expect(result.count).toBeGreaterThan(1000);
  if (garmentId === 'black-henley') {
    expect(result.median).toBeLessThan(60);
    expect(result.chroma).toBeLessThan(8);
  } else if (garmentId === 'white-henley') {
    expect(result.median).toBeGreaterThan(140);
    expect(result.chroma).toBeLessThan(30);
  } else if (garmentId === 'maroon-henley') {
    expect(result.red).toBeGreaterThan(result.green * 1.25);
    expect(result.red).toBeGreaterThan(result.blue * 1.15);
    expect(result.blue).toBeGreaterThan(result.green * 1.1);
  } else if (garmentId === 'green-henley') {
    expect(result.green).toBeGreaterThan(result.red * 1.1);
    expect(result.green).toBeGreaterThan(result.blue * 1.05);
  } else throw new Error(`Unregistered smooth Henley colour: ${garmentId}`);
  expect(result.shades).toBeGreaterThan(15);
}

test('all default outfit garment references preserve original contours and current product editions', { tag: '@onboarding-inventory' }, async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  const references = await page.locator('#garments [data-garment] img').evaluateAll(images =>
    images.map(image => ({ id: image.closest<HTMLElement>('[data-garment]')!.dataset.garment!,
      src: (image as HTMLImageElement).src })));
  expect(references).toHaveLength(wardrobeCounts.outfitPieces);
  for (const { id, src } of references) {
    const { image: edition, url } = expectedOutlinedProduct(id, page.url());
    expect(src).toBe(url);
    const pixels = await page.evaluate(async path => {
      const image = new Image(); image.crossOrigin = 'anonymous'; image.src = path; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
      const bytes = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let white = 0, feather = 0;
      for (let index = 0; index < bytes.length; index += 4) {
        if (bytes[index] === 255 && bytes[index + 1] === 255 && bytes[index + 2] === 255 && bytes[index + 3] > 200) white++;
        if (bytes[index + 3] > 0 && bytes[index + 3] < 255) feather++;
      }
      return { width: canvas.width, height: canvas.height, white, feather, corner: bytes[3] };
    }, src);
    if ('fixedPhotograph' in edition && edition.fixedPhotograph) {
      expect(pixels).toMatchObject({ width: edition.width, height: edition.height, corner: 255, feather: 0 });
    } else {
      expect(pixels).toMatchObject({ width: edition.width, height: edition.height, corner: 0 });
      expect(pixels.white).toBeGreaterThan(500);
      expect(pixels.feather).toBeGreaterThan(500);
    }
  }
});

for (const garmentId of ['black-henley', 'maroon-henley', 'green-henley', 'white-henley']) for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
  test(`${garmentId} onboarding preserves smooth product, Henley styles, both hems and exact owned-layer export at ${viewport.width}px`, async ({ page }, testInfo) => {
    test.setTimeout(90000);
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await click(page, page.locator('#selection-clear'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await explorePiece(page, garmentId);
    await expect(page.locator(`#selected-look [data-selected-piece="${garmentId}"]`)).toHaveCount(1);
    await expect(page.locator('[data-garment-look]')).toHaveCount(wardrobeCounts.existingHenleyLooks + wardrobeCounts.cosplayInnerLooks(garmentId));
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption('brown-waffle');
    await page.locator('#board-mode').selectOption('long');
    await click(page, await boardCard(page, 'brown-waffle--olive-cargos--tucked'));
    await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await click(page, page.locator('#board-close'));
    await page.locator('#board-mode').selectOption('');
    await page.locator('#board-garment').selectOption(garmentId);
    await expect(page.locator('#boards-count')).toContainText(`${wardrobeCounts.existingHenleyGroups + wardrobeCounts.cosplayInnerGroups(garmentId)} of ${wardrobeCounts.groups} combinations`);
    await page.locator('#board-mode').selectOption('long');
    const expectedBoardKeys = wardrobe.filter(garment => garment.category === 'bottom'
      && ['jeans', 'cargo', 'pleated-jogger'].includes(garment.model))
      .map(bottom => `${garmentId}--${bottom.id}--tucked`);
    expect(expectedBoardKeys).toHaveLength(wardrobeCounts.ordinaryBottoms);
    const boardPages = await page.locator('#boards-page option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(boardPages).toEqual(Array.from({ length: Math.ceil(expectedBoardKeys.length / 12) }, (_, index) => String(index)));
    const displayedKeys: string[] = [];
    for (const [index, value] of boardPages.entries()) {
      await page.locator('#boards-page').selectOption(value);
      const cards = page.locator('#board-grid .board-card');
      await expect(cards).toHaveCount(Math.min(12, expectedBoardKeys.length - index * 12));
      displayedKeys.push(...await page.locator('#board-grid [data-open-board]').evaluateAll(buttons =>
        buttons.map(button => button.getAttribute('data-open-board')!)));
    }
    expect(displayedKeys.sort()).toEqual(expectedBoardKeys.sort());
    expect(new Set(displayedKeys).size).toBe(expectedBoardKeys.length);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    await click(page, await boardCard(page, `${garmentId}--black-cargos--tucked`));
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expectSmoothHenley(template, garmentId);
    if (viewport.width === 1440) await template.screenshot({ path: testInfo.outputPath('henley-cargo-tucked.png') });
    await expect(template).toHaveAttribute('data-template-family', 'henley-tucked');
    await expect(template.locator('canvas')).toHaveAttribute('aria-description', /Base fabric, pose and geometry are retained/);
    await expect(template.locator('.template-label')).toHaveCount(0);
    const tuckedPhoto = await template.getAttribute('data-template-photo');
    await page.locator('#board-variant').selectOption(`${garmentId}--black-cargos--untucked`);
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expectSmoothHenley(template, garmentId);
    if (viewport.width === 1440) await template.screenshot({ path: testInfo.outputPath('henley-cargo-untucked.png') });
    expect(await template.getAttribute('data-template-photo')).not.toBe(tuckedPhoto);
    for (const theme of ['light', 'dark'] as const) {
      await click(page, page.locator('#board-close'));
      await setTheme(page, theme);
      await page.locator('#board-mode').selectOption('layered');
      await click(page, await boardCard(page, `${garmentId}--sand-half-sleeve--black-cargos--layered`));
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      await expect(template).toHaveAttribute('data-template-family', 'skater-henley');
      await expectSmoothHenley(template, garmentId);
      await expect(page.locator('#board-detail .board-piece')).toHaveCount(3);
    }
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const download = await pending;
    const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(request.selection.garmentIds).toEqual([garmentId, 'sand-half-sleeve', 'black-cargos']);
    expect(request.selection.pieces[0].reference.repositoryPath).toBe(`public/editorial/garments/outlined/${garmentId}.webp`);
    expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
    await click(page, page.locator('#board-close'));
    if (viewport.width === 1440) {
      for (const bottom of ['blue-jeans', 'black-cargos']) {
        await page.locator('#board-mode').selectOption('long');
        if (bottom === 'blue-jeans') for (const hem of ['tucked', 'untucked']) {
          await click(page, await boardCard(page, `${garmentId}--${bottom}--tucked`));
          await page.locator('#board-variant').selectOption(`${garmentId}--${bottom}--${hem}`);
          await expect(template).toHaveAttribute('data-template-ready', 'true');
          await expectSmoothHenley(template, garmentId);
          await template.screenshot({ path: testInfo.outputPath(`henley-denim-${hem}.png`) });
          await click(page, page.locator('#board-close'));
        }
        await page.locator('#board-mode').selectOption('layered');
        for (const outer of ['charcoal-half-sleeve', 'sand-half-sleeve', 'navy-half-sleeve']) {
          await click(page, await boardCard(page, `${garmentId}--${outer}--${bottom}--layered`));
          await expect(template).toHaveAttribute('data-template-ready', 'true');
          await expectSmoothHenley(template, garmentId);
          await template.screenshot({ path: testInfo.outputPath(`henley-${outer}-${bottom}.png`) });
          await click(page, page.locator('#board-close'));
        }
      }
    }
    await page.locator('#board-mode').selectOption('');
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    const henley = await openStyle(page, 'texture');
    const top = henley.locator('select[data-gallery-top="texture"]');
    await top.selectOption(garmentId);
    await expect(top).toHaveValue(garmentId);
    const minimal = await openStyle(page, 'minimal');
    const crew = minimal.locator('select[data-gallery-top="minimal"]');
    await expect(crew).toHaveCount(1);
    await expect(crew.locator(`option[value="${garmentId}"]`)).toHaveCount(0);
  });
}

for (const garmentId of ['sand-half-sleeve', 'navy-half-sleeve']) for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
  test(`${garmentId} onboarding keeps all scoped groups, both hems, layered templates and exact export at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await click(page, page.locator('#selection-clear'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.getByRole('combobox', { name: 'Explore a garment' })).toHaveCount(0);
    await explorePiece(page, garmentId);
    await expect(page.locator(`#selected-look [data-selected-piece="${garmentId}"]`)).toHaveCount(1);
    await expect(page.locator('[data-garment-look]')).toHaveCount(
      wardrobeCounts.unrestrictedOuterLooks + wardrobeCounts.sweatpantLooksWith(garmentId),
    );
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(garmentId);
    const sweatpantGroups = wardrobeCounts.sweatpantGroupsWith(garmentId);
    await expect(page.locator('#boards-count')).toContainText(`${wardrobeCounts.unrestrictedOuterGroups + sweatpantGroups} of ${wardrobeCounts.groups} combinations`);
    await page.locator('#board-mode').selectOption('short');
    const expectedBoardKeys = wardrobe.filter(garment => garment.category === 'bottom'
      && (['jeans', 'cargo', 'pleated-jogger', 'carpenter-jeans'].includes(garment.model)
        || sweatpantGroups > 0 && garment.model === 'sweatpants'))
      .map(bottom => `${garmentId}--${bottom.id}--untucked`);
    expect(expectedBoardKeys).toHaveLength(wardrobeCounts.ordinaryBottoms + wardrobeCounts.carpenters + sweatpantGroups);
    await expect(page.locator('#boards-count')).toHaveText(new RegExp(`^${expectedBoardKeys.length} of ${wardrobeCounts.groups} combinations\\.`));
    await page.locator('#board-hem').selectOption('untucked');
    const pageSize = 12;
    const pager = page.locator('#boards-page');
    const boardPages = await pager.locator('option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(boardPages).toEqual(Array.from({ length: Math.ceil(expectedBoardKeys.length / pageSize) }, (_, index) => String(index)));
    const displayedKeys: string[] = [];
    for (const [index, value] of boardPages.entries()) {
      await pager.selectOption(value);
      const cards = page.locator('#board-grid .board-card');
      await expect(cards).toHaveCount(Math.min(pageSize, expectedBoardKeys.length - index * pageSize));
      displayedKeys.push(...await cards.evaluateAll(buttons => buttons.map(button => button.getAttribute('data-open-board')!)));
      await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    }
    expect(displayedKeys.sort()).toEqual(expectedBoardKeys.sort());
    await click(page, await boardCard(page, `${garmentId}--black-cargos--untucked`));
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
    if (garmentId === 'navy-half-sleeve') {
      await expect(template.locator('canvas')).toHaveAttribute('aria-description', /Base fabric, pose and geometry are retained/);
      await expect(template.locator('.template-label')).toHaveCount(0);
    }
    const untucked = await template.getAttribute('data-template-photo');
    await page.locator('#board-variant').selectOption(`${garmentId}--black-cargos--tucked`);
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
    expect(await template.getAttribute('data-template-photo')).not.toEqual(untucked);
    await click(page, page.locator('#board-close'));
    await page.locator('#board-hem').selectOption('');
    await page.locator('#board-mode').selectOption('layered');
    await click(page, await boardCard(page, `lilac-tee--${garmentId}--black-cargos--layered`));
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    if (garmentId === 'navy-half-sleeve') await expectDuskyBlue(template);
    await expect(page.locator('#board-detail .board-piece')).toHaveCount(3);
    for (const theme of ['light', 'dark'] as const) {
      await click(page, page.locator('#board-close'));
      await setTheme(page, theme);
      await click(page, await boardCard(page, `lilac-tee--${garmentId}--black-cargos--layered`));
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      const frames = await page.locator('#board-detail').evaluate(root => {
        const rect = (selector: string) => {
          const bounds = root.querySelector(selector)!.getBoundingClientRect();
          return { width: bounds.width, height: bounds.height };
        };
        return [rect('.outfit-template'), rect('.outfit-board')];
      });
      expect(frames[0].width).toBeCloseTo(frames[1].width, 0);
      expect(frames[0].height).toBeCloseTo(frames[1].height, 0);
    }
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const download = await pending;
    const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(request.selection.garmentIds).toEqual(['lilac-tee', garmentId, 'black-cargos']);
    expect(request.selection.pieces[1].reference.repositoryPath).toBe(`public/editorial/garments/outlined/${garmentId}.webp`);
    expect(request.template.generatedImageFiles).toBe(0);
    expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
  });
}
