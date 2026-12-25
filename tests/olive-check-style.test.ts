import { describe, expect, it, vi } from 'vitest';
import type { OnboardedEntry } from '../src/garment-onboarding';
import manifest from '../onboarding/requests/olive-black-checked-shacket/manifest.json';

vi.mock('../src/onboarded-garments.generated', async importOriginal => {
  const original = await importOriginal() as typeof import('../src/onboarded-garments.generated');
  const { default: request } = await import('../onboarding/requests/olive-black-checked-shacket/manifest.json');
  return { onboardedEntries: [...original.onboardedEntries.filter(entry => entry.garment.id !== request.garment.id),
    { garment: request.garment, compositions: request.compositions } as OnboardedEntry] };
});

import { describeOutfit, hasOutfitArtwork, oliveCheckInners, outfitCombinations, outfitGarmentIds, outfitKey,
  outfitTuck, outfitUsesReference, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionOuterwear, fashionTrouserColours } from '../src/fashion';
import { fashionReview } from '../src/fashion-score';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { combinationRequest, matchCollection } from '../src/collection-builder';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { missingOliveCheckTemplate, outfitQuickLook, photoTemplateFor, setCheckedShacketSleeves } from '../src/outfit-template';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { konohaLeafId } from '../src/konoha-leaf-data';

const id = 'olive-black-checked-shacket';
const closed = { topId: id, bottomId: 'black-cargos' };
const open = { topId: 'white-tee', bottomId: 'black-cargos', outerId: id };
const looks = outfitCombinations().filter(look => outfitGarmentIds(look).includes(id));

