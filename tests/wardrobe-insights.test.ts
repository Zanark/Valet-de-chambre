import { describe, expect, it } from 'vitest';
import { automaticCapsule, compositionIdentity, suggestedRotation, wardrobeInsights } from '../src/wardrobe-insights';
import { outfitKey } from '../src/wardrobe';

describe('inventory-and-ratings insights', () => {
  it('starts without onboarding answers and never invents personal ratings', () => {
    const entries = wardrobeInsights({});
    expect(entries.length).toBeGreaterThan(50);
    expect(entries.every(entry => entry.rating === undefined && entry.relatedRatings === 0 && !entry.excluded)).toBe(true);
    expect(new Set(entries.map(entry => entry.key)).size).toBe(entries.length);
  });

  it('prioritises explicit likes and keeps rejected and liked hems independent without rewriting keys', () => {
    const ratings = { 'brown-waffle--blue-jeans': 1, 'brown-waffle--blue-jeans--untucked': 5, 'lilac-tee--blue-jeans': 4 };
    const before = structuredClone(ratings);
    const entries = wardrobeInsights(ratings);
    expect(entries.find(entry => outfitKey(entry.look) === 'brown-waffle--blue-jeans')?.excluded).toBe(true);
    expect(outfitKey(entries[0].look)).toBe('brown-waffle--blue-jeans--untucked');
    expect(entries[0].excluded).toBe(false);
    expect(entries[0].key).toBe(compositionIdentity(entries[0].look));
    expect(ratings).toEqual(before);
  });

  it('ignores historical reference ratings rather than learning ownership from them', () => {
    expect(wardrobeInsights({ 'reference-short-tee--blue-jeans--charcoal': 5 })).toEqual(wardrobeInsights({}));
  });

  it('handles conflicting legacy aliases conservatively without changing either exact rating', () => {
    const ratings = { 'grey-ribbed--black-cargos--reference': 1, 'grey-ribbed--black-cargos--charcoal': 5 };
    const entry = wardrobeInsights(ratings).find(entry => entry.look.topId === 'grey-ribbed'
      && entry.look.bottomId === 'black-cargos' && entry.garmentIds.includes('charcoal-half-sleeve'))!;
    expect(entry.rating).toBe(1);
    expect(entry.excluded).toBe(true);
    expect(ratings).toEqual({ 'grey-ribbed--black-cargos--reference': 1, 'grey-ribbed--black-cargos--charcoal': 5 });
  });

  it('marks shared-piece evidence as tentative and never excludes another pairing by inference', () => {
    const entries = wardrobeInsights({ 'lilac-tee--blue-jeans': 1 });
    const related = entries.filter(entry => entry.relatedRatings > 0 && entry.rating === undefined);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every(entry => !entry.excluded && entry.affinity < 0 && entry.affinity > -2)).toBe(true);
  });

  it('ranks a requested subset using ratings from outfits outside that subset', () => {
    const ratings = { 'lilac-tee--blue-jeans': 1, 'white-tee--black-cargos': 5 };
    const select = (entry: ReturnType<typeof wardrobeInsights>[number]) =>
      !entry.excluded && entry.garmentIds.includes('blue-jeans');
    const expected = wardrobeInsights(ratings).filter(select);
    expect(expected.some(entry => entry.rating === undefined && entry.affinity < 0)).toBe(true);
    expect(wardrobeInsights(ratings, select)).toEqual(expected);
  });

  it('weights two-piece evidence against a negative one-piece sample without borrowing a garment ban', () => {
    const entries = wardrobeInsights({
      'grey-ribbed--black-cargos--charcoal': 5,
      'lilac-tee--black-cargos': 1,
    });
    const related = entries.find(entry => entry.look.topId !== 'grey-ribbed' && entry.garmentIds.length === 3
      && ['black-cargos', 'charcoal-half-sleeve'].every(id => entry.garmentIds.includes(id)))!;
    expect(related.relatedRatings).toBe(2);
    expect(related.affinity).toBeCloseTo(4 / 15, 14);
    expect(related.rating).toBeUndefined();
    expect(related.excluded).toBe(false);
  });

  it('generates suggestions, not wear records, with honest repeats and an empty disliked pool', () => {
    const entries = wardrobeInsights({});
    const rotation = suggestedRotation(entries, '2026-12-29');
    expect(rotation.map(day => day.date)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04']);
    expect(new Set(rotation.map(day => day.entry.key)).size).toBe(7);
    expect(suggestedRotation(entries, '2026-12-30').map(day => day.entry.key).slice(0, 6))
      .toEqual(rotation.map(day => day.entry.key).slice(1));
    expect(suggestedRotation(entries.slice(0, 1), '2026-12-29').map(day => day.repeated)).toEqual([false, true, true, true, true, true, true]);
    expect(suggestedRotation(entries.map(entry => ({ ...entry, excluded: true })), '2026-12-29')).toEqual([]);
    expect(() => suggestedRotation(entries, '2026-02-30')).toThrow('valid local date');
  });

  it('builds a bounded mini-capsule from eligible owned pieces without claiming trip requirements', () => {
    const entries = wardrobeInsights({ 'lilac-tee--blue-jeans': 5 });
    const capsule = automaticCapsule(entries);
    expect(capsule.garmentIds.length).toBeLessThanOrEqual(4);
    expect(capsule.garmentIds).toEqual(expect.arrayContaining(['lilac-tee', 'blue-jeans']));
    expect(capsule.outfits.every(entry => !entry.excluded && entry.garmentIds.every(id => capsule.garmentIds.includes(id)))).toBe(true);
    expect(capsule.garmentSets).toBe(new Set(capsule.outfits.map(entry => entry.garmentIds.join('--'))).size);
    expect(automaticCapsule(entries.map(entry => ({ ...entry, excluded: true })))).toEqual({ garmentIds: [], outfits: [], garmentSets: 0 });
  });
});
