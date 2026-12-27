import { describe, expect, it } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection, selectedGarments } from '../src/collection-builder';
import { collectionCategories, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { sortCollection } from '../src/collection-sort';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { initialLife, rateOutfit } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { publishedSpending } from '../src/published-spending';
import { spendingSummary } from '../src/spending';
import { boardForOutfit } from '../src/outfit-boards';
import { garmentQuantity, getGarment, hasOutfitArtwork, outfitCombinations, outfitGarmentIds, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';

const pricedSleeveless = [
  ['white-sleeveless-vest', 2], ['pink-sleeveless-vest', 3], ['mint-sleeveless-vest', 3],
  ['navy-sleeveless-vest', 3], ['black-sleeveless-vest', 3],
] as const;
const sleeveless = [...pricedSleeveless, ['maroon-sleeveless-vest', 1] as const];
const jersey = [
  ['black-jersey-vest', 2], ['red-striped-jersey-vest', 1],
  ['light-grey-jersey-vest', 2], ['olive-jersey-vest', 1],
] as const;
const shorts = [
  ['navy-adidas-shorts', 1], ['lilac-relaxed-shorts', 1], ['white-waffle-texture-shorts', 1],
  ['white-athletic-shorts', 1], ['black-active-shorts', 1], ['navy-jersey-shorts', 1], ['heather-grey-shorts', 1],
] as const;
const socks = [
  ['grey-striped-ankle-socks', 1], ['navy-blue-ankle-socks', 1], ['black-adidas-ankle-socks', 3],
  ['black-striped-ankle-socks', 1], ['dark-grey-artengo-ankle-socks', 1], ['heather-grey-ankle-socks', 1],
  ['white-grey-ankle-socks', 1], ['orange-grip-ankle-socks', 1],
] as const;
const crewSocks = [
  ['grey-striped-crew-socks', 1], ['white-crew-socks', 2], ['navy-ribbed-crew-socks', 1], ['cream-ribbed-crew-socks', 1],
  ['olive-ribbed-crew-socks', 1], ['black-jockey-crew-socks', 2], ['navy-jockey-crew-socks', 1], ['grey-jockey-crew-socks', 2],
  ['navy-adidas-crew-socks', 1], ['off-white-adidas-crew-socks', 1], ['black-adidas-crew-socks', 1], ['brown-adidas-crew-socks', 1],
  ['charcoal-ribbed-crew-socks', 1], ['beige-ribbed-crew-socks', 1],
  ['white-crocodile-crew-socks', 1], ['black-ribbed-crew-socks', 1],
] as const;
const headwear = ['konoha-head-band', 'white-ediko-cap', 'black-ediko-cap'] as const;
const belts = ['hook-belt', 'nylon-belt', 'matte-black-leather-belt', 'stretch-belt',
  'glossy-buckle-leather-belt', 'shirt-tucker-belt'] as const;
const athletic = [
  ['black-swimming-trunks', 'swimming-trunks', 1],
  ['black-swimming-cap', 'swimming-caps', 1],
  ['green-accent-swimming-goggles', 'swimming-goggles', 1],
  ['black-padded-cycling-shorts', 'cycling-shorts', 2],
  ['black-bandana', 'bandanas', 5],
  ['yellow-floral-bandana', 'bandanas', 3],
  ['black-arm-sleeves', 'arm-sleeves', 2],
  ['back-support-belt', 'back-support', 1],
  ['black-knee-sleeves', 'knee-sleeves', 1],
  ['blue-black-fitness-gloves', 'fitness-gloves', 1],
  ['green-emblem-wrist-support-band', 'wrist-support', 1],
  ['grey-melange-quarter-zip-jersey', 'quarter-zip-jerseys', 1],
  ['ochre-yellow-quarter-zip-jersey', 'quarter-zip-jerseys', 1],
  ['bewakoof-brown-athletic-joggers', 'athletic-joggers', 1],
  ['bewakoof-blue-athletic-joggers', 'athletic-joggers', 1],
  ['black-performance-tee', 'athletic-short-sleeves', 1],
  ['navy-blue-panel-jersey', 'athletic-short-sleeves', 1],
  ['turquoise-navy-jersey', 'athletic-short-sleeves', 1],
  ['neon-green-athletic-jersey', 'athletic-short-sleeves', 1],
  ['red-adidas-cotton-athletic-jersey', 'athletic-short-sleeves', 1],
  ['red-adidas-three-stripe-athletic-jersey', 'athletic-short-sleeves', 1],
  ['orange-adidas-training-jersey', 'athletic-short-sleeves', 1],
  ['black-batman-athletic-tee', 'athletic-short-sleeves', 1],
  ['black-cuffed-athletic-joggers', 'athletic-joggers', 1],
  ['black-active-joggers', 'athletic-joggers', 1],
  ['black-lounge-joggers', 'athletic-joggers', 1],
  ['black-paisley-athletic-joggers', 'athletic-joggers', 1],
  ['black-side-stripe-athletic-joggers', 'athletic-joggers', 1],
] as const;
const expected = [...sleeveless, ...jersey, ['checked-boxer-shorts', 10] as const, ...shorts, ...socks, ...crewSocks,
  ...headwear.map(id => [id, 1] as const), ...belts.map(id => [id, 1] as const)];
const sneakers = ['brown-sneakers', 'black-sneakers', 'dark-grey-sneakers', 'white-sneakers',
  'white-grey-mid-top-sneakers', 'black-chunky-sneakers', 'beige-chunky-sneakers', 'beige-leaf-green-mid-top-sneakers',
  'black-high-top-sneakers'];
const mojari = ['black-glitter-mojari', 'beige-glitter-mojari'];
const inventoryIds = [...[...expected, ...athletic].map(([id]) => id), ...sneakers, ...mojari];
const ids = new Set<string>(inventoryIds);

describe('Inventory-only Collection', () => {
  it('records a single item per reference with the confirmed copy counts and separates the gallery tabs', () => {
    const others = wardrobe.filter(g => matchesCollection(g, 'other', 'all'));
    expect(others.map(g => [g.id, garmentQuantity(g.id)])).toEqual(expected);
    expect(collectionCategories.slice(-4).map(tab => tab.label)).toEqual(['Accessories', 'Athletic', 'Footwear', 'Others']);
    for (const [id] of expected) {
      const item = getGarment(id);
      for (const tab of ['all', 'top', 'bottom', 'accessory', 'athletic', 'footwear'] as const) {
        expect(matchesCollection(item, tab, 'all')).toBe(false);
      }
    }
    expect(sleeveless.map(([id]) => garmentCollectionType(getGarment(id)))).toEqual(Array(6).fill('sleeveless-vests'));
    expect(jersey.map(([id]) => garmentCollectionType(getGarment(id)))).toEqual(Array(4).fill('jersey-vests'));
    expect(garmentCollectionType(getGarment('checked-boxer-shorts'))).toBe('boxer-shorts');
    expect(others.filter(item => matchesCollection(item, 'other', 'casual-shorts')).map(item => item.id))
      .toEqual(shorts.map(([id]) => id));
    expect(others.filter(item => matchesCollection(item, 'other', 'ankle-socks')).map(item => item.id))
      .toEqual(socks.map(([id]) => id));
    expect(others.filter(item => matchesCollection(item, 'other', 'full-length-socks')).map(item => item.id))
      .toEqual(crewSocks.map(([id]) => id));
    expect(others.filter(item => matchesCollection(item, 'other', 'headwear')).map(item => item.id))
      .toEqual(headwear);
    expect(others.filter(item => matchesCollection(item, 'other', 'belts')).map(item => item.id))
      .toEqual(belts);
  });

  it('records sport gear only in Athletic and counts each pictured pair as one unit', () => {
    const gear = wardrobe.filter(g => matchesCollection(g, 'athletic', 'all'));
    expect(gear.map(g => [g.id, garmentCollectionType(g), garmentQuantity(g.id)])).toEqual(athletic);
    expect(matchesCollection(getGarment('brown-cargo-joggers'), 'bottom', 'cargo-joggers')).toBe(true);
    for (const item of gear) {
      for (const tab of ['all', 'top', 'bottom', 'accessory', 'other', 'footwear'] as const) {
        expect(matchesCollection(item, tab, 'all')).toBe(false);
      }
      if (item.id !== 'back-support-belt') expect(publishedSpending[item.id]).toBeUndefined();
    }
    const groups = spendingSummary(publishedSpending).groups.filter(group => ['bandanas', 'arm-sleeves'].includes(group.id));
    expect(groups).toMatchObject([
      { id: 'bandanas', owned: 8, recorded: 0, unknown: 8, totalPaise: 0 },
      { id: 'arm-sleeves', owned: 2, recorded: 0, unknown: 2, totalPaise: 0 },
    ]);
  });

  it('lists each verified footwear design as one pair, in only its own type and spending group', () => {
    const items = wardrobe.filter(g => matchesCollection(g, 'footwear', 'all'));
    for (const [type, group] of [['sneakers', sneakers], ['mojari', mojari]] as const) {
      expect(items.filter(g => matchesCollection(g, 'footwear', type)).map(g => g.id)).toEqual(group);
    }
    expect(items).toHaveLength(11);
    for (const item of items) {
      expect(garmentQuantity(item.id)).toBe(1);
      expect(item.size).toBeNull();
      expect(publishedSpending[item.id]).toBeUndefined();
      expect(collectionCategories.filter(tab => matchesCollection(item, tab.id, 'all')).map(tab => tab.id))
        .toEqual(['footwear']);
    }
    const spending = spendingSummary(publishedSpending);
    expect(spending.groups.find(group => group.id === 'sneakers')).toMatchObject({ owned: 9, recorded: 0, unknown: 9 });
    expect(spending.groups.find(group => group.id === 'mojari')).toMatchObject({ owned: 2, recorded: 0, unknown: 2 });
  });

  it('records the supplied belt prices once per owned unit and leaves the nylon link empty', () => {
    expect(publishedSpending['hook-belt']).toEqual({ amountInr: 249, shoppingUrl: 'https://www.amazon.in/dp/B0H3BZDTXR' });
    expect(publishedSpending['nylon-belt']).toEqual({ amountInr: 189 });
    expect(publishedSpending['matte-black-leather-belt']).toEqual({ amountInr: 189, shoppingUrl: 'https://www.amazon.in/dp/B0854J6N67' });
    expect(publishedSpending['stretch-belt']).toEqual({ amountInr: 189, shoppingUrl: 'https://www.amazon.in/dp/B07H8162RL' });
    expect(publishedSpending['glossy-buckle-leather-belt']).toEqual({ amountInr: 699, shoppingUrl: 'https://www.amazon.in/dp/B0CNKKXNC5' });
    expect(publishedSpending['shirt-tucker-belt']).toEqual({ amountInr: 399, shoppingUrl: 'https://amzn.in/d/0eC0Ou3J' });
    expect(publishedSpending['back-support-belt']).toEqual({ amountInr: 299, shoppingUrl: 'https://www.amazon.in/dp/B0CBMTNKPZ' });
    expect(spendingSummary(publishedSpending).groups.filter(group => ['belts', 'back-support'].includes(group.id)))
      .toMatchObject([
        { id: 'belts', owned: 6, recorded: 6, unknown: 0, totalPaise: 191400 },
        { id: 'back-support', owned: 1, recorded: 1, unknown: 0, totalPaise: 29900 },
      ]);
    for (const id of headwear) expect(publishedSpending[id]).toBeUndefined();
  });

  it('never promotes an inventory-only item to a selectable, rated, scored or prospective outfit', () => {
    const catalogue = outfitCatalogue().flatMap(group => group.variants);
    expect(catalogue.some(variant => variant.garmentIds.some(id => ids.has(id)))).toBe(false);
    expect(outfitCombinations(true).some(outfit => outfitGarmentIds(outfit).some(id => ids.has(id)))).toBe(false);
    for (const id of inventoryIds) {
      const pieces = [id, 'white-tee', 'black-cargos'];
      expect(garmentLooks(id)).toEqual([]);
      expect(matchCollection(pieces)).toBeUndefined();
      expect(() => selectedGarments(pieces)).toThrow('Inventory-only');
      expect(() => combinationRequest(pieces, 'https://example.test/')).toThrow('Inventory-only');
    }
    const ordinary = { topId: 'white-tee', bottomId: 'black-cargos' };
    for (const id of ['light-grey-jersey-vest', 'black-swimming-trunks', ...sneakers, ...mojari]) {
      for (const outfit of [
        { ...ordinary, topId: id }, { ...ordinary, bottomId: id }, { ...ordinary, outerId: id },
        { ...ordinary, accessoryId: id }, { ...ordinary, layered: true, shortSleeveColor: `owned-${id}` },
      ]) expect(validOutfit(outfit)).toBe(false);
      expect(() => rateOutfit(initialLife(), { ...ordinary, topId: id }, 4)).toThrow('supported outfit');
      expect(() => fashionReviewIfAvailable({ ...ordinary, outerId: id })).toThrow('valid wardrobe composition');
      expect(boardForOutfit({ ...ordinary, accessoryId: id } as Outfit)).toBeUndefined();
      expect(hasOutfitArtwork({ ...ordinary, shortSleeveColor: `owned-${id}`, layered: true })).toBe(false);
    }
  });

  it('sorts by physical copies in both directions and keeps equal quantities in collection order', () => {
    const items = ['white-sleeveless-vest', 'navy-sleeveless-vest', 'pink-sleeveless-vest',
      'mint-sleeveless-vest', 'olive-jersey-vest', 'black-sleeveless-vest'].map(getGarment);
    expect(sortCollection(items, 'quantity', 'desc').map(item => item.id))
      .toEqual(['navy-sleeveless-vest', 'pink-sleeveless-vest', 'mint-sleeveless-vest',
        'black-sleeveless-vest', 'white-sleeveless-vest', 'olive-jersey-vest']);
    expect(sortCollection(items, 'quantity', 'asc').map(item => item.id))
      .toEqual(['olive-jersey-vest', 'white-sleeveless-vest', 'navy-sleeveless-vest',
        'pink-sleeveless-vest', 'mint-sleeveless-vest', 'black-sleeveless-vest']);
  });

  it('keeps the approved unit prices and counts each owned copy in Spending', () => {
    for (const [id] of pricedSleeveless) expect(publishedSpending[id]).toEqual({
      amountInr: 233, shoppingUrl: 'https://www.amazon.in/dp/B0GS6JZXY9',
    });
    for (const [id] of jersey) expect(publishedSpending[id]).toEqual({
      amountInr: 167, shoppingUrl: 'https://www.amazon.in/dp/B0FLX3D1LN',
    });
    const summary = spendingSummary(publishedSpending);
    const groups = summary.groups.filter(group => ['sleeveless-vests', 'jersey-vests'].includes(group.id));
    expect(groups).toMatchObject([
      { id: 'sleeveless-vests', owned: 15, recorded: 14, unknown: 1, totalPaise: 326200 },
      { id: 'jersey-vests', owned: 6, recorded: 6, unknown: 0, totalPaise: 100200 },
    ]);
    expect(publishedSpending['maroon-sleeveless-vest']).toBeUndefined();
    expect(summary.groups.find(group => group.id === 'boxer-shorts'))
      .toMatchObject({ owned: 10, recorded: 0, unknown: 10, totalPaise: 0 });
    expect(summary.groups.find(group => group.id === 'casual-shorts'))
      .toMatchObject({ owned: 7, recorded: 0, unknown: 7, totalPaise: 0 });
    expect(summary.groups.find(group => group.id === 'ankle-socks'))
      .toMatchObject({ owned: 10, recorded: 0, unknown: 10, totalPaise: 0 });
    expect(summary.groups.find(group => group.id === 'full-length-socks'))
      .toMatchObject({ owned: 19, recorded: 0, unknown: 19, totalPaise: 0 });
  });
});
