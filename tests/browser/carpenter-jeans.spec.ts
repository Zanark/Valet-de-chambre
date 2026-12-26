import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { carpenterJeansProducts } from '../../src/carpenter-jeans-data';
import { outfitCombinations, outfitKey, wardrobe } from '../../src/wardrobe';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { boardForOutfit } from '../../src/outfit-boards';
import { photographicPreviewPending, photoTemplateFor } from '../../src/outfit-template';
import { editorialPath, editorialRevision } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { fashionReviewIfAvailable } from '../../src/fashion-score';
import type { preferenceExport } from '../../src/preferences-export';
import { boardCard, bounds, click, enter, expectPreviewNotes, openOptions, openStyle, screen } from './viewport-helpers';

for (const garment of carpenterJeansProducts) {
  test(`${garment.id} onboarding qualifies products, three distinct masked routes, saved ratings and both exact exports`, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await click(page, page.locator('[data-category="bottom"]'));
    await click(page, page.locator('[data-collection-type="carpenter-jeans"]'));
    expect(await page.locator('#garments [data-garment]').evaluateAll(cards => cards.map(card => (card as HTMLElement).dataset.garment!).sort()))
      .toEqual(wardrobe.filter(item => item.model === 'carpenter-jeans').map(item => item.id).sort());
    const product = page.locator(`[data-garment="${garment.id}"]`);
    await screen(page, product);
    await expect(product.locator('.garment-info')).toHaveText(garment.name);
    await expect(product.locator('.garment-info > :not(strong)')).toHaveCount(0);
    const imageName = garmentImageName(garment.id);
    await expect(product.locator('img')).toHaveAttribute('src',
      `/Valet-de-chambre/${editorialPath(imageName)}?v=${editorialRevision(imageName)}`);
    await expect.poll(() => product.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth === 600)).toBe(true);
    await click(page, product);
    await expect(page.locator(`[data-selected-piece="${garment.id}"]`)).toHaveCount(1);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'carpenter-jeans');
    await expect(family.locator('summary img')).toHaveAttribute('src', /styles\/carpenter-jeans-workbench\.webp\?v=/);
    const notes = family.locator('details[data-style-options] [data-style-notes]');
    await expect(notes).toContainText('black tank top');
    await expect(notes).toContainText('not newly owned inventory');
    const directory = `.local/carpenter-jeans/browser/${garment.id}`;
    await mkdir(directory, { recursive: true });
    for (const route of [
      { style: 'carpenter-jeans', top: 'white-half-sleeve', hem: 'tucked', base: 'half-tucked', suffix: '--tucked' },
      { style: 'carpenter-jeans', top: 'navy-half-sleeve', hem: 'untucked', base: 'half-untucked', suffix: '' },
      { style: 'grunge', top: 'grey-ribbed', hem: 'layered', base: 'skater', suffix: '--warm-sand' },
    ]) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      const current = await openStyle(page, route.style);
      if (route.style === 'grunge') await current.locator('select[data-gallery-outer="grunge"]').selectOption('sand-half-sleeve');
      await current.locator(`select[data-gallery-top="${route.style}"]`).selectOption(route.top);
      await current.locator(`select[data-gallery-bottom="${route.style}"]`).selectOption(garment.id);
      if (route.hem !== 'layered') {
        const options = current.locator('details[data-style-options]');
        if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
        await options.locator('select[data-gallery-hem="carpenter-jeans"]').selectOption(route.hem);
      }
      const card = current.locator(`button.style-card[data-use-style="${route.style}"]`);
      await expect(card).toHaveAttribute('data-outfit-key', `${route.top}--${garment.id}${route.suffix}`);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      const preview = page.locator('#look-photo [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', `carpenter-${garment.construction}-${route.base}`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      await expect(preview.locator('.template-construction-note')).toHaveCount(0);
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), /approximate|approximation/i);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(route.hem === 'layered' ? 3 : 2);
      const audit = await preview.evaluate(async element => {
        const canvas = element.querySelector('canvas')!;
        const rendered = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        const photo = (element as HTMLElement).dataset.templatePhoto!;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href; await image.decode();
          const copy = document.createElement('canvas'); copy.width = 600; copy.height = 800;
          const context = copy.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, 600, 800).data;
        };
        const source = await decode(photo);
        const roles = photo.endsWith('-skater.webp') ? ['top', 'outer', 'bottom'] : ['top', 'bottom'];
        const masks = await Promise.all(roles.map(role => decode(photo.replace('.webp', `-${role}.png`))));
        let changed = 0, outsideChanged = 0, unmasked = 0;
        for (let offset = 0; offset < rendered.length; offset += 4) {
          const inside = masks.some(mask => mask[offset] > 0);
          const different = [0, 1, 2, 3].some(channel => rendered[offset + channel] !== source[offset + channel]);
          if (!inside) { unmasked++; if (different) outsideChanged++; }
          if (different) changed++;
        }
        return { changed, outsideChanged, unmasked, png: canvas.toDataURL('image/png').split(',')[1] };
      });
      expect(audit.changed).toBeGreaterThan(10000);
      expect(audit.outsideChanged).toBe(0);
      expect(audit.unmasked).toBeGreaterThan(200000);
      await writeFile(`${directory}/${route.base}.png`, Buffer.from(audit.png, 'base64'));
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(garment.id);
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.at(-1) === garment.id);
    await expect(page.locator('#boards-count')).toContainText(`${groups.length} of`);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const key = `white-half-sleeve--${garment.id}`;
    await click(page, await boardCard(page, `${key}--untucked`));
    await page.locator('#board-variant').selectOption(`${key}--tucked`);
    await page.locator('#board-variant').selectOption(`${key}--untucked`);
    await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({ garmentIds: ['white-half-sleeve', garment.id], requestedHem: 'untucked',
      layerOrder: ['white-half-sleeve'], status: 'catalogued', matchedOutfitKey: key });
    expect(request.assessment.edition).toBe('valet-fashion-v38-carpenter-jeans');
    expect(request.template).toMatchObject({ style: `carpenter-${garment.construction}-half-untucked`, approximate: true, generatedImageFiles: 0 });
    expect(request.imageGeneration).toMatchObject({ personalRating: null, eligible: false, automaticGeneration: false, status: 'rate-first' });
    for (const piece of request.selection.pieces) {
      const name = garmentImageName(piece.id), url = new URL(piece.reference.url);
      expect(url.pathname).toBe(`/Valet-de-chambre/${editorialPath(name)}`);
      expect(url.searchParams.get('v')).toBe(editorialRevision(name));
    }
    await click(page, page.locator('#board-use'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const rating = page.locator('#look-rating button.personal-rating');
    await click(page, rating);
    await expect(page.locator('#personal-rating-dialog')).toHaveAttribute('data-outfit', key);
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(rating).toContainText('4/5');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const options = await page.locator('#compare-left option').evaluateAll((items, bottomId) => items
      .map(option => (option as HTMLOptionElement).value).filter(value => value.split('--').includes(bottomId)), garment.id);
    expect(options.sort()).toEqual(groups.map(group => (group.variants.find(recipe => recipe.images) ?? group.variants[0]).key).sort());
    await page.locator('#compare-left').selectOption(`${key}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await page.locator('#compare-left-hem').selectOption(`${key}--tucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', `carpenter-${garment.construction}-half-tucked`);
    await page.locator('#compare-left-hem').selectOption(`${key}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', `carpenter-${garment.construction}-half-untucked`);
    await openOptions(page); await page.locator('#export-data').click();
    const handoffPending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await handoffPending).path())!, 'utf8')) as ReturnType<typeof preferenceExport>;
    const choices = handoff.outfitChoices.filter(look => look.outfit.bottomId === garment.id);
    expect(choices.map(look => look.key).sort()).toEqual(
      outfitCombinations().filter(outfit => outfit.bottomId === garment.id).map(outfitKey).sort());
    for (const look of choices) {
      expect(look.fashionAssessment).toEqual(fashionReviewIfAvailable(look.outfit));
      const recipe = boardForOutfit(look.outfit);
      if (!recipe) throw new Error(`Missing catalogue recipe for ${look.key}`);
      expect(recipe.privateOutfitKeys).toContain(look.key);
      expect(look.garmentIds).toEqual(recipe.garmentIds);
      expect(look.combinationKey).toBe(recipe.garmentIds.join('--'));
      expect(look.modelPreview).toEqual(recipe.modelPreview);
      expect(look.artworkAvailable).toBe(Boolean(recipe.images));
      if (recipe.images || photographicPreviewPending(recipe)) {
        expect(look.template).toBeNull();
      } else {
        const base = photoTemplateFor(recipe);
        expect(look.template).toMatchObject({ approximate: true, sourcePhoto: base.photo, style: base.family, masks: base.masks,
          garmentIds: recipe.garmentIds, hem: recipe.hem, generatedImageFiles: 0 });
      }
    }
    expect(handoff.preferences.saved.some(look => look.id === key)).toBe(true);
    expect(handoff.privateTools.ratings[key]).toBe(4);
    expect(choices.find(choice => choice.key === key)).toMatchObject({ saved: true, personalRating: 4 });
    expect(choices.find(choice => choice.key === `${key}--tucked`)).toMatchObject({ saved: false, personalRating: null });
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    await bounds(page);
  });
}

test('olive-green-carpenter-jeans onboarding shows missing products and blocked durable storage without a drawn fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key.startsWith('valet-')) throw new DOMException('Synthetic disposable-context failure', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.route(/garments\/outlined\/olive-green-carpenter-jeans\.webp/, route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category="bottom"]'));
  await click(page, page.locator('[data-collection-type="carpenter-jeans"]'));
  const product = page.locator('[data-garment="olive-green-carpenter-jeans"]');
  await screen(page, product);
  await expect(product.locator('.image-failure')).toBeVisible();
  await expect(product.locator('svg')).toHaveCount(0);
  await click(page, product);
  await openOptions(page); await page.locator('#theme').click();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
});