describe('olive-check oversized open-only construction with historical recovery', () => {
  it('joins the exact authored keys to one physical garment and never admits another bottom or inner construction', () => {
    expect(looks.map(outfitKey).sort()).toEqual(Object.keys(manifest.compositions).filter(key => key !== outfitKey(closed)).sort());
    expect(outfitCombinations(true).filter(look => outfitGarmentIds(look).includes(id)).map(outfitKey).sort()).toEqual(Object.keys(manifest.compositions).sort());
    expect(looks).toHaveLength(9);
    expect(looks.every(validOutfit)).toBe(true);
    expect(outfitTuck(closed)).toBe('tucked');
    expect(validOutfit({ ...closed, tuck: 'untucked' })).toBe(false);
    expect(looks.map(outfitKey)).not.toContain(`${id}--black-cargos--untucked`);
    expect(outfitKey(open)).toBe(`white-tee--black-cargos--outer-${id}`);
    expect(outfitGarmentIds(open)).toEqual(['white-tee', id, 'black-cargos']);
    expect(outfitUsesReference(closed)).toBe(false);
    expect(wardrobe.filter(garment => garment.id === id)).toHaveLength(1);
    for (const bottom of wardrobe.filter(garment => garment.category === 'bottom' && garment.id !== 'black-cargos')) {
      expect(validOutfit({ ...closed, bottomId: bottom.id })).toBe(false);
      expect(validOutfit({ ...open, bottomId: bottom.id })).toBe(false);
    }
    for (const topId of ['black-henley', 'grey-ribbed', 'white-half-sleeve', id]) {
      expect(validOutfit({ ...open, topId })).toBe(false);
    }
    for (const extra of [{ layered: false }, { layered: true }, { shortSleeveColor: 'charcoal' },
      { outerId: 'navy-corduroy-shacket' }]) expect(validOutfit({ ...closed, ...extra })).toBe(false);
    expect(validOutfit({ ...open, tuck: 'untucked' })).toBe(false);
    expect(outfitCatalogue().filter(group => group.variants.some(variant => variant.garmentIds.includes(id)))).toHaveLength(9);
  });

  it('keeps new held assessments independent from curation, stars and photographic availability', () => {
    for (const look of looks) {
      const authored = manifest.compositions[outfitKey(look) as keyof typeof manifest.compositions];
      expect(fashionReview(look)).toMatchObject({ points: authored.assessment.points, reference: false,
        edition: 'valet-fashion-v39-olive-check' });
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      expect(fashionReview(look).scope).not.toContain('reassessment pending');
      expect(hasOutfitArtwork(look)).toBe(false);
    }
    for (const styleId of ['olive-check-open']) {
      const style = fashionDirections.find(style => style.id === styleId)!;
      expect(fashionTrouserColours(style, 'cargo').map(bottom => bottom.id)).toEqual(['black-cargos']);
      expect(fashionTrouserColours(style, 'jeans')).toEqual([]);
      expect(() => fashionOutfit(style.variants[0], false, 'charcoal', 'blue-jeans')).toThrow();
    }
    const openStyle = fashionDirections.find(style => style.id === 'olive-check-open')!;
    expect(fashionOuterwear(openStyle).map(outer => outer.id)).toEqual([id]);
    expect(fashionOuterwear(fashionDirections.find(style => style.id === 'autumn-shacket')!).some(outer => outer.id === id)).toBe(true);
    expect(openStyle.familyId).toBe('autumn-shacket');
    expect(oliveCheckInners()).toHaveLength(9);
    expect(fashionDirections.some(style => style.id === 'olive-check-shirt')).toBe(false);
    expect(openStyle.variants.map(variant => variant.sleeves)).toEqual(['straight', 'rolled']);
    expect(openStyle.variants.map(variant => fashionOutfit(variant, true))).toEqual([open, open]);
  });

  it('withdraws rejected closed photographs and reuses straight/rolled corduroy construction without flattening Konoha', () => {
    const tucked = boardForOutfit(closed)!;
    expect(boardForOutfit({ ...closed, tuck: 'untucked' })).toBeUndefined();
    const layered = boardForOutfit(open)!;
    expect(missingOliveCheckTemplate(tucked)).toContain('retired');
    expect(outfitQuickLook(tucked)).not.toContain('canvas');
    expect(() => photoTemplateFor(tucked)).toThrow('Historical closed previews are withdrawn');
    expect(photoTemplateFor(layered).photo).toContain('shacket-cargo-central-v1.webp');
    expect(photoTemplateFor(layered).masks).toHaveProperty('top');
    expect(photoTemplateFor(layered).masks).toHaveProperty('outer');
    const retained = photoTemplateFor(boardForOutfit({ ...open, topId: konohaLeafId })!);
    expect(retained.photo).toContain('konoha-leaf-shacket-cargo.webp');
    expect(retained.masks).not.toHaveProperty('top');
    expect(retained.masks).toHaveProperty('outer');
    const rolled = photoTemplateFor(layered, 'rolled');
    expect(rolled.photo).toContain('oversized-checked-v8/rolled-cargo.webp');
    expect(rolled.masks.top).not.toBe(photoTemplateFor(layered, 'straight').masks.top);
    expect(rolled.masks.outer).not.toBe(photoTemplateFor(layered, 'straight').masks.outer);
    for (const look of looks) {
      const board = boardForOutfit(look)!;
      expect(photoTemplateFor(board).masks.bottom).toBeTruthy();
      expect(outfitBoard(board, () => undefined)).toContain('Generated product approximation');
    }
  });

  it('round-trips both roles, exact hem ratings and local photo overrides through storage and both exports', () => {
    const state = initialLife();
    for (const look of [closed, open, { ...open, topId: konohaLeafId }]) {
      const ids = outfitGarmentIds(look);
      expect(matchCollection(ids, look)).toEqual(look);
      if (look === closed) expect(matchCollection(ids)).toBeUndefined();
      const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: outfitKey(look) }] };
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, preferences);
      expect(loadPreferences({ getItem: () => raw })).toEqual(preferences);
      rateOutfit(state, look, 4);
      state.photos[id] = 'data:image/png;base64,AAAA';
      expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, look);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: outfitTuck(look), layerOrder: ids.slice(0, -1) });
      expect(request.assessment?.edition).toBe('valet-fashion-v39-olive-check');
    }
    const exported = preferenceExport({ preferences: initialPreferences(), privateData: state, session: {}, storageWarnings: [] }, true);
    for (const look of [closed, open, { ...open, topId: konohaLeafId }]) {
      expect([...exported.outfitChoices, ...exported.retiredOutfitChoices].find(choice => choice.key === outfitKey(look)))
        .toMatchObject({ garmentIds: outfitGarmentIds(look), personalRating: 4 });
    }
    expect(exported.privateTools.photos[id]).toBe(state.photos[id]);
    expect(exported.outfitChoices.some(choice => choice.key === `${id}--black-cargos--untucked`)).toBe(false);
    expect(outfitImageCoverage().combinations.filter(recipe => recipe.garmentIds.includes(id))).toHaveLength(9);
    expect(exported.retiredOutfitChoices.find(choice => choice.key === outfitKey(closed))).toMatchObject({ retired: true, selectable: false, template: null, personalRating: 4 });
    setCheckedShacketSleeves(id, 'rolled');
    expect(preferenceExport({ preferences: initialPreferences(), privateData: state, session: {}, storageWarnings: [] }).outfitChoices
      .find(choice => choice.key === outfitKey(open))?.template?.sleeves).toBe('rolled');
    setCheckedShacketSleeves(id, 'straight');
  });
});
