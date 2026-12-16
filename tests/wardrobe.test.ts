import { describe, expect, it } from 'vitest';
import { describeOutfit, outfitCombinations, outfitImage, outfitKey, outfitMode, recommendations, shortSleeveReference, validOutfit, wardrobe } from '../src/wardrobe';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

describe('owned inventory and pairings', () => {
  it('retains the original five L tops without inventing sizes or extra styling inventory', () => {
    expect(wardrobe.filter((g) => g.category === 'top')).toHaveLength(8);
    expect(wardrobe.filter((g) => g.category === 'top' && !g.texture).every((g) => g.size === 'L')).toBe(true);
    expect(wardrobe.filter((g) => g.texture).every((g) => g.size === null)).toBe(true);
    expect(wardrobe.filter((g) => g.category === 'bottom')).toHaveLength(2);
    expect(wardrobe.filter((g) => g.category === 'bottom').every((g) => g.size === null)).toBe(true);
  });
  it('ranks all sixteen unique owned combinations with real explanations', () => {
    const looks = recommendations();
    expect(looks).toHaveLength(16);
    expect(new Set(looks.map((g) => `${g.topId}/${g.bottomId}`)).size).toBe(16);
    expect(looks.every(validOutfit)).toBe(true);
    expect(looks[0].topId).toBe('white-tee');
    expect(describeOutfit({ topId: 'sand-tee', bottomId: 'black-cargos' }).reason).toContain('Black grounds');
  });
  it('respects top locks and mood filters including an empty intersection', () => {
    expect(recommendations('all', { category: 'top', id: 'red-tee' })).toHaveLength(2);
    expect(recommendations('minimal', { category: 'top', id: 'red-tee' })).toEqual([]);
    expect(recommendations('statement').every((g) => g.mood === 'statement')).toBe(true);
    expect(recommendations('minimal', { category: 'top', id: 'grey-ribbed' }).map(g => g.bottomId)).toEqual(['black-cargos']);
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

describe('browser-owned persistence', () => {
  it('round-trips an outfit, theme, and saved look', () => {
    let raw: string | null = null;
    const storage = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
    const state = initialPreferences();
    state.theme = 'dark';
    state.saved.push({ ...state.outfit, id: `${state.outfit.topId}--${state.outfit.bottomId}` });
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
    const legacy = initialPreferences().outfit;
    const looks = [legacy, { ...legacy, shortSleeveColor: 'white' as const },
      { ...legacy, shortSleeveColor: 'red' as const },
      { topId: shortSleeveReference.id, bottomId: legacy.bottomId, shortSleeveColor: 'red' as const }];
    const state = { ...initialPreferences(), outfit: looks[3], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...state,
      saved: [{ ...looks[1], id: outfitKey(legacy) }] }) })).toThrow('unsupported');
  });
});
