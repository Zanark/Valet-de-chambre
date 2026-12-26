import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combinationRequest, matchCollection } from '../src/collection-builder';
import { garmentCollectionType } from '../src/collection-filters';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionDirections, fashionOutfit } from '../src/fashion';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { assessPurchase, initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitQuickLook, outfitPreviewNotes, photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { changeStyleLook, initialStyleLook, styleOptions } from '../src/style-selection';
import products from '../src/traditional-wear-products.json' with { type: 'json' };
import { traditionalOverview, traditionalRecipeFor, traditionalStyleId } from '../src/traditional-wear-data';
import registrations from '../src/registered-traditional-construction.json' with { type: 'json' };
import { getGarment, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, validOutfit, wardrobe } from '../src/wardrobe';

const pairs = [
  ['black-kurta', 'black-kurta-pajama'], ['yellow-kurta', 'beige-pleated-joggers'],
  ['mehendi-kurta', 'black-pleated-joggers'], ['mehendi-kurta', 'beige-pleated-joggers'],
  ['full-size-sherwani', 'burgundy-sherwani-trousers'], ['vest-jacket-sherwani', 'pink-sherwani-trousers'],
  ['gold-accents-kurta', 'gold-accents-trousers'], ['cyan-silver-dupatta-kurta', 'cyan-silver-dupatta-trousers'],
];
const tops = [...new Set(pairs.map(([top]) => top))];
const expected = pairs.map(pair => pair.join('--')).sort();
const catalogue = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.mode === 'traditional');
const keys = outfitCombinations().filter(look => tops.includes(look.topId)).map(outfitKey);
const digest = (path: string) => createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex');
const hasTemplate = (ids: string[]) => Object.hasOwn(registrations, traditionalRecipeFor(ids[0], ids[1])!.id);

