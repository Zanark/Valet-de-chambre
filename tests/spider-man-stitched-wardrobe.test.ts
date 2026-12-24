import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import style from '../src/spider-man-stitched-style.json';
import { garmentCollectionType } from '../src/collection-filters';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { fashionDirections, fashionShirts, halfSleeveColours } from '../src/fashion';
import { fashionReview } from '../src/fashion-score';
import { garmentImageName } from '../src/garment-art';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { outfitCatalogue, outfitComposition } from '../src/outfit-catalogue';
import { boardForOutfit } from '../src/outfit-boards';
import { outfitTemplate, photoTemplateFor, photographicPreviewPending } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences, loadPreferences } from '../src/storage';
import { getGarment, hasOutfitArtwork, outfitCombinations, outfitGarmentIds, outfitKey, outfitMode, outfitTuck, outfitUsesReference, ownedCombinations, validOutfit, wardrobe } from '../src/wardrobe';

describe('Spider-Man integrated standalone full sleeve', () => {
  const looks = style.bottomIds.map(bottomId => ({ topId: style.garmentId, bottomId }));
  it('offers only untucked looks with exactly three genuine black or charcoal cargo bottoms, without ordinary layering leakage', () => {
    expect(style.bottomIds).toEqual(['black-cargos', 'deep-charcoal-cargos', 'black-cargo-joggers']);
    expect(wardrobe.filter(g => g.id === style.garmentId)).toHaveLength(1);
    expect(getGarment(style.garmentId)).toMatchObject({ category: 'top', model: 'stitched-top', size: null, neckline: 'crew' });
    expect(getGarment(style.garmentId).detail).toContain('permanently stitched');
    expect(garmentCollectionType(getGarment(style.garmentId))).toBe('oversized-full-sleeves');
    expect(outfitCombinations().filter(look => outfitGarmentIds(look).includes(style.garmentId))).toEqual(looks);
    expect(ownedCombinations().filter(look => look.topId === style.garmentId)).toEqual(looks);
    expect(garmentLooks(style.garmentId)).toEqual(looks);
    expect(halfSleeveColours().some(g => g.id === style.garmentId)).toBe(false);
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      const look = { topId: style.garmentId, bottomId: bottom.id };
      expect(validOutfit(look)).toBe(style.bottomIds.includes(bottom.id));
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(style.bottomIds.includes(bottom.id));
      for (const invalid of [{ layered: true }, { layered: false }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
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
    const family = fashionDirections.find(direction => direction.id === 'grunge')!;
    expect(fashionShirts(family).some(garment => garment.id === style.garmentId)).toBe(true);
    expect(family.variants.map(item => item.id)).toEqual(['grunge', 'skater', 'skater-pleated', 'skater-carpenter']);
    expect(fashionDirections.flatMap(direction => direction.variants).some(item => item.id === style.id)).toBe(false);
    expect(fashionShirts(fashionDirections.find(direction => direction.id === 'minimal')!).some(garment => garment.id === style.garmentId)).toBe(false);
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.filter(choice => choice.outfit.topId === style.garmentId)).toHaveLength(3);
    const groups = outfitCatalogue().filter(group => group.variants.some(recipe => recipe.garmentIds.includes(style.garmentId)));
    expect(groups.map(group => group.key)).toEqual(looks.map(outfitKey));
    expect(groups.flatMap(group => group.variants).every(recipe => outfitComposition(recipe) === 'skater')).toBe(true);
    for (const look of looks) {
      const ids = [style.garmentId, look.bottomId];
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
  it('preserves retired tucked private keys and reviews without offering them as current choices or substituting a photograph', () => {
    const life = initialLife();
    const saved = [];
    for (const look of looks) {
      const tucked = { ...look, tuck: 'tucked' as const };
      rateOutfit(life, tucked, 3);
      life.plans.push({ ...tucked, date: `2026-12-${25 + saved.length}`, note: 'Retired fixture' });
      saved.push({ ...tucked, id: outfitKey(tucked) });
      expect(outfitKey(tucked)).toBe(`${outfitKey(look)}--tucked`);
      expect(outfitTuck(tucked)).toBe('tucked');
      expect(matchCollection([style.garmentId, look.bottomId], tucked)).toEqual(look);
      const review = fashionReview(tucked);
      expect(review.edition).toBe('valet-fashion-v38-spider-man-stitched-tucked');
      expect(review.basis).not.toContain('reassessment pending');
      expect(review.scope).toContain('tucked assessment is metadata-led');
      expect(review.scope).toContain('model photograph is unavailable');
      expect(review.scope).not.toContain('bottom-only masked reusable photograph');
      const recipe = boardForOutfit(tucked)!;
      expect(photographicPreviewPending(recipe)).toBe(true);
      expect(outfitTemplate(recipe)).toContain('Tucked model preview not available');
      expect(outfitTemplate(recipe)).not.toContain('<canvas');
      expect(() => photoTemplateFor(recipe)).toThrow();
      const request = combinationRequest([style.garmentId, look.bottomId],
        'https://zanark.github.io/Valet-de-chambre/', '2026-12-24T00:00:00Z', tucked);
      expect(request.template).toBeNull();
      expect(request.selection.requestedHem).toBe('tucked');
      expect(request.assessment!.edition).toBe('valet-fashion-v38-spider-man-stitched-tucked');
      const handoff = preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] });
      expect(handoff.outfitChoices.some(choice => choice.key === outfitKey(tucked))).toBe(false);
    }
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    const preferences = { ...initialPreferences(), outfit: saved[0], saved };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] });
    expect(handoff.preferences.saved).toEqual(saved);
    expect(handoff.privateTools.ratings).toEqual(life.ratings);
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
