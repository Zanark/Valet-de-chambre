import { describe, expect, it, vi } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { matchesCollection } from '../src/collection-filters';
import { fashionDirections, fashionTrouserColours, trouserKind } from '../src/fashion';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { assessPurchase, initialLife, rateCombination, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { boardForOutfit, outfitBoard, outfitBoardRecipes } from '../src/outfit-boards';
import { garmentOnlyPreview, outfitCatalogue } from '../src/outfit-catalogue';
import { outfitPreviewFor } from '../src/outfit-preview';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { solidOversizedTees } from '../src/solid-oversized-tees';
import { initialPreferences, loadPreferences } from '../src/storage';
import { initialStyleLook, matchStyleLook, styleFamilies, styleOptions } from '../src/style-selection';
import { sweatpantTopHems, type SweatpantEntry } from '../src/sweatpants-data';
import { automaticCapsule, suggestedRotation, wardrobeInsights } from '../src/wardrobe-insights';
import { describeOutfit, getGarment, outfitCombinations, outfitGarmentIds, outfitHasSweatpants, outfitKey, outfitTuck, sweatpantCombinations, sweatpantTops, validOutfit, wardrobe } from '../src/wardrobe';

const fixture = vi.hoisted(() => ({
  bottomId: 'fixture-sweatpants',
  otherBottomId: 'fixture-other-sweatpants',
  topId: 'charcoal-half-sleeve',
  graphicId: 'eepy-graphic-tee',
  authoredKey: 'charcoal-half-sleeve--fixture-other-sweatpants--tucked',
}));

vi.mock(import('../src/sweatpants-data'), async importOriginal => {
  const actual = await importOriginal();
  const garment = {
    id: fixture.bottomId, name: 'Test-only sweatpants', category: 'bottom', model: 'sweatpants',
    detail: 'Synthetic unit fixture, not owned inventory.', color: '#565656', family: 'grey', size: null,
  } satisfies SweatpantEntry['garment'];
  return {
    ...actual,
    sweatpantEntries: [...actual.sweatpantEntries, { garment, compositions: {} }, {
      garment: { ...garment, id: fixture.otherBottomId },
      compositions: {
        [fixture.authoredKey]: {
          recommendation: { title: 'Synthetic exact title', mood: 'everyday', score: 0, status: 'held',
            principle: 'Test-only payload', focalPoint: 'Test-only payload', reason: 'No assessment of real apparel' },
          assessment: { points: [1, 2, 3, 4, 5], note: 'Synthetic exact payload', version: 'test',
            reviewed: '2000-01-01', reviewer: 'Fixture', evidence: 'Not an apparel assessment' },
        },
      },
    }] satisfies SweatpantEntry[],
  };
});

const plain = { topId: fixture.topId, bottomId: fixture.bottomId };
const tucked = { ...plain, tuck: 'tucked' } as const;
const graphic = { topId: fixture.graphicId, bottomId: fixture.bottomId };

function ratedSweatpants() {
  const state = initialLife();
  rateOutfit(state, { topId: 'sand-tee', bottomId: 'black-cargos', layered: true }, 4);
  rateOutfit(state, tucked, 5);
  rateOutfit(state, plain, 3);
  rateCombination(state, outfitKey(plain), 4);
  return state;
}

describe('manually selectable sweatpants', () => {
  it('derives every pair and hem from reviewed owned product scopes, never from a description', () => {
    const regular = [
      'charcoal-half-sleeve', 'olive-half-sleeve', 'white-half-sleeve', 'sand-half-sleeve', 'navy-half-sleeve',
      'deep-black-oversized-tee', 'maroon-oversized-tee', ...solidOversizedTees.map(g => g.id),
      ...wardrobe.filter(g => g.category === 'top' && g.model === 'short-sleeve' && g.oversizedCut
        && matchesCollection(g, 'top', 'oversized-half-sleeves')).map(g => g.id),
    ];
    const graphics = wardrobe.filter(g => g.category === 'top' && g.model === 'graphic-tee'
      && !matchesCollection(g, 'top', 'cosplay')).map(g => g.id);
    expect(new Set(sweatpantTops().map(g => g.id))).toEqual(new Set([...regular, ...graphics]));
    const expected = [...new Set(regular)].flatMap(id => [
      `${id}--${fixture.bottomId}`, `${id}--${fixture.bottomId}--tucked`,
    ]).concat(graphics.map(id => `${id}--${fixture.bottomId}`));
    const candidates = sweatpantCombinations(fixture.bottomId);
    expect(candidates.map(outfitKey).sort()).toEqual(expected.sort());
    expect(candidates.every(validOutfit)).toBe(true);
    expect(outfitCombinations(true).filter(look => look.bottomId === fixture.bottomId)).toEqual(candidates);
    expect(outfitBoardRecipes().filter(recipe => recipe.garmentIds.includes(fixture.bottomId))).toHaveLength(expected.length);
    expect(sweatpantCombinations('unregistered-bottom')).toEqual([]);

    const newTee = { ...getGarment(plain.topId), id: 'fixture-future-tee', name: 'Oversized by name only' };
    expect(sweatpantTopHems(newTee)).toEqual([]);
    expect(sweatpantTopHems({ ...newTee, oversizedCut: true })).toEqual(['untucked', 'tucked']);
    expect(sweatpantTopHems({ ...newTee, model: 'graphic-tee' })).toEqual(['untucked']);
    expect(sweatpantTopHems({ ...getGarment('fantastic-four-half-sleeve'), oversizedCut: true })).toEqual([]);
  });

  it('treats the sweatpant as a true Bottoms subtype without admitting it to any Styles preset', () => {
    const bottom = getGarment(fixture.bottomId);
    expect(matchesCollection(bottom, 'bottom', 'sweatpants')).toBe(true);
    expect(matchesCollection(bottom, 'all', 'all')).toBe(true);
    for (const category of ['athletic', 'footwear', 'other'] as const) {
      expect(matchesCollection(bottom, category, 'all')).toBe(false);
    }
    expect(trouserKind(bottom.id)).toBe('sweatpants');
    for (const style of styleFamilies) {
      expect(matchStyleLook(style.id, tucked)).toBeUndefined();
      expect(matchStyleLook(style.id, graphic)).toBeUndefined();
      const state = initialStyleLook(style.id, tucked);
      expect(styleOptions(style.id, state, 'bottom')).not.toContain(bottom.id);
    }
    expect(fashionDirections.flatMap(style => fashionTrouserColours(style, 'sweatpants'))).toEqual([]);
  });

  it('defaults a new exact set to untucked, preserves requested tucked styling, and rejects all other compositions', () => {
    const ids = [fixture.bottomId, plain.topId];
    expect(matchCollection(ids, { topId: 'white-tee', bottomId: 'blue-jeans' })).toEqual(plain);
    expect(matchCollection(ids, tucked)).toEqual(tucked);
    expect(outfitTuck(graphic)).toBe('untucked');
    expect(outfitKey({ ...graphic, tuck: 'untucked' })).toBe(outfitKey(graphic));
    expect(outfitGarmentIds(graphic)).toEqual([fixture.graphicId, fixture.bottomId]);
    expect(garmentLooks(ids).map(outfitKey)).toEqual([outfitKey(plain), outfitKey(tucked)]);
    expect(matchCollection([...ids, 'white-tee'])).toBeUndefined();
    expect(matchCollection([...ids, 'silver-gray-dupatta'])).toBeUndefined();
    const forbidden = [
      { ...graphic, tuck: 'tucked' },
      { ...plain, topId: 'white-tee' }, { ...plain, topId: 'konoha-leaf-long-sleeve' },
      { ...plain, topId: 'reference-short-tee' }, { ...plain, topId: 'olive-ribbed' },
      { ...plain, topId: 'black-batman-athletic-tee' }, { ...plain, topId: 'black-jersey-vest' },
      { ...plain, topId: 'white-sneakers' }, { ...plain, topId: 'fantastic-four-half-sleeve' },
      { ...plain, topId: 'raimon-jersey' }, { ...plain, topId: 'forest-polo' },
      { ...plain, outerId: 'navy-corduroy-shacket' }, { ...plain, accessoryId: 'silver-gray-dupatta' },
      { ...plain, layered: true }, { ...plain, layered: false }, { ...plain, shortSleeveColor: 'charcoal' },
    ];
    for (const look of forbidden) {
      expect(validOutfit(look)).toBe(false);
      expect(boardForOutfit(look as typeof plain)).toBeUndefined();
      expect(outfitPreviewFor(look as typeof plain)).toEqual({ kind: 'unavailable' });
    }
  });

  it('joins product boards, exact authored rows, preview status and exports without borrowing another outfit', () => {
    for (const topId of [plain.topId, fixture.graphicId, 'brown-ringer-oversized-tee']) {
      const look = { ...plain, topId };
      const recipe = boardForOutfit(look)!;
      expect(recipe).toMatchObject({ supportedByApp: true, mode: topId === fixture.graphicId ? 'graphic-tees' : 'short',
        garmentIds: [topId, fixture.bottomId], images: null, privateOutfitKeys: [outfitKey(look)] });
      expect(garmentOnlyPreview(recipe)?.status).toBe('sweatpants-board-only');
      expect(outfitPreviewFor(look).kind).toBe('garment-board');
      expect(photographicPreviewPending(recipe)).toBe(true);
      expect(() => photoTemplateFor(recipe)).toThrow('No construction-matched worn preview');
      expect(fashionReviewIfAvailable(look)).toBeNull();
    }
    const recipe = boardForOutfit(tucked)!;
    expect(outfitBoard(recipe, id => id === fixture.bottomId ? 'data:image/webp;base64,private' : undefined))
      .toContain('src="data:image/webp;base64,private"');
    expect(outfitCatalogue().find(group => group.key === outfitKey(plain))!.variants.map(row => row.hem)).toEqual(['untucked', 'tucked']);
    expect(combinationRequest(recipe.garmentIds, 'https://example.test/valet/', undefined, tucked)).toMatchObject({
      selection: { garmentIds: recipe.garmentIds, matchedOutfitKey: outfitKey(tucked), requestedHem: 'tucked' },
      modelPreview: { status: 'sweatpants-board-only' }, template: null, assessment: null,
    });
    const authored = { ...tucked, bottomId: fixture.otherBottomId };
    expect(outfitKey(authored)).toBe(fixture.authoredKey);
    expect(describeOutfit(authored).title).toBe('Synthetic exact title');
    expect(fashionReviewIfAvailable(authored)?.note).toBe('Synthetic exact payload');
    expect(fashionReviewIfAvailable({ ...authored, tuck: 'untucked' })).toBeNull();
  });

  it('preserves exact private hem ratings and the board-only preference export', () => {
    const state = ratedSweatpants();
    expect(validateLife(state).ratings).toEqual({
      'sand-tee--black-cargos--reference': 4, [outfitKey(tucked)]: 5, [outfitKey(plain)]: 3,
    });
    const preferences = { ...initialPreferences(), outfit: tucked, saved: [{ ...tucked, id: outfitKey(tucked) }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.find(row => row.key === outfitKey(tucked))).toMatchObject({
      saved: true, personalRating: 5, effectivePersonalRating: 4, artworkAvailable: false, template: null,
      modelPreview: { status: 'sweatpants-board-only' },
    });
  });

  it('keeps manually rated sweatpants in insights but out of automatic suggestions', () => {
    const state = ratedSweatpants();
    const insights = wardrobeInsights(state.ratings).filter(entry => outfitHasSweatpants(entry.look));
    expect(insights).not.toHaveLength(0);
    expect(todayPickCandidates(state).some(outfitHasSweatpants)).toBe(false);
    expect(suggestedRotation(insights, '2026-12-27')).toEqual([]);
    expect(automaticCapsule(insights).outfits).toEqual([]);
    expect(assessPurchase('top', '#eef0ed', 'long-sleeve').partners.some(g => g.model === 'sweatpants')).toBe(false);
    expect(assessPurchase('bottom', '#232426', 'sweatpants').partners).toEqual([]);
  });
});
