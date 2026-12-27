import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { OnboardedEntry } from '../src/garment-onboarding';
import type { Outfit } from '../src/wardrobe';
import blueIvory from '../src/blue-ivory-check-style.json' with { type: 'json' };
import { blueIvoryBottom } from '../src/blue-ivory-check';

vi.mock('../src/onboarded-garments.generated', async importOriginal => {
  const original = await importOriginal<typeof import('../src/onboarded-garments.generated')>();
  const { default: style } = await import('../src/shacket-style.json');
  const outerId = 'navy-corduroy-shacket';
  const compositions: OnboardedEntry['compositions'] = {};
  for (const topId of style.innerIds) for (const bottomId of style.bottomIds.filter(id => !['deep-black-straight-jeans', 'brown-straight-fit-jeans'].includes(id))) {
    compositions[`${topId}--${bottomId}--outer-${outerId}`] = {
      recommendation: {
        title: `Fixture ${topId} / open shacket / ${bottomId}`, mood: 'everyday', score: 0, status: 'held',
        reason: 'Exact authored test fixture, not a production assessment.',
        principle: 'Open corduroy outer over a tucked smooth crew', focalPoint: 'The open front',
      },
      assessment: {
        points: [24, 15, 14, 8, 10], note: `Exact fixture for ${topId} and ${bottomId}.`,
        version: 'valet-fashion-v19-shacket-fixture', reviewed: '2026-12-22', reviewer: 'Unit-test fixture',
        evidence: 'Test fixture only; no production scoring authority.',
      },
    };
  }
  const shacket: OnboardedEntry = {
    garment: {
      id: outerId, name: 'Navy corduroy shacket', category: 'outerwear', model: 'shacket',
      color: '#161827', family: 'navy', texture: 'corduroy', neckline: 'spread', size: null,
      detail: 'Owned test fixture; dimensions and personal fit unknown',
    },
    compositions,
  };
  return { onboardedEntries: [...original.onboardedEntries.filter(entry => entry.garment.id !== outerId), shacket] };
});

import style from '../src/shacket-style.json';
import { describeOutfit, getGarment, outfitCombinations, outfitGarmentIds, outfitImage, outfitKey, outfitLabel,
  outfitMode, outfitOuter, outfitTuck, outfitUsesReference, shacketBottoms, shacketCombinations,
  shacketInners, shacketInnersFor, shacketOuters, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts } from '../src/fashion';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateCombination, rateOutfit, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { combinationRequest } from '../src/collection-builder';
