import { describe, expect, it } from 'vitest';
import { konohaLeafEntries, konohaLeafId as id } from '../src/konoha-leaf-data';
import { carpenterInners, describeOutfit, getGarment, hasOutfitArtwork, historicalGarments, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, recommendations, shacketBottoms, shacketInners, shacketOuters, shortSleeveColors, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts } from '../src/fashion';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { garmentCollectionType } from '../src/collection-filters';
import { fashionReview, fashionReviewIfAvailable, scoreRubric } from '../src/fashion-score';
import { photoTemplateFor } from '../src/outfit-template';
import { boardForOutfit } from '../src/outfit-boards';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { initialPreferences, loadPreferences } from '../src/storage';
import { preferenceExport } from '../src/preferences-export';
import { wardrobeCounts } from './wardrobe-counts';
import registry from '../src/outfit-photo-templates.json' with { type: 'json' };
import { blueIvoryCheckId, blueIvoryBottom } from '../src/blue-ivory-check';
import oliveCheck from '../src/olive-check-style.json' with { type: 'json' };
import { deepBlackJeansEntries } from '../src/deep-black-straight-jeans-data';
import { oliveRibbedShacketId } from '../src/olive-ribbed-shacket-data';
import { brownStraightJeansId } from '../src/brown-straight-fit-jeans';

const bottoms = ['blue-jeans', 'black-cargos', 'deep-charcoal-cargos', 'olive-cargos', 'light-grey-jeans',
  'indigo-cargo-jeans', 'beige-pleated-joggers', 'black-pleated-joggers', 'navy-blue-pleated-joggers',
  'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers', 'deep-black-straight-jeans', brownStraightJeansId];
const outers = ['navy-corduroy-shacket', 'grey-red-checked-shirt', 'red-grey-checked-shacket', 'blue-denim-shacket', 'black-corduroy-shacket'];
const laterOuters = new Set([blueIvoryCheckId, oliveCheck.garment.id, oliveRibbedShacketId]);
const looks = outfitCombinations().filter(o => o.topId === id && !laterOuters.has(o.outerId ?? ''));
const recipes = outfitCatalogue().flatMap(g => g.variants).filter(r => r.garmentIds[0] === id && !r.garmentIds.some(piece => laterOuters.has(piece)));
const standalone: Outfit = { topId: id, bottomId: 'black-cargos' };

