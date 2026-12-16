import { describe, expect, it } from 'vitest';
import { describeOutfit, recommendations, validOutfit, wardrobe } from '../src/wardrobe';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';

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
});
