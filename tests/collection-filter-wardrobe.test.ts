import { describe, expect, it } from 'vitest';
import { collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { getGarment, wardrobe } from '../src/wardrobe';

describe('Collection browsing categories', () => {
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
