import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { mauveJoggerEdition, mauveJoggerId } from '../../src/mauve-jogger-data';
import { sandJoggerEdition, sandJoggerId } from '../../src/sand-jogger-data';
import style from '../../src/sweatshirt-style.json' with { type: 'json' };
import cargoDenim from '../../src/cargo-denim-style.json' with { type: 'json' };
import colours from '../../src/sweatshirt-colours.json' with { type: 'json' };
import { getGarment, sweatshirtBottoms } from '../../src/wardrobe';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import { wardrobeCounts } from '../wardrobe-counts';
import { bounds, choosePieces, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

const lightGreenProductImage = /garments\/revisions\/light-green-sweatshirt-reference-v2-outlined\.webp\?v=[a-f0-9]{12}$/;

// Website recovery 51910216016: only these cases exceeded the allowed failure count.
const websiteRepairLimit = new Set([
  'burgundy-sweatshirt', 'light-green-sweatshirt', 'navy-blue-sweatshirt', 'brown-sweatshirt', 'dark-brown-sweatshirt',
]);

for (const id of style.garmentIds) {
  test(`${id} onboarding qualifies every original cargo bottom, masked photographic construction and exact export`, {
    tag: websiteRepairLimit.has(id) ? ['@website-repair-limit'] : [],
  }, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await click(page, page.locator('[data-category="top"]'));
    const sweatshirtType = page.locator('[data-collection-type="sweatshirts"]');
    const typeDetails = page.locator('details').filter({ has: sweatshirtType });
    if (await typeDetails.count() && !await typeDetails.evaluate(details => (details as HTMLDetailsElement).open)) {
      await click(page, typeDetails.locator('summary'));
    }
    await click(page, sweatshirtType);
    expect(await page.locator('#garments [data-garment]').evaluateAll(cards => cards.map(card => (card as HTMLElement).dataset.garment).sort()))
      .toEqual([...style.garmentIds].sort());
    const product = page.locator(`[data-garment="${id}"]`);
    await expect(product.locator('.garment-info')).toHaveText(getGarment(id).name);
    await expect(product.locator('.garment-info > :not(strong)')).toHaveCount(0);
    await expect(product.locator('img')).toHaveAttribute('src', id === 'light-green-sweatshirt' ? lightGreenProductImage
      : new RegExp(id === 'pink-clay-sweatshirt'
        ? `garments/revisions/${id}-light-v3-outlined\\.webp\\?v=` : `garments/outlined/${id}\\.webp\\?v=`));
    await click(page, product);
    await expect(page.locator(`[data-selected-piece="${id}"]`)).toHaveCount(1);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'sweatshirts');
    await expect(family.locator('summary img')).toHaveAttribute('src', /styles\/sweatshirts-courtyard\.webp\?v=/);
    await expect.poll(() => family.locator('summary img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth >= 1000)).toBe(true);
    await expect(family.locator('label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves],[data-gallery-outer])')).toHaveCount(0);
    await expect(family.locator('.style-card')).toHaveCount(1);
    const topControl = family.locator('select[data-gallery-top="sweatshirts"]');
    const bottomControl = family.locator('select[data-gallery-bottom="sweatshirts"]');
    const card = family.locator('button.style-card[data-use-style="sweatshirts"]');
    await expect(topControl).toHaveCount(1);
    await expect(bottomControl).toHaveCount(1);
    await expect(bottomControl.locator('optgroup')).toHaveCount(4);
    expect(await topControl.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
      .toEqual([...style.garmentIds].sort());
    expect(await bottomControl.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
      .toEqual(sweatshirtBottoms().map(bottom => bottom.id).sort());
    expect(await bottomControl.locator('optgroup').filter({ has: page.locator('option[value="indigo-cargo-jeans"]') })
      .locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
      .toEqual(['black-cargos', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'olive-cargos']);
    await topControl.selectOption(id);
    await mkdir('.local/garment-onboarding/sweatshirts/rendered', { recursive: true });
    const boardPages = new Map<string, string>();

    const newColour = colours.products.some(product => product.id === id);
    const bottoms = newColour ? sweatshirtBottoms().map(bottom => bottom.id) : style.bottomIds;
    for (const bottom of bottoms) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      await openStyle(page, 'sweatshirts');
      await bottomControl.selectOption(bottom);
      await expect(topControl).toHaveValue(id);
      const key = `${id}--${bottom}`;
      await expect(card).toHaveAttribute('data-outfit-key', key);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'sweatshirt');
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'untucked');
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      const preview = page.locator('#look-photo [data-template-key]');
      const template = photoTemplateFor(boardForOutfit({ topId: id, bottomId: bottom })!);
      await expect(preview).toHaveAttribute('data-template-family', template.family);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      await expect(preview.locator('canvas')).toHaveAttribute('aria-description', /not exact owned fit/);
      await expect(preview.locator('.template-label')).toHaveCount(0);
      const audit = await preview.evaluate(async (element, maskPaths) => {
        const output = element.querySelector('canvas')!;
        const data = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        const photo = element.getAttribute('data-template-photo')!;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href; await image.decode();
          const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
          const ctx = canvas.getContext('2d')!; ctx.drawImage(image, 0, 0);
          return ctx.getImageData(0, 0, 600, 800).data;
        };
        const source = await decode(photo);
        const masks = await Promise.all(Object.values(maskPaths).map(path => decode(path!)));
        let changed = 0, outsideChanged = 0, unmasked = 0;
        for (let offset = 0; offset < data.length; offset += 4) {
          const inside = masks.some(mask => mask[offset] > 0);
          const different = [0, 1, 2, 3].some(channel => data[offset + channel] !== source[offset + channel]);
          if (!inside) { unmasked++; if (different) outsideChanged++; }
          if (different) changed++;
        }
        return { changed, outsideChanged, unmasked, png: output.toDataURL('image/png').split(',')[1] };
      }, template.masks);
      expect(audit.outsideChanged).toBe(0);
      expect(audit.unmasked).toBeGreaterThan(200000);
      expect(audit.changed).toBeGreaterThan(20000);
      await writeFile(`.local/garment-onboarding/sweatshirts/rendered/${key}.png`, Buffer.from(audit.png, 'base64'));

      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption(id);
      if (!boardPages.size) {
        const pages = await page.locator('#boards-page option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
        for (const index of pages) {
          await page.locator('#boards-page').selectOption(index);
          const keys = await page.locator('#board-grid [data-open-board]').evaluateAll(cards => cards.map(card => card.getAttribute('data-open-board')!));
          for (const boardKey of keys) {
            expect(boardPages.has(boardKey)).toBe(false);
            boardPages.set(boardKey, index);
          }
          await expect(page.locator('#board-grid canvas')).toHaveCount(0);
        }
        expect([...boardPages.keys()].sort()).toEqual(sweatshirtBottoms().map(bottom => `${id}--${bottom.id}--untucked`).sort());
      }
      const boardPage = boardPages.get(`${key}--untucked`);
      if (boardPage === undefined) throw new Error(`Missing sweatshirt board: ${key}`);
      await page.locator('#boards-page').selectOption(boardPage);
      await expect(page.locator('#board-grid canvas')).toHaveCount(0);
      await click(page, page.locator(`[data-open-board="${key}--untucked"]`));
      await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
      await expect(page.locator('#board-variant')).toBeHidden();
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(request.selection).toMatchObject({ garmentIds: [id, bottom], requestedHem: 'untucked', layerOrder: [id] });
      expect(request.assessment.edition).toBe(bottom === sandJoggerId ? sandJoggerEdition : bottom === mauveJoggerId ? mauveJoggerEdition
        : newColour ? colours.version : id === 'pink-clay-sweatshirt' ? 'valet-fashion-v29-light-pink' : cargoDenim.ownerCorrectedIds.includes(bottom)
        ? 'valet-fashion-v27-cargo-denim-correction' : 'valet-fashion-v26-sweatshirts');
      expect(request.template).toMatchObject({ garmentIds: [id, bottom], hem: 'untucked', approximate: true, generatedImageFiles: 0 });
      expect(request.template.sourceSHA256).toMatch(/^[a-f0-9]{64}$/);
      expect(request.imageGeneration).toMatchObject({ personalRating: null, eligible: false, automaticGeneration: false, status: 'rate-first' });
      for (const piece of request.selection.pieces) expect(piece.reference.url)
        .toMatch(piece.id === 'light-green-sweatshirt' ? lightGreenProductImage
          : /(?:outlined\/[^/]+|revisions\/(?:(?:(?:beige|grey|brown)-cargo-joggers|(?:black|pink|green|light-blue)-oversized-hoodie)-clean-v2|pink-clay-sweatshirt-light-v3|reddish-brown-carpenter-jeans-relaxed-v2)-outlined)\.webp\?v=[a-f0-9]{12}$/);
      await click(page, page.locator('#board-close'));
      await page.getByRole('button', { name: 'Styles', exact: true }).click();
    }
    await bounds(page);
  });
}

for (const topId of [style.garmentIds[0], ...colours.products.map(product => product.id)]) {
test(`${topId} onboarding keeps phone ratings, Saved, Compare and private handoff while excluding unsupported selections`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await choosePieces(page, topId, style.bottomIds[0]);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  const key = `${topId}--${style.bottomIds[0]}`;
  const rating = page.locator('#look-rating button.personal-rating');
  await click(page, rating);
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(rating).toContainText('4/5');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.locator('#compare-left optgroup[label=Sweatshirts] option')).toHaveCount(wardrobeCounts.sweatshirtLooks);
  await page.locator('#compare-left').selectOption(`${key}--untucked`);
  await expect(page.locator('#compare-left-hem-label')).toBeHidden();
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.preferences.saved).toContainEqual({ topId, bottomId: style.bottomIds[0], id: key });
  expect(handoff.privateTools.combinationRatings[key] ?? handoff.privateTools.ratings[key]).toBe(4);
  expect(handoff.outfitChoices.filter((look: { mode: string }) => look.mode === 'sweatshirt')).toHaveLength(wardrobeCounts.sweatshirtLooks);
  expect(handoff.outfitChoices.find((look: { key: string }) => look.key === key).template.style)
    .toBe(`sweatshirt-${style.oversizedIds.includes(topId) ? 'oversized' : 'relaxed'}-untucked`);
  await page.keyboard.press('Escape');
  await choosePieces(page, topId, 'blue-jeans');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#save-look')).toBeHidden();
  await expect(page.locator('#selection-board canvas,#look-rating [data-fashion-score]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit))
    .toMatchObject({ topId, bottomId: style.bottomIds[0] });
  await bounds(page);
});
}
