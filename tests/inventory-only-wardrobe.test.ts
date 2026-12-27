import { describe, expect, it } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection, selectedGarments } from '../src/collection-builder';
import { collectionCategories, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { sortCollection } from '../src/collection-sort';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { initialLife, rateOutfit } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { publishedSpending } from '../src/published-spending';
import { spendingSummary } from '../src/spending';
import { garmentQuantity, getGarment, outfitCombinations, outfitGarmentIds, validOutfit, wardrobe } from '../src/wardrobe';

const sleeveless = [
  ['white-sleeveless-vest', 1], ['pink-sleeveless-vest', 2], ['mint-sleeveless-vest', 3],
  ['navy-sleeveless-vest', 3], ['black-sleeveless-vest', 3],
] as const;
const jersey = [
  ['black-jersey-vest', 2], ['red-striped-jersey-vest', 1],
  ['light-grey-jersey-vest', 2], ['olive-jersey-vest', 1],
] as const;
const expected = [...sleeveless, ...jersey];
const ids = new Set<string>(expected.map(([id]) => id));

describe('Inventory-only Others', () => {
  it('records a single item per reference with the confirmed copy counts and separates the gallery tabs', () => {
    const others = wardrobe.filter(g => matchesCollection(g, 'other', 'all'));
    expect(others.map(g => [g.id, garmentQuantity(g.id)])).toEqual(expected);
    expect(collectionCategories.slice(-2).map(tab => tab.label)).toEqual(['Accessories', 'Others']);
    for (const [id] of expected) {
      const item = getGarment(id);
      for (const tab of ['all', 'top', 'bottom', 'accessory'] as const) {
        expect(matchesCollection(item, tab, 'all')).toBe(false);
      }
    }
    expect(sleeveless.map(([id]) => garmentCollectionType(getGarment(id)))).toEqual(Array(5).fill('sleeveless-vests'));
    expect(jersey.map(([id]) => garmentCollectionType(getGarment(id)))).toEqual(Array(4).fill('jersey-vests'));
  });

  it('never promotes an inventory-only item to a selectable, rated, scored or prospective outfit', () => {
    const catalogue = outfitCatalogue().flatMap(group => group.variants);
    expect(catalogue.some(variant => variant.garmentIds.some(id => ids.has(id)))).toBe(false);
    expect(outfitCombinations(true).some(outfit => outfitGarmentIds(outfit).some(id => ids.has(id)))).toBe(false);
    for (const [id] of expected) {
      const pieces = [id, 'white-tee', 'black-cargos'];
      expect(garmentLooks(id)).toEqual([]);
      expect(matchCollection(pieces)).toBeUndefined();
      expect(() => selectedGarments(pieces)).toThrow('Inventory-only');
      expect(() => combinationRequest(pieces, 'https://example.test/')).toThrow('Inventory-only');
    }
    const id = 'light-grey-jersey-vest';
    const ordinary = { topId: 'white-tee', bottomId: 'black-cargos' };
    for (const outfit of [
      { ...ordinary, topId: id }, { ...ordinary, bottomId: id }, { ...ordinary, outerId: id },
      { ...ordinary, accessoryId: id }, { ...ordinary, layered: true, shortSleeveColor: `owned-${id}` },
    ]) expect(validOutfit(outfit)).toBe(false);
    expect(() => rateOutfit(initialLife(), { ...ordinary, topId: id }, 4)).toThrow('supported outfit');
    expect(() => fashionReviewIfAvailable({ ...ordinary, outerId: id })).toThrow('valid wardrobe composition');
  });

  it('sorts by physical copies in both directions and keeps equal quantities in collection order', () => {
    const items = ['white-sleeveless-vest', 'navy-sleeveless-vest', 'pink-sleeveless-vest',
      'mint-sleeveless-vest', 'olive-jersey-vest', 'black-sleeveless-vest'].map(getGarment);
    expect(sortCollection(items, 'quantity', 'desc').map(item => item.id))
      .toEqual(['navy-sleeveless-vest', 'mint-sleeveless-vest', 'black-sleeveless-vest',
        'pink-sleeveless-vest', 'white-sleeveless-vest', 'olive-jersey-vest']);
    expect(sortCollection(items, 'quantity', 'asc').map(item => item.id))
      .toEqual(['white-sleeveless-vest', 'olive-jersey-vest', 'pink-sleeveless-vest',
        'navy-sleeveless-vest', 'mint-sleeveless-vest', 'black-sleeveless-vest']);
  });

  it('keeps the approved unit prices and counts all eighteen copies in Spending', () => {
    for (const [id] of sleeveless) expect(publishedSpending[id]).toEqual({
      amountInr: 233, shoppingUrl: 'https://www.amazon.in/dp/B0GS6JZXY9',
    });
    for (const [id] of jersey) expect(publishedSpending[id]).toEqual({
      amountInr: 167, shoppingUrl: 'https://www.amazon.in/dp/B0FLX3D1LN',
    });
    const summary = spendingSummary(publishedSpending);
    const groups = summary.groups.filter(group => ['sleeveless-vests', 'jersey-vests'].includes(group.id));
    expect(groups).toMatchObject([
      { id: 'sleeveless-vests', owned: 12, recorded: 12, unknown: 0, totalPaise: 279600 },
      { id: 'jersey-vests', owned: 6, recorded: 6, unknown: 0, totalPaise: 100200 },
    ]);
  });
});