describe('Indian Traditional Wear', () => {
  it('accepts precisely the eight untucked pairings without admitting traditional bottoms to other styles', () => {
    expect(keys.sort()).toEqual(expected);
    expect(catalogue.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expected);
    for (const topId of tops) {
      expect(garmentCollectionType(getGarment(topId))).toBe('indian-traditional-wear');
      for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
        const look = { topId, bottomId: bottom.id };
        expect(validOutfit(look)).toBe(expected.includes(outfitKey(look)));
        expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
        expect(validOutfit({ ...look, outerId: 'navy-corduroy-shacket' })).toBe(false);
        expect(validOutfit({ ...look, layered: true })).toBe(false);
        if (bottom.model === 'traditional-bottom') {
          expect(validOutfit({ topId: 'white-tee', bottomId: bottom.id })).toBe(false);
          expect(garmentCollectionType(bottom)).toBe('traditional-bottoms');
        }
      }
    }
    for (const recipe of catalogue) {
      const { outfit, garmentIds } = recipe;
      expect(recipe).toMatchObject({ supportedByApp: true, hem: 'untucked', imageStatus: 'missing', missingReason: 'artwork-not-created', images: null });
      expect(outfitUsesReference(outfit!)).toBe(false);
      expect(outfitTuck(outfit!)).toBe('untucked');
      expect(fashionReviewIfAvailable(outfit!, false)).toBeNull();
      expect(matchCollection(garmentIds, outfit!)).toEqual(outfit);
    }
    expect(todayPickCandidates(initialLife()).filter(look => tops.includes(look.topId)).map(outfitKey).sort()).toEqual(expected);
    expect(assessPurchase('bottom', '#232323', 'jeans').partners.some(garment => tops.includes(garment.id))).toBe(false);
    expect(assessPurchase('top', '#e5ad27', 'kurta').partners).toEqual([]);
  });

  it('keeps the approved choices in one style and the Diwali scene in the overview only', () => {
    const style = fashionDirections.find(item => item.id === traditionalStyleId)!;
    const initial = initialStyleLook(traditionalStyleId, { topId: 'white-tee', bottomId: 'black-cargos' });
    expect(style.name).toBe('Indian Traditional Wear');
    expect(initial.pieces).toEqual({ top: 'yellow-kurta', bottom: 'beige-pleated-joggers', hem: 'untucked', outer: '' });
    expect(styleOptions(traditionalStyleId, initial, 'top')).toEqual(tops);
    expect(styleOptions(traditionalStyleId, initial, 'bottom')).toEqual(['beige-pleated-joggers']);
    expect(styleOptions(traditionalStyleId, initial, 'hem')).toEqual(['untucked']);
    expect(styleOptions(traditionalStyleId, initial, 'outer')).toEqual([]);
    const mehendi = changeStyleLook(traditionalStyleId, initial, 'top', 'mehendi-kurta');
    expect(styleOptions(traditionalStyleId, mehendi, 'bottom')).toEqual(['black-pleated-joggers', 'beige-pleated-joggers']);
    const sherwani = changeStyleLook(traditionalStyleId, mehendi, 'top', 'vest-jacket-sherwani');
    expect(sherwani.pieces.bottom).toBe('pink-sherwani-trousers');
    const gold = changeStyleLook(traditionalStyleId, sherwani, 'top', 'gold-accents-kurta');
    const cyan = changeStyleLook(traditionalStyleId, gold, 'top', 'cyan-silver-dupatta-kurta');
    expect(gold.pieces).toEqual({ top: 'gold-accents-kurta', bottom: 'gold-accents-trousers', outer: '', hem: 'untucked' });
    expect(cyan.pieces).toEqual({ top: 'cyan-silver-dupatta-kurta', bottom: 'cyan-silver-dupatta-trousers', outer: '', hem: 'untucked' });
    expect(() => fashionOutfit(style.variants[0], true, 'charcoal', 'blue-jeans')).toThrow('specified bottom');
    const overview = outfitImageCoverage().styleOverviewImages.find(row => row.styleId === traditionalStyleId)!;
    expect(overview.coverageKey).toBe('yellow-kurta--beige-pleated-joggers--untucked');
    expect(overview.image.webPath).toBe(editorialPath(traditionalOverview.name));
    expect(overview.image.revision).toBe(digest(overview.image.webPath).slice(0, 12));
    for (const { id, editions } of products.garments) {
      for (const [kind, edition] of Object.entries(editions)) {
        const alias = `garments/${kind === 'opaque' ? '' : `${kind}/`}${id}`;
        expect(editorialPath(alias)).toBe(edition.path);
        expect(editorialRevision(alias)).toBe(digest(edition.path).slice(0, 12));
        expect(digest(edition.path)).toBe(edition.sha256);
      }
    }
    for (const recipe of catalogue) {
      expect(outfitQuickLook(recipe)).not.toMatch(/<img|diwali-v1/);
    }
  });

  it('uses native triples only when registered for the exact ordered pair, without a fallback photo', () => {
    const readyIds: string[] = [];
    for (const recipe of catalogue) {
      const styling = traditionalRecipeFor(recipe.garmentIds[0], recipe.garmentIds[1])!;
      const art = outfitQuickLook(recipe);
      if (!hasTemplate(recipe.garmentIds)) {
        expect(recipe.modelPreview).toMatchObject({ status: 'traditional-product-only', sourcePhoto: null });
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(art).toContain('Model preview unavailable');
        expect(outfitPreviewNotes(recipe).join(' ')).toContain('No registered model preview for this exact pair');
        expect(art).not.toContain('<canvas');
        expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn traditional preview');
        continue;
      }

      readyIds.push(styling.id);
      const base = photoTemplateFor(recipe);
      const path = `editorial/templates/traditional-v1/${styling.id}`;
      expect(base.photo).toBe(`${path}.webp`);
      expect(base.masks).toEqual({ top: `${path}-top.png`, bottom: `${path}-bottom.png` });
      expect(base).not.toHaveProperty('crop');
      expect(base).not.toHaveProperty('fixedPhotograph');
      expect(digest(base.photo)).toBe(base.sha256);
      for (const role of ['top', 'bottom'] as const) {
        const png = readFileSync(`public/${base.masks[role]}`);
        expect(png.subarray(1, 4).toString('ascii')).toBe('PNG');
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([base.width, base.height]);
        expect(createHash('sha256').update(png).digest('hex')).toBe(base.maskSHA256![role]);
      }
      expect(recipe.modelPreview).toMatchObject({
        status: 'ready-masked-photographic-template', sourcePhoto: base.photo,
        sourceSHA256: base.sha256, masks: base.masks, maskSHA256: base.maskSHA256, width: base.width, height: base.height,
      });
      expect(art).toContain(`<canvas width="${base.width}" height="${base.height}"`);
      expect(art).toContain('Photographic preview unavailable.');
      expect(outfitPreviewNotes(recipe).join(' ')).toContain(styling.direction);
      expect(outfitPreviewNotes(recipe).join(' ')).toMatch(/approximat/i);
      expect(() => photoTemplateFor({ ...recipe, hem: 'tucked' })).toThrow('No qualified worn traditional preview');
      expect(() => photoTemplateFor({ ...recipe, garmentIds: [...recipe.garmentIds].reverse() })).toThrow('No qualified worn traditional preview');
    }
    expect(readyIds.sort()).toEqual(Object.keys(registrations).sort());
    expect(readyIds).toEqual(['black-kurta-set', 'cyan-silver-dupatta-set', 'full-size-sherwani-set', 'gold-accents-set',
      'mehendi-kurta-beige', 'mehendi-kurta-black', 'vest-jacket-sherwani-set', 'yellow-kurta-beige']);
  });

  it('exports distinct Mehendi choices and both new fixed sets without merging ratings or replacing a product reference', () => {
    const black = { topId: 'mehendi-kurta', bottomId: 'black-pleated-joggers' };
    const beige = { ...black, bottomId: 'beige-pleated-joggers' };
    const gold = { topId: 'gold-accents-kurta', bottomId: 'gold-accents-trousers' };
    const cyan = { topId: 'cyan-silver-dupatta-kurta', bottomId: 'cyan-silver-dupatta-trousers' };
    const looks = [[black, 2, 'Black jutti'], [beige, 4, 'Tan jutti'], [gold, 3, 'Warm tan mojari'], [cyan, 5, 'Pewter-grey jutti']] as const;
    const data = initialLife();
    for (const [outfit, rating] of looks) rateOutfit(data, outfit, rating);
    expect(validateLife(JSON.parse(JSON.stringify(data))).ratings).toEqual({
      'mehendi-kurta--black-pleated-joggers': 2, 'mehendi-kurta--beige-pleated-joggers': 4,
      'gold-accents-kurta--gold-accents-trousers': 3, 'cyan-silver-dupatta-kurta--cyan-silver-dupatta-trousers': 5,
    });
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: data, session: {}, storageWarnings: [] });
    for (const [outfit, rating, footwear] of looks) {
      const ids = outfitGarmentIds(outfit), key = outfitKey(outfit);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, outfit);
      const route = catalogue.find(recipe => recipe.garmentIds.join('--') === key)!;
      const base = hasTemplate(ids) ? photoTemplateFor(route) : null;
      expect(request).toMatchObject({
        selection: { garmentIds: ids, matchedOutfitKey: key, requestedHem: 'untucked', layerOrder: [outfit.topId] },
        assessment: fashionReviewIfAvailable(outfit), template: base ? {
          sourcePhoto: base.photo, sourceSHA256: base.sha256, maskSHA256: base.maskSHA256, masks: base.masks,
          style: base.family, width: base.width, height: base.height, colourScale: base.colourScale,
          garmentIds: ids, hem: 'untucked', generatedImageFiles: 0,
        } : null,
        modelPreview: { status: base ? 'ready-masked-photographic-template' : 'traditional-product-only',
          sourcePhoto: base?.photo ?? null, stylingDirection: expect.stringContaining(footwear) },
      });
      for (const [index, id] of ids.entries()) {
        const product = products.garments.find(item => item.id === id);
        if (!product) continue;
        const asset = product.editions.outlined;
        expect(request.selection.pieces[index].reference.url)
          .toBe(`https://example.com/Valet-de-chambre/${asset.path}?v=${asset.sha256.slice(0, 12)}`);
        if (id === 'gold-accents-kurta') expect(request.selection.pieces[index].reference.kind).toContain('floral placement and details differ');
      }
      expect(handoff.outfitChoices.find(row => row.key === key)).toMatchObject({
        personalRating: rating, artworkAvailable: false, template: request.template, modelPreview: request.modelPreview,
      });
    }
  });
});
