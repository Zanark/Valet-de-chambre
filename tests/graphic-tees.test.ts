import { describe, expect, it } from 'vitest';
import { wardrobe } from '../src/wardrobe';
import {
  graphicTeeBottomAllowed, graphicTeeCombinations, graphicTeeEntries, graphicTeeGarmentIds,
  graphicTeeInnerAllowed, graphicTeeKey, graphicTeeProducts, isGraphicTeeSelection,
} from '../src/graphic-tees-data';
import contract from '../src/graphic-tees-contract.json' with { type: 'json' };
import { graphicTeePreviewMetadata } from '../src/graphic-tees-preview';

describe('Graphic Tees independent untucked contract', () => {
  it('covers every current ordinary bottom and qualified crew, including the three latest bottoms', () => {
    const bottoms = wardrobe.filter(garment => garment.category === 'bottom'
      && contract.bottomModels.includes(garment.model));
    expect(bottoms.map(bottom => bottom.id).sort()).toEqual([...contract.bottomIdsAtReview].sort());
    expect(bottoms.every(graphicTeeBottomAllowed)).toBe(true);
    for (const id of contract.innerIdsAtReview) expect(graphicTeeInnerAllowed(wardrobe.find(g => g.id === id)!)).toBe(true);
    for (const id of ['brown-waffle', 'black-henley', 'konoha-leaf-long-sleeve']) {
      expect(graphicTeeInnerAllowed(wardrobe.find(g => g.id === id)!)).toBe(false);
    }
    expect(graphicTeeBottomAllowed({ ...bottoms[0], id: 'reference-bottom' })).toBe(false);
  });
  it('enumerates exact ordered groups without a tucked outer, double inventory identity or costume key', () => {
    const looks = graphicTeeCombinations();
    const expected = contract.garmentIds.flatMap(top => contract.bottomIdsAtReview.flatMap(bottom => [
      `${top}--${bottom}`,
      ...contract.innerIdsAtReview.map(inner => `${inner}--${bottom}--owned-${top}`),
    ]));
    expect(looks.map(graphicTeeKey).sort()).toEqual(expected.sort());
    expect(new Set(looks.map(graphicTeeKey)).size).toBe(840);
    expect(new Set(looks.map(look => graphicTeeGarmentIds(look).join('|'))).size).toBe(840);
    expect(graphicTeeProducts).toHaveLength(5);
    for (const product of graphicTeeProducts) {
      expect(product.size).toBeNull(); expect(product.model).toBe('graphic-tee');
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'sand-cargo-joggers' })).toBe(true);
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'sand-cargo-joggers', tuck: 'tucked' })).toBe(false);
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'black-cargos', outerId: product.id })).toBe(false);
      expect(isGraphicTeeSelection({ topId: 'black-henley', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${product.id}` })).toBe(false);
      expect(isGraphicTeeSelection({ topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${product.id}`, tuck: 'tucked' })).toBe(false);
    }
  });
  it('joins all exact rows to complete authored assessments without borrowing old ledgers', () => {
    const rows = Object.assign({}, ...graphicTeeEntries.map(entry => entry.compositions));
    expect(Object.keys(rows).sort()).toEqual(graphicTeeCombinations().map(graphicTeeKey).sort());
    for (const [key, row] of Object.entries(rows) as [string, typeof graphicTeeEntries[number]['compositions'][string]][]) {
      expect(row.assessment.points).toHaveLength(5);
      row.assessment.points.forEach((point, i) => {
        expect(Number.isInteger(point)).toBe(true); expect(point).toBeGreaterThanOrEqual(0);
        expect(point).toBeLessThanOrEqual([30, 20, 20, 15, 15][i]);
      });
      expect(row.assessment.note).toContain('UNTUCKED');
      expect(row.assessment.note).toContain('personal fit');
      expect(row.assessment.note).toContain(key.includes('--owned-') ? 'full-sleeve inner' : 'standalone');
      expect(row.recommendation.reason).toBe(row.assessment.note);
    }
  });
  it('blocks generic recolouring but never suppresses an existing exact editorial or its failure route', () => {
    for (const look of graphicTeeCombinations()) {
      const recipe = { garmentIds: graphicTeeGarmentIds(look), hem: look.layered ? 'tucked' : 'untucked' };
      expect(graphicTeePreviewMetadata(recipe)).toMatchObject({
        status: 'blocked-no-qualified-print-preserving-base', graphicTeeHem: 'untucked',
        family: null, sourcePhoto: null, generatedImageFiles: 0,
      });
      expect(graphicTeePreviewMetadata({ ...recipe, images: { clean: 'exact-existing' } })).toBeNull();
    }
    expect(graphicTeePreviewMetadata({ garmentIds: ['navy-half-sleeve', 'black-cargos'] })).toBeNull();
  });
});