describe('Konoha Leaf rules and identities', () => {
  it('enumerates exactly both hems and five genuine open shackets with every supported bottom, without historical or skater rows', () => {
    const expected = bottoms.flatMap(bottomId => [
      `${id}--${bottomId}`, `${id}--${bottomId}--untucked`,
      ...outers.map(outerId => `${id}--${bottomId}--outer-${outerId}`),
    ]);
    expect(looks).toHaveLength(98);
    expect(new Set(looks.map(outfitKey))).toEqual(new Set(expected));
    expect(recipes).toHaveLength(98);
    expect(new Set(recipes.flatMap(r => r.privateOutfitKeys))).toEqual(new Set(expected));
    expect(outfitCatalogue().filter(g => g.variants[0].garmentIds[0] === id &&
      !g.variants[0].garmentIds.some(piece => laterOuters.has(piece)))).toHaveLength(84);
    expect(looks.every(o => validOutfit(o) && !outfitUsesReference(o) && !hasOutfitArtwork(o))).toBe(true);
    expect(shacketInners().some(g => g.id === id)).toBe(true);
    expect(shacketOuters().filter(g => !laterOuters.has(g.id)).map(g => g.id)).toEqual(outers);
    expect(new Set(shacketBottoms().map(g => g.id))).toEqual(new Set(bottoms));
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      expect(validOutfit({ topId: id, bottomId: bottom.id })).toBe(bottoms.includes(bottom.id));
      for (const color of shortSleeveColors) {
        expect(validOutfit({ topId: id, bottomId: bottom.id, layered: true, shortSleeveColor: color.id })).toBe(false);
        expect(validOutfit({ topId: id, bottomId: bottom.id, shortSleeveColor: color.id })).toBe(false);
      }
      expect(validOutfit({ topId: id, bottomId: bottom.id, layered: true })).toBe(false);
      for (const outer of wardrobe.filter(g => g.category !== 'bottom')) {
        expect(validOutfit({ topId: id, bottomId: bottom.id, outerId: outer.id }))
          .toBe(outer.id === blueIvoryCheckId ? blueIvoryBottom(bottom) : outer.id === oliveCheck.garment.id
            ? oliveCheck.bottomIds.includes(bottom.id)
            : bottoms.includes(bottom.id) && (outers.includes(outer.id) || outer.id === oliveRibbedShacketId));
      }
    }
    expect(carpenterInners().some(g => g.id === id)).toBe(false);
    expect(garmentLooks(id).filter(look => !laterOuters.has(look.outerId ?? ''))).toHaveLength(98);
    const ribbed = garmentLooks(id).filter(look => look.outerId === oliveRibbedShacketId);
    expect(ribbed.map(outfitKey).sort()).toEqual(bottoms.map(bottom => `${id}--${bottom}--outer-${oliveRibbedShacketId}`).sort());
    for (const outfit of ribbed) {
      expect(fashionReviewIfAvailable(outfit, false)).toBeNull();
      const base = photoTemplateFor(boardForOutfit(outfit)!);
      expect(base.masks.top).toBeUndefined();
      expect(base.masks.outer).toBeTruthy();
    }
  });

  it('uses the ordinary crew family, description search and actual matcher without copying cosplay identities', () => {
    const garment = getGarment(id);
    expect(garment).toMatchObject({ model: 'long-sleeve', neckline: 'crew', size: null, color: '#344536' });
    expect(garment.texture).toBeUndefined();
    expect(garment.detail).toMatch(/cream\/off-white.*forest-green.*embroidered Konoha leaf emblem/);
    expect(garmentCollectionType(garment)).toBe('oversized-full-sleeves');
    const full = fashionDirections.find(s => s.id === 'minimal')!;
    const skater = fashionDirections.find(s => s.id === 'grunge')!;
    const shacket = fashionDirections.find(s => s.id === 'autumn-shacket')!;
    expect(fashionShirts(full).some(g => g.id === id)).toBe(true);
    expect(fashionShirts(shacket).some(g => g.id === id)).toBe(true);
    expect(fashionShirts(skater).some(g => g.id === id)).toBe(false);
    expect(fashionDirections.filter(s => s.id.includes('konoha'))).toEqual([]);
    for (const variant of skater.variants) expect(() =>
      fashionOutfit(variant, false, 'charcoal', variant.outfit.bottomId, id)).toThrow();
    for (const untucked of [false, true]) {
      expect(fashionOutfit(full.variants[0], untucked, 'charcoal', 'black-cargos', id))
        .toEqual({ ...standalone, ...(untucked ? { tuck: 'untucked' } : {}) });
    }
    for (const o of looks) expect(matchCollection(outfitGarmentIds(o), o)).toEqual(o);
    for (const outerId of outers) {
      expect(validOutfit({ ...standalone, outerId, tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ ...standalone, outerId, tuck: 'untucked' })).toBe(false);
    }
    expect(wardrobe).toHaveLength(wardrobeCounts.garments);
    expect(outfitCatalogue()).toHaveLength(wardrobeCounts.groups);
    const catalogue = outfitCatalogue().flatMap(g => g.variants);
    expect(catalogue).toHaveLength(wardrobeCounts.variants);
    expect(catalogue.filter(r => r.supportedByApp)).toHaveLength(wardrobeCounts.supported);
    expect(catalogue.filter(r => !r.supportedByApp)).toHaveLength(wardrobeCounts.prospective);
    expect(new Set(outfitCombinations().map(outfitKey)).size).toBe(wardrobeCounts.privateKeys);
  });

  it('round-trips both saved hems, ratings and photos while leaving historical keys unchanged', () => {
    const state = initialLife();
    rateOutfit(state, standalone, 4);
    rateOutfit(state, { ...standalone, tuck: 'untucked' }, 2);
    state.photos[`garment:${id}`] = 'data:image/webp;base64,UklGRg==';
    state.photos[outfitKey(standalone)] = 'data:image/webp;base64,UklGRg==';
    state.ratings['olive-ribbed--blue-jeans'] = 3;
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const preferences = { ...initialPreferences(), outfit: standalone,
      saved: [standalone, { ...standalone, tuck: 'untucked' as const }].map(o => ({ ...o, id: outfitKey(o) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(outfitKey(standalone)).toBe(`${id}--black-cargos`);
    expect(outfitKey({ ...standalone, tuck: 'untucked' })).toBe(`${id}--black-cargos--untucked`);
    expect(outfitKey({ topId: 'white-tee', bottomId: 'black-cargos', layered: true })).toBe('white-tee--black-cargos--reference');
    expect(historicalGarments.map(g => g.id)).toContain('olive-ribbed');
    expect(getGarment('naruto-jacket').id).not.toBe(id);
    expect(state.diary).toEqual([]);
  });

  it('keeps repeated export metadata isolated and reads fresh private ratings and saved choices', () => {
    const key = outfitKey(standalone), privateData = initialLife();
    rateOutfit(privateData, standalone, 2);
    const input = { preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] };
    const first = preferenceExport(input);
    const firstChoice = first.outfitChoices.find(choice => choice.key === key)!;
    expect(firstChoice.personalRating).toBe(2);
    expect(firstChoice.fashionAssessment).not.toBeNull();
    Reflect.set(firstChoice.fashionAssessment!.points, 0, -1);
    firstChoice.template!.masks.bottom = 'invalid-export-mutation.png';
    first.imageCoverage.combinations[0].garmentIds[0] = 'invalid-export-mutation';
    rateOutfit(privateData, standalone, 5);
    input.preferences.saved.push({ ...standalone, id: key });
    const second = preferenceExport(input);
    const secondChoice = second.outfitChoices.find(choice => choice.key === key)!;
    expect(secondChoice.personalRating).toBe(5);
    expect(secondChoice.saved).toBe(true);
    expect(firstChoice.saved).toBe(false);
    expect(secondChoice.fashionAssessment?.points).toEqual(fashionReview(standalone).points);
    expect(secondChoice.template!.masks.bottom).not.toBe('invalid-export-mutation.png');
    expect(second.imageCoverage.combinations[0].garmentIds[0]).not.toBe('invalid-export-mutation');
  });

  it('refuses missing exact assessments rather than borrowing a green shirt or bottom review', () => {
    const compositions = konohaLeafEntries[0].compositions;
    const addition = deepBlackJeansEntries[0].compositions;
    const additionSnapshot = { ...addition };
    const snapshot = { ...compositions };
    for (const key of Object.keys(compositions)) delete compositions[key];
    for (const key of Object.keys(addition).filter(key => key.startsWith(`${id}--`))) delete addition[key];
    try {
      for (const o of looks.filter(outfit => outfit.bottomId !== brownStraightJeansId)) {
        expect(() => fashionReview(o)).toThrow(/exact authored assessment/);
        expect(() => describeOutfit(o)).toThrow(/exact composition assessment/);
      }
      expect(combinationRequest(outfitGarmentIds(standalone), 'https://example.com/', undefined, standalone))
        .toMatchObject({ selection: { status: 'catalogued', matchedOutfitKey: outfitKey(standalone) }, assessment: null });
      expect(() => preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] }))
        .toThrow(/exact composition assessment/);
    } finally { Object.assign(compositions, snapshot); Object.assign(addition, additionSnapshot); }
  });

  it('requires its dedicated registrations before generic pleated or ordinary full-sleeve routing', () => {
    const registrations = registry as Record<string, unknown>;
    for (const recipe of recipes) {
      const bottom = getGarment(recipe.garmentIds.at(-1)!);
      const key = `konoha-leaf-${recipe.garmentIds.length === 3 ? 'shacket' : recipe.hem}-${bottom.model === 'jeans' ? 'jeans' : bottom.model === 'pleated-jogger' ? 'pleated' : 'cargo'}`;
      const saved = registrations[key];
      delete registrations[key];
      try { expect(() => photoTemplateFor(recipe)).toThrow(`No registered Konoha Leaf photographic base: ${key}.`); }
      finally { if (saved !== undefined) registrations[key] = saved; }
    }
  });
});

