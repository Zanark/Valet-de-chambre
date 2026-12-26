import { describe, expect, it } from 'vitest';
import { coloredShirtBottoms, coloredShirtTops, getGarment, outfitKey, outfitMode, validOutfit, wardrobe } from '../src/wardrobe';
import { collaredShirtIds, collaredShirtsEdition, floralCollaredShirtId } from '../src/collared-shirts-data';
import contract from '../src/collared-shirts-contract.json';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { combinationRequest } from '../src/collection-builder';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { garmentCollectionType } from '../src/collection-filters';
import { assessPurchase } from '../src/life';
import { garmentImageName } from '../src/garment-art';
import { editorialAsset, editorialPath, editorialRevision } from '../src/editorial-assets';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { spendingView } from '../src/spending-ui';
import products from '../src/collared-shirts-products.json';
import { registeredShirtBases } from '../src/registered-shirt-construction';

const bottomIds = [...contract.bottomIdsAtReview, 'brown-straight-fit-jeans'];

describe('full-button Business Casual integration', () => {
  it('keeps full-button shirts in the existing collared family with all denim partners and canonical hems', () => {
    expect(coloredShirtBottoms().map(bottom => bottom.id).sort()).toEqual([...bottomIds].sort());
    expect(coloredShirtTops().map(top => top.id)).toEqual(expect.arrayContaining(collaredShirtIds));
    for (const topId of collaredShirtIds) expect(garmentCollectionType(getGarment(topId))).toBe('colored-shirts');
    expect(assessPurchase('top', '#7595ad', 'collared-shirt').partners.map(partner => partner.id).sort())
      .toEqual([...bottomIds].sort());
    for (const topId of collaredShirtIds) for (const bottomId of bottomIds) {
      const look = { topId, bottomId };
      expect(validOutfit(look)).toBe(true);
      expect(outfitMode(look)).toBe('colored-shirts');
      expect(outfitKey({ ...look, tuck: 'tucked' })).toBe(`${topId}--${bottomId}`);
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(`${topId}--${bottomId}--untucked`);
      expect(validOutfit({ ...look, layered: true })).toBe(false);
      expect(validOutfit({ ...look, outerId: 'charcoal-half-sleeve' })).toBe(false);
      if (topId === floralCollaredShirtId || bottomId === 'brown-straight-fit-jeans') expect(fashionReviewIfAvailable(look, false)).toBeNull();
      else expect(fashionReview(look).edition).toBe(collaredShirtsEdition);
    }
    for (const topId of collaredShirtIds) for (const bottom of wardrobe.filter(item =>
      item.model === 'cargo-jogger' || item.model === 'pleated-jogger')) {
      expect(validOutfit({ topId, bottomId: bottom.id })).toBe(false);
    }
    expect(getGarment('deep-black-collared-popover-shirt').model).toBe('collared-popover-shirt');
  });

  it('covers every exact board/assessment and uses only its own registered full-button hem', () => {
    const recipes = outfitCatalogue().flatMap(group => group.variants);
    for (const topId of collaredShirtIds) {
      const subset = recipes.filter(recipe => recipe.garmentIds[0] === topId);
      expect(subset.map(recipe => recipe.key).sort()).toEqual(bottomIds
        .flatMap(bottom => [`${topId}--${bottom}--tucked`, `${topId}--${bottom}--untucked`]).sort());
      for (const recipe of subset) {
        expect(recipe.supportedByApp).toBe(true);
        expect(recipe.privateOutfitKeys).toContain(outfitKey(recipe.outfit!));
        expect(recipe.images).toBeNull();
        const family = `${topId}-${recipe.hem}`;
        const row = registeredShirtBases[family];
        expect(photographicPreviewPending(recipe)).toBe(!row);
        if (row) {
          expect(photoTemplateFor(recipe)).toMatchObject({ family, photo: row.photo,
            sha256: row.sha256, masks: { bottom: row.masks.bottom }, retainTopPhotograph: true });
          expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', family,
            sourceSHA256: row.sha256, limits: expect.stringContaining(row.limits) });
        } else expect(() => photoTemplateFor(recipe)).toThrow(/full-button.*(photograph|template)|qualified.*full-button/i);
      }
    }
  });

  it('routes the collared products to the transparent ironed raster in Spending and pairing boards', () => {
    for (const product of products.garments) {
      const route = garmentImageName(product.id);
      const { outlined, opaque } = product.editions;
      expect(route).toBe(`garments/outlined/${product.id}`);
      expect(editorialPath(route)).toBe(outlined.path);
      expect(editorialRevision(route)).toBe(outlined.sha256.slice(0, 12));
      const historical = `garments/${opaque.path.split('/').at(-1)!.replace(/\.[^.]+$/, '')}`;
      expect(editorialPath(historical)).toBe(opaque.path);
      expect(editorialRevision(historical)).toBe(opaque.sha256.slice(0, 12));
      const source = editorialAsset(route);
      expect(spendingView({}, product.id, 'colored-shirts', 'all', () => undefined, true, ''))
        .toContain(`<img src="${source}"`);
      const recipe = boardForOutfit({ topId: product.id, bottomId: 'deep-black-carpenter-jeans', tuck: 'tucked' })!;
      expect(outfitBoard(recipe, () => undefined)).toContain(`<img src="${source}"`);
      expect(recipe.board.pieces[0]).toEqual({ garmentId: product.id, image: {
        repositoryPath: `public/${outlined.path}`, webPath: outlined.path, revision: outlined.sha256.slice(0, 12),
      } });
    }
    expect(garmentImageName('deep-black-collared-popover-shirt'))
      .toBe('garments/outlined/deep-black-collared-popover-shirt');
    expect(garmentImageName('private-photo-override')).toBe('private-photo-override');
  });

  it('exports exact order, hem, reviewed score and only the qualified preview metadata', () => {
    for (const { id: topId, editions } of products.garments) for (const tuck of ['tucked', 'untucked'] as const) {
      const look = { topId, bottomId: 'deep-black-carpenter-jeans', tuck };
      const request = combinationRequest([look.topId, look.bottomId],
        'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request.selection.garmentIds).toEqual([look.topId, look.bottomId]);
      expect(request.selection.requestedHem).toBe(tuck);
      const family = `${topId}-${tuck}`;
      const row = registeredShirtBases[family];
      expect(request.template).toEqual(row ? expect.objectContaining({ style: family,
        sourcePhoto: row.photo, sourceSHA256: row.sha256, masks: { bottom: row.masks.bottom }, generatedImageFiles: 0 }) : null);
      if (topId === floralCollaredShirtId) {
        expect(request.assessment).toEqual(fashionReviewIfAvailable(look));
        expect(request.selection.pieces[0].reference.kind).toContain('exact owner-supplied');
      } else {
        expect(request.assessment?.edition).toBe(collaredShirtsEdition);
        expect(request.selection.pieces[0].reference.kind).toContain('AI-generated ironed');
      }
      expect(request.selection.pieces[0].reference).toMatchObject({
        repositoryPath: `public/${editions.outlined.path}`,
        url: `https://zanark.github.io/Valet-de-chambre/${editions.outlined.path}?v=${editions.outlined.sha256.slice(0, 12)}`,
      });
      expect(request).toHaveProperty('modelPreview.status', row ? 'ready-masked-photographic-template' : 'blocked-no-qualified-full-button-base');
    }
  });
});
