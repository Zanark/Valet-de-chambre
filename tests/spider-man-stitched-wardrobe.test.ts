import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import style from '../src/spider-man-stitched-style.json';
import { garmentCollectionType } from '../src/collection-filters';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { fashionDirections, fashionOutfit, halfSleeveColours } from '../src/fashion';
import { fashionReview } from '../src/fashion-score';
import { garmentImageName } from '../src/garment-art';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { boardForOutfit } from '../src/outfit-boards';
import { photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences, loadPreferences } from '../src/storage';
import { getGarment, hasOutfitArtwork, outfitCombinations, outfitGarmentIds, outfitKey, outfitMode, outfitTuck, outfitUsesReference, ownedCombinations, validOutfit, wardrobe } from '../src/wardrobe';

describe('Spider-Man integrated stitched-sleeve Cosplay', () => {
  const looks = style.bottomIds.map(bottomId => ({ topId: style.garmentId, bottomId }));
  it('admits exactly three genuine black or charcoal cargo bottoms, untucked, without ordinary layering leakage', () => {
    expect(style.bottomIds).toEqual(['black-cargos', 'deep-charcoal-cargos', 'black-cargo-joggers']);
    expect(wardrobe.filter(g => g.id === style.garmentId)).toHaveLength(1);
    expect(getGarment(style.garmentId)).toMatchObject({ category: 'top', model: 'stitched-top', size: null, neckline: 'crew' });
    expect(getGarment(style.garmentId).detail).toContain('permanently stitched');
    expect(garmentCollectionType(getGarment(style.garmentId))).toBe('cosplay');
    expect(outfitCombinations().filter(look => outfitGarmentIds(look).includes(style.garmentId))).toEqual(looks);
    expect(ownedCombinations().filter(look => look.topId === style.garmentId)).toEqual(looks);
    expect(garmentLooks(style.garmentId)).toEqual(looks);
    expect(halfSleeveColours().some(g => g.id === style.garmentId)).toBe(false);
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      const look = { topId: style.garmentId, bottomId: bottom.id };
      expect(validOutfit(look)).toBe(style.bottomIds.includes(bottom.id));
      for (const invalid of [{ tuck: 'tucked' }, { layered: true }, { layered: false }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...invalid })).toBe(false);
      }
    }
    for (const look of looks) {
      const bottom = getGarment(look.bottomId);
      expect(['black', 'charcoal']).toContain(bottom.family);
      expect(['cargo', 'cargo-jogger']).toContain(bottom.model);
      expect(outfitMode(look)).toBe('stitched-top');
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitUsesReference(look)).toBe(false);
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      expect(validOutfit({ topId: 'white-tee', bottomId: look.bottomId, outerId: style.garmentId })).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId: look.bottomId, layered: true, shortSleeveColor: `owned-${style.garmentId}` })).toBe(false);
    }
  });
  it('joins complete exact boards, immutable red-sleeve templates, five-component v36 reviews and both exports', () => {
    const family = fashionDirections.find(direction => direction.id === 'cosplay')!;
    const variant = family.variants.find(item => item.id === style.id)!;
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.filter(choice => choice.outfit.topId === style.garmentId)).toHaveLength(3);
    const groups = outfitCatalogue().filter(group => group.variants.some(recipe => recipe.garmentIds.includes(style.garmentId)));
    expect(groups.map(group => group.key)).toEqual(looks.map(outfitKey));
    for (const look of looks) {
      const ids = [style.garmentId, look.bottomId];
      expect(fashionOutfit(variant, false, 'charcoal', look.bottomId)).toEqual(look);
      expect(matchCollection(ids)).toEqual(look);
      expect(hasOutfitArtwork(look)).toBe(false);
      const review = fashionReview(look);
      expect(review).toMatchObject({ edition: 'valet-fashion-v36-spider-man-stitched', reference: false });
      expect(review.points).toHaveLength(5);
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(review.scope).toContain('ONE owned integrated');
      expect(review.basis).not.toContain('reassessment pending');
      const board = boardForOutfit(look)!;
      expect(board).toMatchObject({ cosplayId: style.id, mode: 'stitched-top', garmentIds: ids, hem: 'untucked', layerOrder: [style.garmentId], privateOutfitKeys: [outfitKey(look)] });
      const base = photoTemplateFor(board);
      expect(Object.keys(base.masks)).toEqual(['bottom']);
      expect(base.fixedPhotograph).not.toBe(true);
      expect(base.limits).toContain('permanently attached bright red sleeves');
      expect(base.limits).toContain('straight cargo-denim geometry');
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', '2026-12-23T00:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: 'untucked', layerOrder: [style.garmentId] });
      expect(request.assessment!.edition).toBe('valet-fashion-v36-spider-man-stitched');
      expect(request.selection.pieces[0].reference.url).toMatch(/outlined\/spider-man-stitched-top.webp\?v=[a-f0-9]{12}$/);
      const choice = handoff.outfitChoices.find(candidate => candidate.key === outfitKey(look))!;
      expect(choice).toMatchObject({ garmentIds: ids, artworkAvailable: false, personalRating: null,
        template: { kind: 'masked-photographic-colour-preview', masks: base.masks, style: base.family } });
    }
    const path = editorialPath(garmentImageName(style.garmentId));
    const bytes = readFileSync(new URL(`../public/${path}`, import.meta.url));
    expect(editorialRevision(garmentImageName(style.garmentId))).toBe(createHash('sha256').update(bytes).digest('hex').slice(0, 12));
  });
  it('round-trips separate exact ratings, Saved, plans and product overrides without inventing a red inner', () => {
    const life = initialLife();
    for (const [index, look] of looks.entries()) rateOutfit(life, look, index + 3);
    life.photos[style.garmentId] = 'data:image/jpeg;base64,AAAA';
    life.plans.push({ ...looks[1], date: '2026-12-24', note: 'Disposable synthetic fixture' });
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    const preferences = { ...initialPreferences(), outfit: looks[2], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const restored = loadPreferences({ getItem: () => JSON.stringify(preferences) });
    expect(restored.outfit).toEqual(looks[2]);
    expect(restored.saved).toHaveLength(3);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    expect(handoff.privateTools.photos[style.garmentId]).toBe(life.photos[style.garmentId]);
    expect(handoff.outfitChoices.filter(choice => choice.outfit.topId === style.garmentId).map(choice => choice.personalRating)).toEqual([3, 4, 5]);
  });
});
