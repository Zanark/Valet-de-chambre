import { describe, expect, it } from 'vitest';
import { describeOutfit, hasOutfitArtwork, outfitCombinations, outfitCoverImage, outfitEditorialTitle, outfitGarmentIds, outfitImage, outfitKey, outfitLabel, outfitMode, outfitOuter, outfitTuck, outfitUsesReference, ownedCombinations, randomRecommendation, recommendations, reviewedTrouser, shortSleeveReference, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts, halfSleeveColours, trouserColours, trouserKind } from '../src/fashion';
import { combinationRequest, matchCollection, ownedPieces } from '../src/collection-builder';
import { fashionReview, scoreBadge, scoreBreakdown, scoreRubric } from '../src/fashion-score';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';

describe('trouser type and exact colour', () => {
  it('keeps deep charcoal independent of black cargos in private ratings and saved preferences', () => {
    const black = { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' as const };
    const charcoal = fashionOutfit(fashionDirections[1].variants[0], true, 'charcoal', 'deep-charcoal-cargos');
    const state = initialLife();
    rateOutfit(state, black, 1);
    rateOutfit(state, charcoal, 5);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(state.ratings[outfitKey(black)]).toBe(1);
    expect(state.ratings[outfitKey(charcoal)]).toBe(5);
    const preferences = { ...initialPreferences(), outfit: charcoal, saved: [black, charcoal].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
  });
  it('keeps style families stable and varies colours only inside their construction type', () => {
    expect(trouserColours('cargo').map(g => g.id)).toEqual(['black-cargos', 'deep-charcoal-cargos', 'olive-cargos']);
    expect(trouserColours('jeans').map(g => g.id)).toEqual(['blue-jeans', 'light-grey-jeans']);
    expect(fashionDirections).toHaveLength(4);
    expect(fashionDirections.flatMap(style => style.variants)).toHaveLength(8);
    const cargo = fashionDirections[0].variants[0], denim = fashionDirections[0].variants[1];
    expect(fashionOutfit(cargo, false, 'charcoal', 'olive-cargos').bottomId).toBe('olive-cargos');
    expect(fashionOutfit(denim, false, 'cloud-white', 'light-grey-jeans')).toMatchObject({
      bottomId: 'light-grey-jeans', shortSleeveColor: 'cloud-white', layered: true,
    });
    expect(() => fashionOutfit(cargo, false, 'charcoal', 'light-grey-jeans')).toThrow('cargo or denim type');
    expect(() => trouserKind('white-tee')).toThrow();
  });
  it('keeps new colours valid but pending rather than inheriting another colour’s image, score or eligibility', () => {
    for (const bottomId of ['olive-cargos', 'light-grey-jeans', 'deep-charcoal-cargos']) {
      const look = { topId: 'charcoal-half-sleeve', bottomId, tuck: 'untucked' as const };
      expect(validOutfit(look)).toBe(true);
      expect(outfitCombinations().some(item => outfitKey(item) === outfitKey(look))).toBe(true);
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      expect(() => fashionReview(look)).toThrow('exact trouser colour');
      expect(scoreBadge(look)).toContain('data-score-basis="pending"');
      expect(matchCollection(ownedPieces(look))).toBeUndefined();
      expect(recommendations().some(item => item.bottomId === bottomId)).toBe(false);
      const request = combinationRequest(ownedPieces(look), 'https://example.com/Valet-de-chambre/', '2030-01-01T00:00:00Z', look);
      expect(request.selection.requestedHem).toBe('untucked');
      expect(request.selection.pieces[1].reference.repositoryPath).toBe(`public/editorial/${bottomId}.svg`);
      expect(request.selection.pieces[1].reference.url).toBe(`https://example.com/Valet-de-chambre/editorial/${bottomId}.svg`);
      expect(request.assessment).toBeNull();
    }
    expect(hasOutfitArtwork(fashionOutfit(fashionDirections[0].variants[1], false, 'cloud-white'))).toBe(true);
    expect(todayPickCandidates(initialLife()).every(hasOutfitArtwork)).toBe(true);
  });
  it('round-trips exact pending-colour ratings and tool records without copying reviewed assessments', () => {
    const look = { topId: 'lilac-tee', bottomId: 'light-grey-jeans', layered: true, shortSleeveColor: 'cloud-white' as const };
    const old = { ...look, bottomId: 'blue-jeans' }, state = initialLife();
    state.plans.push({ ...look, date: '2030-01-01', note: '' });
    rateOutfit(state, old, 2);
    rateOutfit(state, look, 4);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(state.ratings[outfitKey(old)]).toBe(2);
    const preferences = { ...initialPreferences(), outfit: look };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.find(item => item.key === outfitKey(look))).toMatchObject({
      artworkAvailable: false, fashionAssessment: null, personalRating: 4,
    });
  });
});

describe('consolidated oversized half sleeves', () => {
  it('uses the same two type cards for every owned shirt colour without changing exact keys, art or hems', () => {
    const family = fashionDirections.find(style => style.id === 'oversized-half-sleeve')!;
    expect(family.variants).toHaveLength(2);
    const identities = new Set<string>();
    for (const shirt of halfSleeveColours()) for (const variant of family.variants) for (const untucked of [false, true]) {
      const look = fashionOutfit(variant, untucked, 'charcoal', variant.outfit.bottomId, shirt.id);
      expect(validOutfit(look)).toBe(true);
      expect(outfitKey(look)).toBe(`${shirt.id}--${variant.outfit.bottomId}${untucked ? '' : '--tucked'}`);
      expect(outfitImage(look)).toBe(`combinations/editorial/${shirt.id}--${variant.outfit.bottomId}--${untucked ? 'untucked' : 'tucked'}`);
      expect(hasOutfitArtwork(look)).toBe(true);
      identities.add(outfitKey(look));
    }
    expect(identities.size).toBe(12);
    const cargo = family.variants[0];
    expect(fashionOutfit(cargo, true, 'charcoal', 'olive-cargos', 'white-half-sleeve')).toEqual({
      topId: 'white-half-sleeve', bottomId: 'olive-cargos',
    });
    expect(() => fashionOutfit(cargo, true, 'charcoal', 'black-cargos', 'reference-short-tee')).toThrow('sleeve type');
    expect(() => fashionOutfit(cargo, true, 'charcoal', 'black-cargos', 'white-tee')).toThrow('sleeve type');
    expect(() => fashionOutfit(fashionDirections[1].variants[0], true, 'charcoal', 'black-cargos', 'white-half-sleeve')).toThrow('sleeve type');
  });
});

describe('style-first clothing options', () => {
  it('keeps ribbed with regular full sleeves, preserves the Henley exception and resolves exact shirt, trouser colour and hem', () => {
    const full = fashionDirections.find(style => style.id === 'minimal')!;
    const henley = fashionDirections.find(style => style.id === 'texture')!;
    expect(fashionShirts(full).map(garment => garment.id)).toEqual(wardrobe.filter(garment => garment.model === 'long-sleeve' && garment.neckline !== 'henley').map(garment => garment.id));
    expect(fashionShirts(henley).map(garment => garment.id)).toEqual(['brown-waffle']);
    const keys = new Set<string>();
    for (const style of [full, henley]) for (const shirt of fashionShirts(style)) for (const variant of style.variants) {
      for (const bottom of trouserColours(trouserKind(variant.outfit.bottomId))) for (const untucked of [false, true]) {
        const look = fashionOutfit(variant, untucked, 'charcoal', bottom.id, shirt.id);
        expect(validOutfit(look)).toBe(true);
        expect(outfitKey(look)).toBe(`${shirt.id}--${bottom.id}${untucked ? '--untucked' : ''}`);
        keys.add(outfitKey(look));
      }
    }
    expect(keys.size).toBe(70);
    expect(() => fashionOutfit(full.variants[0], true, 'charcoal', 'black-cargos', 'brown-waffle')).toThrow('neckline');
    const ribbed = fashionOutfit(full.variants[0], true, 'charcoal', 'black-cargos', 'grey-ribbed');
    expect(outfitImage(ribbed)).toBe('combinations/editorial/grey-ribbed--black-cargos--untucked');
    const state = initialLife();
    rateOutfit(state, ribbed, 2);
    expect(validateLife(JSON.parse(JSON.stringify(state)))?.ratings[outfitKey(ribbed)]).toBe(2);
    const layer = fashionDirections[0].variants[1];
    expect(fashionOutfit(layer, false, 'charcoal', 'blue-jeans', 'grey-ribbed').topId).toBe('grey-ribbed');
    expect(fashionOutfit(layer, false, 'light-olive', 'blue-jeans', 'grey-ribbed').topId).toBe('white-tee');
    expect(fashionOutfit(layer, false, 'cloud-white', 'blue-jeans', 'grey-ribbed').topId).toBe('lilac-tee');
  });
});

describe('preference handoff', () => {
  it('keeps exact shared-image identities, personal ratings, saves and wear favourites separate from authored scores', () => {
    const preferences = initialPreferences(), privateData = initialLife();
    const unknown = { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true };
    const charcoal = { ...unknown, shortSleeveColor: 'charcoal' as const };
    preferences.outfit = unknown;
    preferences.saved = [{ ...charcoal, id: outfitKey(charcoal) }];
    privateData.ratings = { [outfitKey(unknown)]: 1, [outfitKey(charcoal)]: 5 };
    privateData.diary = [{ ...unknown, id: 'wear-1', date: '2026-01-03', occasion: 'Fixture', note: 'Private fixture', verdict: 'again', favorite: true }];
    privateData.blocked = [outfitKey(unknown)];
    const session = { search: 'grey', tool: { brief: 'Unsubmitted fixture' } };
    const before = structuredClone({ preferences, privateData, session });
    const result = preferenceExport({ preferences, privateData, session, storageWarnings: ['Visit-only fixture'] });
    expect(result.preferences).toEqual(preferences);
    expect(result.privateTools).toEqual(privateData);
    expect(result.session).toEqual(session);
    expect(result.storageWarnings).toEqual(['Visit-only fixture']);
    const a = result.outfitChoices.find(outfit => outfit.key === outfitKey(unknown))!;
    const b = result.outfitChoices.find(outfit => outfit.key === outfitKey(charcoal))!;
    expect(a).toMatchObject({ personalRating: 1, saved: false, blocked: true, favoriteWearEntryIds: ['wear-1'] });
    expect(b).toMatchObject({ personalRating: 5, saved: true, blocked: false, favoriteWearEntryIds: [] });
    expect(a.fashionAssessment).toEqual(fashionReview(unknown));
    expect(b.fashionAssessment).toEqual(fashionReview(charcoal));
    expect(a.recommendation.rank).toBe(describeOutfit(unknown).score);
    expect(result.outfitChoices).toHaveLength(outfitCombinations().length);
    result.preferences.saved.length = 0;
    result.privateTools.ratings[outfitKey(unknown)] = 3;
    expect({ preferences, privateData, session }).toEqual(before);
  });
  it('omits photo bytes by default, includes them only on request, and retains private state and omission identities without mutation', () => {
    const privateData = initialLife();
    privateData.photos = { reference: 'data:image/jpeg;base64,AAAA' };
    privateData.referenceColors = ['#abcdef'];
    const input = { preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] };
    const without = preferenceExport(input), withPhotos = preferenceExport(input, true);
    expect(without.privateTools.photos).toEqual({});
    expect(without.privacy.omittedPhotoKeys).toEqual(['reference']);
    expect(without.privateTools.referenceColors).toEqual(['#abcdef']);
    expect(withPhotos.privateTools.photos).toEqual(privateData.photos);
    expect(withPhotos.privacy.omittedPhotoKeys).toEqual([]);
    expect(privateData.photos.reference).toBe('data:image/jpeg;base64,AAAA');
    expect(() => preferenceExport({ ...input, privateData: { ...privateData, ratings: { wrong: 5 } } })).toThrow('invalid');
  });
});

