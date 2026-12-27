import { describe, expect, it } from 'vitest';
import { wardrobe } from '../src/wardrobe';
import {
  eepyGraphicTeeId, garudaGraphicTeeId, gojoGraphicTeeId, graphicTeeBottomAllowed, graphicTeeBottomIds, graphicTeeCombinations, graphicTeeEntries, graphicTeeGarmentIds,
  graphicTeeInnerAllowed, graphicTeeKey, graphicTeeProducts, isGraphicTeeSelection,
} from '../src/graphic-tees-data';
import contract from '../src/graphic-tees-contract.json' with { type: 'json' };
import { graphicTeePreviewMetadata, graphicTeeTemplateRoute } from '../src/graphic-tees-preview';
import { compositeGraphicPrint } from '../src/graphic-print-composite';
import { blackSwordsmanGraphicTeeId } from '../src/black-swordsman-graphic-tee-assessments';
import { photoTemplateFor, outfitQuickLook, outfitTemplate } from '../src/outfit-template';
import { outfitCatalogue } from '../src/outfit-catalogue';

const reviewedIds = new Set(contract.garmentIds);
const reviewedLooks = graphicTeeCombinations().filter(look => contract.bottomIdsAtReview.includes(look.bottomId)
  && graphicTeeGarmentIds(look).some(id => reviewedIds.has(id)));

describe('Graphic Tees independent untucked contract', () => {
  it('covers every current ordinary bottom and qualified crew, including the three latest bottoms', () => {
    const bottoms = wardrobe.filter(garment => garment.category === 'bottom'
      && contract.bottomModels.includes(garment.model));
    expect(bottoms.map(bottom => bottom.id).sort()).toEqual([...graphicTeeBottomIds].sort());
    expect(bottoms.every(graphicTeeBottomAllowed)).toBe(true);
    for (const id of contract.innerIdsAtReview) expect(graphicTeeInnerAllowed(wardrobe.find(g => g.id === id)!)).toBe(true);
    for (const id of ['brown-waffle', 'black-henley', 'konoha-leaf-long-sleeve']) {
      expect(graphicTeeInnerAllowed(wardrobe.find(g => g.id === id)!)).toBe(false);
    }
    expect(graphicTeeBottomAllowed({ ...bottoms[0], id: 'reference-bottom' })).toBe(false);
  });
  it('enumerates exact ordered groups without a tucked outer, double inventory identity or costume key', () => {
    const looks = reviewedLooks;
    const expected = contract.garmentIds.flatMap(top => contract.bottomIdsAtReview.flatMap(bottom => [
      `${top}--${bottom}`,
      ...contract.innerIdsAtReview.map(inner => `${inner}--${bottom}--owned-${top}`),
    ]));
    expect(looks.map(graphicTeeKey).sort()).toEqual(expected.sort());
    expect(new Set(looks.map(graphicTeeKey)).size).toBe(840);
    expect(new Set(looks.map(look => graphicTeeGarmentIds(look).join('|'))).size).toBe(840);
    expect(graphicTeeProducts.map(product => product.id)).toEqual([
      ...contract.garmentIds, gojoGraphicTeeId, garudaGraphicTeeId, eepyGraphicTeeId, blackSwordsmanGraphicTeeId,
      'microsoft-hackathon-graphic-tee', 'faaaaaah-graphic-tee', 'lavender-chill-out-graphic-tee', 'unreal-engine-graphic-tee',
    ]);
    for (const product of graphicTeeProducts.filter(garment => reviewedIds.has(garment.id))) {
      expect(product.size).toBeNull(); expect(product.model).toBe('graphic-tee');
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'sand-cargo-joggers' })).toBe(true);
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'sand-cargo-joggers', tuck: 'tucked' })).toBe(false);
      expect(isGraphicTeeSelection({ topId: product.id, bottomId: 'black-cargos', outerId: product.id })).toBe(false);
      expect(isGraphicTeeSelection({ topId: 'black-henley', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${product.id}` })).toBe(false);
      expect(isGraphicTeeSelection({ topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${product.id}`, tuck: 'tucked' })).toBe(false);
    }
  });
  it('joins all exact rows to complete authored assessments without borrowing old ledgers', () => {
    const rows = Object.assign({}, ...graphicTeeEntries.filter(entry => reviewedIds.has(entry.garment.id)).map(entry => entry.compositions));
    expect(Object.keys(rows).sort()).toEqual(reviewedLooks.map(graphicTeeKey).sort());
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
  it('covers every exact composition with print-preserving templates and retains exact editorial priority', () => {
    for (const look of reviewedLooks) {
      const recipe = { garmentIds: graphicTeeGarmentIds(look), hem: look.layered ? 'tucked' : 'untucked' };
      expect(graphicTeePreviewMetadata(recipe)).toMatchObject({
        status: 'ready-masked-photographic-template', graphicTeeHem: 'untucked',
        family: look.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone',
        generatedImageFiles: 0, printPreserving: true,
      });
      expect(graphicTeePreviewMetadata({ ...recipe, images: { clean: 'exact-existing' } })).toBeNull();
    }
    expect(graphicTeePreviewMetadata({ garmentIds: ['navy-half-sleeve', 'black-cargos'] })).toBeNull();
    const recipe = outfitCatalogue().flatMap(group => group.variants)
      .find(recipe => recipe.garmentIds[0] === contract.garmentIds[0])!;
    const invalid = { ...recipe, hem: 'tucked' as const };
    expect(graphicTeeTemplateRoute(invalid)).toBeNull();
    expect(() => photoTemplateFor(invalid)).toThrow(/No qualified Graphic Tees route/);
    expect(outfitTemplate(invalid)).toContain('Model preview unavailable');
    expect(outfitTemplate(invalid)).not.toContain('<canvas');
    const image = { repositoryPath: 'public/retained.webp', webPath: 'retained.webp', revision: null };
    const existing = { ...recipe, images: { clean: image, cover: image } };
    const html = outfitQuickLook(existing);
    expect(html).toContain('data-editorial-key');
    expect(html).toContain('No template substituted');
    expect(html).not.toContain('data-template-key');
  });
  it('transfers exact supplied RGB without touching unmasked or transparent photographic pixels', () => {
    const output = { width: 3, height: 1, data: new Uint8ClampedArray([20, 30, 40, 255, 50, 60, 70, 255, 80, 90, 100, 255]) };
    const artwork = { width: 3, height: 1, data: new Uint8ClampedArray([201, 7, 11, 255, 255, 0, 0, 255, 0, 255, 0, 0]) };
    const mask = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255]);
    compositeGraphicPrint(output, artwork, mask);
    expect([...output.data]).toEqual([201, 7, 11, 255, 50, 60, 70, 255, 80, 90, 100, 255]);
    expect(() => compositeGraphicPrint(output, { ...artwork, width: 1 }, mask)).toThrow(/dimensions/);
    expect(() => compositeGraphicPrint(output, artwork, new Uint8ClampedArray(12))).toThrow(/intersect/);
  });
});
