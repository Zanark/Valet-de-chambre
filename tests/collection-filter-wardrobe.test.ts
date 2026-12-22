import { describe, expect, it } from 'vitest';
import { collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { getGarment, wardrobe } from '../src/wardrobe';

describe('Collection browsing categories', () => {
  it('groups actual shackets with Tops without changing their outerwear identity', () => {
    for (const outer of wardrobe.filter(item => item.category === 'outerwear')) {
      expect(matchesCollection(outer, 'top', 'shackets')).toBe(true);
      expect(matchesCollection(outer, 'bottom', 'all')).toBe(false);
      expect(outer.category).toBe('outerwear');
    }
    expect(garmentCollectionType(getGarment('white-tee'))).toBe('oversized-full-sleeves');
    expect(garmentCollectionType(getGarment('grey-ribbed'))).toBe('ribbed-full-sleeves');
    expect(garmentCollectionType(getGarment('brown-waffle'))).toBe('henley');
  });
  it('uses the owner-confirmed straight denim cuts without inventing cargo denim or jogger cuffs', () => {
    expect(garmentCollectionType(getGarment('black-cargos'))).toBe('cargo-trousers');
    for (const id of ['blue-jeans', 'light-grey-jeans']) {
      expect(garmentCollectionType(getGarment(id))).toBe('straight-fit-jeans');
      expect(getGarment(id).detail).toContain('Straight fit');
    }
    expect(wardrobe.filter(item => matchesCollection(item, 'bottom', 'cargo-jeans')).map(item => item.id))
      .toEqual(wardrobe.filter(item => item.model === 'cargo' && item.texture === 'denim').map(item => item.id));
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
