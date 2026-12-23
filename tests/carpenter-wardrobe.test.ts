import { describe, expect, it } from 'vitest';
import { carpenterJeansProducts } from '../src/carpenter-jeans-data';
import { carpenterCombinations, carpenterInners, carpenterOuters, getGarment, hasOutfitArtwork, outfitGarmentIds, outfitKey, outfitMode, outfitTuck, outfitUsesReference, sweatshirtTops, validOutfit, wardrobe } from '../src/wardrobe';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { fashionReview } from '../src/fashion-score';
import { photoTemplateFor } from '../src/outfit-template';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { initialPreferences, loadPreferences } from '../src/storage';
import { preferenceExport } from '../src/preferences-export';
import { garmentCollectionType } from '../src/collection-filters';

describe('owned carpenter jeans bounded construction integration', () => {
  const originalIds = new Set(carpenterJeansProducts.map(product => product.id));
  const looks = carpenterCombinations().filter(look => originalIds.has(look.bottomId));
  it('covers exactly seven oversized halves and twelve crew-inner roles, with no forbidden family leakage', () => {
    expect(carpenterOuters()).toHaveLength(7);
    expect(carpenterInners()).toHaveLength(12);
    expect(looks).toHaveLength(220);
    for (const product of carpenterJeansProducts) {
      expect(getGarment(product.id)).toMatchObject({ model: 'carpenter-jeans', category: 'bottom', size: null });
      expect(garmentCollectionType(getGarment(product.id))).toBe('carpenter-jeans');
      expect(getGarment(product.id).detail).toContain('six pockets');
      for (const top of wardrobe.filter(garment => garment.category === 'top')) {
        expect(validOutfit({ topId: top.id, bottomId: product.id }))
          .toBe(carpenterOuters().some(outer => outer.id === top.id) || top.model === 'sweatshirt'
            || top.model === 'collared-popover-shirt' || top.model === 'mandarin-shirt');
        expect(validOutfit({ topId: top.id, bottomId: product.id, layered: true }))
          .toBe(carpenterInners().some(inner => inner.id === top.id));
      }
      for (const outer of wardrobe.filter(garment => garment.category === 'outerwear')) {
        expect(validOutfit({ topId: 'white-tee', bottomId: product.id, outerId: outer.id })).toBe(false);
      }
      expect(validOutfit({ topId: 'white-tee', bottomId: product.id, layered: true, tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ topId: 'reference-short-tee', bottomId: product.id })).toBe(false);
      expect(garmentLooks(product.id)).toHaveLength(98 + sweatshirtTops().length
        + wardrobe.filter(top => top.model === 'collared-popover-shirt').length * 2
        + wardrobe.filter(top => top.model === 'mandarin-shirt').length);
    }
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    expect(looks.every(look => outfitMode(look) === 'short' || outfitMode(look) === 'layered')).toBe(true);
  });

  it('binds all196 exact variants to complete authored reviews, six separate construction/hem photographs and garment boards', () => {
    const groups = outfitCatalogue().filter(group => originalIds.has(group.variants[0].garmentIds.at(-1)!)
      && ['short', 'layered'].includes(group.variants[0].mode));
    expect(groups).toHaveLength(182);
    const recipes = groups.flatMap(group => group.variants);
    expect(recipes).toHaveLength(196);
    const families = new Set<string>();
    for (const recipe of recipes) {
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.images).toBeNull();
      expect(recipe.board.pieces.every(piece => /garments\/(?:outlined|revisions)\//.test(piece.image.webPath))).toBe(true);
      const base = photoTemplateFor(recipe);
      families.add(base.family);
      expect(base.limits).toContain('not a dedicated exact-outfit editorial');
      const review = fashionReview(recipe.outfit!);
      expect(review.edition).toBe('valet-fashion-v38-carpenter-jeans');
      expect(review.reference).toBe(false);
      expect(review.scope).not.toContain('cut reassessment pending');
      expect(review.points).toHaveLength(5);
      expect(review.note).toMatch(/unknown|unmeasured/);
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(outfitKey(matchCollection(recipe.garmentIds, recipe.outfit!)!)).toBe(outfitKey(recipe.outfit!));
    }
    expect([...families].sort()).toEqual(['regular', 'wide'].flatMap(cut =>
      [`carpenter-${cut}-half-tucked`, `carpenter-${cut}-half-untucked`, `carpenter-${cut}-skater`]).sort());
  });

  it('keeps new ratings, saved hems, local photos and both exports exact without inventing image authority or wear', () => {
    const look = { topId: 'white-half-sleeve', bottomId: 'olive-green-carpenter-jeans', tuck: 'tucked' as const };
    const life = initialLife();
    life.photos[`garment:${look.bottomId}`] = 'data:image/webp;base64,UklGRg==';
    rateOutfit(life, look, 4);
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: outfitKey(look) }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const exported = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    expect(exported.outfitChoices.filter(choice => originalIds.has(choice.outfit.bottomId)
      && ['short', 'layered'].includes(outfitMode(choice.outfit)))).toHaveLength(220);
    expect(exported.privateTools.photos[`garment:${look.bottomId}`]).toBe(life.photos[`garment:${look.bottomId}`]);
    const request = combinationRequest(outfitGarmentIds(look), 'https://example.com/Valet-de-chambre/', '2026-12-23', look);
    expect(request.selection).toMatchObject({ garmentIds: outfitGarmentIds(look), requestedHem: outfitTuck(look), layerOrder: [look.topId] });
    expect(request.assessment?.edition).toBe('valet-fashion-v38-carpenter-jeans');
    expect(request.selection.pieces[1].reference.url).toMatch(/outlined\/olive-green-carpenter-jeans\.webp\?v=[a-f0-9]{12}$/);
    expect(life.diary).toEqual([]);
    expect(todayPickCandidates(life).some(candidate => outfitKey(candidate) === outfitKey(look))).toBe(true);
  });
});
