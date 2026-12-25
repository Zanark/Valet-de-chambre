import { describe, expect, it, vi } from 'vitest';
import type { OnboardedEntry } from '../src/garment-onboarding';
import type { Garment, Outfit } from '../src/wardrobe';

vi.mock('../src/onboarded-garments.generated', async importOriginal => {
  const original = await importOriginal<typeof import('../src/onboarded-garments.generated')>();
  const { default: style } = await import('../src/hoodie-style.json', { with: { type: 'json' } });
  const hoodies = style.garmentIds.map((id, index): Garment => ({
    id, name: `${['Black', 'Pink', 'Green', 'Light blue', 'Dark brown'][index]} oversized hoodie`, category: 'top',
    model: 'hoodie', neckline: 'hooded', size: null,
    color: ['#171719', '#cb969b', '#153f36', '#5f8fb3', '#49352b'][index],
    family: (['black', 'pink', 'green', 'blue', 'brown'] as const)[index],
    detail: 'Smooth oversized dropped-shoulder pullover; drawstrings, kangaroo pocket and ribbed cuffs/hem. Test fixture.',
  }));
  const joggers = style.bottomIds.map((id, index): Garment => ({
    id, name: `${['Black', 'Grey', 'Beige', 'Brown', 'Mauve', 'Sand'][index]} heavy-duty baggy cargo joggers`, category: 'bottom',
    model: 'cargo-jogger', size: null,
    color: ['#202326', '#788589', '#d8cbb5', '#493b35', '#8c7686', '#b09a7c'][index],
    family: (['black', 'grey', 'sand', 'brown', 'lilac', 'sand'] as const)[index],
    detail: 'Owner-fit baggy including ankles; two stacked flap cargo pockets on one leg and one cargo pocket on the opposite leg (three total), ordinary hip pockets, elastic drawstring waist and gathered cuffs. Test fixture.',
  }));
  const fixtures: OnboardedEntry[] = hoodies.map(garment => ({
    garment, compositions: Object.fromEntries(joggers.map((bottom, index) => [`${garment.id}--${bottom.id}`, {
      recommendation: {
        title: `Fixture ${garment.name} / ${bottom.name}`, mood: 'everyday', score: 0, status: 'held',
        reason: 'Exact test fixture only, not a production assessment.',
        principle: 'Untucked oversized hoodie with baggy cargo joggers', focalPoint: 'The hood and utility pockets',
      },
      assessment: {
        points: [24 + index, 15, 14, 8, 10], note: `Exact fixture for ${garment.id} / ${bottom.id}.`,
        version: 'valet-fashion-hoodie-fixture', reviewed: '2026-12-22', reviewer: 'Unit-test fixture',
        evidence: 'Test fixture only; no production scoring authority.',
      },
    } as OnboardedEntry['compositions'][string]])),
  }));
  fixtures.push(...joggers.map(garment => ({ garment,
    compositions: Object.fromEntries(Object.entries(original.onboardedEntries.find(entry =>
      entry.garment.id === garment.id)?.compositions ?? {}).filter(([key]) =>
      !style.garmentIds.some(id => key.startsWith(`${id}--`)))),
  })));
  const ids = new Set([...style.garmentIds, ...style.bottomIds]);
  return { onboardedEntries: [...original.onboardedEntries.filter(entry => !ids.has(entry.garment.id)), ...fixtures] };
});

vi.mock('../src/outfit-photo-templates.json', async importOriginal => {
  const original = await importOriginal<{ default: Record<string, unknown> }>();
  return { default: { ...original.default, 'hoodie-untucked-cargo-jogger': {
    family: 'hoodie-untucked', photo: 'fixture/hoodie.webp', sha256: 'fixture',
    masks: { top: 'fixture/hoodie-mask.png', bottom: 'fixture/jogger-mask.png' }, limits: 'Test fixture only.',
  } } };
});

