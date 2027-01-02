import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { accessoryWornPreview, bodyAccessoryFor } from '../src/body-accessories';
import { businessCasualBraces } from '../src/business-casual-braces-data';
import { combinationRequest, garmentLooks, matchCollection, selectedGarments } from '../src/collection-builder';
import { collectionCategories, collectionTypeInCategory, collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { sortCollection } from '../src/collection-sort';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { garmentCollectionPhoto } from '../src/garment-art';
import { initialLife, rateOutfit } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { publishedSpending } from '../src/published-spending';
import { spendingSummary } from '../src/spending';
import { boardForOutfit } from '../src/outfit-boards';
import { garmentQuantity, getGarment, hasOutfitArtwork, isOutfitGarment, outfitCombinations, outfitGarmentIds, recommendations, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';

it('binds every accessory sticker and distinct worn close-up to reviewed published bytes', () => {
  const file = (path: string) => new URL(`../${path}`, import.meta.url);
  type Photo = { path: string; sha256: string };
  const manifest = JSON.parse(readFileSync(file('config/accessory-photos.json'), 'utf8')) as {
    accessories: { id: string; product: Photo; worn: Photo & { view: string; sourceKind: string } }[];
  };
  expect(manifest.accessories.map(item => item.id).sort()).toEqual(
    wardrobe.filter(item => item.category === 'accessories').map(item => item.id).sort());
  expect(new Set(manifest.accessories.map(item => item.worn.sha256)).size).toBe(manifest.accessories.length);
  expect(manifest.accessories.filter(item => item.worn.sourceKind === 'supplied-reference').map(item => item.id))
    .toEqual(['benyar-business-casual']);
  for (const { id, product, worn } of manifest.accessories) {
    const item = bodyAccessoryFor(id)!;
    expect(worn.view).toBe(item.placement);
    for (const [name, photo] of [[garmentCollectionPhoto(id).name, product], [accessoryWornPreview(item).name, worn]] as const) {
      expect(`public/${editorialPath(name)}`).toBe(photo.path);
      expect(editorialRevision(name)).toBe(photo.sha256.slice(0, 12));
      expect(createHash('sha256').update(readFileSync(file(photo.path))).digest('hex')).toBe(photo.sha256);
    }
  }
});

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
const bodyAccessories = [
  ['silver-watch-ring', 'Silver Watch Ring'],
  ['casio-enticer-silver', 'CASIO Enticer Silver'],
  ['timex-analog-leather-brown-dial', 'TIMEX Analog Leather Brown Dial'],
  ['timex-rose-gold-leather-strap', 'TIMEX Rose Gold Leather Strap'],
  ['carlington-black-pattern-dial', 'CARLINGTON BLACK Pattern Dial'],
  ['timex-green-roman-numerals', 'TIMEX Green Roman Numerals'],
  ['novelty-watch-manga-style', 'Novelty Watch - Manga Style'],
  ['carlington-aqua-steel', 'CARLINGTON Aqua Steel'],
  ['titan-karishma-quartz-green-dial', 'TITAN Karishma Quartz Green Dial'],
  ['benyar-business-casual', 'BENYAR Business Casual'],
  ['sonata-digital-plastic-strap', 'SONATA Digital Plastic Strap'],
  ['amazfit-gtr-2e', 'AmazFit GTR 2e'],
] as const;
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
  ...headwear.map(id => [id, 1] as const)];
const sneakers = ['brown-sneakers', 'black-sneakers', 'dark-grey-sneakers', 'white-sneakers',
  'white-grey-mid-top-sneakers', 'black-chunky-sneakers', 'beige-chunky-sneakers', 'beige-leaf-green-mid-top-sneakers',
  'black-high-top-sneakers'];
const mojari = ['black-glitter-mojari', 'beige-glitter-mojari'];
const inventoryIds = [...[...expected, ...athletic, ...bodyAccessories].map(([id]) => id), ...sneakers, ...mojari, ...belts];
const ids = new Set<string>(inventoryIds);

describe('Inventory-only Collection', () => {
  it('records a single item per reference with the confirmed copy counts and separates the gallery tabs', () => {
    const others = wardrobe.filter(g => matchesCollection(g, 'other', 'all'));
    expect(others.map(g => [g.id, garmentQuantity(g.id)])).toEqual(expected);
    expect(collectionCategories.slice(-4).map(tab => tab.label)).toEqual(['Accessories', 'Athletic', 'Footwear', 'Others']);
    for (const [id] of expected) {
      const item = getGarment(id);
      for (const tab of ['all', 'top', 'bottom', 'accessory', 'accessories', 'athletic', 'footwear'] as const) {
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
  });

  it('moves the existing tie, suspenders and dupatta to Haberdashery without treating belts as outfit pieces', () => {
    const compatibleIds = ['silver-gray-dupatta', 'teal-checked-necktie', 'black-clip-on-braces'];
    const shelf = wardrobe.filter(item => matchesCollection(item, 'accessory', 'all'));
    expect(shelf.map(item => item.id).sort()).toEqual([...compatibleIds, ...belts].sort());
    expect(shelf.filter(isOutfitGarment).map(item => item.id).sort()).toEqual(compatibleIds.sort());
    expect(shelf.filter(item => matchesCollection(item, 'accessory', 'belts')).map(item => item.id)).toEqual(belts);
    for (const id of belts) {
      const item = getGarment(id);
      expect(collectionCategories.filter(tab => matchesCollection(item, tab.id, 'all')).map(tab => tab.label))
        .toEqual(['Haberdashery']);
    }
    expect(collectionTypes.filter(type => collectionTypeInCategory(type, 'all')).map(type => type.id)).not.toContain('belts');
    expect(outfitGarmentIds(matchCollection([...businessCasualBraces.garmentIds])!)).toEqual(businessCasualBraces.garmentIds);
    const aqua: Outfit = { topId: 'cyan-silver-dupatta-kurta', bottomId: 'cyan-silver-dupatta-trousers', accessoryId: 'silver-gray-dupatta' };
    expect(validOutfit(aqua)).toBe(true);
    expect(outfitGarmentIds(matchCollection(outfitGarmentIds(aqua), aqua)!)).toEqual(outfitGarmentIds(aqua));
  });

  it('lists the body accessories in the requested order and gives each a distinct product and worn preview', () => {
    const items = wardrobe.filter(item => matchesCollection(item, 'accessories', 'all'));
    expect(sortCollection(items, 'added', 'desc').map(item => [item.id, item.name])).toEqual(bodyAccessories);
    for (const [index, item] of items.entries()) {
      const ring = index === 0;
      expect(collectionCategories.filter(tab => matchesCollection(item, tab.id, 'all')).map(tab => tab.label))
        .toEqual(['Accessories']);
      expect(matchesCollection(item, 'accessories', ring ? 'rings' : 'watches')).toBe(true);
      expect(garmentQuantity(item.id)).toBe(1);
      expect(editorialPath(garmentCollectionPhoto(item.id).name)).toBe(`editorial/accessories/products/${item.id}-sticker-v1.webp`);
      const preview = accessoryWornPreview(bodyAccessoryFor(item.id)!);
      expect(editorialPath(preview.name)).toBe(`editorial/accessories/worn/${item.id}-worn-v1.webp`);
      expect(preview.alt).toBe(`${item.name} worn on a ${ring ? 'finger' : 'wrist'}`);
    }
    const preview = accessoryWornPreview({ id: 'future-necklace', name: 'Future necklace', placement: 'neck' });
    expect(preview).toMatchObject({ label: 'Neck close-up', alt: 'Future necklace worn on the neck' });
    expect(bodyAccessoryFor('future-necklace')).toBeUndefined();
  });

  it('records sport gear only in Athletic and counts each pictured pair as one unit', () => {
    const gear = wardrobe.filter(g => matchesCollection(g, 'athletic', 'all'));
    expect(gear.map(g => [g.id, garmentCollectionType(g), garmentQuantity(g.id)])).toEqual(athletic);
    expect(matchesCollection(getGarment('brown-cargo-joggers'), 'bottom', 'cargo-joggers')).toBe(true);
    for (const item of gear) {
      for (const tab of ['all', 'top', 'bottom', 'accessory', 'other', 'footwear'] as const) {
        expect(matchesCollection(item, tab, 'all')).toBe(false);
      }
    }
    const spending = spendingSummary({
      'black-padded-cycling-shorts': { amountInr: 12.34 },
      'navy-blue-panel-jersey': { amountInr: 0 },
    });
    expect(spending.groups.find(group => group.id === 'cycling-shorts'))
      .toMatchObject({ owned: 2, recorded: 2, unknown: 0, totalPaise: 2468 });
    expect(spending.groups.find(group => group.id === 'athletic-short-sleeves'))
      .toMatchObject({ recorded: 1, totalPaise: 0 });
    const groups = spending.groups.filter(group => ['bandanas', 'arm-sleeves'].includes(group.id));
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
      expect(collectionCategories.filter(tab => matchesCollection(item, tab.id, 'all')).map(tab => tab.id))
        .toEqual(['footwear']);
    }
    const spending = spendingSummary({
      'brown-sneakers': { amountInr: 10.25 },
      'black-glitter-mojari': { amountInr: 20.15 },
    });
    expect(spending.groups.find(group => group.id === 'sneakers'))
      .toMatchObject({ owned: 9, recorded: 1, unknown: 8, totalPaise: 1025 });
    expect(spending.groups.find(group => group.id === 'mojari'))
      .toMatchObject({ owned: 2, recorded: 1, unknown: 1, totalPaise: 2015 });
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
  });

  it('never promotes an inventory-only item to a selectable, rated, scored or prospective outfit', () => {
    const catalogue = outfitCatalogue().flatMap(group => group.variants);
    expect(catalogue.some(variant => variant.garmentIds.some(id => ids.has(id)))).toBe(false);
    expect(outfitCombinations(true).some(outfit => outfitGarmentIds(outfit).some(id => ids.has(id)))).toBe(false);
    expect(recommendations().some(look => outfitGarmentIds(look).some(id => ids.has(id)))).toBe(false);
    for (const id of inventoryIds) {
      const pieces = [id, 'white-tee', 'black-cargos'];
      expect(garmentLooks(id)).toEqual([]);
      expect(matchCollection(pieces)).toBeUndefined();
      expect(() => selectedGarments(pieces)).toThrow('Inventory-only');
      expect(() => combinationRequest(pieces, 'https://example.test/')).toThrow('Inventory-only');
    }
    const ordinary = { topId: 'white-tee', bottomId: 'black-cargos' };
    for (const id of ['light-grey-jersey-vest', 'black-swimming-trunks', ...sneakers, ...mojari, ...belts, ...bodyAccessories.map(([id]) => id)]) {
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
      { id: 'sleeveless-vests', owned: 15, recorded: 15, unknown: 0, totalPaise: 349500 },
      { id: 'jersey-vests', owned: 6, recorded: 6, unknown: 0, totalPaise: 100200 },
    ]);
    expect(publishedSpending['maroon-sleeveless-vest']).toEqual({ amountInr: 233 });
    expect(summary.groups.find(group => group.id === 'boxer-shorts'))
      .toMatchObject({ owned: 10, recorded: 10, unknown: 0, totalPaise: 399000 });
    expect(publishedSpending['white-athletic-shorts']).toEqual({ amountInr: 0 });
    expect(summary.groups.find(group => group.id === 'casual-shorts'))
      .toMatchObject({ owned: 7, recorded: 7, unknown: 0, totalPaise: 719500 });
    expect(summary.groups.find(group => group.id === 'ankle-socks'))
      .toMatchObject({ owned: 10, recorded: 0, unknown: 10, totalPaise: 0 });
    expect(summary.groups.find(group => group.id === 'full-length-socks'))
      .toMatchObject({ owned: 19, recorded: 0, unknown: 19, totalPaise: 0 });
  });
});