import { combinationRating, garmentCombinationKey, outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { wardrobeInsights } from '../src/wardrobe-insights';
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { wardrobeCounts } from './wardrobe-counts';
import { pleatedJoggerIds } from '../src/pleated-jogger-data';
import { konohaLeafId } from '../src/konoha-leaf-data';
import oliveCheck from '../src/olive-check-style.json';
import { solidOversizedTees } from '../src/solid-oversized-tees';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import { oliveRibbedShacketId, oliveRibbedProductLimits, oliveRibbedPreviewLimits } from '../src/olive-ribbed-shacket-data';
import { photoTemplateFor } from '../src/outfit-template';
import { editorialPath } from '../src/editorial-assets';
import { garmentImageName } from '../src/garment-art';
import ribbedMasks from '../src/olive-ribbed-shacket-masks.json' with { type: 'json' };
import ribbedShacketProduct from '../public/editorial/garments/sources/olive-ribbed-shacket-supplied-20261227-v1.json' with { type: 'json' };

const look: Outfit = { topId: 'white-tee', bottomId: 'black-cargos', outerId: 'navy-corduroy-shacket' };

describe('owned full-sleeve outerwear domain', () => {
  it('uses a distinct canonical ordered identity and leaves historical defaults intact', () => {
    expect(validOutfit(look)).toBe(true);
    expect(outfitMode(look)).toBe('layered');
    expect(outfitOuter(look)).toBe(getGarment(look.outerId!));
    expect(outfitGarmentIds(look)).toEqual(['white-tee', 'navy-corduroy-shacket', 'black-cargos']);
    expect(outfitKey(look)).toBe('white-tee--black-cargos--outer-navy-corduroy-shacket');
    expect(outfitImage(look)).toBe(`combinations/editorial/${outfitKey(look)}`);
    expect(outfitUsesReference(look)).toBe(false);
    expect(outfitTuck(look)).toBeNull();
    expect(outfitLabel(look)).toContain('Inner tucked / outer open, untucked');
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos' })).toBe('white-tee--black-cargos');
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos', layered: true })).toBe('white-tee--black-cargos--reference');
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor: 'charcoal' })).toBe('white-tee--black-cargos--charcoal');
  });

  it('adds the solid tees under ordinary open shackets without widening either checked shacket contract', () => {
    const fullSleeveIds = [...style.innerIds, konohaLeafId].filter(id => wardrobe.some(g => g.id === id));
    const solidTeeIds = solidOversizedTees.map(tee => tee.id);
    const ordinaryBottomIds = [...style.bottomIds,
      ...wardrobe.filter(garment => garment.id === 'indigo-cargo-jeans').map(garment => garment.id), ...pleatedJoggerIds];
    expect(shacketInners().map(inner => inner.id)).toEqual(fullSleeveIds);
    expect(shacketBottoms().map(bottom => bottom.id)).toEqual(ordinaryBottomIds);
    const expected = shacketOuters().flatMap(({ id: outerId }) => {
      const restriction = outerId === oliveCheck.garment.id ? oliveCheck : outerId === blueIvory.id ? blueIvory : null;
      const innerIds = restriction ? fullSleeveIds.filter(id => restriction.innerIds.includes(id)) : [...fullSleeveIds, ...solidTeeIds];
      const bottomIds = restriction === oliveCheck ? oliveCheck.bottomIds
        : restriction === blueIvory ? wardrobe.filter(blueIvoryBottom).map(bottom => bottom.id) : ordinaryBottomIds;
      expect(shacketInnersFor(outerId).map(inner => inner.id)).toEqual(innerIds);
      if (restriction) {
        expect(solidTeeIds.some(topId => validOutfit({ ...look, topId, outerId }))).toBe(false);
      }
      return innerIds.flatMap(topId => bottomIds.map(bottomId => ({ topId, outerId, bottomId })));
    });
    const openOutfits = shacketCombinations();
    expect(openOutfits).toEqual(expected);
    const solidPairsPerOuter = ordinaryBottomIds.length * solidTeeIds.length;
    expect(openOutfits.filter(({ topId, outerId }) => solidTeeIds.includes(topId) && outerId !== oliveRibbedShacketId))
      .toHaveLength(5 * solidPairsPerOuter);
    expect(openOutfits.filter(({ topId, outerId }) => solidTeeIds.includes(topId) && outerId === oliveRibbedShacketId))
      .toHaveLength(solidPairsPerOuter);
    expect(openOutfits.every(validOutfit)).toBe(true);
    expect(outfitCombinations().filter(outfit => shacketOuters().some(outer => outer.id === outfit.outerId))).toEqual(openOutfits);
    for (const topId of ['brown-waffle', 'black-henley', 'grey-ribbed', 'white-half-sleeve', 'unowned-yellow-tee', look.outerId!]) {
      expect(validOutfit({ ...look, topId })).toBe(false);
    }
    for (const extra of [{ layered: true }, { layered: false }, { shortSleeveColor: 'charcoal' },
      { tuck: 'tucked' }, { tuck: 'untucked' }, { outerId: 'unowned-shacket' }, { outerId: 'charcoal-half-sleeve' },
      { outerId: 'white-tee' }, { bottomId: 'unowned-joggers' }]) {
      expect(validOutfit({ ...look, ...extra })).toBe(false);
    }
    expect(validOutfit({ ...look, outerId: null })).toBe(false);
  });

  it('joins exact olive ribbed open outfits to the shared product, masks and separate private ratings', () => {
    const id = oliveRibbedShacketId;
    expect(getGarment(id)).toMatchObject({ name: 'Olive ribbed shacket', model: 'shacket',
      category: 'outerwear', neckline: 'spread', texture: 'vertical-rib', size: null });
    expect(getGarment(id).detail).toContain('Full sleeves');
    const innerIds = [...style.innerIds, konohaLeafId, ...solidOversizedTees.map(tee => tee.id)];
    const bottomIds = [...style.bottomIds, 'indigo-cargo-jeans', ...pleatedJoggerIds];
    const expected = innerIds.flatMap(topId => bottomIds.map(bottomId => `${topId}--${bottomId}--outer-${id}`)).sort();
    const looks = outfitCombinations().filter(outfit => outfit.outerId === id);
    const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.outerId === id);
    expect(looks.map(outfitKey).sort()).toEqual(expected);
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expected);
    expect(recipes.every(recipe => recipe.supportedByApp && !recipe.images
      && !!photoTemplateFor(recipe).masks.outer && photoTemplateFor(recipe).limits.includes(oliveRibbedPreviewLimits))).toBe(true);
    for (const recipe of recipes) {
      const base = photoTemplateFor(recipe);
      if (getGarment(recipe.outfit!.bottomId).model === 'pleated-jogger') {
        expect(base.masks).toMatchObject({ bottom: ribbedMasks.pleated.path, outer: ribbedMasks.pleated.outer.path });
      } else {
        expect(base.masks.outer).toMatch(/\/oversized-checked-v8\/straight-(jeans|cargo)-outer\.png$/);
      }
    }
    expect(createHash('sha256').update(readFileSync(`public/${ribbedMasks.pleated.path}`)).digest('hex')).toBe(ribbedMasks.pleated.sha256);
    expect(createHash('sha256').update(readFileSync(`public/${ribbedMasks.pleated.outer.path}`)).digest('hex')).toBe(ribbedMasks.pleated.outer.sha256);
    for (const outfit of looks) {
      const acid = blackAcidWashAssessments.get(outfitKey(outfit));
      const review = fashionReviewIfAvailable(outfit, false);
      if (acid) expect(review).toMatchObject({ edition: blackAcidWashReviewEdition, points: acid.points });
      else expect(review).toBeNull();
    }
    for (const outfit of [{ topId: id, bottomId: 'black-cargos' },
      { ...look, topId: 'black-henley', outerId: id }, { ...look, topId: 'eepy-graphic-tee', outerId: id },
      { ...look, outerId: id, bottomId: 'sand-cargo-joggers' }, { ...look, outerId: id, tuck: 'tucked' }]) {
      expect(validOutfit(outfit)).toBe(false);
    }

    const outfit = { ...look, outerId: id };
    const key = outfitKey(outfit), garmentIds = outfitGarmentIds(outfit);
    const privateData = initialLife();
    rateOutfit(privateData, outfit, 4);
    rateOutfit(privateData, look, 2);
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.find(row => row.key === outfitKey(look))?.personalRating).toBe(2);
    expect(handoff.outfitChoices.find(row => row.key === key)).toMatchObject({ personalRating: 4, garmentIds,
      template: { limits: expect.stringContaining(oliveRibbedPreviewLimits), generatedImageFiles: 0 } });
    const request = combinationRequest(garmentIds, 'https://example.com/Valet-de-chambre/', undefined, outfit);
    const name = garmentImageName(id);
    const { path, sha256 } = ribbedShacketProduct.editions.outlined;
    expect(editorialPath(name)).toBe(path);
    expect(createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex')).toBe(sha256);
    expect(request.selection).toMatchObject({ garmentIds, requestedOutfitKey: key, outerId: id });
    expect(request.selection.pieces.find(piece => piece.id === id)?.reference).toMatchObject({
      repositoryPath: `public/${path}`, revision: sha256.slice(0, 12), kind: oliveRibbedProductLimits,
    });
  });

  it('dispatches only exact generated assessments, without the old-cut warning or a fallback score', () => {
    const entry = onboardedEntries.find(candidate => candidate.garment.id === look.outerId)!;
    expect(Object.keys(entry.compositions)).toHaveLength(40);
    for (const outfit of shacketCombinations().filter(outfit => outfit.outerId === look.outerId
      && style.innerIds.includes(outfit.topId) && style.bottomIds.includes(outfit.bottomId)
      && !['deep-black-straight-jeans', 'brown-straight-fit-jeans'].includes(outfit.bottomId))) {
      expect(describeOutfit(outfit)).toMatchObject({ status: 'held', score: 0 });
      expect(fashionReview(outfit)).toMatchObject({ edition: 'valet-fashion-v19-shacket-fixture', reference: false });
      expect(fashionReview(outfit).scope).toContain('open untucked corduroy shacket');
      expect(fashionReview(outfit).scope).not.toContain('this smooth full-sleeve crew has an oversized cut');
      expect(fashionReview(outfit).scope.includes('these bottoms are cargo jeans')).toBe(
        ['black-cargos', 'deep-charcoal-cargos', 'olive-cargos'].includes(outfit.bottomId));
      expect(fashionReview(outfit).points).toEqual(entry.compositions[outfitKey(outfit)].assessment.points);
    }
    const key = outfitKey(look), saved = entry.compositions[key];
    delete entry.compositions[key];
    try {
      expect(() => describeOutfit(look)).toThrow(/exact composition/);
      expect(() => fashionReview(look)).toThrow(/exact authored assessment/);
    } finally { entry.compositions[key] = saved; }
    expect(fashionReview({ topId: 'white-tee', bottomId: 'black-cargos' }).scope).toContain('pre-correction');
  });

  it('accepts an explicit held zero-rank row on the outer only when there is no exact authored row', () => {
    const outfit = { ...look, bottomId: 'deep-black-straight-jeans' };
    const key = outfitKey(outfit);
    const bottom = onboardedEntries.find(entry => entry.garment.id === outfit.bottomId)!;
    const outer = onboardedEntries.find(entry => entry.garment.id === outfit.outerId)!;
    const exact = bottom.compositions[key];
    const savedPending = outer.pendingRecommendations;
    const pending = { ...exact.recommendation, title: 'Held v2 fixture', status: 'held' as const, score: 0 };
    try {
      outer.pendingRecommendations = { ...savedPending, [key]: pending };
      expect(describeOutfit(outfit)).toEqual({ ...outfit, ...exact.recommendation });
      delete bottom.compositions[key];
      expect(describeOutfit(outfit)).toEqual({ ...outfit, ...pending });
      expect(fashionReviewIfAvailable(outfit)).toBeNull();
      expect(combinationRequest(outfitGarmentIds(outfit), 'https://example.com/', undefined, outfit))
        .toMatchObject({ selection: { status: 'catalogued', matchedOutfitKey: key }, assessment: null });
      for (const invalid of [{ ...pending, status: 'recommended' as const }, { ...pending, score: 1 }]) {
        outer.pendingRecommendations[key] = invalid;
        expect(() => describeOutfit(outfit)).toThrow(/exact composition assessment/);
      }
    } finally {
      bottom.compositions[key] = exact;
      if (savedPending === undefined) delete outer.pendingRecommendations;
      else outer.pendingRecommendations = savedPending;
    }
  });

  it('exposes an independent style with a white inner and no legacy half-sleeve or hem toggles', () => {
    const direction = fashionDirections.find(candidate => candidate.id === 'autumn-shacket')!;
    expect(direction.overviewArt?.name).toBe('styles/shacket-autumn-coffee');
    expect(direction.variants.map(variant => variant.id)).toEqual(['shacket-cargo', 'shacket-denim', 'shacket-pleated']);
    expect(fashionShirts(direction)).toEqual(shacketInnersFor(style.outerId));
    for (const variant of direction.variants) {
      expect(variant.outfit.topId).toBe('white-tee');
      expect(fashionOutfit(variant, true, 'cloud-white')).toEqual(variant.outfit);
      expect(fashionOutfit(variant, false, 'navy-blue', variant.outfit.bottomId, 'sand-tee'))
        .toEqual({ ...variant.outfit, topId: 'sand-tee' });
      expect(() => fashionOutfit(variant, false, 'charcoal', variant.outfit.bottomId, 'black-henley')).toThrow();
    }
  });

  it('assembles the exact open-shacket board and complete catalogue image coverage', () => {
    const ids = outfitGarmentIds(look), group = outfitCatalogue().find(candidate => candidate.key === ids.join('--'))!;
    const recipe = boardForOutfit(look)!;
    expect(group.variants).toEqual([recipe]);
    expect(recipe).toMatchObject({ outerId: look.outerId, supportedByApp: true, mode: 'layered', hem: null,
      layerOrder: ids.slice(0, -1), privateOutfitKeys: [outfitKey(look)], imageStatus: 'missing' });
    expect(outfitBoard(recipe, id => id === look.outerId ? 'data:image/jpeg;base64,AAAA' : undefined))
      .toContain('Inner tucked / outer open, untucked');
    const coverage = outfitImageCoverage();
    expect(coverage.combinations.filter(candidate => shacketOuters().some(outer => outer.id === candidate.outerId)))
      .toHaveLength(shacketCombinations().length);
    expect(coverage.inventory.garments).toBe(wardrobeCounts.garments);
    expect(coverage.summary).toMatchObject({
      garmentCombinations: wardrobeCounts.groups, styledPhotoTarget: wardrobeCounts.variants,
      supportedStyledCombinations: wardrobeCounts.supported, requiresAppSupport: wardrobeCounts.prospective,
    });
  });

  it('carries the same exact outfit through ratings, storage, private backup and both exports', () => {
    const ids = outfitGarmentIds(look);
    const group = outfitCatalogue().find(candidate => candidate.key === ids.join('--'))!;
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: outfitKey(look) }] };
    let raw = '';
    savePreferences({ setItem: (_key, value) => { raw = value; } }, preferences);
    expect(loadPreferences({ getItem: () => raw })).toEqual(preferences);
    const state = initialLife();
    rateOutfit(state, look, 4);
    rateCombination(state, garmentCombinationKey(look), 5);
    state.blocked.push(outfitKey(look));
    state.photos[look.outerId!] = 'data:image/jpeg;base64,AAAA';
    state.laundry.push(look.outerId!);
    state.plans.push({ ...look, date: '2026-12-23', note: 'Retained exact open layer' });
    state.diary.push({ ...look, id: 'shacket-history', date: '2026-12-21', occasion: '', note: '',
      verdict: 'again', favorite: true, photo: look.outerId });
    state.boards.push({ ...look, id: 'shacket-board', name: 'Open shacket', positions: [0, 25, 50, 75] });
    state.capsules.push({ id: 'shacket-capsule', name: 'Retained capsule', garments: ids,
      outfits: [look], requested: 1, possible: 1 });
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const invalid = structuredClone(state);
    invalid.capsules[0].garments = ids.filter(id => id !== look.outerId);
    expect(() => validateLife(invalid)).toThrow();
    expect(combinationRating(group, state.ratings, state.combinationRatings)).toBe(5);
    expect(wardrobeInsights(state.ratings).find(entry => outfitKey(entry.look) === outfitKey(look)))
      .toMatchObject({ garmentIds: ids, rating: 4, editorialRank: 0 });
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] }, true);
    expect(exported.outfitChoices.find(choice => choice.key === outfitKey(look)))
      .toMatchObject({ outfit: look, garmentIds: ids, personalRating: 4, effectivePersonalRating: 5 });
    expect(exported.privateTools.photos[look.outerId!]).toBe(state.photos[look.outerId!]);
    const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-22T00:00:00Z', look);
    expect(request.selection.garmentIds).toEqual(ids);
    expect(request.selection.layerOrder).toEqual(ids.slice(0, -1));
    expect(request.assessment?.edition).toBe('valet-fashion-v19-shacket-fixture');
  });
});
