import { wardrobeCounts } from '../wardrobe-counts';
import { readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import registeredTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { wardrobe } from '../../src/wardrobe';
import { boardCard, click, enter, expectedCollectionProduct, expectedOutlinedProduct, explorePiece, openPanel, openStyle, setTheme } from './viewport-helpers';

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
    const { image: edition, url } = expectedCollectionProduct(id, page.url());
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

const heatherGrey = 'heather-grey-half-sleeve';

test(`${heatherGrey} onboarding shows two copies on one keyboard-selectable card and exports an exact layered board on narrow Edge`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('#selection-clear'));
  await openPanel(page, 'wardrobe');
  await page.locator('#search').fill('stitched V below the collar');
  const card = page.locator(`#garments [data-garment="${heatherGrey}"]`);
  const product = expectedOutlinedProduct(heatherGrey, page.url());
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute('aria-description', '2 owned copies');
  await expect(card.locator('.garment-quantity')).toHaveText('2');
  await expect(card.locator('.garment-info')).toHaveText('Heather grey oversized waffle half sleeve');
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    const ref = await card.locator('img').evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return { src: image.src, width: image.naturalWidth };
    });
    expect(ref).toEqual({ src: product.url, width: 600 });
  }
  await card.press('Space');
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await openPanel(page, 'preview');
  await expect(page.locator(`#selected-look [data-selected-piece="${heatherGrey}"]`)).toHaveCount(1);
  await page.getByRole('button', { name: 'Styles', exact: true }).click();
  const style = await openStyle(page, 'oversized-half-sleeve');
  await style.locator('[data-gallery-top="oversized-half-sleeve"]').selectOption(heatherGrey);
  await expect(page.locator(`#selected-look [data-selected-piece="${heatherGrey}"]`)).toHaveCount(1);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(heatherGrey);
  const manualSweatpants = wardrobeCounts.sweatpantGroupsWith(heatherGrey);
  await expect(page.locator('#boards-count')).toContainText(
    `${wardrobeCounts.unrestrictedOuterGroups + manualSweatpants} of ${wardrobeCounts.groups} combinations`,
  );
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  await page.locator('#board-mode').selectOption('layered');
  const opener = await boardCard(page, `lilac-tee--${heatherGrey}--black-cargos--layered`);
  await click(page, opener);
  const template = page.locator('#board-detail [data-template-key]');
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  await expect(template.locator('canvas')).toHaveAttribute('aria-description', /does not reconstruct this tee’s exact heather grain/);
  expect(await page.locator('#board-detail [data-board-piece]').evaluateAll(pieces =>
    pieces.map(piece => piece.getAttribute('data-board-piece')))).toEqual(['lilac-tee', heatherGrey, 'black-cargos']);
  const pending = page.waitForEvent('download');
  await page.locator('#board-export').click();
  const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(request.selection).toMatchObject({
    garmentIds: ['lilac-tee', heatherGrey, 'black-cargos'],
    layerOrder: ['lilac-tee', heatherGrey],
    matchedOutfitKey: `lilac-tee--black-cargos--owned-${heatherGrey}`,
  });
  expect(request.selection.pieces[1].reference).toMatchObject({ url: product.url, revision: product.image.sha256.slice(0, 12) });
  expect(request.template).toMatchObject({ style: 'skater', generatedImageFiles: 0, approximate: true });
  expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
  await page.keyboard.press('Escape');
  await expect(page.locator('#board-dialog')).toBeHidden();
  await expect(opener).toBeFocused();
});

