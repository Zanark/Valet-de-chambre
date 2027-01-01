import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { garmentCollectionType } from '../src/collection-filters';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionEvidence } from '../src/fashion-evidence';
import { fashionDirections, fashionOutfit } from '../src/fashion';
import { fashionReviewIfAvailable, scoreBreakdown } from '../src/fashion-score';
import { assessPurchase, initialLife, rateCombination, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { combinationRating, outfitCatalogue, suppliedWornPreview } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitQuickLook, outfitPreviewNotes, photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences, loadPreferences } from '../src/storage';
import { changeStyleLook, initialStyleLook, styleOptions } from '../src/style-selection';
import products from '../src/traditional-wear-products.json' with { type: 'json' };
import { aquaDupattaCombinationKey, aquaMintKurtaId, legacyAquaDupattaKey, silverGrayDupattaId, silverGreyLinenTrousersId,
  traditionalOverview, traditionalRecipeFor, traditionalStyleId } from '../src/traditional-wear-data';
import registrations from '../src/registered-traditional-construction.json' with { type: 'json' };
import { getGarment, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';

const pairs = [
  ['black-kurta', 'black-kurta-pajama'], ['yellow-kurta', 'beige-pleated-joggers'],
  ['mehendi-kurta', 'black-pleated-joggers'], ['mehendi-kurta', 'beige-pleated-joggers'],
  ['full-size-sherwani', 'burgundy-sherwani-trousers'], ['vest-jacket-sherwani', 'pink-sherwani-trousers'],
  ['gold-accents-kurta', 'gold-accents-trousers'], ['cyan-silver-dupatta-kurta', 'cyan-silver-dupatta-trousers'],
  ['black-kurta', silverGreyLinenTrousersId], ['mehendi-kurta', silverGreyLinenTrousersId], ['gold-accents-kurta', silverGreyLinenTrousersId],
];
const tops = [...new Set(pairs.map(([top]) => top))];
const accessoryAllowed = (topId: string) => !['full-size-sherwani', 'vest-jacket-sherwani'].includes(topId);
const expected = pairs.flatMap(([topId, bottomId]) => {
  const key = `${topId}--${bottomId}`;
  return !accessoryAllowed(topId) ? [key]
    : [key, topId === aquaMintKurtaId ? `${key}--without-dupatta` : `${key}--accessory-${silverGrayDupattaId}`];
}).sort();
const catalogue = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.mode === 'traditional');
const keys = outfitCombinations().filter(look => tops.includes(look.topId)).map(outfitKey);
const digest = (path: string) => createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex');
const hasTemplate = (recipe: typeof catalogue[number]) => recipe.modelPreview?.status === 'ready-masked-photographic-template';

