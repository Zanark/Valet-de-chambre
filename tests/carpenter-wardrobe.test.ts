import { describe, expect, it } from 'vitest';
import { carpenterJeansEntries, carpenterJeansProducts } from '../src/carpenter-jeans-data';
import { deepBlackCarpenterEntries, deepBlackCarpenterProduct } from '../src/deep-black-carpenter-data';
import { carpenterCombinations, carpenterInners, carpenterOuters, getGarment, hasOutfitArtwork, outfitGarmentIds, outfitKey, outfitMode, outfitTuck, outfitUsesReference, sweatshirtTops, validOutfit, wardrobe } from '../src/wardrobe';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { initialPreferences, loadPreferences } from '../src/storage';
import { preferenceExport } from '../src/preferences-export';
import { garmentCollectionType } from '../src/collection-filters';
import { collaredShirtEntries, collaredShirtIds } from '../src/collared-shirts-data';
import { registeredShirtBases } from '../src/registered-shirt-construction';
import { graphicTeeEntries, graphicTeeIds } from '../src/graphic-tees-data';
import { graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import { solidOversizedTee, solidOversizedTees } from '../src/solid-oversized-tees';
import contract from '../src/carpenter-jeans-contract.json' with { type: 'json' };
import { heatherGreyWaffleEntry, heatherGreyWaffleId, heatherGreyWaffleIn } from '../src/heather-grey-waffle';

describe('owned carpenter jeans bounded construction integration', () => {
  const deepBlackId = deepBlackCarpenterProduct.id;
  const originalIds = new Set(carpenterJeansProducts.map(product => product.id));
  const testedIds = new Set([...originalIds, deepBlackId]);
  const solidTeeIds = new Set(solidOversizedTees.map(tee => tee.id));
  const hasSolidTee = (ids: readonly string[]) => ids.some(id => solidTeeIds.has(id));
  const solidRecipesFor = (bottomId: string) => [...solidTeeIds].flatMap(teeId => [
    { key: `${teeId}--${bottomId}--untucked`, privateKey: `${teeId}--${bottomId}` },
    { key: `${teeId}--${bottomId}--tucked`, privateKey: `${teeId}--${bottomId}--tucked` },
    ...contract.innerIds.map(innerId => ({
      key: `${innerId}--${teeId}--${bottomId}--layered`,
      privateKey: `${innerId}--${bottomId}--owned-${teeId}`,
    })),
  ]);
  const looks = carpenterCombinations().filter(look => originalIds.has(look.bottomId)
    && !hasSolidTee(outfitGarmentIds(look)) && !heatherGreyWaffleIn(look));
  const legacyIds = new Set(carpenterJeansEntries.flatMap(entry => Object.keys(entry.compositions))
    .flatMap(key => key.split('--').map(id => id.replace(/^owned-/, ''))));
  const currentEntries = [...collaredShirtEntries, ...graphicTeeEntries, heatherGreyWaffleEntry];
  const currentAuthored = new Map(currentEntries.flatMap(entry => Object.entries(entry.compositions))
    .filter(([key]) => testedIds.has(key.split('--')[1])));
  const currentPending = new Map(currentEntries.flatMap(entry => Object.entries(entry.pendingRecommendations ?? {}))
    .filter(([key]) => testedIds.has(key.split('--')[1])));
  const currentKeys = [...currentAuthored.keys(), ...currentPending.keys()];
  const catalogue = outfitCatalogue().flatMap(group => group.variants);
  const deepBlackRecipes = catalogue.filter(recipe => recipe.garmentIds.at(-1) === deepBlackId && !hasSolidTee(recipe.garmentIds));
  const deepBlackKeys = [...Object.keys(deepBlackCarpenterEntries[0].compositions),
    ...currentKeys.filter(key => key.split('--')[1] === deepBlackId)];

  it('keeps exactly seven legacy oversized halves and twelve crew-inner roles, with no forbidden family leakage', () => {
    const outers = carpenterOuters().map(outer => outer.id);
    expect(outers.filter(id => !solidTeeIds.has(id) && id !== heatherGreyWaffleId)).toHaveLength(7);
    expect(outers).toContain(heatherGreyWaffleId);
    expect(carpenterInners()).toHaveLength(12);
    expect(looks).toHaveLength(220);
    for (const product of carpenterJeansProducts) {
      expect(getGarment(product.id)).toMatchObject({ model: 'carpenter-jeans', category: 'bottom', size: null });
      expect(garmentCollectionType(getGarment(product.id))).toBe('carpenter-jeans');
      expect(getGarment(product.id).detail).toContain('six pockets');
      for (const top of wardrobe.filter(garment => garment.category === 'top')) {
        expect(validOutfit({ topId: top.id, bottomId: product.id }))
          .toBe(carpenterOuters().some(outer => outer.id === top.id) || top.model === 'sweatshirt'
            || top.model === 'collared-popover-shirt' || top.model === 'mandarin-shirt'
            || currentKeys.includes(`${top.id}--${product.id}`));
        expect(validOutfit({ topId: top.id, bottomId: product.id, layered: true }))
          .toBe(carpenterInners().some(inner => inner.id === top.id));
      }
      for (const outer of wardrobe.filter(garment => garment.category === 'outerwear')) {
        expect(validOutfit({ topId: 'white-tee', bottomId: product.id, outerId: outer.id })).toBe(false);
      }
      expect(validOutfit({ topId: 'white-tee', bottomId: product.id, layered: true, tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ topId: 'reference-short-tee', bottomId: product.id })).toBe(false);
      const endpoint = garmentLooks(product.id);
      expect(endpoint.filter(look => !outfitGarmentIds(look).some(id =>
        solidTeeIds.has(id) || currentEntries.some(entry => entry.garment.id === id)))).toHaveLength(98 + sweatshirtTops().length
        + wardrobe.filter(top => top.model === 'collared-popover-shirt').length * 2
        + wardrobe.filter(top => top.model === 'mandarin-shirt').length);
      const additions = endpoint.filter(look => outfitGarmentIds(look).some(id =>
        currentEntries.some(entry => entry.garment.id === id)));
      expect(additions.map(outfitKey).sort()).toEqual(currentKeys.filter(key => key.split('--')[1] === product.id).sort());
      expect(new Set(endpoint.map(outfitKey)).size).toBe(endpoint.length);
      expect(endpoint.filter(look => outfitGarmentIds(look).some(id => graphicTeeIds.has(id))).map(outfitKey).sort())
        .toEqual(currentKeys.filter(key => key.split('--')[1] === product.id
          && graphicTeeEntries.some(entry => entry.compositions[key] || entry.pendingRecommendations?.[key])).sort());
    }
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    expect(looks.every(look => outfitMode(look) === 'short' || outfitMode(look) === 'layered')).toBe(true);
  });

  it('adds two standalone hems and only eligible crew-inner Skater recipes for each new solid tee', () => {
    expect(solidTeeIds).toContain('warm-brown-solid-oversized-tee');
    expect(solidTeeIds).toContain('black-solid-oversized-tee');
    expect(solidTeeIds).toContain('black-acid-wash-oversized-tee');
    for (const bottom of wardrobe.filter(garment => garment.model === 'carpenter-jeans')) {
      const expected = solidRecipesFor(bottom.id);
      const privateKeys = expected.map(({ privateKey }) => privateKey).sort();
      const recipes = catalogue.filter(recipe => recipe.garmentIds.at(-1) === bottom.id && hasSolidTee(recipe.garmentIds));
      expect(recipes).toHaveLength(expected.length);
      expect(garmentLooks(bottom.id).filter(look => hasSolidTee(outfitGarmentIds(look))).map(outfitKey).sort()).toEqual(privateKeys);
      const byKey = new Map(recipes.map(recipe => [recipe.key, recipe]));
      for (const { key, privateKey } of expected) {
        const recipe = byKey.get(key)!;
        expect(recipe, key).toMatchObject({ supportedByApp: true, images: null, privateOutfitKeys: [privateKey] });
        expect(recipe.board.pieces.map(piece => piece.garmentId)).toEqual(recipe.garmentIds);
        const acid = blackAcidWashAssessments.get(privateKey);
        const review = fashionReviewIfAvailable(recipe.outfit!, false);
        if (acid) expect(review).toMatchObject({ edition: blackAcidWashReviewEdition, points: acid.points });
        else expect(review).toBeNull();
        const teeId = recipe.garmentIds.find(id => solidTeeIds.has(id))!;
        const base = photoTemplateFor(recipe);
        const layered = recipe.mode === 'layered';
        if (solidOversizedTee(teeId)?.trim) {
          expect(base.family).toBe(`ringer-${layered ? 'skater' : recipe.hem}`);
          expect(base.limits).toMatch(/retain\w* .*(?:cut|geometry)/i);
        } else {
          const cut = bottom.id === 'olive-green-carpenter-jeans' ? 'wide' : 'regular';
          expect(base.family).toBe(`carpenter-${cut}-${layered ? 'skater' : `half-${recipe.hem}`}`);
        }
      }
      for (const teeId of solidTeeIds) {
        expect(validOutfit({ topId: 'black-henley', bottomId: bottom.id, layered: true,
          shortSleeveColor: `owned-${teeId}` })).toBe(false);
      }
    }
  });

  it('binds the installed deep-black carpenter to every scoped recipe and its independent private keys', () => {
    expect(getGarment(deepBlackId)).toMatchObject({ model: 'carpenter-jeans', category: 'bottom', size: null });
    expect(deepBlackRecipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual([...deepBlackKeys].sort());
    expect(new Set(deepBlackRecipes.map(recipe => recipe.key)).size).toBe(deepBlackRecipes.length);
    for (const recipe of deepBlackRecipes) {
      expect(recipe).toMatchObject({ supportedByApp: true, images: null });
      if (collaredShirtIds.includes(recipe.garmentIds[0])) {
        const family = `${recipe.garmentIds[0]}-${recipe.hem}`;
        expect(photographicPreviewPending(recipe)).toBe(!registeredShirtBases[family]);
        if (registeredShirtBases[family]) expect(photoTemplateFor(recipe).family).toBe(family);
      } else if (recipe.garmentIds.some(id => graphicTeeIds.has(id))) {
        const family = recipe.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expect(recipe.modelPreview).toMatchObject({ templateRoute: family, artwork: [] });
          expect(() => photoTemplateFor(recipe)).toThrow(/garment references only/);
        } else expect(photoTemplateFor(recipe).family).toBe(family);
      } else if (['short', 'layered'].includes(recipe.mode)) {
        expect(photoTemplateFor(recipe).family).toBe(`carpenter-regular-${recipe.mode === 'layered' ? 'skater' : `half-${recipe.hem}`}`);
      }
    }
  });

  it('binds all196 exact variants to complete authored reviews, six separate construction/hem photographs and garment boards', () => {
    const groups = outfitCatalogue().filter(group => originalIds.has(group.variants[0].garmentIds.at(-1)!)
      && ['short', 'layered'].includes(group.variants[0].mode)
      && group.variants[0].garmentIds.every(id => legacyIds.has(id)));
    expect(groups).toHaveLength(182);
    const recipes = groups.flatMap(group => group.variants);
    expect(recipes).toHaveLength(196);
    const families = new Set<string>();
    for (const recipe of recipes) {
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.images).toBeNull();
      expect(recipe.board.pieces.every(piece => /garments\/(?:outlined|revisions)\//.test(piece.image.webPath))).toBe(true);
      const base = photoTemplateFor(recipe);
      families.add(base.family);
      expect(base.limits).toContain('not a dedicated exact-outfit editorial');
      const review = fashionReview(recipe.outfit!);
      expect(review.edition).toBe('valet-fashion-v38-carpenter-jeans');
      expect(review.reference).toBe(false);
      expect(review.scope).not.toContain('cut reassessment pending');
      expect(review.points).toHaveLength(5);
      expect(review.note).toMatch(/unknown|unmeasured/);
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(outfitKey(matchCollection(recipe.garmentIds, recipe.outfit!)!)).toBe(outfitKey(recipe.outfit!));
    }
    expect([...families].sort()).toEqual(['regular', 'wide'].flatMap(cut =>
      [`carpenter-${cut}-half-tucked`, `carpenter-${cut}-half-untucked`, `carpenter-${cut}-skater`]).sort());
  });

  const look = { topId: 'white-half-sleeve', bottomId: 'olive-green-carpenter-jeans', tuck: 'tucked' as const };
  const implicit = { topId: 'grey-ribbed', bottomId: deepBlackId, layered: true };
  const explicit = { ...implicit, shortSleeveColor: 'charcoal' as const };

  it('keeps new ratings, saved hems, local photos and private export identities exact', () => {
    const life = initialLife();
    life.photos[`garment:${look.bottomId}`] = 'data:image/webp;base64,UklGRg==';
    rateOutfit(life, look, 4);
    rateOutfit(life, implicit, 2);
    rateOutfit(life, explicit, 5);
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    const preferences = { ...initialPreferences(), outfit: look, saved: [look, implicit, explicit]
      .map(outfit => ({ ...outfit, id: outfitKey(outfit) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const exported = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    expect(exported.outfitChoices.filter(choice => originalIds.has(choice.outfit.bottomId)
      && ['short', 'layered'].includes(outfitMode(choice.outfit))
      && outfitGarmentIds(choice.outfit).every(id => legacyIds.has(id)))).toHaveLength(220);
    expect(exported.outfitChoices.filter(choice => choice.outfit.bottomId === deepBlackId && !hasSolidTee(choice.garmentIds))
      .map(choice => choice.key).sort()).toEqual([...deepBlackKeys].sort());
    expect(exported.outfitChoices.filter(choice => choice.outfit.bottomId === deepBlackId && hasSolidTee(choice.garmentIds))
      .map(choice => choice.key).sort()).toEqual(solidRecipesFor(deepBlackId).map(({ privateKey }) => privateKey).sort());
    const aliases = deepBlackRecipes.find(recipe => recipe.key === `grey-ribbed--charcoal-half-sleeve--${deepBlackId}--layered`)!;
    expect([...aliases.privateOutfitKeys].sort()).toEqual([outfitKey(implicit), outfitKey(explicit)].sort());
    for (const [outfit, rating] of [[implicit, 2], [explicit, 5]] as const) {
      const key = outfitKey(outfit);
      expect(exported.outfitChoices.find(choice => choice.key === key)).toMatchObject({ saved: true,
        personalRating: rating, combinationKey: aliases.garmentIds.join('--'), template: { style: 'carpenter-regular-skater' } });
    }
    const additions = exported.outfitChoices.filter(choice => currentAuthored.has(choice.key) || currentPending.has(choice.key));
    expect(additions.map(choice => choice.key).sort()).toEqual([...currentKeys].sort());
    for (const choice of additions) {
      expect(choice.fashionAssessment).toEqual(fashionReviewIfAvailable(choice.outfit));
      const authored = currentAuthored.get(choice.key);
      if (authored) {
        expect(fashionReviewIfAvailable(choice.outfit, false)).toMatchObject({ edition: authored.assessment.version,
          points: authored.assessment.points, reference: false });
      } else {
        const pending = currentPending.get(choice.key);
        if (!pending) throw new Error(`Missing installed recommendation for ${choice.key}`);
        expect(fashionReviewIfAvailable(choice.outfit, false)).toBeNull();
        expect(choice.recommendation).toMatchObject({ status: pending.status, rank: pending.score, reason: pending.reason });
      }
      expect(choice.artworkAvailable).toBe(false);
      if (choice.garmentIds.includes(heatherGreyWaffleId)) {
        const cut = choice.outfit.bottomId === 'olive-green-carpenter-jeans' ? 'wide' : 'regular';
        const style = choice.garmentIds.length === 3 ? 'skater' : `half-${outfitTuck(choice.outfit)}`;
        expect(choice.template).toMatchObject({ style: `carpenter-${cut}-${style}`, garmentIds: choice.garmentIds,
          generatedImageFiles: 0, limits: expect.stringContaining('does not reconstruct this tee’s exact heather grain') });
      } else if (choice.garmentIds.some(id => graphicTeeIds.has(id))) {
        const family = choice.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        if (choice.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expect(choice).toMatchObject({ template: null, modelPreview: { templateRoute: family, artwork: [] } });
        } else {
          expect(choice.template).toMatchObject({ style: family, garmentIds: choice.garmentIds, generatedImageFiles: 0 });
          expect(choice.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template',
            family, graphicTeeHem: 'untucked', printPreserving: true, generatedImageFiles: 0 });
        }
      } else {
        const family = `${choice.garmentIds[0]}-${outfitTuck(choice.outfit)}`;
        const row = registeredShirtBases[family];
        expect(choice.template).toEqual(row ? expect.objectContaining({ style: family,
          sourceSHA256: row.sha256, masks: row.masks, generatedImageFiles: 0 }) : null);
        expect(choice.modelPreview).toMatchObject(row
          ? { status: 'ready-masked-photographic-template', family, sourcePhoto: row.photo, generatedImageFiles: 0 }
          : { status: 'blocked-no-qualified-full-button-base', family: null, sourcePhoto: null, generatedImageFiles: 0 });
      }
      expect(choice).toMatchObject({ personalRating: null, effectivePersonalRating: null, saved: false });
    }
    expect(exported.privateTools.photos[`garment:${look.bottomId}`]).toBe(life.photos[`garment:${look.bottomId}`]);
  });

  it('keeps combination requests key- and hem-specific and personal ratings separate from actual wear', () => {
    const aliases = deepBlackRecipes.find(recipe => recipe.key === `grey-ribbed--charcoal-half-sleeve--${deepBlackId}--layered`)!;
    for (const outfit of [implicit, explicit]) {
      const request = combinationRequest(aliases.garmentIds, 'https://example.com/Valet-de-chambre/', undefined, outfit);
      expect(request.selection).toMatchObject({ matchedOutfitKey: outfitKey(outfit), requestedHem: null,
        garmentIds: aliases.garmentIds, layerOrder: ['grey-ribbed', 'charcoal-half-sleeve'] });
    }
    const request = combinationRequest(outfitGarmentIds(look), 'https://example.com/Valet-de-chambre/', '2026-12-23', look);
    expect(request.selection).toMatchObject({ garmentIds: outfitGarmentIds(look), requestedHem: outfitTuck(look), layerOrder: [look.topId] });
    expect(request.assessment?.edition).toBe('valet-fashion-v38-carpenter-jeans');
    expect(request.selection.pieces[1].reference.url).toMatch(/outlined\/olive-green-carpenter-jeans\.webp\?v=[a-f0-9]{12}$/);
    const life = initialLife();
    rateOutfit(life, look, 4);
    expect(life.diary).toEqual([]);
    expect(todayPickCandidates(life).some(candidate => outfitKey(candidate) === outfitKey(look))).toBe(true);
  });
});
