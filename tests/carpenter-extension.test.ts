import { describe, expect, it, vi } from 'vitest';
import contract from '../src/carpenter-jeans-contract.json' with { type: 'json' };
import sweatshirtColours from '../src/sweatshirt-colours.json' with { type: 'json' };
import { deepBlackCarpenterEntries, deepBlackCarpenterProduct } from '../src/deep-black-carpenter-data';
import { carpenterCombinations, carpenterInners, carpenterOuters, getGarment, outfitCombinations, outfitGarmentIds, outfitKey, recommendations, sweatshirtCombinations, validOutfit, wardrobe } from '../src/wardrobe';
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { fashionReview } from '../src/fashion-score';
import { fashionDirections, fashionOutfit, fashionTrouserColours } from '../src/fashion';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { initialLife, todayPickCandidates, validateLife } from '../src/life';
import { boardForOutfit } from '../src/outfit-boards';
import { wardrobeInsights } from '../src/wardrobe-insights';
import { graphicTeeEntries, graphicTeeProducts } from '../src/graphic-tees-data';
import { graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import graphicTeeContract from '../src/graphic-tees-contract.json' with { type: 'json' };
import { solidOversizedTees } from '../src/solid-oversized-tees';
import { heatherGreyWaffleIn } from '../src/heather-grey-waffle';

describe('carpenter sweatshirt extension', () => {
  const solidTeeIds = new Set(solidOversizedTees.map(tee => tee.id));
  const hasSolidTee = (ids: readonly string[]) => ids.some(id => solidTeeIds.has(id));
  const solidTeeCount = solidTeeIds.size * (2 + contract.innerIds.length);

  it('keeps bounded controller facts identical to runtime without installing the pending descriptor', () => {
    for (const descriptor of contract.authoredPartners) expect(getGarment(descriptor.id)).toEqual(descriptor);
    expect(carpenterInners().map(g => g.id)).toEqual(contract.innerIds);
    expect(carpenterOuters().map(g => g.id)).toEqual([...contract.outerIds, ...solidTeeIds]);
    if (!onboardedEntries.some(entry => entry.garment.id === contract.pendingGarment.id)) {
      expect(wardrobe.some(g => g.id === contract.pendingGarment.id)).toBe(false);
      expect(outfitCombinations().some(look => look.bottomId === contract.pendingGarment.id)).toBe(false);
      expect(validOutfit({ topId: contract.outerIds[0], bottomId: contract.pendingGarment.id })).toBe(false);
    }
  });

  it('joins every installed carpenter to every sweatshirt without losing legacy exact keys', () => {
    const bottoms = wardrobe.filter(g => g.model === 'carpenter-jeans');
    for (const { id: bottomId } of bottoms) {
      const combinations = carpenterCombinations().filter(look => look.bottomId === bottomId);
      const old = combinations.filter(look => !hasSolidTee(outfitGarmentIds(look)));
      expect(old).toHaveLength(2 * contract.outerIds.length + contract.innerIds.length * (contract.outerIds.length + 1));
      expect(combinations).toHaveLength(old.length + solidTeeCount);
      for (const inner of contract.innerIds) {
        expect(old.map(outfitKey)).toContain(`${inner}--${bottomId}--reference`);
        expect(old.map(outfitKey)).toContain(`${inner}--${bottomId}--charcoal`);
      }
      const added = sweatshirtCombinations().filter(look => look.bottomId === bottomId);
      expect(added.map(look => look.topId)).toEqual(contract.recipes.sweatshirt.topIds);
      for (const look of added) {
        expect(validOutfit(look)).toBe(true);
        for (const invalid of [{ tuck: 'tucked' }, { layered: false }, { layered: true }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
          expect(validOutfit({ ...look, ...invalid })).toBe(false);
        }
        const review = fashionReview(look);
        if (bottomId === deepBlackCarpenterProduct.id) {
          const authored = deepBlackCarpenterEntries[0].compositions[outfitKey(look)].assessment;
          expect(review.edition).toBe(authored.version);
          expect(review.points).toEqual(authored.points);
          expect(review.note).toBe(authored.note);
        } else {
          expect(review.edition).toBe(sweatshirtColours.products.some(product => product.id === look.topId)
            ? sweatshirtColours.version : 'valet-fashion-v39-blue-grey-carpenter-sweatshirts');
        }
        expect(review.points).toHaveLength(5);
        expect(review.total).toBe(review.points.reduce((sum, n) => sum + n, 0));
        expect(recommendations().map(outfitKey)).not.toContain(outfitKey(look));
      }
      for (const topId of ['white-tee', 'black-henley', 'konoha-leaf-long-sleeve']) {
        expect(validOutfit({ topId, bottomId })).toBe(false);
      }
    }
  });

  it('routes actual catalogue boards, styles, automatic picks and private ratings through the same sweatshirt keys', () => {
    const style = fashionDirections.find(style => style.id === 'sweatshirts')!;
    const variant = style.variants.find(variant => variant.id === 'sweatshirt-carpenter')!;
    const bottoms = fashionTrouserColours(style, 'carpenter-jeans');
    const keys = sweatshirtCombinations().filter(look => getGarment(look.bottomId).model === 'carpenter-jeans').map(outfitKey);
    const picks = todayPickCandidates(initialLife()).map(outfitKey);
    const insights = wardrobeInsights(Object.fromEntries(keys.map(key => [key, 5]))).map(entry => outfitKey(entry.look));
    const wardrobeBottoms = wardrobe.filter(g => g.model === 'carpenter-jeans').map(g => g.id);
    expect(bottoms.map(g => g.id).filter(id => id !== deepBlackCarpenterProduct.id))
      .toEqual(wardrobeBottoms.filter(id => id !== deepBlackCarpenterProduct.id));
    expect(bottoms.map(g => g.id).sort()).toEqual([...wardrobeBottoms].sort());
    for (const bottom of bottoms) for (const topId of contract.recipes.sweatshirt.topIds) {
      const look = fashionOutfit(variant, false, 'charcoal', bottom.id, topId);
      const key = outfitKey(look);
      const recipe = outfitCatalogue().flatMap(group => group.variants).find(recipe => recipe.privateOutfitKeys.includes(key))!;
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.garmentIds).toEqual([topId, bottom.id]);
      expect(boardForOutfit(look)).toBeTruthy();
      const photo = photoTemplateFor(recipe);
      expect(photo.photo).toMatch(/sweatshirt/);
      expect(photo.limits).toContain('retained cargo pockets');
      expect(photo.limits).toContain('not a carpenter-construction photograph');
      expect(picks).toContain(key);
      expect(insights).toContain(key);
      const state = initialLife();
      state.ratings[key] = 4;
      expect(validateLife(state).ratings[key]).toBe(4);
    }
  });

  it('supports an Action-installed blue-grey descriptor without static registration or accidental extra recipes', async () => {
    vi.resetModules();
    vi.doMock('../src/onboarded-garments.generated', async () => {
      const actual = await vi.importActual<typeof import('../src/onboarded-garments.generated')>('../src/onboarded-garments.generated');
      return { ...actual, onboardedEntries: [
        ...actual.onboardedEntries.filter(entry => entry.garment.id !== contract.pendingGarment.id),
        { garment: contract.pendingGarment, compositions: {} },
      ] };
    });
    try {
      const domain = await import('../src/wardrobe');
      const { outfitImageCoverage } = await import('../src/outfit-image-coverage');
      const { photoTemplateFor } = await import('../src/outfit-template');
      const { fashionReview, fashionReviewIfAvailable } = await import('../src/fashion-score');
      const looks = domain.outfitCombinations().filter(look => look.bottomId === contract.pendingGarment.id);
      const solidKeys = looks.filter(look => hasSolidTee(domain.outfitGarmentIds(look))).map(domain.outfitKey);
      expect(solidKeys).toHaveLength(solidTeeCount);
      const heatherKeys = looks.filter(heatherGreyWaffleIn).map(domain.outfitKey);
      expect(heatherKeys).toHaveLength(2 + contract.innerIds.length);
      const shirtKeys = [...domain.mandarinCombinations(), ...domain.coloredShirtCombinations()]
        .filter(look => look.bottomId === contract.pendingGarment.id).map(domain.outfitKey);
      const checkedKeys = looks.filter(look => look.topId === 'blue-ivory-checked-shacket' || look.outerId === 'blue-ivory-checked-shacket')
        .map(domain.outfitKey);
      const graphicKeys = graphicTeeEntries.flatMap(entry => [
        ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
      ])
        .filter(key => key.split('--')[1] === contract.pendingGarment.id);
      expect(graphicKeys).toHaveLength(graphicTeeProducts.length * (1 + graphicTeeContract.innerIdsAtReview.length));
      expect(looks.filter(look => graphicKeys.includes(domain.outfitKey(look))).map(domain.outfitKey).sort())
        .toEqual([...graphicKeys].sort());
      const sweatshirtCount = contract.recipes.sweatshirt.topIds.length;
      expect(looks.filter(look => !['colored-shirts', 'mandarin'].includes(domain.outfitMode(look))
        && !checkedKeys.includes(domain.outfitKey(look)) && !graphicKeys.includes(domain.outfitKey(look))
        && !hasSolidTee(domain.outfitGarmentIds(look)))).toHaveLength(110 + sweatshirtCount + heatherKeys.length);
      expect(looks.filter(look => ['colored-shirts', 'mandarin'].includes(domain.outfitMode(look))).map(domain.outfitKey)).toEqual(shirtKeys);
      expect(new Set(looks.map(domain.outfitKey)).size)
        .toBe(110 + sweatshirtCount + shirtKeys.length + checkedKeys.length + graphicKeys.length + solidTeeCount + heatherKeys.length);
      expect(looks.every(domain.validOutfit)).toBe(true);
      expect(domain.sweatshirtCombinations().filter(look => look.bottomId === contract.pendingGarment.id)).toHaveLength(sweatshirtCount);
      expect(() => fashionReview(looks.find(look => look.topId === 'white-half-sleeve')!)).toThrow('exact authored assessment');
      const recipes = outfitImageCoverage().combinations.filter(recipe => recipe.garmentIds.at(-1) === contract.pendingGarment.id);
      expect(recipes.filter(recipe => !['colored-shirts', 'mandarin'].includes(recipe.mode)
        && !recipe.garmentIds.includes('blue-ivory-checked-shacket') && !graphicKeys.includes(recipe.privateOutfitKeys[0])
        && !hasSolidTee(recipe.garmentIds))).toHaveLength(98 + sweatshirtCount + heatherKeys.length);
      expect(recipes.filter(recipe => hasSolidTee(recipe.garmentIds)).flatMap(recipe => recipe.privateOutfitKeys).sort())
        .toEqual([...solidKeys].sort());
      expect(recipes.filter(recipe => graphicKeys.includes(recipe.privateOutfitKeys[0])).map(recipe => recipe.privateOutfitKeys[0]).sort())
        .toEqual([...graphicKeys].sort());
      expect(recipes.filter(recipe => recipe.garmentIds.includes('blue-ivory-checked-shacket'))
        .map(recipe => recipe.privateOutfitKeys[0])).toEqual(checkedKeys);
      expect(recipes.filter(recipe => ['colored-shirts', 'mandarin'].includes(recipe.mode))
        .map(recipe => recipe.privateOutfitKeys[0])).toEqual(shirtKeys);
      for (const recipe of recipes) {
        expect(recipe.supportedByApp).toBe(true);
        expect(recipe.images).toBeNull();
        if (photographicPreviewPending(recipe)) {
          if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
            expect(recipe.modelPreview).toMatchObject({ status: 'graphic-template-artwork-unavailable', artwork: [] });
            expect(() => photoTemplateFor(recipe)).toThrow(/garment references only/);
            continue;
          }
          expect(recipe.modelPreview?.status).toMatch(/^blocked-no-qualified-(full-button|print-preserving)-base$/);
          expect(() => photoTemplateFor(recipe)).toThrow();
          continue;
        }
        const base = photoTemplateFor(recipe);
        if (graphicKeys.includes(recipe.privateOutfitKeys[0])) {
          expect(photographicPreviewPending(recipe)).toBe(false);
          expect(base.family).toBe(recipe.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone');
          expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template',
            graphicTeeHem: 'untucked', printPreserving: true, generatedImageFiles: 0 });
          expect(base.limits).toContain('Retained cargo-denim pockets, cut and straight legs');
        } else if (hasSolidTee(recipe.garmentIds)) {
          const acid = blackAcidWashAssessments.get(recipe.privateOutfitKeys[0]);
          const review = fashionReviewIfAvailable(recipe.outfit!, false);
          if (acid) expect(review).toMatchObject({ edition: blackAcidWashReviewEdition, points: acid.points });
          else expect(review).toBeNull();
          expect(base.family).toMatch(/^(?:carpenter-regular-|ringer-)/);
          expect(base.limits).toMatch(/retain\w* .*(?:cut|geometry|leg width)/i);
        } else if (domain.getGarment(recipe.garmentIds[0]).model === 'mandarin-shirt') {
          expect(base.family).toMatch(/^mandarin-/);
        } else if (domain.getGarment(recipe.garmentIds[0]).model === 'collared-shirt') {
          expect(base).toMatchObject({ family: `${recipe.garmentIds[0]}-${recipe.hem}`, retainTopPhotograph: true });
          expect(base.limits).toMatch(/straight-leg|straight plain-denim/);
        } else expect(base.limits).toMatch(/retains|retained/);
        expect(base.photo).not.toContain('carpenter-wide');
      }
      for (const topId of ['black-henley', 'white-tee', 'konoha-leaf-long-sleeve', 'black-oversized-hoodie']) {
        expect(domain.validOutfit({ topId, bottomId: contract.pendingGarment.id })).toBe(false);
      }
    } finally {
      vi.doUnmock('../src/onboarded-garments.generated');
      vi.resetModules();
    }
  });
});