describe('Indian Traditional Wear', () => {
  it('accepts the exact untucked pairings without admitting traditional bottoms to other styles', () => {
    expect(keys.sort()).toEqual(expected);
    expect(catalogue.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expected);
    for (const topId of tops) {
      expect(garmentCollectionType(getGarment(topId))).toBe('indian-traditional-wear');
      for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
        const look = { topId, bottomId: bottom.id };
        expect(validOutfit(look)).toBe(expected.includes(outfitKey(look)));
        expect(validOutfit({ ...look, accessoryId: silverGrayDupattaId })).toBe(accessoryAllowed(topId) && validOutfit(look));
        expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
        expect(validOutfit({ ...look, outerId: 'navy-corduroy-shacket' })).toBe(false);
        expect(validOutfit({ ...look, layered: true })).toBe(false);
        if (bottom.model === 'traditional-bottom') {
          expect(validOutfit({ topId: 'white-tee', bottomId: bottom.id })).toBe(false);
          expect(garmentCollectionType(bottom)).toBe('traditional-bottoms');
        }
        expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', accessoryId: silverGrayDupattaId })).toBe(false);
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
    expect(initial.pieces).toEqual({ top: 'yellow-kurta', bottom: 'beige-pleated-joggers', hem: 'untucked', outer: '', accessory: '' });
    expect(styleOptions(traditionalStyleId, initial, 'top')).toEqual(tops);
    expect(styleOptions(traditionalStyleId, initial, 'bottom')).toEqual(['beige-pleated-joggers']);
    expect(styleOptions(traditionalStyleId, initial, 'hem')).toEqual(['untucked']);
    expect(styleOptions(traditionalStyleId, initial, 'outer')).toEqual([]);
    expect(styleOptions(traditionalStyleId, initial, 'accessory')).toEqual(['', silverGrayDupattaId]);
    const mehendi = changeStyleLook(traditionalStyleId, initial, 'top', 'mehendi-kurta');
    expect(styleOptions(traditionalStyleId, mehendi, 'bottom')).toEqual(['black-pleated-joggers', 'beige-pleated-joggers', silverGreyLinenTrousersId]);
    const sherwani = changeStyleLook(traditionalStyleId, mehendi, 'top', 'vest-jacket-sherwani');
    expect(sherwani.pieces.bottom).toBe('pink-sherwani-trousers');
    expect(styleOptions(traditionalStyleId, sherwani, 'accessory')).toEqual([]);
    const gold = changeStyleLook(traditionalStyleId, sherwani, 'top', 'gold-accents-kurta');
    const cyan = changeStyleLook(traditionalStyleId, gold, 'top', 'cyan-silver-dupatta-kurta');
    expect(gold.pieces).toEqual({ top: 'gold-accents-kurta', bottom: 'gold-accents-trousers', outer: '', hem: 'untucked', accessory: '' });
    expect(cyan.pieces).toEqual({ top: aquaMintKurtaId, bottom: silverGreyLinenTrousersId, outer: '', hem: 'untucked', accessory: '' });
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
      expect(outfitQuickLook(recipe)).not.toContain('diwali-v1');
    }
  });

  it('uses native triples only when registered for the exact ordered pair, without a fallback photo', () => {
    for (const recipe of catalogue) {
      if (suppliedWornPreview(recipe)) continue;
      const styling = traditionalRecipeFor(recipe.garmentIds[0], recipe.garmentIds.at(-1))!;
      const art = outfitQuickLook(recipe);
      if (!hasTemplate(recipe)) {
        expect(recipe.modelPreview).toMatchObject({ status: 'traditional-product-only', sourcePhoto: null });
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(art).toContain('Model preview unavailable');
        expect(outfitPreviewNotes(recipe).join(' ')).toContain('No registered model preview for this exact pair');
        expect(art).not.toContain('<canvas');
        expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn traditional preview');
        continue;
      }

      const base = photoTemplateFor(recipe);
      const path = base.photo.replace(/\.webp$/, '');
      expect(base.masks).toEqual({ top: `${path}-top.png`, bottom: `${path}-bottom.png` });
      expect(base).not.toHaveProperty('crop');
      expect(base).not.toHaveProperty('fixedPhotograph');
      expect(digest(base.photo)).toBe(base.sha256);
      if (recipe.accessoryId && recipe.garmentIds[0] !== aquaMintKurtaId) {
        expect(digest(base.accessoryOverlay!.path)).toBe(base.accessoryOverlay!.sha256);
        expect(recipe.modelPreview).toMatchObject({ accessoryOverlay: base.accessoryOverlay });
      } else expect(base.accessoryOverlay).toBeUndefined();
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
    for (const legacy of Object.values(registrations)) {
      expect(digest(legacy.photo)).toBe(legacy.sha256);
      expect(digest(legacy.masks.top)).toBe(legacy.maskSHA256.top);
      expect(digest(legacy.masks.bottom)).toBe(legacy.maskSHA256.bottom);
    }
  });

  it('selects relaxed linen independently and keeps the Gold Accents ivory and linen choices separate', () => {
    const linen = getGarment(silverGreyLinenTrousersId);
    expect(linen).toMatchObject({ name: 'Silver-Grey Linen Trousers', size: null, category: 'bottom' });
    expect(linen.detail).toMatch(/owner-confirmed linen with a relaxed fit/);
    const goldIvory = { topId: 'gold-accents-kurta', bottomId: 'gold-accents-trousers' };
    const goldLinen = { ...goldIvory, bottomId: linen.id };
    const goldStyle = initialStyleLook(traditionalStyleId, goldIvory);
    expect(changeStyleLook(traditionalStyleId, goldStyle, 'bottom', linen.id).outfit).toEqual(goldLinen);
    expect(garmentLooks(linen.id)).toContainEqual(goldLinen);
    expect(scoreBreakdown(goldLinen)).toContain('Editorial assessment pending.');
    const ids = [goldLinen.topId, linen.id];
    const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, goldLinen);
    const limits = expect.stringContaining('does not reproduce linen weave or the relaxed drape');
    expect(request).toMatchObject({
      selection: { garmentIds: ids, requestedHem: 'untucked', matchedOutfitKey: outfitKey(goldLinen), layerOrder: [goldLinen.topId] },
      assessment: null, template: { garmentIds: ids, limits, generatedImageFiles: 0 },
    });
    const path = 'editorial/garments/traditional-linen-v1/silver-grey-linen-trousers-outlined.webp';
    expect(request.selection.pieces[1].reference).toMatchObject({
      url: `https://example.com/Valet-de-chambre/${path}?v=${digest(path).slice(0, 12)}`,
      kind: expect.stringContaining('owner-confirmed relaxed linen cut'),
    });
    const data = initialLife();
    rateOutfit(data, goldIvory, 4);
    rateOutfit(data, goldLinen, 2);
    const choices = preferenceExport({ preferences: initialPreferences(), privateData: data, session: {}, storageWarnings: [] }).outfitChoices;
    expect(choices.find(choice => choice.key === outfitKey(goldIvory))?.personalRating).toBe(4);
    expect(choices.find(choice => choice.key === outfitKey(goldLinen))).toMatchObject({
      personalRating: 2, fashionAssessment: null, artworkAvailable: false, template: { limits },
    });
    for (const topId of ['black-kurta', 'mehendi-kurta', 'gold-accents-kurta']) {
      const outfit = { topId, bottomId: linen.id, accessoryId: silverGrayDupattaId } as const;
      const recipe = catalogue.find(item => item.privateOutfitKeys.includes(outfitKey(outfit)))!;
      const adorned = combinationRequest(outfitGarmentIds(outfit), 'https://example.com/', undefined, outfit);
      expect(adorned).toMatchObject({
        selection: { garmentIds: [topId, silverGrayDupattaId, linen.id], accessoryId: silverGrayDupattaId },
        assessment: null,
      });
      if (topId === 'mehendi-kurta') {
        expect(suppliedWornPreview(recipe)).toMatchObject({
          sourcePhoto: 'editorial/styling/mehendi-kurta-silver-dupatta-pale-bottom-owner-5fb16e0b8807.png',
          garmentIds: [topId, silverGrayDupattaId, linen.id],
        });
        expect(adorned).toMatchObject({ modelPreview: suppliedWornPreview(recipe), template: null });
      } else {
        expect(suppliedWornPreview(recipe)).toBeUndefined();
        const { accessoryOverlay } = photoTemplateFor(recipe);
        expect(accessoryOverlay).toBeDefined();
        expect(adorned).toMatchObject({ template: { accessoryOverlay, limits } });
      }
      expect(fashionEvidence(outfit)).toMatchObject({
        styling: 'Untucked kurta with the Silver-Gray Dupatta draped over it',
        garments: [{ id: topId, role: 'top' }, { id: silverGrayDupattaId, role: 'accessory' }, { id: linen.id, role: 'bottom' }],
      });
    }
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
      const route = catalogue.find(recipe => recipe.privateOutfitKeys.includes(key))!;
      const supplied = suppliedWornPreview(route);
      const base = !supplied && hasTemplate(route) ? photoTemplateFor(route) : null;
      expect(request).toMatchObject({
        selection: { garmentIds: ids, matchedOutfitKey: key, requestedHem: 'untucked', layerOrder: ids.slice(0, -1) },
        assessment: fashionReviewIfAvailable(outfit), template: base ? {
          sourcePhoto: base.photo, sourceSHA256: base.sha256, maskSHA256: base.maskSHA256, masks: base.masks,
          style: base.family, width: base.width, height: base.height, colourScale: base.colourScale,
          garmentIds: ids, hem: 'untucked', generatedImageFiles: 0,
        } : null,
        modelPreview: supplied ?? { status: base ? 'ready-masked-photographic-template' : 'traditional-product-only',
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

      it('keeps the old Aqua-Mint saved look and ratings with the dupatta, not bare Aqua-Mint', () => {
        const legacy = { topId: aquaMintKurtaId, bottomId: silverGreyLinenTrousersId };
        const plain: Outfit = { ...legacy, accessoryId: null };
        const finished: Outfit = { ...legacy, accessoryId: silverGrayDupattaId };
        const plainKey = `${legacyAquaDupattaKey}--without-dupatta`;
        expect(getGarment(aquaMintKurtaId).name).toBe('Aqua-Mint Kurta');
        expect(garmentCollectionType(getGarment(silverGrayDupattaId))).toBe('dupatta');
        expect([outfitKey(legacy), outfitKey(finished), outfitKey(plain)]).toEqual([legacyAquaDupattaKey, legacyAquaDupattaKey, plainKey]);
        expect(outfitGarmentIds(finished)).toEqual([aquaMintKurtaId, silverGrayDupattaId, silverGreyLinenTrousersId]);
        const preferences = { ...initialPreferences(), outfit: legacy, saved: [{ ...legacy, id: legacyAquaDupattaKey }] };
        expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
        const data = initialLife();
        data.ratings = { [legacyAquaDupattaKey]: 3 };
        data.combinationRatings = { [legacyAquaDupattaKey]: 5 };
        data.capsules = [{ id: 'legacy-capsule', name: 'Legacy', garments: [legacy.topId, legacy.bottomId], outfits: [legacy], requested: 1, possible: 1 }];
        expect(validateLife(JSON.parse(JSON.stringify(data)))).toEqual(data);
        const on = outfitCatalogue().find(group => group.key === aquaDupattaCombinationKey)!;
        const off = outfitCatalogue().find(group => group.key === legacyAquaDupattaKey)!;
        expect(combinationRating(on, data.ratings, data.combinationRatings)).toBe(5);
        expect(combinationRating(off, data.ratings, data.combinationRatings)).toBeUndefined();
        expect(suppliedWornPreview(on.variants[0])?.sourcePhoto).toMatch(/\/aqua-mint-linen-silver-dupatta-owner-/);
        expect(photoTemplateFor(off.variants[0]).photo).toMatch(/\/aqua-mint-plain\.webp$/);
        const handoff = preferenceExport({ preferences, privateData: data, session: {}, storageWarnings: [] });
        expect(handoff.outfitChoices.find(row => row.key === legacyAquaDupattaKey)).toMatchObject({ saved: true, personalRating: 3, effectivePersonalRating: 5 });
        expect(handoff.outfitChoices.find(row => row.key === plainKey)).toMatchObject({ saved: false, personalRating: null, effectivePersonalRating: null });
        expect(combinationRequest([legacy.topId, legacy.bottomId], 'https://example.com/', undefined, legacy)).toMatchObject({
          selection: { garmentIds: outfitGarmentIds(finished), matchedOutfitKey: legacyAquaDupattaKey },
        });
        rateCombination(data, off.key, 2);
        rateCombination(data, on.key, 4);
        expect(data.combinationRatings).toEqual({ [legacyAquaDupattaKey]: 5, [plainKey]: 2, [on.key]: 4 });
        rateCombination(data, on.key);
        expect(data.combinationRatings).toEqual({ [plainKey]: 2 });
        expect(combinationRating(on, data.ratings, data.combinationRatings)).toBe(3);
        expect(combinationRating(off, data.ratings, data.combinationRatings)).toBe(2);
      });
});
