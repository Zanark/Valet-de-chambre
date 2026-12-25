import { describe, expect, it } from 'vitest';
import { collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { getGarment, wardrobe } from '../src/wardrobe';
import { collectionAddedDates, sortCollection } from '../src/collection-sort';

describe('Collection browsing categories', () => {
  it('places all ten newly published garments first descending and last among dated garments ascending with stable ties', () => {
    const newestIds = new Set([
      'deep-black-straight-jeans', 'sand-cargo-joggers', 'deep-black-carpenter-jeans',
      'black-white-checked-collared-shirt', 'washed-blue-snap-collared-shirt',
      'berserk-red-graphic-tee', 'chainsaw-white-graphic-tee', 'berserk-monochrome-graphic-tee',
      'green-red-lineart-graphic-tee', 'van-gogh-skull-graphic-tee',
    ]);
    const original = [...wardrobe];
    const newest = original.filter(item => newestIds.has(item.id));
    expect(newest).toHaveLength(10);
    const descending = sortCollection(wardrobe, 'added', 'desc');
    const ascending = sortCollection(wardrobe, 'added', 'asc');
    const ascendingRecorded = ascending.filter(item => collectionAddedDates[item.id]);
    const gojo = getGarment('lavender-gojo-graphic-tee');
    expect(descending.slice(0, 11)).toEqual([gojo, ...newest]);
    expect(ascendingRecorded.slice(-11)).toEqual([...newest, gojo]);
    expect(descending.slice(11).every(item => !newestIds.has(item.id))).toBe(true);
    expect(ascendingRecorded.slice(0, -11).every(item => !newestIds.has(item.id))).toBe(true);
    expect(wardrobe).toEqual(original);
    expect([...descending, ...ascending].every(item => original.includes(item))).toBe(true);
  });
  it('orders newly deployed Mandarin garments by their successful publications rather than leaving them behind older pieces', () => {
    const newest = ['navy-striped-mandarin-shirt', 'baby-pink-textured-mandarin-shirt',
      'mint-mandarin-popover-shirt', 'dark-maroon-mandarin-collar-shirt', 'white-tee'];
    const items = [...newest].reverse().map(getGarment);
    expect(sortCollection(items, 'added', 'desc').map(item => item.id)).toEqual(newest);
    expect(sortCollection(items, 'added', 'asc').map(item => item.id)).toEqual([...newest].reverse());
  });
  it('sorts recorded online additions in either direction and leaves unknown dates last without changing inventory', () => {
    const items = ['white-tee', 'blue-jeans', 'brown-waffle'].map(getGarment);
    const dates = { 'white-tee': { addedAt: '2026-12-15T17:55:48Z' },
      'blue-jeans': { addedAt: '2026-12-20T11:00:00Z' } };
    expect(sortCollection(items, 'added', 'asc', dates).map(item => item.id))
      .toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(sortCollection(items, 'added', 'desc', dates).map(item => item.id))
      .toEqual(['blue-jeans', 'white-tee', 'brown-waffle']);
    expect(sortCollection(items, 'added', 'desc', { ...dates, 'blue-jeans': { addedAt: 'unrecorded' } }).map(item => item.id))
      .toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(items.map(item => item.id)).toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
  });
  it('keeps stable same-date ties and sorts names, types and original collection order independently', () => {
    const items = [{ ...getGarment('white-tee'), name: 'Zulu' }, { ...getGarment('blue-jeans'), name: 'Beta' },
      { ...getGarment('brown-waffle'), name: 'Alpha' }];
    expect(sortCollection(items, 'name', 'asc').map(item => item.id)).toEqual(['brown-waffle', 'blue-jeans', 'white-tee']);
    expect(sortCollection(items, 'name', 'desc').map(item => item.id)).toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(sortCollection(items, 'type', 'asc').map(item => item.id)).toEqual(['brown-waffle', 'white-tee', 'blue-jeans']);
    expect(sortCollection(items, 'collection', 'desc')).toEqual([...items].reverse());
    const tiedDates = Object.fromEntries(items.map(item => [item.id, { addedAt: '2026-12-15T17:55:48Z' }]));
    expect(sortCollection(items, 'added', 'asc', tiedDates)).toEqual(items);
    expect(sortCollection(items, 'added', 'desc', tiedDates)).toEqual(items);
    expect(sortCollection([], 'added', 'desc')).toEqual([]);
  });
  it('groups actual shackets with Tops without changing their outerwear identity', () => {
    for (const outer of wardrobe.filter(item => item.category === 'outerwear' && item.model === 'shacket')) {
      expect(matchesCollection(outer, 'top', 'shackets')).toBe(true);
      expect(matchesCollection(outer, 'bottom', 'all')).toBe(false);
      expect(outer.category).toBe('outerwear');
    }
    expect(garmentCollectionType(getGarment('white-tee'))).toBe('oversized-full-sleeves');
    expect(garmentCollectionType(getGarment('grey-ribbed'))).toBe('ribbed-full-sleeves');
    expect(garmentCollectionType(getGarment('brown-waffle'))).toBe('henley');
    expect(matchesCollection(getGarment('naruto-jacket'), 'top', 'cosplay')).toBe(true);
    expect(matchesCollection(getGarment('naruto-jacket'), 'top', 'shackets')).toBe(false);
    expect(matchesCollection(getGarment('kakashi-jacket'), 'top', 'cosplay')).toBe(true);
    expect(matchesCollection(getGarment('kakashi-jacket'), 'top', 'shackets')).toBe(false);
    expect(matchesCollection(getGarment('yuji-itadori-hoodie'), 'top', 'cosplay')).toBe(true);
    expect(matchesCollection(getGarment('yuji-itadori-hoodie'), 'top', 'hoodies')).toBe(false);
  });
  it('uses the owner-confirmed cargo denim and separate straight-fit denim without inventing jogger cuffs', () => {
    for (const id of ['black-cargos', 'deep-charcoal-cargos', 'olive-cargos']) {
      expect(getGarment(id)).toMatchObject({ id, model: 'cargo', texture: 'denim', size: null });
      expect(getGarment(id).name).toContain('cargo jeans');
      expect(garmentCollectionType(getGarment(id))).toBe('cargo-jeans');
      expect(matchesCollection(getGarment(id), 'bottom', 'cargo-trousers')).toBe(false);
    }
    for (const id of ['blue-jeans', 'light-grey-jeans']) {
      expect(garmentCollectionType(getGarment(id))).toBe('straight-fit-jeans');
      expect(getGarment(id).detail).toContain('Straight fit');
    }
    expect(wardrobe.filter(item => matchesCollection(item, 'bottom', 'cargo-jeans')).map(item => item.id))
      .toEqual(['black-cargos', 'deep-charcoal-cargos', 'olive-cargos', 'indigo-cargo-jeans']);
    expect(wardrobe.filter(item => matchesCollection(item, 'all', 'jackets'))).toEqual([]);
  });
  it('partitions every owned garment once and intersects the parent with the type', () => {
    for (const garment of wardrobe) {
      expect(collectionTypes.filter(type => matchesCollection(garment, type.category, type.id))).toHaveLength(1);
      expect(matchesCollection(garment, 'all', 'all')).toBe(true);
    }
    expect(matchesCollection(getGarment('white-tee'), 'bottom', 'oversized-full-sleeves')).toBe(false);
  });
});