import style from '../src/hoodie-style.json' with { type: 'json' };
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { describeOutfit, getGarment, hoodieBottoms, hoodieCombinations, hoodieTops, outfitCombinations,
  outfitGarmentIds, outfitImage, outfitKey, outfitLabel, outfitMode, outfitTuck, outfitUsesReference,
  ownedCombinations, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours, trouserKind } from '../src/fashion';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitTemplate, photoTemplateFor } from '../src/outfit-template';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { initialLife, rateCombination, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { automaticCapsule, suggestedRotation, wardrobeInsights } from '../src/wardrobe-insights';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { preferenceExport } from '../src/preferences-export';
import { wardrobeCounts } from './wardrobe-counts';
import { graphicTeeEntries, graphicTeeIds } from '../src/graphic-tees-data';

const look: Outfit = { topId: 'pink-oversized-hoodie', bottomId: 'grey-cargo-joggers' };
const key = 'pink-oversized-hoodie--grey-cargo-joggers';
const expectedKeys = style.garmentIds.flatMap(id => style.bottomIds.map(bottom => `${id}--${bottom}`));

describe('Hoodie Fever owned construction', () => {
  it('enumerates every scoped untucked standalone key, excluding old trousers and undeclared other-top jogger styles', () => {
    expect(hoodieTops().map(top => top.id)).toEqual(style.garmentIds);
    expect(hoodieBottoms().map(bottom => bottom.id)).toEqual(style.bottomIds);
    expect(hoodieCombinations().map(outfitKey)).toEqual(expectedKeys);
    const newIds = new Set(style.garmentIds);
    expect(outfitCombinations().filter(outfit => outfitGarmentIds(outfit).some(id => newIds.has(id))).map(outfitKey))
      .toEqual(expectedKeys);
    expect(ownedCombinations().filter(outfit => newIds.has(outfit.topId) || newIds.has(outfit.bottomId)).map(outfitKey))
      .toEqual(expectedKeys);
    for (const outfit of hoodieCombinations()) {
      expect(validOutfit(outfit)).toBe(true);
      expect(outfitMode(outfit)).toBe('hoodie');
      expect(outfitTuck(outfit)).toBe('untucked');
      expect(outfitKey({ ...outfit, tuck: 'untucked' })).toBe(outfitKey(outfit));
      expect(outfitUsesReference(outfit)).toBe(false);
    }
    for (const bottom of wardrobe.filter(g => g.category === 'bottom' && g.model !== 'cargo-jogger')) {
      expect(validOutfit({ ...look, bottomId: bottom.id })).toBe(false);
    }
    for (const top of wardrobe.filter(g => g.category === 'top' && g.model !== 'hoodie' && g.model !== 'sweatshirt' && g.id !== 'raimon-jersey')) {
      const candidate = { ...look, topId: top.id };
      const key = outfitKey(candidate);
      const graphic = graphicTeeEntries.find(entry => entry.garment.id === top.id);
      const authored = graphic?.compositions[key];
      expect(validOutfit(candidate)).toBe(Boolean(authored || graphic?.pendingRecommendations?.[key]));
      if (authored) {
        expect(fashionReview(candidate)).toMatchObject({ edition: authored.assessment.version,
          points: authored.assessment.points, reference: false });
      } else if (graphic?.pendingRecommendations?.[key]) {
        expect(fashionReviewIfAvailable(candidate, false)).toBeNull();
      } else expect(() => fashionReview(candidate)).toThrow(/valid wardrobe composition/);
    }
    for (const extra of [{ tuck: 'tucked' }, { layered: true }, { shortSleeveColor: 'charcoal' },
      { outerId: 'navy-corduroy-shacket' }]) expect(validOutfit({ ...look, ...extra })).toBe(false);
    expect(outfitImage(look)).toBe(`combinations/editorial/${key}--untucked`);
    expect(outfitLabel(look)).toContain('Untucked');
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos' })).toBe('white-tee--black-cargos');
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' })).toBe('white-tee--black-cargos--untucked');
    expect(outfitKey({ topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' })).toBe('charcoal-half-sleeve--blue-jeans');
  });

  it('uses only exact generated hoodie/jogger assessments and never crew or old cargo points', () => {
    for (const outfit of hoodieCombinations()) {
      const entry = onboardedEntries.find(candidate => candidate.garment.id === outfit.topId)!;
      const exact = entry.compositions[outfitKey(outfit)];
      expect(describeOutfit(outfit)).toMatchObject(exact.recommendation);
      expect(fashionReview(outfit)).toMatchObject({
        edition: 'valet-fashion-hoodie-fixture', points: exact.assessment.points, reference: false,
      });
      expect(fashionReview(outfit).scope).toContain('baggy cargo joggers');
      expect(fashionReview(outfit).scope).toContain('two stacked flap cargo pockets on one leg and one cargo pocket on the opposite leg (three total)');
      expect(fashionReview(outfit).scope).not.toContain('pre-correction');
    }
    const entry = onboardedEntries.find(candidate => candidate.garment.id === look.topId)!;
    const saved = entry.compositions[key];
    delete entry.compositions[key];
    try {
      expect(() => describeOutfit(look)).toThrow(/exact composition/);
      expect(() => fashionReview(look)).toThrow(/exact authored assessment/);
    } finally { entry.compositions[key] = saved; }
  });

  it('provides one genuine jogger style, hoodies under Tops, and no denim, straight-cargo, layer or tuck controls', () => {
    expect(collectionTypes.find(type => type.id === 'hoodies')).toMatchObject({ label: 'Hoodies', category: 'top' });
    for (const id of style.garmentIds) {
      expect(matchesCollection(getGarment(id), 'top', 'hoodies')).toBe(true);
      expect(matchesCollection(getGarment(id), 'bottom', 'all')).toBe(false);
      expect(getGarment(id)).toMatchObject({ category: 'top', model: 'hoodie', neckline: 'hooded', size: null });
    }
    for (const bottom of hoodieBottoms()) {
      expect(garmentCollectionType(bottom)).toBe('cargo-joggers');
      expect(trouserKind(bottom.id)).toBe('cargo-jogger');
    }
    const direction = fashionDirections.find(candidate => candidate.id === style.styleId)!;
    expect(direction.name).toBe('Hoodie Fever');
    expect(direction.overviewArt?.name).toBe('styles/hoodie-fever-freeze');
    expect(direction.overviewOutfit).toEqual({ topId: 'light-blue-oversized-hoodie', bottomId: 'black-cargo-joggers' });
    expect(direction.variants.map(variant => variant.id)).toEqual(['hoodie-cargo']);
    expect(fashionShirts(direction)).toEqual(hoodieTops());
    expect(fashionTrouserColours(direction, 'cargo-jogger')).toEqual(hoodieBottoms());
    expect(fashionTrouserColours(direction, 'jeans')).toEqual([]);
    expect(fashionTrouserColours(direction, 'cargo')).toEqual([]);
    const halfSleeves = fashionDirections.find(candidate => candidate.id === 'oversized-half-sleeve')!;
    expect(fashionTrouserColours(halfSleeves, 'cargo-jogger')).toEqual([]);
    expect(halfSleeves.plannedVariants?.find(variant => variant.id === 'cargo-joggers'))
      .toMatchObject({ owned: true, note: expect.stringContaining('Hoodie Fever and Sweatshirts') });
    for (const untucked of [true, false]) expect(fashionOutfit(direction.variants[0], untucked, 'cloud-white',
      look.bottomId, look.topId)).toEqual(look);
    expect(() => fashionOutfit(direction.variants[0], false, 'charcoal', 'black-cargos')).toThrow();
    expect(() => fashionOutfit(direction.variants[0], false, 'charcoal', look.bottomId, 'white-tee')).toThrow();
  });

  it('adds only scoped single-variant boards and routes every exact pair to one top-and-jogger photographic base', () => {
    const coverage = outfitImageCoverage();
    expect(coverage.summary).toMatchObject({ garmentCombinations: wardrobeCounts.groups,
      styledPhotoTarget: wardrobeCounts.variants, supportedStyledCombinations: wardrobeCounts.supported,
      requiresAppSupport: wardrobeCounts.prospective });
    expect(coverage.inventory).toMatchObject({ hoodies: style.garmentIds.length, bottoms: wardrobeCounts.bottoms, garments: wardrobeCounts.garments });
    for (const outfit of hoodieCombinations()) {
      const ids = outfitGarmentIds(outfit), group = outfitCatalogue().find(candidate => candidate.key === ids.join('--'))!;
      const recipe = boardForOutfit(outfit)!;
      expect(group.variants).toEqual([recipe]);
      expect(recipe).toMatchObject({ key: `${outfitKey(outfit)}--untucked`, hem: 'untucked', mode: 'hoodie',
        supportedByApp: true, privateOutfitKeys: [outfitKey(outfit)], imageStatus: 'missing' });
      expect(recipe.layerOrder).toEqual([outfit.topId]);
      expect(photoTemplateFor(recipe)).toMatchObject({ family: 'hoodie-untucked',
        masks: { top: 'fixture/hoodie-mask.png', bottom: 'fixture/jogger-mask.png' } });
      expect(outfitTemplate(recipe)).toContain('data-template-family="hoodie-untucked"');
      expect(outfitBoard(recipe, id => id === outfit.topId ? 'data:image/jpeg;base64,AAAA' : undefined))
        .toContain('data:image/jpeg;base64,AAAA');
      expect(matchCollection(ids, outfit)).toEqual(outfit);
    }
    expect(garmentLooks(look.topId)).toHaveLength(style.bottomIds.length);
    const joggerLooks = garmentLooks(look.bottomId);
    expect(joggerLooks.filter(outfit => !outfitGarmentIds(outfit).some(id => graphicTeeIds.has(id))))
      .toHaveLength(style.garmentIds.length + wardrobeCounts.sweatshirts + wardrobeCounts.cosplayGreyJoggerLooks);
    const graphicKeys = graphicTeeEntries.flatMap(entry => [
      ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
    ])
      .filter(key => key.split('--')[1] === look.bottomId);
    expect(joggerLooks.filter(outfit => outfitGarmentIds(outfit).some(id => graphicTeeIds.has(id)))
      .map(outfitKey).sort()).toEqual(graphicKeys.sort());
    expect(new Set(joggerLooks.map(outfitKey)).size).toBe(joggerLooks.length);
    expect(matchCollection(['white-tee', look.bottomId])).toBeUndefined();
    expect(boardForOutfit({ topId: 'white-tee', bottomId: look.bottomId })).toBeUndefined();
  });

  it('retains exact ratings, optional legacy records and local photos across storage, backups, exports and rating-led tools', () => {
    const ids = outfitGarmentIds(look);
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: key }] };
    let raw = '';
    savePreferences({ setItem: (_key, value) => { raw = value; } }, preferences);
    expect(loadPreferences({ getItem: () => raw })).toEqual(preferences);
    const state = initialLife();
    rateOutfit(state, look, 4); rateCombination(state, ids.join('--'), 5);
    state.blocked.push(key); state.laundry.push(...ids);
    state.photos[`garment:${look.topId}`] = 'data:image/jpeg;base64,AAAA';
    state.photos[`garment:${look.bottomId}`] = 'data:image/jpeg;base64,AAAA';
    state.plans.push({ ...look, date: '2026-12-23', note: 'Retained optional plan' });
    state.diary.push({ ...look, id: 'hoodie-history', date: '2026-12-21', occasion: '', note: '',
      verdict: 'again', favorite: true, photo: `garment:${look.topId}` });
    state.capsules.push({ id: 'hoodie-capsule', name: 'Retained capsule', garments: ids, outfits: [look], requested: 1, possible: 1 });
    state.recommendationHistory.push({ date: '2026-12-21', key });
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exportData = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] }, true);
    expect(exportData.outfitChoices.find(choice => choice.key === key))
      .toMatchObject({ outfit: look, garmentIds: ids, personalRating: 4, effectivePersonalRating: 5, saved: true });
    expect(exportData.privateTools).toEqual(state);
    const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-22T00:00:00Z', look);
    expect(request.selection).toMatchObject({ garmentIds: ids, status: 'catalogued', matchedOutfitKey: key,
      requestedHem: 'untucked', layerOrder: [look.topId] });
    expect(request.assessment?.edition).toBe('valet-fashion-hoodie-fixture');
    expect(request.selection.pieces[1]).toMatchObject({ model: 'cargo-jogger', size: null });
    const entries = wardrobeInsights({ [key]: 5 });
    expect(entries[0]).toMatchObject({ garmentIds: ids, rating: 5 });
    expect(automaticCapsule(entries).outfits.some(entry => outfitKey(entry.look) === key)).toBe(true);
    expect(suggestedRotation(entries, '2026-12-22')).toHaveLength(7);
    expect(wardrobeInsights({ [key]: 1 }).find(entry => outfitKey(entry.look) === key)?.excluded).toBe(true);
    // Today's photographic pick keeps its existing artwork gate; templates do not invent editorials.
    expect(todayPickCandidates(state).some(outfit => outfitKey(outfit) === key)).toBe(false);
  });
});
