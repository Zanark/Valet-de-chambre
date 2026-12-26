import { describe, expect, it, vi } from 'vitest';
import { addWear, assessPurchase, buildCapsule, dailyLooks, initialLife, matchInspiration, outfitKey, pickForToday, rateOutfit, recordTodayPick, today, todayPickCandidates, validateLife } from '../src/life';
import { historicalGarments, outfitImage, ownedCombinations, recommendations, wardrobe } from '../src/wardrobe';
import { fashionReview } from '../src/fashion-score';
import * as insightModel from '../src/wardrobe-insights';

describe('personal outfit ratings', () => {
  it('shares one insight snapshot within a draw but revalidates changed ratings before recording', () => {
    const spy = vi.spyOn(insightModel, 'wardrobeInsights');
    try {
      const state = initialLife();
      const { look } = pickForToday(state, '2026-12-25', undefined, () => .5);
      expect(look).toBeDefined();
      expect(spy).toHaveBeenCalledTimes(1);
      rateOutfit(state, look!, 1);
      expect(() => recordTodayPick(state, '2026-12-25', look!)).toThrow('no longer eligible');
      expect(spy).toHaveBeenCalledTimes(2);
      expect(state.recommendationHistory).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });
  it('keeps new purchase partners inside the supported hoodie and cargo-jogger construction boundary', () => {
    expect(assessPurchase('top', '#171719', 'hoodie').partners.map(garment => garment.id).sort())
      .toEqual(wardrobe.filter(garment => garment.model === 'cargo-jogger').map(garment => garment.id).sort());
    expect(assessPurchase('bottom', '#202326', 'cargo-jogger').partners.map(garment => garment.id).sort())
      .toEqual(wardrobe.filter(garment => garment.model === 'hoodie' || garment.model === 'sweatshirt').map(garment => garment.id).sort());
    expect(assessPurchase('top', '#eeeef0', 'long-sleeve').partners.some(garment => garment.model === 'cargo-jogger')).toBe(false);
    expect(assessPurchase('bottom', '#202326', 'cargo').partners.some(garment => garment.model === 'hoodie')).toBe(false);
  });
  it('uses ratings and issued-suggestion freshness, not legacy chores, for automatic picks', () => {
    const state = initialLife(), original = todayPickCandidates(state);
    state.laundry = wardrobe.map(garment => garment.id);
    state.blocked = original.map(outfitKey);
    state.plans = [{ ...original[0], date: '2030-01-01', note: 'Legacy plan' }];
    expect(todayPickCandidates(state)).toEqual(original);
    rateOutfit(state, original[1], 5);
    expect(pickForToday(state, '2026-12-19', undefined, () => .5).look).toEqual(original[1]);
    recordTodayPick(state, '2026-12-19', original[1]);
    expect(pickForToday(state, '2026-12-19', undefined, () => .5).look).not.toEqual(original[1]);
    rateOutfit(state, original[1], 1);
    expect(todayPickCandidates(state).map(outfitKey)).not.toContain(outfitKey(original[1]));
    expect(state.diary).toEqual([]);
    expect(state.plans[0].note).toBe('Legacy plan');
    const aliases = initialLife();
    const canonical = original.find(look => ['grey-ribbed--black-cargos--reference', 'grey-ribbed--black-cargos--charcoal'].includes(outfitKey(look)))!;
    const other = original.find(look => look.topId !== 'grey-ribbed')!;
    const alias = outfitKey(canonical).endsWith('--charcoal')
      ? 'grey-ribbed--black-cargos--reference' : 'grey-ribbed--black-cargos--charcoal';
    aliases.ratings[alias] = 5;
    rateOutfit(aliases, other, 4);
    expect(pickForToday(aliases, '2026-12-19', undefined, () => .5).look).toEqual(canonical);
    rateOutfit(aliases, canonical, 3);
    expect(pickForToday(aliases, '2026-12-19', undefined, () => .5).look).toEqual(other);
  });
  it('updates and removes exact identities without merging a shared image or changing recommendation policy', () => {
    const state = initialLife();
    const unknown = { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true };
    const charcoal = { topId: 'grey-ribbed', bottomId: 'black-cargos', shortSleeveColor: 'charcoal' as const };
    const before = dailyLooks(state, '2020-01-02', 'all', false), review = fashionReview(unknown);
    expect(outfitImage(unknown)).toBe(outfitImage(charcoal));
    rateOutfit(state, unknown, 1); rateOutfit(state, charcoal, 4);
    rateOutfit(state, before[0], 1);
    expect(state.ratings[outfitKey(unknown)]).toBe(1);
    expect(state.ratings[outfitKey(charcoal)]).toBe(4);
    expect(dailyLooks(state, '2020-01-02', 'all', false)).toEqual(before);
    expect(state.blocked).toEqual([]);
    expect(fashionReview(unknown)).toEqual(review);
    rateOutfit(state, unknown, 5); rateOutfit(state, charcoal);
    expect(state.ratings[outfitKey(unknown)]).toBe(5);
    expect(state.ratings).not.toHaveProperty(outfitKey(charcoal));
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it('normalizes an older backup to unrated without modifying its input or historical references', () => {
    const { ratings: _, ...old } = initialLife();
    old.boards = [{ id: 'legacy', topId: 'reference-short-tee', bottomId: 'blue-jeans', name: 'Earlier reference', positions: [50, 25, 50, 75] }];
    const restored = validateLife(old);
    expect(restored.ratings).toEqual({});
    expect(restored.boards).toEqual(old.boards);
    expect(old).not.toHaveProperty('ratings');
  });
  it('rejects unsupported outfit keys and malformed scores rather than silently dropping them', () => {
    const look = recommendations()[0], key = outfitKey(look);
    for (const value of [0, 6, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => rateOutfit(initialLife(), look, value)).toThrow('1 to 5');
      expect(() => validateLife({ ...initialLife(), ratings: { [key]: value } })).toThrow('invalid');
    }
    for (const ratings of [null, [], { [key]: '3' }, { [key]: true }, { 'unowned--coat': 3 }]) {
      expect(() => validateLife({ ...initialLife(), ratings })).toThrow('invalid');
    }
    expect(() => rateOutfit(initialLife(), { topId: 'unowned', bottomId: look.bottomId }, 2)).toThrow('supported outfit');
  });
});

describe('private daily wardrobe rules', () => {
  it('excludes laundry, blocked pairs, skipped ideas and the previous recorded top without inventing substitutes', () => {
    const state = initialLife();
    addWear(state, { id: 'wear-1', topId: 'white-tee', bottomId: 'blue-jeans', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: false });
    state.laundry = ['black-cargos'];
    state.blocked = ['sand-tee--blue-jeans'];
    state.skipped = [{ date: '2020-01-02', key: 'lilac-tee--blue-jeans' }];
    const looks = dailyLooks(state, '2020-01-02', 'all', true);
    expect(looks.map(l => l.topId).sort()).toEqual(['brown-waffle', 'red-tee']);
    state.laundry.push('blue-jeans');
    expect(dailyLooks(state, '2020-01-02', 'all', false)).toEqual([]);
  });
  it('keeps future calendar plans out of prior-top exclusion and refuses duplicate/future wear records', () => {
    const state = initialLife();
    state.plans = [{ date: '2030-01-01', topId: 'white-tee', bottomId: 'black-cargos', note: '' }];
    expect(dailyLooks(state, '2020-01-02', 'all', true).some(l => l.topId === 'white-tee')).toBe(true);
    const entry = { id: 'e', topId: 'white-tee', bottomId: 'blue-jeans', date: today(), occasion: '', note: '', verdict: 'again' as const, favorite: false };
    addWear(state, entry);
    expect(() => addWear(state, { ...entry, id: 'duplicate' })).toThrow('already logged');
    expect(() => addWear(state, { ...entry, date: '9999-01-01' })).toThrow('earlier date');
    expect(() => dailyLooks(state, '2026-02-31', 'all', true)).toThrow('valid date');
  });
});
describe('small exact packing problem', () => {
  it('reports an infeasible day target instead of violating wear or garment budgets', () => {
    const result = buildCapsule(initialLife(), { days: 4, limit: 4, topWears: 1, bottomWears: 4, repeat: false, mood: 'all' });
    expect(result.outfits).toHaveLength(3);
    expect(result.garments).toHaveLength(4);
    expect(new Set(result.outfits.map(l => l.topId)).size).toBe(3);
    expect(new Set(result.outfits.map(outfitKey)).size).toBe(3);
  });
  it('reroutes an earlier pairing to satisfy both garment capacities under bans', () => {
    const state = initialLife();
    state.laundry = wardrobe.filter(g => g.category === 'top' && !['white-tee', 'sand-tee'].includes(g.id)).map(g => g.id);
    state.blocked = ['sand-tee--black-cargos'];
    const result = buildCapsule(state, { days: 2, limit: 4, topWears: 1, bottomWears: 1, repeat: false, mood: 'all' });
    expect(result.outfits.map(outfitKey).sort()).toEqual(['sand-tee--blue-jeans', 'white-tee--black-cargos']);
  });
  it('only repeats an identical outfit when explicitly allowed and handles no available outfit', () => {
    const options = { days: 5, limit: 2, topWears: 5, bottomWears: 5, repeat: false, mood: 'all' as const };
    expect(buildCapsule(initialLife(), options).outfits).toHaveLength(1);
    expect(buildCapsule(initialLife(), { ...options, repeat: true }).outfits).toHaveLength(5);
    const state = initialLife(); state.laundry = ['blue-jeans', 'black-cargos'];
    expect(buildCapsule(state, options).outfits).toEqual([]);
    expect(() => buildCapsule(state, { ...options, days: 100 })).toThrow('1-14');
  });
});
describe('transparent inspiration and purchase checks', () => {
  it('matches an editable palette with owned pieces, flags named missing items and respects availability', () => {
    const state = initialLife();
    const result = matchInspiration(state, '#d3bfdd', '#7890a8', 'relaxed', 'A blazer with boots');
    expect(outfitKey(result.matches[0])).toBe('white-tee--blue-jeans');
    expect(result.matches.map(outfitKey)).not.toContain('lilac-tee--blue-jeans');
    expect(result.missing).toEqual(['blazer', 'boots']);
    state.laundry = ['lilac-tee'];
    expect(matchInspiration(state, '#d3bfdd', '#7890a8', 'utility', '').matches.every(l => l.topId !== 'lilac-tee')).toBe(true);
  });
  it('reports a near-duplicate rather than calling every proposed SKU a new outfit', () => {
    const result = assessPurchase('top', '#eeeef0', 'long-sleeve');
    expect(result.duplicates.map(g => g.id)).toEqual(['white-tee', 'white-henley']);
    expect(result.partners.map(garment => garment.id)).toEqual([
      'blue-jeans', 'black-cargos', 'deep-charcoal-cargos', 'olive-cargos', 'light-grey-jeans', 'deep-black-straight-jeans',
      ...wardrobe.filter(garment => garment.model === 'pleated-jogger').map(garment => garment.id),
      ...wardrobe.filter(garment => garment.id === 'indigo-cargo-jeans').map(garment => garment.id),
      'brown-straight-fit-jeans',
    ]);
    expect(result.verdict).toContain('Probably skip');
    expect(() => assessPurchase('top', 'url(bad)', 'long-sleeve')).toThrow('six-digit');
  });
});
describe('private backup trust boundary', () => {
  it('preserves explicit layers in boards, diary, plans and avoided keys without inventing packed inventory', () => {
    const look = { topId: 'olive-ribbed', bottomId: 'black-cargos', shortSleeveColor: 'white' as const };
    const state = initialLife();
    state.boards = [{ ...look, id: 'layer-board', name: 'Two tops', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...look, date: '2030-01-01', note: '' }];
    addWear(state, { ...look, id: 'layer-wear', date: today(), occasion: '', note: '', verdict: 'avoid', favorite: false });
    addWear(state, { ...look, shortSleeveColor: 'red', id: 'other-outer', date: today(), occasion: '', note: '', verdict: 'again', favorite: false });
    state.blocked = [outfitKey(look)];
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(buildCapsule(state, { days: 2, limit: 3, topWears: 2, bottomWears: 2, repeat: false, mood: 'all' }).outfits.every(o => o.shortSleeveColor === undefined)).toBe(true);
    expect(() => validateLife({ ...state, laundry: ['reference-short-tee'] })).toThrow('invalid');
    const capsule = { id: 'trial', name: 'Not owned', garments: ['olive-ribbed', 'black-cargos'],
      outfits: [look], requested: 1, possible: 1 };
    expect(() => validateLife({ ...state, capsules: [capsule] })).toThrow('invalid');
    expect(() => validateLife({ ...state, capsules: [{ ...capsule, outfits: [{ topId: look.topId, bottomId: look.bottomId }], possible: Number.MAX_SAFE_INTEGER }] })).toThrow('invalid');
  });
  it.each(['charcoal-half-sleeve', 'olive-half-sleeve'])('restores manually packed %s without admitting historical reference garments or layers', topId => {
    const state = initialLife(), owned = { topId, bottomId: 'black-cargos' };
    const capsule = { id: 'half-capsule', name: 'Owned short', garments: [owned.topId, owned.bottomId],
      outfits: [owned], requested: 1, possible: 1 };
    state.laundry = [owned.topId];
    state.blocked = [outfitKey(owned)];
    state.capsules = [capsule];
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const tucked = { ...owned, tuck: 'tucked' as const };
    state.capsules = [{ ...capsule, outfits: [tucked] }];
    state.blocked.push(outfitKey(tucked));
    rateOutfit(state, tucked, 5);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    for (const invalid of [{ ...owned, layered: true }, { ...owned, shortSleeveColor: 'charcoal' },
      { ...owned, topId: 'reference-short-tee' }]) {
      expect(() => validateLife({ ...state, capsules: [{ ...capsule, outfits: [invalid] }] })).toThrow('invalid');
    }
  });
  it('round-trips current laundry, blocked pairs and packing without the withdrawn olive piece', () => {
    const state = initialLife();
    const capsule = buildCapsule(state, { days: 14, limit: 9, topWears: 2, bottomWears: 7, repeat: false, mood: 'all' });
    expect(capsule.outfits).toHaveLength(10);
    expect(capsule.garments).toHaveLength(8);
    expect(capsule.outfits.some(g => g.topId === 'olive-ribbed')).toBe(false);
    state.capsules = [{ ...capsule, id: 'expanded', name: 'Layered trip plus a spare', garments: wardrobe.map(g => g.id) }];
    state.laundry = wardrobe.map(g => g.id);
    state.blocked = recommendations().map(outfitKey);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(dailyLooks(state, '2020-01-02', 'all', false)).toEqual([]);
  });
  it('restores a historical sixteen-pair capsule without promoting its held pairs into new suggestions', () => {
    const state = initialLife();
    state.capsules = [{ id: 'historical', name: 'Earlier edit', requested: 14, possible: 16,
      garments: [...wardrobe, ...historicalGarments].map(g => g.id),
      outfits: [...ownedCombinations().slice(0, 12), { topId: 'olive-ribbed', bottomId: 'black-cargos' }] }];
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(buildCapsule(initialLife(), { days: 14, limit: 9, topWears: 2, bottomWears: 7, repeat: false, mood: 'all' }).outfits).toHaveLength(10);
    expect(dailyLooks(state, '2020-01-02', 'all', false).every(l => l.status === 'recommended')).toBe(true);
  });
  it('rejects invalid photo URLs, broken garment references and duplicated calendar identities', () => {
    expect(validateLife(initialLife()).version).toBe(1);
    expect(() => validateLife({ ...initialLife(), photos: { reference: 'https://remote.example/photo.png' } })).toThrow('invalid');
    expect(() => validateLife({ ...initialLife(), laundry: ['unowned-coat'] })).toThrow('invalid');
    expect(() => validateLife({ ...initialLife(), plans: [0, 1].map(() => ({ date: '2020-01-01', topId: 'white-tee', bottomId: 'blue-jeans', note: '' })) })).toThrow('duplicate dates');
    expect(() => validateLife({ ...initialLife(), boards: [{ id: 'x', topId: 'white-tee', bottomId: 'blue-jeans', name: 'x', positions: [50, 25, Number.NaN, 75] }] })).toThrow('invalid');
  });
});