describe('owned inventory and pairings', () => {
  it.each(['charcoal-half-sleeve', 'olive-half-sleeve'])('keeps %s standalone identities separate from historical short references', id => {
    const garment = wardrobe.find(g => g.id === id)!;
    expect(garment).toMatchObject({ category: 'top', family: id === 'charcoal-half-sleeve' ? 'charcoal' : 'olive', model: 'short-sleeve', texture: 'waffle', size: null });
    expect(garment.detail).toContain('Crossed V stitching');
    for (const bottomId of ['blue-jeans', 'black-cargos']) {
      const owned = { topId: garment.id, bottomId }, reference = { topId: shortSleeveReference.id, bottomId };
      expect(validOutfit(owned)).toBe(true);
      expect(outfitMode(owned)).toBe('short');
      expect(outfitKey(owned)).toBe(`${id}--${bottomId}`);
      expect(outfitImage(owned)).toBe(`combinations/editorial/${id}--${bottomId}--untucked`);
      expect(outfitUsesReference(owned)).toBe(false);
      expect(outfitUsesReference(reference)).toBe(true);
      expect(outfitKey(owned)).not.toBe(outfitKey(reference));
      expect(outfitCombinations().filter(o => o.topId === garment.id && o.bottomId === bottomId)).toEqual([
        owned, { ...owned, tuck: 'tucked' },
      ]);
      expect(describeOutfit(owned).status).not.toBe('unconfirmed');
      expect(describeOutfit(reference).status).toBe('unconfirmed');
      for (const unsupported of [{ layered: true }, { shortSleeveColor: 'charcoal' }, { tuck: 'half-tucked' }]) {
        expect(validOutfit({ ...owned, ...unsupported })).toBe(false);
      }
    }
    expect(ownedCombinations()).toHaveLength(50);
  });
  it('preserves the original owned-short free hem and adds a real, independent tucked composition for each bottom', () => {
    const looks = ['black-cargos', 'blue-jeans'].flatMap(bottomId => {
      const base = { topId: 'charcoal-half-sleeve', bottomId };
      const tucked = { ...base, tuck: 'tucked' as const };
      const explicitFree = { ...base, tuck: 'untucked' as const };
      expect([base, tucked, explicitFree].every(validOutfit)).toBe(true);
      expect([base, tucked, explicitFree].map(outfitTuck)).toEqual(['untucked', 'tucked', 'untucked']);
      expect(outfitKey(explicitFree)).toBe(outfitKey(base));
      expect(outfitImage(explicitFree)).toBe(outfitImage(base));
      expect(fashionReview(explicitFree)).toEqual(fashionReview(base));
      expect(outfitKey(tucked)).toBe(`${outfitKey(base)}--tucked`);
      expect(outfitImage(tucked)).toBe(`combinations/editorial/charcoal-half-sleeve--${bottomId}--tucked`);
      expect(fashionReview(base).note).toContain('untucked hem');
      expect(fashionReview(tucked).note).toContain('waistband');
      expect(fashionReview(tucked).scope).toContain('half sleeve tucked');
      expect(describeOutfit(tucked)).toMatchObject({ status: 'held', score: 0 });
      const image = (look: typeof base) => readFileSync(new URL(`../public/editorial/${outfitImage(look)}.webp`, import.meta.url));
      expect(image(tucked).equals(image(base))).toBe(false);
      return [base, tucked];
    });
    expect(new Set(looks.map(outfitKey)).size).toBe(4);
    const preferences = { ...initialPreferences(), outfit: looks[1], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    looks.forEach((look, i) => rateOutfit(state, look, i + 1));
    state.boards = [{ ...looks[1], id: 'tucked-short', name: 'Tucked short', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...looks[3], date: '2030-01-01', note: '' }];
    state.diary = [{ ...looks[1], id: 'tucked-wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    looks.forEach((look, i) => expect(exported.outfitChoices.find(o => o.key === outfitKey(look))).toMatchObject({
      saved: true, personalRating: i + 1, outfit: look, fashionAssessment: { reference: false },
    }));
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos' })).toBe('tucked');
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' })).toBe('untucked');
    expect(outfitTuck({ topId: shortSleeveReference.id, bottomId: 'black-cargos' })).toBeNull();
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos', layered: true })).toBeNull();
    expect(outfitTuck({ topId: 'olive-ribbed', bottomId: 'black-cargos' })).toBeNull();
    expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
    expect(validOutfit({ topId: shortSleeveReference.id, bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
  });
  it('keeps owned room photographs and historical reference saves, private ratings and handoff records independent', () => {
    const owned = { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' };
    const reference = { topId: shortSleeveReference.id, bottomId: owned.bottomId, layered: false };
    const oldColoured = { topId: shortSleeveReference.id, bottomId: owned.bottomId, shortSleeveColor: 'charcoal' as const };
    const looks = [owned, reference, oldColoured];
    expect(new Set(looks.map(outfitImage)).size).toBe(2);
    expect(outfitImage(reference)).toBe('combinations/short/charcoal--blue-jeans');
    expect(outfitImage(oldColoured)).toBe(outfitImage(reference));
    expect(new Set(looks.map(outfitKey)).size).toBe(3);
    const preferences = { ...initialPreferences(), outfit: owned, saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    looks.forEach((look, i) => rateOutfit(state, look, i + 1));
    state.boards = [{ ...owned, id: 'half-board', name: 'Owned half sleeve', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...owned, date: '2030-01-01', note: '' }];
    state.diary = [{ ...owned, id: 'half-wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    looks.forEach((look, i) => expect(exported.outfitChoices.find(o => o.key === outfitKey(look))).toMatchObject({
      saved: true, personalRating: i + 1, fashionAssessment: { reference: i !== 0 },
    }));
    expect(exported.outfitChoices.find(o => o.key === outfitKey(owned))!.favoriteWearEntryIds).toEqual(['half-wear']);
    expect(exported.outfitChoices.find(o => o.key === outfitKey(reference))!.favoriteWearEntryIds).toEqual([]);
  });
  it('keeps untucked composition, image, scores and private identities distinct through persistence and export', () => {
    const tucked = { topId: 'brown-waffle', bottomId: 'blue-jeans' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    expect(validOutfit(untucked)).toBe(true);
    expect(outfitKey(tucked)).toBe('brown-waffle--blue-jeans');
    expect(outfitKey(untucked)).toBe('brown-waffle--blue-jeans--untucked');
    expect(outfitImage(untucked)).toBe('combinations/editorial/brown-waffle--blue-jeans--untucked');
    expect(fashionReview(untucked).note).toContain('hem worn out');
    expect(fashionReview(tucked).note).not.toContain('hem worn out');
    for (const invalid of [{ ...untucked, layered: true }, { ...untucked, shortSleeveColor: 'white' },
      { ...untucked, topId: shortSleeveReference.id }, { ...untucked, tuck: 'tucked' }, { ...untucked, topId: 'olive-ribbed' }]) {
      expect(validOutfit(invalid)).toBe(false);
    }
    const preferences = { ...initialPreferences(), outfit: untucked,
      saved: [tucked, untucked].map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    rateOutfit(state, tucked, 1); rateOutfit(state, untucked, 5);
    state.boards = [{ ...untucked, id: 'untucked', name: 'Fixture', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...untucked, date: '2030-01-01', note: '' }];
    state.diary = [{ ...untucked, id: 'wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    expect(exported.outfitChoices.find(o => o.key === outfitKey(untucked))).toMatchObject({
      outfit: untucked, saved: true, personalRating: 5, favoriteWearEntryIds: ['wear'],
    });
    expect(exported.outfitChoices.find(o => o.key === outfitKey(tucked))).toMatchObject({ personalRating: 1 });
  });
  it('withdraws inferred green ownership without destroying historical keys or personal records', () => {
    const old = { topId: 'olive-ribbed', bottomId: 'black-cargos' };
    expect(wardrobe.some(g => g.id === old.topId || (g.family === 'olive' && g.model === 'long-sleeve'))).toBe(false);
    expect(recommendations().some(o => o.topId === old.topId)).toBe(false);
    expect(fashionDirections.flatMap(d => d.variants).some(v => v.outfit.topId === old.topId)).toBe(false);
    expect(validOutfit(old)).toBe(true);
    expect(describeOutfit(old)).toMatchObject({ status: 'unconfirmed', score: 0 });
    expect(fashionReview(old)).toMatchObject({ reference: true, basis: 'Historical reference / ownership withdrawn' });
    const preferences = { ...initialPreferences(), outfit: old, saved: [{ ...old, id: outfitKey(old) }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const state = initialLife();
    state.laundry = ['olive-ribbed'];
    rateOutfit(state, old, 4);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it('retains the original five L tops without inventing sizes or extra styling inventory', () => {
    expect(wardrobe).toHaveLength(15);
    expect(wardrobe.filter((g) => g.category === 'top')).toHaveLength(10);
    expect(wardrobe.filter((g) => g.model === 'long-sleeve')).toHaveLength(7);
    expect(wardrobe.filter((g) => g.model === 'short-sleeve')).toHaveLength(3);
    expect(wardrobe.filter((g) => g.category === 'top' && !g.texture).every((g) => g.size === 'L')).toBe(true);
    expect(wardrobe.filter((g) => g.texture).every((g) => g.size === null)).toBe(true);
    expect(wardrobe.filter((g) => g.category === 'bottom')).toHaveLength(5);
    expect(wardrobe.filter((g) => g.category === 'bottom').every((g) => g.size === null)).toBe(true);
  });
  it('recommends only reviewed pairs with an explicit colour principle and focal point', () => {
    const looks = recommendations();
    expect(looks).toHaveLength(10);
    expect(new Set(looks.map(outfitKey)).size).toBe(10);
    expect(looks.every(validOutfit)).toBe(true);
    expect(looks.every(l => l.status === 'recommended' && l.principle && l.focalPoint)).toBe(true);
    expect(looks[0].topId).toBe('red-tee');
    expect(describeOutfit({ topId: 'sand-tee', bottomId: 'black-cargos' }).reason).toContain('Black grounds');
  });
  it('withholds the rejected charcoal direction and manual owned layers without invalidating history', () => {
    const looks = recommendations().map(outfitKey);
    for (const outfit of ownedCombinations()) {
      const review = describeOutfit(outfit);
      expect(looks.includes(outfitKey(outfit))).toBe(review.status === 'recommended');
    }
    expect(recommendations('all', { category: 'top', id: 'charcoal-tee' })).toEqual([]);
    const rejected = { topId: 'charcoal-tee', bottomId: 'blue-jeans', layered: true };
    expect(validOutfit(rejected)).toBe(true);
    expect(describeOutfit(rejected)).toMatchObject({ status: 'held', score: 0 });
    expect(describeOutfit({ ...rejected, shortSleeveColor: 'white' })).toMatchObject({ status: 'unconfirmed', score: 0 });
    expect(describeOutfit({ ...rejected, layered: false }).status).toBe('held');
    const variants = fashionDirections.flatMap(direction => direction.variants);
    expect(variants.filter(v => outfitMode(v.outfit) === 'long').every(v => describeOutfit(v.outfit).status === 'recommended')).toBe(true);
    expect(fashionDirections[0].variants.every(v => outfitMode(v.outfit) === 'layered' && !v.outfit.shortSleeveColor)).toBe(true);
  });
  it('groups trouser swaps in one style family while preserving both exact outfit identities', () => {
    for (const [topId, mode] of [['white-tee', 'layered'], ['white-tee', 'long'], ['brown-waffle', 'long'], ['charcoal-half-sleeve', 'short']]) {
      const families = fashionDirections.filter(direction => direction.variants.some(variant =>
        fashionShirts(direction).some(shirt => shirt.id === topId) && outfitMode(variant.outfit) === mode));
      expect(families).toHaveLength(1);
      const outfits = families[0].variants.map(variant => variant.outfit);
      expect(new Set(outfits.map(outfit => outfit.bottomId))).toEqual(new Set(['black-cargos', 'blue-jeans']));
      expect(new Set(outfits.map(outfitKey)).size).toBe(outfits.length);
      expect(outfits.every(validOutfit)).toBe(true);
    }
    expect(fashionDirections.map(d => d.name)).toEqual(['Skater fashion', 'Full-sleeve casual', 'Henley casual', 'Oversized Half Sleeve']);
    expect(fashionShirts(fashionDirections[1]).some(shirt => shirt.id === 'grey-ribbed')).toBe(true);
    expect(fashionShirts(fashionDirections[2]).some(shirt => shirt.id === 'brown-waffle')).toBe(true);
  });
  it('uses one gallery card per composition without merging tucked and untucked identities', () => {
    const variants = fashionDirections.flatMap(style => style.variants);
    expect(variants).toHaveLength(8);
    const identities = new Set<string>();
    for (const variant of variants) {
      const tucked = fashionOutfit(variant, false), untucked = fashionOutfit(variant, true);
      expect(validOutfit(tucked) && validOutfit(untucked)).toBe(true);
      expect(variant.outfit.tuck).toBeUndefined();
      if (outfitMode(variant.outfit) === 'layered') expect(untucked).toEqual(tucked);
      else if (outfitMode(variant.outfit) === 'short') {
        expect(untucked).toEqual(variant.outfit);
        expect(outfitKey(tucked)).toBe(`${outfitKey(variant.outfit)}--tucked`);
        expect([tucked, untucked].map(outfitTuck)).toEqual(['tucked', 'untucked']);
        expect(outfitImage(untucked)).not.toBe(outfitImage(tucked));
      }
      else {
        expect(outfitKey(untucked)).toBe(`${outfitKey(tucked)}--untucked`);
        expect(outfitImage(untucked)).not.toBe(outfitImage(tucked));
      }
      identities.add(outfitKey(tucked)); identities.add(outfitKey(untucked));
    }
    expect(identities.size).toBe(14);
  });
  it('respects top locks and mood filters including an empty intersection', () => {
    expect(recommendations('all', { category: 'top', id: 'red-tee' })).toHaveLength(2);
    expect(recommendations('minimal', { category: 'top', id: 'red-tee' })).toEqual([]);
    expect(recommendations('statement').every((g) => g.mood === 'statement')).toBe(true);
    expect(recommendations('minimal', { category: 'top', id: 'grey-ribbed' }).map(g => g.bottomId)).toEqual(['black-cargos']);
  });
  it('randomizes reviewed bases and held owned layers without repeating the preceding outfit', () => {
    const all = Array.from({ length: 20 }, (_, i) => randomRecommendation(undefined, () => (i + .5) / 20));
    expect(new Set(all.map(outfitKey)).size).toBe(20);
    expect(all.filter(look => outfitMode(look) === 'long')).toHaveLength(10);
    expect(all.filter(look => outfitMode(look) === 'layered')).toHaveLength(10);
    for (const look of all) {
      expect(validOutfit(look)).toBe(true);
      expect(look.shortSleeveColor).toBeUndefined();
      expect(describeOutfit({ topId: look.topId, bottomId: look.bottomId }).status).toBe('recommended');
      expect(look.status).toBe(look.layered ? 'held' : 'recommended');
      for (const draw of [0, .5, .99999]) expect(outfitKey(randomRecommendation(look, () => draw))).not.toBe(outfitKey(look));
    }
  });
  it('rejects unknown garments and category-swapped combinations', () => {
    expect(validOutfit({ topId: 'blue-jeans', bottomId: 'white-tee' })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', bottomId: 'missing' })).toBe(false);
    expect(() => describeOutfit({ topId: 'missing', bottomId: 'blue-jeans' })).toThrow();
  });
  it('distinguishes single tops and independent outer colours without expanding owned recommendations', () => {
    const single = { topId: 'grey-ribbed', bottomId: 'black-cargos' };
    const layered = { ...single, shortSleeveColor: 'white' as const };
    const short = { ...layered, topId: shortSleeveReference.id };
    expect([single, layered, short].map(outfitMode)).toEqual(['long', 'layered', 'short']);
    expect(new Set([single, layered, short, { ...layered, shortSleeveColor: 'red' as const }].map(outfitKey)).size).toBe(4);
    expect(describeOutfit(layered).reason).toContain('Two explicitly selected tops');
    expect(describeOutfit(short).reason).toContain('bare forearms');
    expect(validOutfit({ ...single, shortSleeveColor: 'unowned-blue' })).toBe(false);
    expect(recommendations().every(look => outfitMode(look) === 'long')).toBe(true);
    expect(wardrobe).toHaveLength(15);
  });
  it('maps historical charcoal layer aliases to the confirmed outer without merging their private keys', () => {
    const single = { topId: 'grey-ribbed', bottomId: 'black-cargos' };
    const reference = { ...single, layered: true as const };
    const legacy = { ...single, shortSleeveColor: 'charcoal' as const };
    expect(outfitMode(reference)).toBe('layered');
    expect(validOutfit(reference)).toBe(true);
    expect(new Set([single, reference, legacy].map(outfitKey)).size).toBe(3);
    expect(outfitImage(reference)).toBe(outfitImage(legacy));
    expect(describeOutfit(reference).reason).toContain('three owned pieces');
    expect(outfitOuter(reference)?.id).toBe('charcoal-half-sleeve');
    expect(outfitGarmentIds(reference)).toEqual(['grey-ribbed', 'charcoal-half-sleeve', 'black-cargos']);
    expect(outfitUsesReference(reference)).toBe(false);
    expect(validOutfit({ ...reference, topId: shortSleeveReference.id })).toBe(false);
    const state = { ...initialPreferences(), outfit: reference, saved: [reference, legacy].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
  });
  it.each(['white', 'sand', 'lilac', 'red', 'brown', 'olive', 'grey'] as const)('retains the historical %s outer as reference art, not owned inventory', shortSleeveColor => {
    const outfit = { topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor };
    expect(validOutfit(outfit)).toBe(true);
    expect(outfitUsesReference(outfit)).toBe(true);
    expect(outfitOuter(outfit)).toBeUndefined();
    expect(outfitGarmentIds(outfit)).toEqual(['white-tee', 'reference-short-tee', 'black-cargos']);
    expect(outfitKey(outfit)).toBe(`white-tee--black-cargos--${shortSleeveColor}`);
    expect(outfitImage(outfit)).toBe(`combinations/layered/white-tee--black-cargos--${shortSleeveColor}`);
    expect(fashionReview(outfit).reference).toBe(true);
  });
  it('keeps new colour-unknown short-only saves distinct from both historical charcoal forms', () => {
    const single = { topId: shortSleeveReference.id, bottomId: 'black-cargos', layered: false };
    const oldImplicit = { topId: single.topId, bottomId: single.bottomId };
    const oldColoured = { ...oldImplicit, shortSleeveColor: 'charcoal' as const };
    expect(validOutfit(single)).toBe(true);
    expect(outfitMode(single)).toBe('short');
    expect(outfitKey(single)).not.toBe(outfitKey(oldImplicit));
    expect(outfitKey(single)).not.toBe(outfitKey(oldColoured));
    expect(outfitImage(single)).toBe(outfitImage(oldColoured));
    const state = { ...initialPreferences(), outfit: single,
      saved: [single, oldColoured].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
    expect(validOutfit({ topId: 'grey-ribbed', bottomId: single.bottomId, layered: false, shortSleeveColor: 'white' })).toBe(false);
  });
  it('retains historical receipts and overlays actual clean/cover replacements without falsifying old hashes', () => {
    const directory = new URL('../public/editorial/combinations/', import.meta.url);
    const manifest = JSON.parse(readFileSync(new URL('manifest.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
    };
    const rooms = JSON.parse(readFileSync(new URL('sources/editorial-scenes.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
      batches: Record<string, { path: string; sha256: string }>;
    };
    const covers = JSON.parse(readFileSync(new URL('sources/editorial-covers.json', directory), 'utf8')) as {
      casting: { path: string; sha256: string };
      framing: { path: string; sha256: string };
      batches: Record<string, { cast: string; sources: Record<string, { path: string; sha256: string; size: number[] }>;
        outputs: { path: string; sha256: string; edition: string; title: string; cell: number;
          crop: number[]; contentBox: number[] }[] }>;
    };
    const framing = JSON.parse(readFileSync(new URL(covers.framing.path, directory), 'utf8')) as {
      batches: Record<string, Record<string, { sha256: string; size: number[]; boxes: number[][] }>>;
    };
    const revisions = JSON.parse(readFileSync(new URL('../src/editorial-image-revisions.json', import.meta.url), 'utf8')) as Record<string, string>;
    const editions = Object.values(covers.batches).flatMap(batch => batch.outputs);
    const replacements = new Map(editions.filter(output => output.edition === 'clean').map(output => [output.path, output]));
    const current = new Map(rooms.outputs.map(output => [output.path, output]));
    replacements.forEach((output, path) => current.set(path, output));
    const combinations = outfitCombinations();
    expect(new Set(combinations.map(outfitKey)).size).toBe(517);
    expect(manifest.outputs).toHaveLength(178);
    expect(rooms.outputs).toHaveLength(52);
    expect(Object.keys(rooms.batches)).toHaveLength(13);
    const paths = (reference: boolean) => [...new Set(combinations.filter(o => hasOutfitArtwork(o) && outfitUsesReference(o) === reference)
      .map(o => `${outfitImage(o).replace('combinations/', '')}.webp`))].sort();
    expect([...current.keys()].sort()).toEqual(paths(false));
    expect(current.size).toBe(57);
    expect(editions).toHaveLength(114);
    expect(Object.keys(covers.batches)).toHaveLength(15);
    expect(new Set(Object.values(covers.batches).map(batch => batch.cast))).toEqual(new Set(['single-top', 'henley', 'skater', 'half-sleeve']));
    for (const path of paths(true)) expect(manifest.outputs.some(output => output.path === path)).toBe(true);
    for (const output of [covers.casting, covers.framing, ...manifest.outputs, ...current.values(), ...editions,
      ...Object.values(rooms.batches), ...Object.values(covers.batches).flatMap(batch => Object.values(batch.sources))]) {
      expect(createHash('sha256').update(readFileSync(new URL(output.path, directory))).digest('hex')).toBe(output.sha256);
    }
    for (const [name, batch] of Object.entries(covers.batches)) {
      for (const output of batch.outputs) {
        const layout = framing.batches[name][output.edition];
        expect(layout.sha256).toBe(batch.sources[output.edition].sha256);
        expect(layout.size).toEqual(batch.sources[output.edition].size);
        expect(output.crop).toEqual(layout.boxes[output.cell]);
        const [left, top, right, bottom] = output.crop;
        const [x, y, endX, endY] = output.contentBox;
        expect((endX - x) / (endY - y)).toBeCloseTo((right - left) / (bottom - top), 2);
        expect(revisions[`combinations/${output.path.slice(0, -5)}`]).toBe(output.sha256.slice(0, 12));
      }
    }
    for (const name of ['charcoal-tee', 'lilac-tee']) {
      for (const layout of Object.values(framing.batches[name])) {
        expect(layout.boxes[0][3]).toBeLessThan(718);
        expect(layout.boxes[2][1]).toBeGreaterThan(719);
      }
    }
    for (const look of combinations) {
      const clean = `${outfitImage(look).replace('combinations/', '')}.webp`;
      const published = replacements.get(clean);
      if (!published) expect(outfitCoverImage(look)).toBe(outfitImage(look));
      else {
        expect(outfitCoverImage(look)).toBe(outfitImage(look).replace('/editorial/', '/covers/'));
        expect(outfitEditorialTitle(look)).toBe(published.title);
        const cover = editions.find(output => output.path === clean.replace('editorial/', 'covers/'))!;
        expect(cover.title).toBe(published.title);
        expect(cover.sha256).not.toBe(published.sha256);
      }
    }
  });
  it('adds only the owned white waffle and exact lilac/denim layer, leaving historical white reference keys alone', () => {
    const layer = { topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' as const };
    expect(validOutfit(layer)).toBe(true);
    expect(outfitGarmentIds(layer)).toEqual(['lilac-tee', 'white-half-sleeve', 'blue-jeans']);
    expect(outfitOuter(layer)?.texture).toBe('waffle');
    expect(outfitUsesReference(layer)).toBe(false);
    for (const change of [{ topId: 'white-tee' }, { bottomId: 'black-cargos' }, { layered: false }]) {
      expect(validOutfit({ ...layer, ...change })).toBe(false);
    }
    const historical = { ...layer, shortSleeveColor: 'white' as const };
    expect(outfitUsesReference(historical)).toBe(true);
    expect(outfitKey(historical)).not.toBe(outfitKey(layer));
    expect(outfitImage(historical)).not.toBe(outfitImage(layer));
    expect(fashionOutfit(fashionDirections[0].variants[1], false, 'cloud-white')).toEqual(layer);
    expect(fashionOutfit(fashionDirections[0].variants[0], false, 'cloud-white')).toEqual(fashionDirections[0].variants[0].outfit);
    const state = initialLife();
    rateOutfit(state, historical, 1); rateOutfit(state, layer, 5);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    for (const garment of wardrobe.filter(item => item.model === 'short-sleeve')) {
      expect(garment.texture).toBe('waffle');
    }
    const white = wardrobe.find(item => item.id === 'white-half-sleeve')!;
    expect(white.size).toBeNull();
    expect(outfitCombinations().filter(look => look.topId === white.id)).toHaveLength(10);
  });
});

describe('Copilot-authored fashion reviews', () => {
  it('maps only the white-inner light-olive layer to the owned olive half sleeve, retaining darker references', () => {
    for (const variant of fashionDirections[0].variants) {
      const olive = fashionOutfit(variant, false, 'light-olive');
      expect(validOutfit(olive)).toBe(true);
      expect(outfitUsesReference(olive)).toBe(false);
      expect(outfitKey(olive)).not.toBe(outfitKey(variant.outfit));
      expect(outfitImage(olive)).toContain('--light-olive');
      expect(outfitLabel(olive)).toContain('Olive oversized half sleeve');
      expect(outfitGarmentIds(olive)).toEqual(['white-tee', 'olive-half-sleeve', olive.bottomId]);
      expect(outfitOuter(olive)?.id).toBe('olive-half-sleeve');
      expect(fashionReview(olive)).toMatchObject({ reference: false });
      expect(fashionReview(olive).note).toMatch(/olive/i);
      expect(validOutfit({ ...olive, topId: 'grey-ribbed' })).toBe(false);
      expect(validOutfit({ ...olive, layered: false })).toBe(false);
    }
    const historic = { topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor: 'olive' as const };
    expect(outfitUsesReference(historic)).toBe(true);
    expect(outfitOuter(historic)).toBeUndefined();
    expect(outfitImage(historic)).toBe('combinations/layered/white-tee--black-cargos--olive');
    expect(outfitGarmentIds(historic)).toEqual(['white-tee', 'reference-short-tee', 'black-cargos']);
    expect(wardrobe.some(g => g.id === 'light-olive' || (g.family === 'olive' && g.model === 'long-sleeve'))).toBe(false);
  });
  it('covers every assessed identity and all 189 current illustrations with bounded explained component scores', () => {
    const looks = outfitCombinations().filter(look => reviewedTrouser(look.bottomId)), reviews = looks.map(fashionReview);
    expect(looks).toHaveLength(207);
    expect(new Set(reviews.map(review => review.image)).size).toBe(189);
    for (const [i, review] of reviews.entries()) {
      expect(review.points).toHaveLength(5);
      review.points.forEach((value, part) => {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(scoreRubric[part].maximum);
      });

      expect(review.total).toBe(review.points.reduce((sum, value) => sum + value, 0));
      expect(review.note.length).toBeGreaterThan(80);
      expect(review.reference).toBe(outfitUsesReference(looks[i]));
      expect(scoreBadge(looks[i])).toContain(`${review.total}<small>/100`);
    }
  });
  it('scores confirmed charcoal aliases as owned without replacing historical keys, points or recommendation ranks', () => {
    const base = { topId: 'white-tee', bottomId: 'black-cargos' };
    const unknown = { ...base, layered: true }, old = { ...base, shortSleeveColor: 'charcoal' as const };
    expect(fashionReview(base)).toMatchObject({ total: 86, reference: false });
    expect(fashionReview(unknown)).toMatchObject({ total: 91, reference: false });
    expect(fashionReview(unknown)).toEqual(fashionReview(old));
    expect(outfitKey(unknown)).not.toBe(outfitKey(old));
    expect(scoreBreakdown(outfitImage(unknown))).toContain('Owned pairing / AI editorial');
    expect(scoreBreakdown(outfitImage(unknown))).not.toContain('not confirmed inventory');
    expect(describeOutfit(unknown)).toMatchObject({ score: 0, status: 'held' });
    const reference = { ...base, shortSleeveColor: 'white' as const };
    expect(scoreBreakdown(outfitKey(reference))).toContain('does not convert this historical reference selection into inventory');
    expect(scoreBreakdown(outfitKey(reference))).toContain('base separately scores 86/100');
    expect(recommendations()).toHaveLength(10);
    expect(recommendations()[0]).toMatchObject({ topId: 'red-tee', score: 12 });
    expect(fashionReview({ topId: 'brown-waffle', bottomId: 'blue-jeans' }).total).toBe(92);
  });
  it('opens the exact owned or reference assessment rather than the first shared-picture match', () => {
    const owned = { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' };
    const reference = { topId: shortSleeveReference.id, bottomId: owned.bottomId, layered: false };
    expect(fashionReview(owned)).toMatchObject({ reference: false, basis: 'Owned pairing / AI editorial' });
    expect(fashionReview(owned).points).not.toEqual(fashionReview(reference).points);
    expect(scoreBadge(owned, true)).toContain(`data-fashion-score="${outfitKey(owned)}"`);
    expect(scoreBreakdown(outfitKey(owned))).toContain('Owned pairing / AI editorial');
    expect(scoreBreakdown(owned)).toContain('V collar seam');
    expect(scoreBreakdown(outfitKey(reference))).toContain('Provisional / pictured reference');
    expect(scoreBreakdown(outfitImage(owned))).toContain('Owned pairing / AI editorial');
    expect(scoreBreakdown(outfitImage(reference))).toContain('Provisional / pictured reference');
  });
  it('assesses outer changes and low-definition layers independently and refuses unsupported inputs', () => {
    const base = { topId: 'white-tee', bottomId: 'black-cargos' };
    const graphic = fashionReview({ ...base, shortSleeveColor: 'charcoal' });
    const sameColour = fashionReview({ ...base, shortSleeveColor: 'white' });
    expect(graphic.total).toBeGreaterThan(sameColour.total);
    expect(sameColour.total).toBeLessThan(fashionReview(base).total);
    expect(fashionReview({ topId: shortSleeveReference.id, bottomId: base.bottomId, layered: false }).reference).toBe(true);
    expect(() => fashionReview({ ...base, topId: 'missing' })).toThrow('valid wardrobe');
    expect(() => scoreBreakdown('combinations/long/missing')).toThrow('No reviewed fashion score');
  });
});

describe('browser-owned persistence', () => {
  it('round-trips optional surface strength endpoints without migrating old preferences or losing private outfit keys', () => {
    const legacy = initialPreferences();
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).toEqual(legacy);
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).not.toHaveProperty('surfaceStrength');
    for (const surfaceStrength of [0, 100, 200]) {
      const state = { ...legacy, surfaceStrength };
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, state);
      expect(loadPreferences({ getItem: () => raw })).toEqual(state);
      expect(preferenceExport({ preferences: state, privateData: initialLife(), session: {}, storageWarnings: [] })
        .preferences.surfaceStrength).toBe(surfaceStrength);
    }
    for (const surfaceStrength of [-1, 201, null, '100', true]) {
      expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...legacy, surfaceStrength }) })).toThrow('unsupported');
    }
  });
  it('round-trips an outfit, theme, and saved look', () => {
    let raw: string | null = null;
    const storage = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
    const state = initialPreferences();
    state.theme = 'dark';
    state.saved.push({ ...state.outfit, id: outfitKey(state.outfit) });
    savePreferences(storage, state);
    expect(loadPreferences(storage)).toEqual(state);
  });
  it('surfaces corruption, unknown inventory and storage failures instead of claiming persistence', () => {
    expect(() => loadPreferences({ getItem: () => '{oops' })).toThrow();
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), saved: [{ topId: 'no', bottomId: 'blue-jeans', id: 'x' }] }) })).toThrow();
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), saved: [{ ...initialPreferences().outfit, id: '"><img src=x>' }] }) })).toThrow();
    expect(() => savePreferences({ setItem: () => { throw new Error('full'); } }, initialPreferences())).toThrow('full');
  });
  it('keeps legacy single-top saves and distinct new colour/mode identities across reload', () => {
    const legacy = { topId: 'sand-tee', bottomId: 'black-cargos' };
    const looks = [legacy, { ...legacy, shortSleeveColor: 'white' as const },
      { ...legacy, shortSleeveColor: 'red' as const },
      { topId: shortSleeveReference.id, bottomId: legacy.bottomId, shortSleeveColor: 'red' as const }];
    const state = { ...initialPreferences(), outfit: looks[3], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...state,
      saved: [{ ...looks[1], id: outfitKey(legacy) }] }) })).toThrow('unsupported');
  });
});
