import { describe, expect, it } from 'vitest';
import { graphicTeeEntries, graphicTeeIds, isGraphicTeeSelection } from '../src/graphic-tees-data';
import { wardrobe, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, validOutfit, type Outfit } from '../src/wardrobe';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours } from '../src/fashion';
import { combinationRequest, matchCollection } from '../src/collection-builder';
import { photographicPreviewPending, photoTemplateFor, outfitQuickLook } from '../src/outfit-template';
import { garmentCollectionType } from '../src/collection-filters';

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

  it('exports exact boards and ratings keys without claiming a print-preserving photograph exists', () => {
    const variants = outfitCatalogue().flatMap(group => group.variants);
    for (const id of graphicTeeIds) for (const layered of [false, true]) {
      const look: Outfit = layered
        ? { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` }
        : { topId: id, bottomId: 'black-cargos', tuck: 'untucked' as const };
      const ids = outfitGarmentIds(look);
      const recipe = variants.find(r => r.privateOutfitKeys.includes(outfitKey(look)))!;
      expect(recipe).toBeTruthy();
      expect(matchCollection(ids, look)).toEqual(look);
      expect(photographicPreviewPending(recipe)).toBe(true);
      expect(photoTemplateFor.bind(null, recipe)).toThrow(/print/i);
      expect(outfitQuickLook(recipe)).toContain('Model preview unavailable.');
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request.selection.garmentIds).toEqual(ids);
      expect(request.selection.matchedOutfitKey).toBe(outfitKey(look));
      expect(request.selection.status).toBe('catalogued');
      expect(request.template).toBeNull();
      expect(request.modelPreview).toMatchObject({
        status: 'blocked-no-qualified-print-preserving-base',
        graphicTeeHem: 'untucked', innerHem: layered ? 'tucked' : null,
      });
      expect(request.selection.pieces.find(g => g.id === id)?.reference.kind).toMatch(/print|photographic/i);
    }
  });
});
