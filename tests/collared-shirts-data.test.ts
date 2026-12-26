import { describe, expect, it } from 'vitest';
import type { Garment } from '../src/wardrobe';
import { collaredShirtBottomAllowed, collaredShirtEntries, collaredShirtProducts, floralCollaredShirtId, isFullButtonCollaredShirt } from '../src/collared-shirts-data';
import contract from '../src/collared-shirts-contract.json';
import { fullButtonCollaredPreviewMetadata, fullButtonCollaredPreviewPending } from '../src/collared-shirts-preview';

describe('full-button collared shirt scope', () => {
  it('admits the owned full-button shirts without admitting popovers or shackets', () => {
    for (const product of collaredShirtProducts) {
      expect(isFullButtonCollaredShirt(product)).toBe(true);
      expect(isFullButtonCollaredShirt({ ...product, id: 'deep-black-collared-popover-shirt', model: 'collared-popover-shirt' })).toBe(false);
      expect(isFullButtonCollaredShirt({ ...product, model: 'shacket' })).toBe(false);
      expect(isFullButtonCollaredShirt({ ...product, neckline: 'mandarin' })).toBe(false);
      expect(isFullButtonCollaredShirt({ ...product, texture: 'waffle' })).toBe(false);
    }
    expect(collaredShirtProducts[0].detail).toContain('ordinary light buttons');
    expect(collaredShirtProducts[1].detail).toContain('press-stud SNAP');
    expect(collaredShirtProducts[1].texture).toBeUndefined();
    expect(collaredShirtProducts.every(product => product.size === null)).toBe(true);
  });

  it('admits plain and carpenter jeans and only denim cargos; excludes all joggers and layers', () => {
    const base: Garment = { ...collaredShirtProducts[0], category: 'bottom', id: 'scope-fixture', model: 'jeans' };
    for (const model of ['jeans', 'carpenter-jeans'] as const) expect(collaredShirtBottomAllowed({ ...base, model })).toBe(true);
    expect(collaredShirtBottomAllowed({ ...base, model: 'cargo', texture: 'denim' })).toBe(true);
    for (const model of ['cargo', 'cargo-jogger', 'pleated-jogger', 'shacket'] as const) {
      expect(collaredShirtBottomAllowed({ ...base, model, texture: undefined })).toBe(false);
    }
    expect(collaredShirtBottomAllowed({ ...base, category: 'outerwear' })).toBe(false);
  });

  it('covers the exact reviewed partner/hem keys with independently authored five-component assessments', () => {
    const maxima = [30, 20, 20, 15, 15];
    for (const entry of collaredShirtEntries) {
      const expected = contract.bottomIdsAtReview.flatMap(bottom =>
        [`${entry.garment.id}--${bottom}`, `${entry.garment.id}--${bottom}--untucked`]);
      if (entry.garment.id === floralCollaredShirtId) {
        expect(entry.compositions).toEqual({});
        expect(Object.keys(entry.pendingRecommendations!).sort()).toEqual(expected.sort());
        continue;
      }
      expect(Object.keys(entry.compositions).sort()).toEqual(expected.sort());
      for (const [key, row] of Object.entries(entry.compositions)) {
        expect(row.assessment.points).toHaveLength(5);
        row.assessment.points.forEach((point, index) => {
          expect(Number.isInteger(point)).toBe(true);
          expect(point).toBeGreaterThanOrEqual(0); expect(point).toBeLessThanOrEqual(maxima[index]);
        });
        expect(row.assessment.note).toContain(key.endsWith('--untucked') ? 'untucked full-button' : 'tucked full-button');
        expect(row.assessment.note).toContain('personal fit');
        expect(row.recommendation.status).toBe('held');
        expect(row.recommendation.reason).toBe(row.assessment.note);
      }
    }
  });

  it('declares construction-blocked previews without treating boards or short popovers as qualified model art', () => {
    for (const top of collaredShirtProducts) for (const hem of contract.hems) {
      const recipe = { garmentIds: [top.id, 'deep-black-carpenter-jeans'], hem };
      expect(fullButtonCollaredPreviewPending(recipe)).toBe(true);
      expect(fullButtonCollaredPreviewMetadata(recipe)).toMatchObject({
        status: 'blocked-no-qualified-full-button-base', hem, family: null, sourcePhoto: null,
      });
      expect(fullButtonCollaredPreviewPending({ ...recipe, images: { clean: 'exact-existing' } })).toBe(false);
    }
    expect(fullButtonCollaredPreviewPending({ garmentIds: ['deep-black-collared-popover-shirt', 'black-cargos'] })).toBe(false);
  });
});
