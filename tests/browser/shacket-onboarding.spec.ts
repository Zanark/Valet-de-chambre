import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { wardrobe, shacketInnersFor, shacketOuters } from '../../src/wardrobe';
import { blueIvoryCheckId } from '../../src/blue-ivory-check';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import shacketCrop from '../../src/shacket-photo-crop.json' with { type: 'json' };
import { editorialPath } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { oliveRibbedPreviewLimits, oliveRibbedProductLimits, oliveRibbedShacketId } from '../../src/olive-ribbed-shacket-data';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import { boardCard, bounds, choosePieces, chooseShacket, click, enter, expectPreviewNotes, openOptions, openStyle, tool } from './viewport-helpers';

for (const outer of shacketOuters().filter(garment => garment.id !== blueIvoryCheckId).map(garment => garment.id)) {
const olive = outer === 'olive-black-checked-shacket';
const ribbed = outer === oliveRibbedShacketId;
const style = 'autumn-shacket';
const key = `white-tee--black-cargos--outer-${outer}`;
const ordered = ['white-tee', outer, 'black-cargos'];
const combination = ordered.join('--');

for (const width of [1440, 390]) {
  test(`${outer} onboarding preserves genuine outer identity, ratings and exports at ${width}px`, async ({ page }, testInfo) => {
    test.skip(!wardrobe.some(garment => garment.id === outer), 'The reviewed shacket Actions package has not been installed.');
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const startupFailures: string[] = [];
    page.on('pageerror', error => startupFailures.push(error.message));
    page.on('requestfailed', request => {
      if (request.resourceType() === 'script') startupFailures.push(`${request.url()} ${request.failure()?.errorText}`);
    });
    page.on('response', response => {
      if (response.status() >= 400 && response.request().resourceType() === 'script') {
        startupFailures.push(`${response.status()} ${response.url()}`);
      }
    });
    try {
      await page.goto('./');
      await enter(page);
    } finally {
      if (startupFailures.length) await testInfo.attach('startup failures', {
        body: startupFailures.join('\n'), contentType: 'text/plain',
      });
    }
    if (width === 390) await expect(page.locator('.wardrobe')).toBeHidden();
    await click(page, page.locator('[data-category=top]'));
    await click(page, page.locator('[data-collection-type=shackets]'));
    await expect(page.locator('.wardrobe')).toBeVisible();
    if (width === 390) await expect(page.locator('.outfit-desk')).toBeHidden();
    const garment = page.locator(`[data-garment="${outer}"]`);
    await expect(garment.locator('.garment-info')).toHaveText(wardrobe.find(item => item.id === outer)!.name);
    await expect(garment.locator('.garment-info > :not(strong)')).toHaveCount(0);
    await page.locator('.topbar [data-nav=tools]').click();
    await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
    await tool(page, 'inventory');
    await expect(page.locator(`[data-inventory-garment="${outer}"]`)).toContainText(wardrobe.find(item => item.id === outer)!.detail);
    await page.locator('.topbar [data-nav=studio]').click();
    await expect(garment.locator('img')).toHaveAttribute('src', new RegExp(`${editorialPath(garmentImageName(outer)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
    if (ribbed) await expect(garment.locator('img')).toHaveAttribute('alt', 'Garment cutout from the supplied product image: Olive ribbed shacket');
    await click(page, garment);
    await expect(page.locator(`[data-selected-piece="${outer}"]`)).toHaveCount(1);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, style);
    {
      const thumbnail = family.locator(':scope > summary img');
      await expect(thumbnail).toHaveAttribute('src', new RegExp(`${shacketCrop.assets['styles/shacket-autumn-coffee'].path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
      await expect.poll(() => thumbnail.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    }
    await expect(family.locator('[data-style-family], label:not([hidden]) > [data-gallery-hem]')).toHaveCount(0);
    const outerControl = family.locator(`select[data-gallery-outer="${style}"]`);
    await outerControl.selectOption(outer);
    const inner = family.locator(`select[data-gallery-top="${style}"]`);
    const bottom = family.locator(`select[data-gallery-bottom="${style}"]`);
    const card = family.locator(`button.style-card[data-use-style="${style}"]`);
    const options = await inner.locator('option').evaluateAll(elements => elements.map(element => (element as HTMLOptionElement).value));
    expect(options).toContain('white-tee');
    expect(options.sort()).toEqual(shacketInnersFor(outer).map(garment => garment.id).sort());
    await inner.selectOption('white-tee');
    if (olive) {
      await expect(bottom.locator('option')).toHaveCount(1);
      await expect(bottom).toHaveValue('black-cargos');
      await expect(family.locator('details[data-style-options] select[data-gallery-sleeves="autumn-shacket"] option')).toHaveCount(2);
    } else {
      await expect(family.locator('label:not([hidden]) > [data-gallery-sleeves]')).toHaveCount(0);
      await bottom.selectOption('blue-jeans');
      await expect(card).toHaveAttribute('data-outfit-key', `white-tee--blue-jeans--outer-${outer}`);
      await inner.selectOption('sand-solid-oversized-tee');
      await expect(card).toHaveAttribute('data-outfit-key', `sand-solid-oversized-tee--blue-jeans--outer-${outer}`);
      await inner.selectOption('white-tee');
      await bottom.selectOption('black-cargos');
    }
    await expect(family.locator('.style-card')).toHaveCount(1);
    await expect(card).toHaveAttribute('data-outfit-key', key);
    await click(page, card);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', outer);
    await expect(page.locator('#combine-outer')).toHaveCount(0);
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
    if (width === 390) {
      expect(await page.locator('#selected-look').evaluate(element => element.clientHeight)).toBeGreaterThan(100);
      await expect(page.locator('.cover-sheet > .look-bottom')).toHaveCount(0);
    }
    await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'open and untucked');
    await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    const rating = page.locator('#look-rating button.personal-rating');
    await expect(rating).toHaveAttribute('data-personal-rating', key);
    await expect(rating).toBeEnabled();
    await click(page, rating);
    await expect(page.locator('#personal-rating-dialog')).not.toContainText('half sleeve');
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await expect(rating).toContainText('4/5');
    await click(page, page.locator('#save-look'));

    await choosePieces(page, 'white-tee', 'black-cargos');
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
    await expect(rating).toHaveAttribute('data-personal-rating', 'white-tee--black-cargos');
    await chooseShacket(page, outer);
    await expect(rating).toHaveAttribute('data-personal-rating', key);
    await expect(rating).toContainText('4/5');
    await click(page, page.locator(`[data-remove-piece="${outer}"]`));
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
    await chooseShacket(page, outer);
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', outer);
    await expect(rating).toHaveAttribute('data-personal-rating', key);
    await expect(rating).toContainText('4/5');
    const outfit = await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit);
    expect(outfit).toEqual({ topId: 'white-tee', bottomId: 'black-cargos', outerId: outer });
    await bounds(page);

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(outer);
    const group = outfitCatalogue().find(group => group.key === combination)!;
    expect(group).toBeDefined();
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    await click(page, await boardCard(page, group.variants[0].key));
    await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(3);
    await expect(page.locator('#board-variant')).toBeHidden();
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({
      garmentIds: ordered, outerId: outer, requestedOutfitKey: key, layerOrder: ['white-tee', outer],
    });
    if (ribbed) {
      expect(request.selection.pieces).toContainEqual(expect.objectContaining({ id: outer,
        reference: expect.objectContaining({ kind: oliveRibbedProductLimits }) }));
      expect(request.template.limits).toContain(oliveRibbedPreviewLimits);
      expect(request.assessment).toBeNull();
    }
    expect(request.imageGeneration).toMatchObject({ personalRating: 4, eligible: true, automaticGeneration: false });
    await click(page, page.locator('#board-close'));
    await openOptions(page);
    await page.locator('#export-data').click();
    const handoffPending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await handoffPending).path())!, 'utf8'));
    expect(handoff.preferences.outfit).toEqual(outfit);
    expect(handoff.preferences.saved).toContainEqual({ ...outfit, id: key });
    expect(handoff.privateTools.combinationRatings[combination] ?? handoff.privateTools.ratings[key]).toBe(4);
    await page.keyboard.press('Escape');

    await page.locator('.panel-tabs [data-panel=preview]').click();
    await choosePieces(page, 'black-henley', 'blue-jeans');
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await chooseShacket(page, outer, 'white-tee', olive ? 'cargo' : 'denim');
    await expect(rating).toHaveAttribute('data-personal-rating', `white-tee--${olive ? 'black-cargos' : 'blue-jeans'}--outer-${outer}`);
    await expect(page.locator('#selected-look [data-selected-piece=black-henley]')).toHaveCount(0);
  });
}
}

