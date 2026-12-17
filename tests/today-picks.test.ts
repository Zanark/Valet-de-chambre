import { describe, expect, it } from 'vitest';
import { initialLife, pickForToday, rateOutfit, recordTodayPick, todayPickCandidates, validateLife } from '../src/life';
import { outfitCombinations, outfitKey, outfitTuck, outfitUsesReference } from '../src/wardrobe';

describe("Today's Pick personal eligibility", () => {
  it('includes unrated and 3-5-star owned looks across hems and layers, never 1-2-star looks or aliases', () => {
    const state = initialLife();
    const looks = todayPickCandidates(state), [one, two, three, four, five, unrated] = looks;
    [one, two, three, four, five].forEach((look, index) => rateOutfit(state, look, index + 1));
    const keys = todayPickCandidates(state).map(outfitKey);
    expect(keys).not.toContain(outfitKey(one)); expect(keys).not.toContain(outfitKey(two));
    for (const look of [three, four, five, unrated]) expect(keys).toContain(outfitKey(look));
    expect(looks.some(outfitUsesReference)).toBe(false);
    expect(looks.some(look => look.topId === 'olive-half-sleeve')).toBe(true);
    expect(looks.some(look => outfitTuck(look) === 'untucked')).toBe(true);
    const layer = { topId: 'white-tee', bottomId: 'black-cargos', layered: true };
    const alias = { topId: layer.topId, bottomId: layer.bottomId, shortSleeveColor: 'charcoal' as const };
    rateOutfit(state, layer, 1); rateOutfit(state, alias, 4);
    expect(todayPickCandidates(state).some(look => outfitKey(look) === outfitKey(alias))).toBe(false);
    expect(state.ratings[outfitKey(alias)]).toBe(4);
    rateOutfit(state, layer);
    expect(todayPickCandidates(state).some(look => outfitKey(look) === outfitKey(alias))).toBe(true);
  });

  it('keeps hems independent and honours outer laundry and explicit blocks without changing saved ratings', () => {
    const state = initialLife(), tucked = { topId: 'brown-waffle', bottomId: 'blue-jeans' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    rateOutfit(state, tucked, 2);
    state.laundry = ['charcoal-half-sleeve'];
    state.blocked = [outfitKey({ topId: 'olive-half-sleeve', bottomId: 'black-cargos' })];
    const choices = todayPickCandidates(state);
    expect(choices.map(outfitKey)).toContain(outfitKey(untucked));
    expect(choices.map(outfitKey)).not.toContain(outfitKey(tucked));
    expect(choices.some(look => look.shortSleeveColor === 'charcoal')).toBe(false);
    expect(choices.map(outfitKey)).not.toContain(state.blocked[0]);
    expect(state.ratings[outfitKey(tucked)]).toBe(2);
  });

  it('returns an empty result rather than falling back to a disliked look', () => {
    const state = initialLife();
    for (const look of outfitCombinations()) rateOutfit(state, look, 1);
    expect(pickForToday(state, '2026-12-18')).toEqual({ repeated: false });
    expect(() => recordTodayPick(state, '2026-12-18', { topId: 'white-tee', bottomId: 'black-cargos' })).toThrow('no longer eligible');
  });
});

describe('private three-day recommendation history', () => {
  it('survives restoration, excludes the previous three calendar days and ignores future entries', () => {
    const state = initialLife(), first = pickForToday(state, '2026-12-30', undefined, () => 0).look!;
    recordTodayPick(state, '2026-12-30', first);
    recordTodayPick(state, '2026-12-30', first);
    expect(state.recommendationHistory).toHaveLength(1);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    for (const date of ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']) {
      expect(outfitKey(pickForToday(restored, date, undefined, () => 0).look!)).not.toBe(outfitKey(first));
    }
    expect(outfitKey(pickForToday(restored, '2027-01-03', undefined, () => 0).look!)).toBe(outfitKey(first));
    recordTodayPick(restored, '2027-01-03', first);
    expect(restored.recommendationHistory).toEqual([{ date: '2027-01-03', key: outfitKey(first) }]);
    restored.recommendationHistory[0].date = '2027-02-01';
    expect(outfitKey(pickForToday(restored, '2027-01-03', undefined, () => 0).look!)).toBe(outfitKey(first));
    expect(() => pickForToday(restored, '2026-02-31')).toThrow('valid recommendation date');
  });

  it('exhausts fresh looks before labelled oldest-day repeats, retaining the hard rating veto', () => {
    const state = initialLife(), choices = todayPickCandidates(state), [first, second] = choices;
    for (const look of choices.slice(2)) rateOutfit(state, look, 1);
    recordTodayPick(state, '2026-12-16', first);
    expect(outfitKey(pickForToday(state, '2026-12-18', undefined, () => 0).look!)).toBe(outfitKey(second));
    recordTodayPick(state, '2026-12-17', second);
    expect(pickForToday(state, '2026-12-18', second, () => 0)).toMatchObject({ look: first, repeated: true });
    rateOutfit(state, first, 2);
    expect(pickForToday(state, '2026-12-18', second, () => 0)).toMatchObject({ look: second, repeated: true });
    rateOutfit(state, second, 1);
    expect(pickForToday(state, '2026-12-18', second, () => 0).look).toBeUndefined();
  });

  it('normalizes older backups without mutation and rejects broken or duplicated history', () => {
    const { recommendationHistory: _, ...old } = initialLife();
    expect(validateLife(old).recommendationHistory).toEqual([]);
    expect(old).not.toHaveProperty('recommendationHistory');
    const key = outfitKey(todayPickCandidates(initialLife())[0]);
    const entry = { date: '2026-12-18', key };
    for (const history of [null, [{ ...entry, date: '2026-02-31' }], [{ ...entry, key: 'unowned--coat' }], [entry, entry]]) {
      expect(() => validateLife({ ...initialLife(), recommendationHistory: history })).toThrow();
    }
  });
});
