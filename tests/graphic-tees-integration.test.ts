import { describe, expect, it } from 'vitest';
import { graphicTeeEntries, graphicTeeIds, isGraphicTeeSelection } from '../src/graphic-tees-data';
import { wardrobe, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, validOutfit, type Outfit } from '../src/wardrobe';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours } from '../src/fashion';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { checkedShacketSleeves, photographicPreviewPending, photoTemplateFor, outfitQuickLook, setCheckedShacketSleeves } from '../src/outfit-template';
import { garmentCollectionType } from '../src/collection-filters';
import { preferenceExport } from '../src/preferences-export';
import { initialLife } from '../src/life';
import { initialPreferences } from '../src/storage';

describe('Graphic Tees shared integration', () => {
  it('preserves every authored exact identity and forbids tucking the printed outer', () => {
    const looks = outfitCombinations().filter(isGraphicTeeSelection);
    const authored = graphicTeeEntries.flatMap(entry => Object.keys(entry.compositions));
    expect(looks).toHaveLength(840);
    expect(new Set(looks.map(outfitKey)).size).toBe(840);
    expect(looks.map(outfitKey).sort()).toEqual(authored.sort());
    for (const id of graphicTeeIds) {
      const garment = wardrobe.filter(g => g.id === id);
      expect(garment).toHaveLength(1);
      expect(garmentCollectionType(garment[0])).toBe('oversized-half-sleeves');
      expect(validOutfit({ topId: id, bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ topId: id, bottomId: 'black-cargos', outerId: 'navy-corduroy-shacket' })).toBe(false);
      expect(validOutfit({ topId: 'brown-waffle', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` })).toBe(false);
    }
    expect(outfitCatalogue().filter(group => group.variants[0].garmentIds.some(id => graphicTeeIds.has(id)))).toHaveLength(840);
  });

  it('keeps standalone and crew-layer selectors independent, with no tucked graphic variant', () => {
    const style = fashionDirections.find(s => s.id === 'graphic-tees')!;
    expect(fashionDirections.filter(s => s.id === style.id)).toHaveLength(1);
    expect(style.variants).toHaveLength(6);
    expect(new Set(fashionShirts(style).map(g => g.id))).toEqual(graphicTeeIds);
    expect(fashionTrouserColours(style, 'cargo-jogger').map(g => g.id)).toContain('sand-cargo-joggers');
    for (const variant of style.variants) for (const id of graphicTeeIds) {
      const look = fashionOutfit(variant, false, `owned-${id}`, undefined, variant.outfit.layered ? 'white-tee' : id);
      expect(validOutfit(look)).toBe(true);
      expect(outfitGarmentIds(look)).toContain(id);
      expect(outfitTuck(look)).toBe(variant.outfit.layered ? 'tucked' : 'untucked');
      expect(look.tuck).not.toBe('tucked');
    }
  });

  it('exports distinct standalone and skater templates without changing exact boards and rating keys', () => {
    const variants = outfitCatalogue().flatMap(group => group.variants);
    for (const id of graphicTeeIds) for (const layered of [false, true]) {
      const look: Outfit = layered
        ? { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` }
        : { topId: id, bottomId: 'black-cargos', tuck: 'untucked' as const };
      const ids = outfitGarmentIds(look);
      const recipe = variants.find(r => r.privateOutfitKeys.includes(outfitKey(look)))!;
      expect(recipe).toBeTruthy();
      expect(matchCollection(ids, look)).toEqual(look);
      expect(photographicPreviewPending(recipe)).toBe(false);
      const base = photoTemplateFor(recipe);
      expect(base.family).toBe(layered ? 'graphic-tees-skater' : 'graphic-tees-standalone');
      expect(base.crop).toMatchObject({ width: 1024, height: 1536 });
      expect(base.masks.bottom).toBeTruthy();
      expect(!!base.masks.outer).toBe(layered);
      expect(outfitQuickLook(recipe)).toContain('Print-preserving photographic template');
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request.selection.garmentIds).toEqual(ids);
      expect(request.selection.matchedOutfitKey).toBe(outfitKey(look));
      expect(request.selection.status).toBe('catalogued');
      expect(request.template).toMatchObject({ style: base.family, generatedImageFiles: 0 });
      expect(request.modelPreview).toMatchObject({
        status: 'ready-masked-photographic-template', printPreserving: true,
        graphicTeeHem: 'untucked', innerHem: layered ? 'tucked' : null,
      });
      expect(request.modelPreview && 'artwork' in request.modelPreview
        ? request.modelPreview.artwork[0].path : null).toContain(`${id}-front`);
      expect(request.selection.pieces.find(g => g.id === id)?.reference.kind).toMatch(/print|photographic/i);
    }
  });

  it('keeps cached single-piece looks independent from caller edits and validates every selection', () => {
    const id = 'berserk-red-graphic-tee';
    const first = garmentLooks(id), expected = first.map(outfitKey);
    expect(first.length).toBeGreaterThan(0);
    first[0].topId = 'not-an-owned-garment';
    expect(garmentLooks(id).map(outfitKey)).toEqual(expected);
    expect(() => garmentLooks([id, id])).toThrow('only be selected once');
    expect(() => garmentLooks('not-an-owned-garment')).toThrow('Not an owned');
  });

  it('refreshes checked-sleeve exports without sharing old download masks or dropping graphic metadata', () => {
    const id = 'olive-black-checked-shacket', previous = checkedShacketSleeves(id);
    const input = { preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] };
    const checked = (data: ReturnType<typeof preferenceExport>) =>
      data.outfitChoices.find(choice => choice.outfit.outerId === id && choice.outfit.topId === 'white-tee')!;
    try {
      setCheckedShacketSleeves(id, 'straight');
      const first = preferenceExport(input), firstChoice = checked(first);
      expect(firstChoice.template?.sleeves).toBe('straight');
      firstChoice.template!.masks.bottom = 'tampered-download-mask';
      setCheckedShacketSleeves(id, 'rolled');
      const second = preferenceExport(input), secondChoice = checked(second);
      expect(secondChoice.template?.sleeves).toBe('rolled');
      expect(secondChoice.template?.masks.bottom).not.toBe('tampered-download-mask');
      expect(firstChoice.template?.sleeves).toBe('straight');
      expect(second.outfitChoices.filter(choice => isGraphicTeeSelection(choice.outfit))).toHaveLength(840);
      expect(second.outfitChoices.filter(choice => isGraphicTeeSelection(choice.outfit))
        .every(choice => choice.template?.generatedImageFiles === 0
          && choice.modelPreview?.status === 'ready-masked-photographic-template')).toBe(true);
      setCheckedShacketSleeves(id, 'straight');
      expect(checked(preferenceExport(input)).template?.sleeves).toBe('straight');
    } finally {
      setCheckedShacketSleeves(id, previous);
    }
  });
});
