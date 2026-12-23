import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import style from '../src/ben-10-alien-force-style.json';
import { garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionDirections, fashionOutfit, halfSleeveColours } from '../src/fashion';
import { fashionReview } from '../src/fashion-score';
import { garmentImageName } from '../src/garment-art';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { boardForOutfit } from '../src/outfit-boards';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences, loadPreferences } from '../src/storage';
import { getGarment, hasOutfitArtwork, outfitCombinations, outfitGarmentIds, outfitKey, outfitMode, outfitTuck, outfitUsesReference, ownedCombinations, validOutfit, wardrobe } from '../src/wardrobe';

describe('owned Ben 10: Alien Force standalone jacket', () => {
  const looks = style.bottomIds.map(bottomId => ({ topId: style.garmentId, bottomId }));
  it('admits only the two canonical cargo jeans, with no inner, tucked variant or cargo-jogger substitute', () => {
    expect(style.bottomIds).toEqual(['indigo-cargo-jeans', 'black-cargos']);
    expect(style.defaultBottomId).toBe('black-cargos');
    expect(style.bottomIds.map(id => getGarment(id).name)).toEqual(['Dark indigo cargo jeans', 'Black cargo jeans']);
    expect(wardrobe.filter(g => g.id === style.garmentId)).toHaveLength(1);
    expect(getGarment(style.garmentId)).toMatchObject({ category: 'outerwear', model: 'jacket', size: null });
    expect(garmentCollectionType(getGarment(style.garmentId))).toBe('cosplay');
    expect(matchesCollection(getGarment(style.garmentId), 'top', 'cosplay')).toBe(true);
    expect(halfSleeveColours().some(g => g.id === style.garmentId)).toBe(false);
    expect(outfitCombinations().filter(look => outfitGarmentIds(look).includes(style.garmentId))).toEqual(looks);
    expect(ownedCombinations().filter(look => look.topId === style.garmentId).map(outfitKey).sort()).toEqual(looks.map(outfitKey).sort());
    expect(garmentLooks(style.garmentId)).toEqual(looks);
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      const look = { topId: style.garmentId, bottomId: bottom.id };
      expect(validOutfit(look)).toBe(style.bottomIds.includes(bottom.id));
      for (const extra of [{ tuck: 'tucked' }, { layered: true }, { layered: false }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...extra })).toBe(false);
      }
    }
    for (const look of looks) {
      expect(getGarment(look.bottomId)).toMatchObject({ model: 'cargo', texture: 'denim' });
      expect(outfitMode(look)).toBe('jacket');
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitUsesReference(look)).toBe(false);
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      expect(validOutfit({ topId: 'white-tee', bottomId: look.bottomId, outerId: style.garmentId })).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId: look.bottomId, layered: true, shortSleeveColor: `owned-${style.garmentId}` })).toBe(false);
    }
    for (const id of ['ben-ten-classic-half-sleeve', 'ben-ten-omniverse-half-sleeve']) {
      expect(getGarment(id).model).toBe('short-sleeve');
      expect(looks.some(look => outfitGarmentIds(look).includes(id))).toBe(false);
    }
    expect(wardrobe.some(g => /omnitrix/i.test(g.id))).toBe(false);
  });

  it('joins both named selector routes, boards, independently authored reviews and one immutable native photograph', () => {
    const variant = fashionDirections.find(direction => direction.id === 'cosplay')!.variants.find(item => item.id === style.id)!;
    const groups = outfitCatalogue().filter(group => group.variants.some(recipe => recipe.garmentIds.includes(style.garmentId)));
    expect(groups.map(group => group.key)).toEqual(looks.map(outfitKey));
    const bases = looks.map(look => photoTemplateFor(boardForOutfit(look)!));
    expect(bases[0]).toEqual(bases[1]);
    expect(bases[0]).toMatchObject({ fixedPhotograph: true, masks: {}, family: 'cosplay-ben-10-alien-force' });
    const bytes = readFileSync(new URL(`../public/${bases[0].photo}`, import.meta.url));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(bases[0].sha256);
    const reviewedPoints = [[25, 17, 17, 11, 14], [28, 18, 17, 12, 14]];
    for (const [index, look] of looks.entries()) {
      expect(fashionOutfit(variant, false, 'charcoal', look.bottomId)).toEqual(look);
      expect(matchCollection([look.bottomId, style.garmentId])).toEqual(look);
      expect(hasOutfitArtwork(look)).toBe(false);
      const review = fashionReview(look);
      expect(review).toMatchObject({ edition: 'valet-fashion-v37-ben-10-alien-force', reference: false, points: reviewedPoints[index] });
      expect(review.total).toBe(reviewedPoints[index].reduce((sum, point) => sum + point, 0));
      expect(review.scope).toContain('No photographs inspected');
      expect(review.basis).not.toContain('reassessment pending');
      const board = boardForOutfit(look)!;
      expect(board).toMatchObject({ cosplayId: style.id, mode: 'jacket', garmentIds: [style.garmentId, look.bottomId],
        hem: 'untucked', layerOrder: [style.garmentId], privateOutfitKeys: [outfitKey(look)] });
      expect(style.previewNote).toContain('black-denim geometry and colour');
    }
    expect(new Set(looks.map(outfitKey)).size).toBe(2);
    expect(new Set(looks.map(look => fashionReview(look).note)).size).toBe(2);
  });

  it('exports exact separate denim keys, assessments, native fixed-photo metadata and revisioned product references', () => {
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] });
    const choices = handoff.outfitChoices.filter(choice => choice.outfit.topId === style.garmentId);
    expect(choices.map(choice => choice.key)).toEqual(looks.map(outfitKey));
    const coverage = outfitImageCoverage().combinations.filter(recipe => recipe.garmentIds.includes(style.garmentId));
    expect(coverage.map(recipe => recipe.privateOutfitKeys)).toEqual(looks.map(look => [outfitKey(look)]));
    for (const look of looks) {
      const request = combinationRequest([style.garmentId, look.bottomId], 'https://zanark.github.io/Valet-de-chambre/', '2026-12-23T00:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: [style.garmentId, look.bottomId], requestedHem: 'untucked', layerOrder: [style.garmentId], matchedOutfitKey: outfitKey(look) });
      expect(request.assessment!.edition).toBe('valet-fashion-v37-ben-10-alien-force');
      const name = garmentImageName(style.garmentId);
      const bytes = readFileSync(new URL(`../public/${editorialPath(name)}`, import.meta.url));
      const revision = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      expect(editorialRevision(name)).toBe(revision);
      expect(request.selection.pieces[0].reference.url).toMatch(new RegExp(`outlined/${style.garmentId}\\.webp\\?v=${revision}$`));
      expect(choices.find(choice => choice.key === outfitKey(look))).toMatchObject({
        garmentIds: [style.garmentId, look.bottomId], artworkAvailable: false, personalRating: null,
        template: { kind: 'shared-photographic-preview', fixedPhotograph: true, masks: {}, sourcePhoto: photoTemplateFor(boardForOutfit(look)!).photo },
      });
    }
  });

  it('round-trips separate exact personal ratings, Saved, plans and product overrides without merging old Ben identities', () => {
    const state = initialLife();
    for (const [index, look] of looks.entries()) rateOutfit(state, look, index + 4);
    state.photos[style.garmentId] = 'data:image/jpeg;base64,AAAA';
    state.plans.push({ ...looks[0], date: '2026-12-24', note: 'Disposable synthetic fixture' });
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const preferences = { ...initialPreferences(), outfit: looks[0], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const restored = loadPreferences({ getItem: () => JSON.stringify(preferences) });
    expect(restored.outfit).toEqual(looks[0]);
    expect(restored.saved).toHaveLength(2);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] }, true);
    expect(handoff.outfitChoices.filter(choice => choice.outfit.topId === style.garmentId).map(choice => choice.personalRating)).toEqual([4, 5]);
    expect(handoff.privateTools.photos[style.garmentId]).toBe(state.photos[style.garmentId]);
    expect(handoff.privateTools.ratings).toEqual(state.ratings);
  });
});