describe('Konoha Leaf parent completion gates', () => {
  it('preserves all 91 authored assessments and adds unscored Brown retained-panel templates and exports', () => {
    expect(new Set([...Object.keys(konohaLeafEntries[0].compositions),
      ...Object.keys(deepBlackJeansEntries[0].compositions).filter(key => key.startsWith(`${id}--`)
        && ![...laterOuters].some(outer => key.includes(outer)))])).toEqual(
      new Set(looks.filter(outfit => outfit.bottomId !== brownStraightJeansId).map(outfitKey)));
    const families = new Set<string>();
    for (const o of looks) {
      const recipe = boardForOutfit(o)!;
      const template = photoTemplateFor(recipe);
      families.add(template.family);
      expect(template.masks.top).toBeUndefined();
      expect(template.masks.bottom).toBeTruthy();
      expect(Boolean(template.masks.outer)).toBe(Boolean(o.outerId));
      expect(template.fixedPhotograph).not.toBe(true);
      expect(template.limits).toContain('without top recolouring');
      expect(template.limits).toContain('not a worn-fit photograph');
      const review = o.bottomId === brownStraightJeansId ? null : fashionReview(o);
      if (review) {
        expect(review.points).toHaveLength(5);
        review.points.forEach((value, i) => expect(Number.isInteger(value) && value >= 0 && value <= scoreRubric[i].maximum).toBe(true));
        expect(review.scope).toContain('cream/off-white');
        expect(review.basis).not.toContain('pending');
        expect(review.scope).not.toContain('pre-correction snapshot');
      } else expect(fashionReviewIfAvailable(o, false)).toBeNull();
      const request = combinationRequest(outfitGarmentIds(o), 'https://example.com/Valet-de-chambre/', '2026-12-23', o);
      expect(request.selection).toMatchObject({ garmentIds: outfitGarmentIds(o), matchedOutfitKey: outfitKey(o), requestedHem: outfitTuck(o) });
      expect(request.assessment).toEqual(review);
      expect(request.selection.pieces[0].reference.url).toMatch(/outlined\/konoha-leaf-long-sleeve\.webp\?v=[a-f0-9]{12}$/);
    }
    expect(families.size).toBe(9);
    expect(looks.some(o => describeOutfit(o).status === 'recommended')).toBe(true);
    expect(recommendations().some(o => o.topId === id)).toBe(false);
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] });
    const choices = handoff.outfitChoices.filter(c => c.outfit.topId === id && !laterOuters.has(c.outfit.outerId ?? ''));
    expect(choices).toHaveLength(98);
    expect(new Set(choices.map(c => c.key))).toEqual(new Set(looks.map(outfitKey)));
    expect(choices.every(c => c.template?.masks.top === undefined && c.template?.masks.bottom)).toBe(true);
  });
});