test(`${oliveRibbedShacketId} onboarding recolours the open outer without touching the model or background`, async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  for (const [topId, bottomId] of [['white-tee', 'blue-jeans'], ['brown-ringer-oversized-tee', 'black-cargos'],
    ['white-tee', 'olive-green-pleated-joggers']]) {
    const recipe = boardForOutfit({ topId, bottomId, outerId: oliveRibbedShacketId })!;
    const base = photoTemplateFor(recipe);
    await page.locator('#compare-left').selectOption(recipe.key);
    const preview = page.locator('#compare-left-result [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const canvas = preview.locator('canvas');
    const audit = await canvas.evaluate(async (element: HTMLCanvasElement, source) => {
      const { width, height } = element;
      const read = async (path: string) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.src = new URL(path, document.baseURI).href;
        await image.decode();
        const work = document.createElement('canvas');
        work.width = width; work.height = height;
        const ctx = work.getContext('2d')!;
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, width, height).data;
      };
      const [original, outer, ...masks] = await Promise.all([
        read(source.photo), read(source.outer), ...source.otherMasks.map(read),
      ]);
      const actual = element.getContext('2d')!.getImageData(0, 0, width, height).data;
      let outerPixels = 0, changed = 0, outsideChanges = 0, outerBottomOverlap = 0;
      const sum = [0, 0, 0];
      for (let offset = 0; offset < actual.length; offset += 4) {
        if (outer[offset] && masks[0][offset]) outerBottomOverlap++;
        const differs = [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel]);
        const uncoveredByOtherMasks = masks.every(mask => mask[offset] === 0);
        if (differs && !outer[offset] && uncoveredByOtherMasks) outsideChanges++;
        if (outer[offset] > 240 && uncoveredByOtherMasks) {
          outerPixels++;
          if (differs) changed++;
          for (let channel = 0; channel < 3; channel++) sum[channel] += actual[offset + channel];
        }
      }
      return { outerPixels, changed, outsideChanges, outerBottomOverlap, mean: sum.map(value => value / outerPixels) };
    }, { photo: base.photo, outer: base.masks.outer!, otherMasks: [base.masks.bottom!, ...(base.masks.top ? [base.masks.top] : [])] });
    expect(audit.outerPixels).toBeGreaterThan(3000);
    expect(audit.changed).toBeGreaterThan(audit.outerPixels * .9);
    expect(audit.outsideChanges).toBe(0);
    if (bottomId.endsWith('pleated-joggers')) expect(audit.outerBottomOverlap).toBe(0);
    expect(audit.mean[0]).toBeGreaterThanOrEqual(audit.mean[1]);
    expect(audit.mean[1] - audit.mean[2]).toBeGreaterThan(10);
    await testInfo.attach(`${bottomId} recolour`, { body: JSON.stringify(audit), contentType: 'application/json' });
    const path = testInfo.outputPath(`${bottomId}.png`);
    await canvas.screenshot({ path });
    await testInfo.attach(`${bottomId} olive shacket`, { path, contentType: 'image/png' });
  }
});