async function heatherGreyCanvas(template: Locator, layered: boolean, smoothHenley: boolean) {
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  const photo = await template.getAttribute('data-template-photo');
  const base = Object.values(registeredTemplates).find(candidate => candidate.photo === photo);
  if (!base) throw new Error('No registered photographic base for this outfit.');
  const masks = [...Object.values(base.masks), ...(smoothHenley && 'smoothHenleyTopMask' in base ? [base.smoothHenleyTopMask] : [])];
  const tee = layered ? ('outer' in base.masks ? base.masks.outer : undefined)
    : ('top' in base.masks ? base.masks.top : undefined);
  if (!tee) throw new Error('The rendered Heather grey tee has no photographic garment mask.');
  const evidence = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, { photo, masks, tee }) => {
    const { width, height } = canvas;
    const read = async (path: string) => {
      const img = new Image(); img.src = new URL(path, location.href).href; await img.decode();
      const copy = document.createElement('canvas'); copy.width = width; copy.height = height;
      const pixels = copy.getContext('2d')!; pixels.drawImage(img, 0, 0);
      return pixels.getImageData(0, 0, width, height).data;
    };
    const [before, shirtMask, ...allMasks] = await Promise.all([photo, tee, ...masks].map(read));
    const final = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
    const lightness: number[] = [];
    const chroma: number[] = [];
    let unchanged = 0, outsideChanged = 0;
    for (let i = 0; i < final.length; i += 4) {
      if (allMasks.every(mask => mask[i] === 0)) {
        if ([0, 1, 2, 3].every(channel => before[i + channel] === final[i + channel])) unchanged++;
        else outsideChanged++;
      }
      if (shirtMask[i] < 250) continue;
      const rgb = [final[i], final[i + 1], final[i + 2]];
      lightness.push(Math.max(...rgb));
      chroma.push(Math.max(...rgb) - Math.min(...rgb));
    }
    const middle = (items: number[]) => items.sort((a, b) => a - b)[Math.floor(items.length / 2)];
    return { outsideChanged, unchanged, count: lightness.length, median: middle(lightness), chroma: middle(chroma),
      shades: new Set(lightness).size, png: canvas.toDataURL('image/png').split(',')[1] };
  }, { photo: base.photo, masks, tee });
  expect(evidence.outsideChanged).toBe(0);
  expect(evidence.unchanged).toBeGreaterThan(10_000);
  expect(evidence.count).toBeGreaterThan(1_000);
  expect(evidence.median).toBeGreaterThan(130);
  expect(evidence.median).toBeLessThan(205);
  expect(evidence.chroma).toBeLessThan(9);
  expect(evidence.shades).toBeGreaterThan(18);
  return evidence;
}

for (const { label, standalone, layers } of [
  { label: 'cargo and straight denim', standalone: ['black-cargos', 'blue-jeans'],
    layers: ['white-tee', 'black-henley'] },
  { label: 'pintuck jogger and both carpenter constructions', standalone: ['beige-pleated-joggers', 'reddish-brown-carpenter-jeans', 'olive-green-carpenter-jeans'],
    layers: ['white-tee'] },
]) {
  test(`${heatherGrey} onboarding renders and compares the ${label} photographic routes`, async ({ page }, testInfo) => {
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const choice = page.locator('#compare-left');
    const template = page.locator('#compare-left-result [data-template-key]');
    const samples = [];
    for (const bottom of standalone) {
      const group = `${heatherGrey}--${bottom}`;
      const option = (await choice.locator(`option[value^="${group}--"]`).getAttribute('value'))!;
      await choice.selectOption(option);
      const photographs = new Set<string>();
      for (const hem of ['untucked', 'tucked']) {
        const key = `${group}--${hem}`;
        await page.locator('#compare-left-hem').selectOption(key);
        const { png, ...evidence } = await heatherGreyCanvas(template, false, false);
        const photo = (await template.getAttribute('data-template-photo'))!;
        photographs.add(photo);
        await writeFile(testInfo.outputPath(`${bottom}-${hem}.png`), Buffer.from(png, 'base64'));
        samples.push({ key, photo, ...evidence });
      }
      expect(photographs.size).toBe(2);
      for (const inner of layers) {
        const key = `${inner}--${heatherGrey}--${bottom}--layered`;
        await choice.selectOption(key);
        const { png, ...evidence } = await heatherGreyCanvas(template, true, inner === 'black-henley');
        const photo = await template.getAttribute('data-template-photo');
        await writeFile(testInfo.outputPath(`${bottom}-${inner}.png`), Buffer.from(png, 'base64'));
        samples.push({ key, photo, ...evidence });
      }
    }
    await expect(page.locator('#compare-left-copy')).toContainText('Recoloured model preview');
    await page.locator('#compare-display').selectOption('board');
    await expect(page.locator(`#compare-left-result [data-board-piece="${heatherGrey}"] img`)).toHaveAttribute('src', /heather-grey-half-sleeve\.webp\?v=/);
    await testInfo.attach('exact-rendered-mask-evidence', { body: JSON.stringify(samples), contentType: 'application/json' });
  });
}
