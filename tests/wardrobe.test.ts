import { describe, expect, it } from 'vitest';
import { describeOutfit, outfitCombinations, outfitImage, outfitKey, outfitMode, ownedCombinations, randomRecommendation, recommendations, shortSleeveReference, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections } from '../src/fashion';
import { fashionReview, scoreBadge, scoreBreakdown, scoreRubric } from '../src/fashion-score';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { initialLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';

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
  it('retains the original five L tops without inventing sizes or extra styling inventory', () => {
    expect(wardrobe.filter((g) => g.category === 'top')).toHaveLength(8);
    expect(wardrobe.filter((g) => g.category === 'top' && !g.texture).every((g) => g.size === 'L')).toBe(true);
    expect(wardrobe.filter((g) => g.texture).every((g) => g.size === null)).toBe(true);
    expect(wardrobe.filter((g) => g.category === 'bottom')).toHaveLength(2);
    expect(wardrobe.filter((g) => g.category === 'bottom').every((g) => g.size === null)).toBe(true);
  });
  it('recommends only reviewed pairs with an explicit colour principle and focal point', () => {
    const looks = recommendations();
    expect(looks).toHaveLength(12);
    expect(new Set(looks.map(outfitKey)).size).toBe(12);
    expect(looks.every(validOutfit)).toBe(true);
    expect(looks.every(l => l.status === 'recommended' && l.principle && l.focalPoint)).toBe(true);
    expect(looks[0].topId).toBe('red-tee');
    expect(describeOutfit({ topId: 'sand-tee', bottomId: 'black-cargos' }).reason).toContain('Black grounds');
  });
  it('withholds the rejected charcoal direction and unknown layers without invalidating manual history', () => {
    const looks = recommendations().map(outfitKey);
    for (const outfit of ownedCombinations()) {
      const review = describeOutfit(outfit);
      expect(looks.includes(outfitKey(outfit))).toBe(review.status === 'recommended');
    }
    expect(recommendations('all', { category: 'top', id: 'charcoal-tee' })).toEqual([]);
    const rejected = { topId: 'charcoal-tee', bottomId: 'blue-jeans', layered: true };
    expect(validOutfit(rejected)).toBe(true);
    expect(describeOutfit(rejected)).toMatchObject({ status: 'unconfirmed', score: 0 });
    expect(describeOutfit({ ...rejected, layered: false }).status).toBe('held');
    const variants = fashionDirections.flatMap(direction => direction.variants);
    expect(variants.filter(v => !v.outfit.layered).every(v => describeOutfit(v.outfit).status === 'recommended')).toBe(true);
    expect(fashionDirections[0].variants.every(v => outfitMode(v.outfit) === 'layered' && !v.outfit.shortSleeveColor)).toBe(true);
  });
  it('groups trouser swaps in one style family while preserving both exact outfit identities', () => {
    for (const [topId, mode] of [['white-tee', 'layered'], ['white-tee', 'long'], ['brown-waffle', 'long']]) {
      const families = fashionDirections.filter(direction => direction.variants.some(variant =>
        variant.outfit.topId === topId && outfitMode(variant.outfit) === mode));
      expect(families).toHaveLength(1);
      const outfits = families[0].variants.map(variant => variant.outfit);
      expect(new Set(outfits.map(outfit => outfit.bottomId))).toEqual(new Set(['black-cargos', 'blue-jeans']));
      expect(new Set(outfits.map(outfitKey)).size).toBe(2);
      expect(outfits.every(validOutfit)).toBe(true);
    }
  });
  it('respects top locks and mood filters including an empty intersection', () => {
    expect(recommendations('all', { category: 'top', id: 'red-tee' })).toHaveLength(2);
    expect(recommendations('minimal', { category: 'top', id: 'red-tee' })).toEqual([]);
    expect(recommendations('statement').every((g) => g.mood === 'statement')).toBe(true);
    expect(recommendations('minimal', { category: 'top', id: 'grey-ribbed' }).map(g => g.bottomId)).toEqual(['black-cargos']);
  });
  it('randomizes only reviewed bases, distinguishes conditional layers and avoids the preceding outfit', () => {
    const all = Array.from({ length: 24 }, (_, i) => randomRecommendation(undefined, () => (i + .5) / 24));
    expect(new Set(all.map(outfitKey)).size).toBe(24);
    expect(all.filter(look => outfitMode(look) === 'long')).toHaveLength(12);
    expect(all.filter(look => outfitMode(look) === 'layered')).toHaveLength(12);
    for (const look of all) {
      expect(validOutfit(look)).toBe(true);
      expect(look.shortSleeveColor).toBeUndefined();
      expect(describeOutfit({ topId: look.topId, bottomId: look.bottomId }).status).toBe('recommended');
      expect(look.status).toBe(look.layered ? 'unconfirmed' : 'recommended');
      for (const draw of [0, .5, .99999]) expect(outfitKey(randomRecommendation(look, () => draw))).not.toBe(outfitKey(look));
    }
  });
  it('rejects unknown garments and category-swapped combinations', () => {
    expect(validOutfit({ topId: 'blue-jeans', bottomId: 'white-tee' })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', bottomId: 'missing' })).toBe(false);
    expect(() => describeOutfit({ topId: 'missing', bottomId: 'blue-jeans' })).toThrow();
  });
  it('distinguishes single tops and independent outer colours without expanding owned recommendations', () => {
    const single = { topId: 'olive-ribbed', bottomId: 'black-cargos' };
    const layered = { ...single, shortSleeveColor: 'white' as const };
    const short = { ...layered, topId: shortSleeveReference.id };
    expect([single, layered, short].map(outfitMode)).toEqual(['long', 'layered', 'short']);
    expect(new Set([single, layered, short, { ...layered, shortSleeveColor: 'red' as const }].map(outfitKey)).size).toBe(4);
    expect(describeOutfit(layered).reason).toContain('Two explicitly selected tops');
    expect(describeOutfit(short).reason).toContain('bare forearms');
    expect(validOutfit({ ...single, shortSleeveColor: 'unowned-blue' })).toBe(false);
    expect(recommendations().every(look => outfitMode(look) === 'long')).toBe(true);
    expect(wardrobe).toHaveLength(10);
  });
  it('selects a second reference top without inventing its colour and retains old study identities', () => {
    const single = { topId: 'grey-ribbed', bottomId: 'black-cargos' };
    const reference = { ...single, layered: true as const };
    const legacy = { ...single, shortSleeveColor: 'charcoal' as const };
    expect(outfitMode(reference)).toBe('layered');
    expect(validOutfit(reference)).toBe(true);
    expect(new Set([single, reference, legacy].map(outfitKey)).size).toBe(3);
    expect(outfitImage(reference)).toBe(outfitImage(legacy));
    expect(describeOutfit(reference).reason).toContain('details and colours are still needed');
    expect(validOutfit({ ...reference, topId: shortSleeveReference.id })).toBe(false);
    const state = { ...initialPreferences(), outfit: reference, saved: [reference, legacy].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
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
  it('ships exact manifest bytes for current references and historical colour studies', () => {
    const directory = new URL('../public/editorial/combinations/', import.meta.url);
    const manifest = JSON.parse(readFileSync(new URL('manifest.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
    };
    const combinations = outfitCombinations();
    expect(new Set(combinations.map(outfitKey)).size).toBe(178);
    expect(manifest.outputs.map(o => o.path).sort()).toEqual([...new Set(combinations.map(o => `${outfitImage(o).replace('combinations/', '')}.webp`))].sort());
    for (const output of manifest.outputs) {
      expect(createHash('sha256').update(readFileSync(new URL(output.path, directory))).digest('hex')).toBe(output.sha256);
    }
  });
});

describe('Copilot-authored fashion reviews', () => {
  it('covers every compatible identity and all160 illustrations with bounded explained component scores', () => {
    const looks = outfitCombinations(), reviews = looks.map(fashionReview);
    expect(looks).toHaveLength(178);
    expect(new Set(reviews.map(review => review.image)).size).toBe(160);
    for (const [i, review] of reviews.entries()) {
      expect(review.points).toHaveLength(5);
      review.points.forEach((value, part) => {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(scoreRubric[part].maximum);
      });
      expect(review.total).toBe(review.points.reduce((sum, value) => sum + value, 0));
      expect(review.note.length).toBeGreaterThan(80);
      expect(review.reference).toBe(outfitMode(looks[i]) !== 'long');
      expect(scoreBadge(looks[i])).toContain(`${review.total}<small>/100`);
    }
  });
  it('scores the pictured unknown-outer alias without inventing ownership or replacing historical keys and ranks', () => {
    const base = { topId: 'white-tee', bottomId: 'black-cargos' };
    const unknown = { ...base, layered: true }, old = { ...base, shortSleeveColor: 'charcoal' as const };
    expect(fashionReview(base)).toMatchObject({ total: 86, reference: false });
    expect(fashionReview(unknown)).toMatchObject({ total: 91, reference: true });
    expect(fashionReview(unknown)).toEqual(fashionReview(old));
    expect(outfitKey(unknown)).not.toBe(outfitKey(old));
    expect(scoreBreakdown(outfitImage(unknown))).toContain('actual half-sleeve garment and colours remain unknown');
    expect(scoreBreakdown(outfitImage(unknown))).toContain('base separately scores 86/100');
    expect(describeOutfit(unknown)).toMatchObject({ score: 0, status: 'unconfirmed' });
    expect(recommendations()).toHaveLength(12);
    expect(recommendations()[0]).toMatchObject({ topId: 'red-tee', score: 12 });
    expect(fashionReview({ topId: 'brown-waffle', bottomId: 'blue-jeans' }).total).toBe(92);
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
