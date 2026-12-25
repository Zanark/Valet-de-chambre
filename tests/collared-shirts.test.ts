import { describe, expect, it } from 'vitest';
import { coloredShirtBottoms, coloredShirtTops, getGarment, outfitKey, outfitMode, validOutfit, wardrobe } from '../src/wardrobe';
import { collaredShirtIds, collaredShirtsEdition } from '../src/collared-shirts-data';
import contract from '../src/collared-shirts-contract.json';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { combinationRequest } from '../src/collection-builder';
import { fashionReview } from '../src/fashion-score';
import { garmentCollectionType } from '../src/collection-filters';
import { assessPurchase } from '../src/life';
import { garmentImageName } from '../src/garment-art';
import products from '../src/collared-shirts-products.json';
import revisions from '../src/garment-product-revisions.json';

describe('full-button Business Casual integration', () => {
  it('keeps full-button shirts in the existing collared family with all denim partners and canonical hems', () => {
    expect(coloredShirtBottoms().map(bottom => bottom.id).sort()).toEqual([...contract.bottomIdsAtReview].sort());
    expect(coloredShirtTops().map(top => top.id)).toEqual(expect.arrayContaining(collaredShirtIds));
    for (const topId of collaredShirtIds) expect(garmentCollectionType(getGarment(topId))).toBe('colored-shirts');
    expect(assessPurchase('top', '#7595ad', 'collared-shirt').partners.map(partner => partner.id).sort())
      .toEqual([...contract.bottomIdsAtReview].sort());
    for (const topId of collaredShirtIds) for (const bottomId of contract.bottomIdsAtReview) {
      const look = { topId, bottomId };
      expect(validOutfit(look)).toBe(true);
      expect(outfitMode(look)).toBe('colored-shirts');
      expect(outfitKey({ ...look, tuck: 'tucked' })).toBe(`${topId}--${bottomId}`);
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(`${topId}--${bottomId}--untucked`);
      expect(validOutfit({ ...look, layered: true })).toBe(false);
      expect(validOutfit({ ...look, outerId: 'charcoal-half-sleeve' })).toBe(false);
      expect(fashionReview(look)?.edition).toBe(collaredShirtsEdition);
    }
    for (const topId of collaredShirtIds) for (const bottom of wardrobe.filter(item =>
      item.model === 'cargo-jogger' || item.model === 'pleated-jogger')) {
      expect(validOutfit({ topId, bottomId: bottom.id })).toBe(false);
    }
    expect(getGarment('deep-black-collared-popover-shirt').model).toBe('collared-popover-shirt');
  });

  it('covers every exact board/assessment but refuses unqualified full-button model templates', () => {
    const recipes = outfitCatalogue().flatMap(group => group.variants);
    for (const topId of collaredShirtIds) {
      const subset = recipes.filter(recipe => recipe.garmentIds[0] === topId);
      expect(subset.map(recipe => recipe.key).sort()).toEqual(contract.bottomIdsAtReview
        .flatMap(bottom => [`${topId}--${bottom}--tucked`, `${topId}--${bottom}--untucked`]).sort());
      for (const recipe of subset) {
        expect(recipe.supportedByApp).toBe(true);
        expect(recipe.privateOutfitKeys).toContain(outfitKey(recipe.outfit!));
        expect(recipe.images).toBeNull();
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(() => photoTemplateFor(recipe)).toThrow(/full-button.*(photograph|template)|qualified.*full-button/i);
      }
    }
  });

  it('routes new ironed products through selection, boards and exports without rejected outlines', () => {
    for (const product of products.garments) {
      const route = garmentImageName(product.id);
      expect(route).toBe(`garments/${product.id}-ironed-20261225`);
      expect(revisions.assets).toHaveProperty(route, {
        path: product.editions.opaque.path,
        sha256: product.editions.opaque.sha256,
      });
      for (const [prefix, edition] of [
        ['garments', product.editions.opaque],
        ['garments/transparent', product.editions.transparent],
        ['garments/outlined', product.editions.opaque],
      ] as const) {
        expect(revisions.assets).toHaveProperty(`${prefix}/${product.id}`, {
          path: edition.path, sha256: edition.sha256,
        });
      }
    }
    expect(garmentImageName('deep-black-collared-popover-shirt'))
      .toBe('garments/outlined/deep-black-collared-popover-shirt');
    expect(garmentImageName('private-photo-override')).toBe('private-photo-override');
  });

  it('exports exact order, hem, reviewed score and truthful ironed-product/blocked-preview metadata', () => {
    for (const topId of collaredShirtIds) for (const tuck of ['tucked', 'untucked'] as const) {
      const look = { topId, bottomId: 'deep-black-carpenter-jeans', tuck };
      const request = combinationRequest([look.topId, look.bottomId],
        'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request.selection.garmentIds).toEqual([look.topId, look.bottomId]);
      expect(request.selection.requestedHem).toBe(tuck);
      expect(request.assessment?.edition).toBe(collaredShirtsEdition);
      expect(request.template).toBeNull();
      expect(request.selection.pieces[0].reference.kind).toContain('AI-generated ironed');
      expect(request.selection.pieces[0].reference.url)
        .toMatch(/garments\/[^/]+-ironed-20261225\.webp\?v=[a-f0-9]{12}$/);
      expect(request).toHaveProperty('modelPreview.status', 'blocked-no-qualified-full-button-base');
    }
  });
});
