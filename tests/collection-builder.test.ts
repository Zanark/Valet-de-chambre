import { describe, expect, it } from 'vitest';
import { combinationRequest, matchCollection, ownedPieces, selectedGarments } from '../src/collection-builder';
import { outfitKey, outfitUsesReference } from '../src/wardrobe';

describe('Collection combinations', () => {
  it('matches the whole owned set independent of selection order, retaining the exact hem when available', () => {
    const untucked = { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' as const };
    expect(matchCollection(['black-cargos', 'white-tee'], untucked)).toEqual(untucked);
    const other = matchCollection(['grey-ribbed', 'black-cargos'], untucked)!;
    expect(other).toEqual({ topId: 'grey-ribbed', bottomId: 'black-cargos', tuck: 'untucked' });
    expect(outfitUsesReference(other)).toBe(false);
    expect(matchCollection(['charcoal-half-sleeve', 'blue-jeans'], { topId: 'white-tee', bottomId: 'black-cargos' }))
      .toEqual({ topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans', tuck: 'tucked' });
  });

  it('matches confirmed layers without dropping extras or changing historical identities', () => {
    const reference = { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'charcoal' as const };
    const two = matchCollection(['white-tee', 'black-cargos'], reference)!;
    expect(outfitKey(two)).toBe('white-tee--black-cargos');
    expect(outfitUsesReference(two)).toBe(false);
    for (const ids of [[], ['white-tee'], ['white-tee', 'red-tee'], ['blue-jeans', 'black-cargos'],
      ['white-tee', 'red-tee', 'black-cargos'], ['white-tee', 'blue-jeans', 'black-cargos'],
      ['white-tee', 'charcoal-half-sleeve', 'olive-half-sleeve', 'black-cargos']]) {
      expect(matchCollection(ids, reference)).toBeUndefined();
    }
    expect(ownedPieces(reference)).toEqual(['white-tee', 'charcoal-half-sleeve', 'black-cargos']);
    expect(matchCollection(['black-cargos', 'charcoal-half-sleeve', 'white-tee'], reference)).toEqual(reference);
    const olive = matchCollection(['olive-half-sleeve', 'white-tee', 'blue-jeans'])!;
    expect(outfitKey(olive)).toBe('white-tee--blue-jeans--light-olive');
    expect(outfitUsesReference(olive)).toBe(false);
    expect(matchCollection(['sand-tee', 'olive-half-sleeve', 'blue-jeans'])).toBeUndefined();
    expect(ownedPieces({ topId: 'reference-short-tee', bottomId: 'blue-jeans' })).toEqual(['blue-jeans']);
    expect(() => selectedGarments(['reference-short-tee'])).toThrow('Not an owned');
    expect(() => selectedGarments(['olive-ribbed'])).toThrow('Not an owned');
    expect(() => selectedGarments(['white-tee', 'white-tee'])).toThrow('only be selected once');
  });

  it('exports all selected details, honest missing status and reusable reference paths without private history', () => {
    const ids = ['black-cargos', 'white-tee', 'charcoal-half-sleeve', 'red-tee'];
    const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', '2026-12-17T18:00:00Z');
    expect(request.selection).toMatchObject({
      status: 'missing', matchedOutfitKey: null, requestedHem: 'unspecified', layerOrder: 'unspecified',
      garmentIds: ['white-tee', 'charcoal-half-sleeve', 'red-tee', 'black-cargos'],
    });
    expect(request.selection.pieces).toHaveLength(4);
    expect(request.selection.pieces[0]).toMatchObject({ size: 'L', color: '#eeeef0' });
    expect(request.selection.pieces[1]).toMatchObject({ size: null, model: 'short-sleeve', ownership: 'confirmed' });
    expect(request.selection.pieces[1].detail).toContain('Crossed V stitching');
    expect(request.selection.pieces[1].reference.url).toMatch(/^https:\/\/zanark\.github\.io\/Valet-de-chambre\/editorial\/garments\/outlined\/charcoal-half-sleeve\.webp\?v=[a-f0-9]{12}$/);
    expect(request.assessment).toBeNull();
    expect(request).not.toHaveProperty('preferences');
    expect(request).not.toHaveProperty('privateTools');
    expect(request).not.toHaveProperty('photos');
    expect(ids).toEqual(['black-cargos', 'white-tee', 'charcoal-half-sleeve', 'red-tee']);
    expect(() => combinationRequest(['white-tee'], 'https://example.com/')).toThrow('at least two');
    expect(combinationRequest(['white-tee', 'black-cargos'], 'https://example.com/').selection.status).toBe('catalogued');
  });
});
