import { describe, expect, it } from 'vitest';
import { collectionTypes, garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { getGarment, isOutfitGarment, wardrobe } from '../src/wardrobe';
import { collectionAddedDates, sortCollection } from '../src/collection-sort';

describe('Collection browsing categories', () => {
  it('orders recently published cohorts ahead of the earlier Gojo and ten-piece batch in Date added descending', () => {
    const cohorts = [
      ['warm-brown-solid-oversized-tee', 'black-solid-oversized-tee'],
      ['mint-dress-shirt', 'teal-checked-necktie', 'black-clip-on-braces', 'charcoal-tailored-trousers'],
      ['gold-accents-kurta', 'gold-accents-trousers', 'cyan-silver-dupatta-kurta', 'cyan-silver-dupatta-trousers'],
      ['black-kurta', 'black-kurta-pajama', 'yellow-kurta', 'mehendi-kurta', 'full-size-sherwani',
        'burgundy-sherwani-trousers', 'vest-jacket-sherwani', 'pink-sherwani-trousers'],
      ['forest-polo', 'golf-green-polo', 'ivory-cyan-polo'],
      ['olive-ribbed-shacket'],
      ['eepy-graphic-tee'],
      ['blush-beige-solid-oversized-tee', 'sky-blue-solid-oversized-tee', 'light-grey-solid-oversized-tee',
        'olive-solid-oversized-tee', 'brown-ringer-oversized-tee', 'navy-ringer-oversized-tee',
        'anthracite-grey-solid-oversized-tee', 'sand-solid-oversized-tee', 'mid-blue-solid-oversized-tee', 'algae-green-solid-oversized-tee'],
      ['grey-floral-collared-shirt'],
      ['garuda-graphic-tee'],
      ['lavender-gojo-graphic-tee'],
      ['berserk-red-graphic-tee', 'chainsaw-white-graphic-tee', 'berserk-monochrome-graphic-tee',
        'green-red-lineart-graphic-tee', 'van-gogh-skull-graphic-tee', 'deep-black-straight-jeans', 'sand-cargo-joggers',
        'deep-black-carpenter-jeans', 'black-white-checked-collared-shirt', 'washed-blue-snap-collared-shirt'],
      ['mauve-cargo-joggers'],
      ['dark-brown-oversized-hoodie'],
    ];
    const included = new Set(cohorts.flat());
    const items = Object.freeze(wardrobe.filter(item => included.has(item.id)));
    expect(sortCollection(items, 'added', 'desc').map(item => item.id)).toEqual(cohorts.flat());
    expect(sortCollection(items, 'added', 'asc').map(item => item.id)).toEqual([...cohorts].reverse().flat());
    expect(collectionAddedDates['chainsaw-white-graphic-tee']).toEqual({
      addedAt: '2026-12-25T17:57:08Z', sourceCommit: 'ba60e9f7b671f4122cc48bf7e0085920137fc8ad',
      deploymentUrl: 'https://github.com/Zanark/Valet-de-chambre/deployments/github-pages/8847820805',
    });
    expect(collectionAddedDates['deep-black-oversized-tee']).toEqual({
      addedAt: '2026-12-21T17:10:49Z', sourceCommit: '2643dcbec16d723cba9b82e847e75bac8eede6db',
      deploymentUrl: 'https://github.com/Zanark/Valet-de-chambre/deployments/github-pages/8733588685',
    });
  });
  it('orders newly deployed Mandarin garments by their successful publications rather than leaving them behind older pieces', () => {
    const newest = ['navy-striped-mandarin-shirt', 'baby-pink-textured-mandarin-shirt',
      'mint-mandarin-popover-shirt', 'dark-maroon-mandarin-collar-shirt', 'white-tee'];
    const items = [...newest].reverse().map(getGarment);
    expect(sortCollection(items, 'added', 'desc').map(item => item.id)).toEqual(newest);
    expect(sortCollection(items, 'added', 'asc').map(item => item.id)).toEqual([...newest].reverse());
  });
  it('orders the four new solid tees above the older undated batch, without bumping the Anthracite copy edit', () => {
    const fresh = ['warm-off-white-grey-solid-oversized-tee', 'russet-solid-oversized-tee',
      'purple-solid-oversized-tee', 'indian-red-solid-oversized-tee'];
    const earlier = ['navy-wide-leg-sweatpants', 'microsoft-hackathon-graphic-tee', 'anthracite-grey-solid-oversized-tee'];
    for (const id of fresh) {
      expect(collectionAddedDates[id]).toMatchObject({
        addedAt: '2026-12-30T12:39:36Z',
        sourceCommit: '558bf4bb0d91d611d2a9583df27f9178d27fe1e1',
      });
    }
    expect(collectionAddedDates[earlier[2]]?.addedAt).toBe('2026-12-26T02:24:59Z');
    const sorted = sortCollection([...earlier, ...fresh].map(getGarment), 'added', 'desc').map(item => item.id);
    expect(sorted.slice(0, 4)).toEqual(fresh);
    expect(sorted.slice(4)).toEqual(earlier);
  });
  it('sorts recorded online additions in either direction and leaves unknown dates last without changing inventory', () => {
    const items = ['white-tee', 'blue-jeans', 'brown-waffle'].map(getGarment);
    const dates = { garments: { 'white-tee': { addedAt: '2026-12-15T17:55:48Z' },
      'blue-jeans': { addedAt: '2026-12-20T11:00:00Z' } }, unknownGarmentIds: ['brown-waffle'] };
    expect(sortCollection(items, 'added', 'asc', dates).map(item => item.id))
      .toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(sortCollection(items, 'added', 'desc', dates).map(item => item.id))
      .toEqual(['blue-jeans', 'white-tee', 'brown-waffle']);
    expect(sortCollection(items, 'added', 'desc', { ...dates, garments: { ...dates.garments, 'blue-jeans': { addedAt: 'unrecorded' } } }).map(item => item.id))
      .toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(items.map(item => item.id)).toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
  });
  it('puts newly installed IDs in a stable pending cohort without giving them an online date or reviving unknown IDs', () => {
    const freshIds = ['deep-black-straight-jeans', 'grey-floral-collared-shirt'];
    const legacy = { ...getGarment('white-tee'), name: 'New name; new product photo' };
    const items = [getGarment('brown-waffle'), legacy, getGarment(freshIds[0]), getGarment('blue-jeans'), getGarment(freshIds[1])];
    const evidence = {
      garments: { 'white-tee': { addedAt: '2026-12-15T17:55:48Z' }, 'blue-jeans': { addedAt: '2026-12-20T11:00:00Z' } },
      unknownGarmentIds: ['brown-waffle'],
    };
    expect(sortCollection(items, 'added', 'desc', evidence).map(item => item.id))
      .toEqual([...freshIds, 'blue-jeans', 'white-tee', 'brown-waffle']);
    expect(sortCollection(items, 'added', 'asc', evidence).map(item => item.id))
      .toEqual(['white-tee', 'blue-jeans', ...freshIds, 'brown-waffle']);
    const verified = { ...evidence, garments: { ...evidence.garments, [freshIds[0]]: { addedAt: '2026-12-18T09:00:00Z' } } };
    expect(sortCollection(items, 'added', 'desc', verified).map(item => item.id))
      .toEqual([freshIds[1], 'blue-jeans', freshIds[0], 'white-tee', 'brown-waffle']);
  });
  it('keeps stable same-date ties and sorts names, types and original collection order independently', () => {
    const items = [{ ...getGarment('white-tee'), name: 'Zulu' }, { ...getGarment('blue-jeans'), name: 'Beta' },
      { ...getGarment('brown-waffle'), name: 'Alpha' }];
    expect(sortCollection(items, 'name', 'asc').map(item => item.id)).toEqual(['brown-waffle', 'blue-jeans', 'white-tee']);
    expect(sortCollection(items, 'name', 'desc').map(item => item.id)).toEqual(['white-tee', 'blue-jeans', 'brown-waffle']);
    expect(sortCollection(items, 'type', 'asc').map(item => item.id)).toEqual(['brown-waffle', 'white-tee', 'blue-jeans']);
    expect(sortCollection(items, 'collection', 'desc')).toEqual([...items].reverse());
    const tiedDates = { garments: Object.fromEntries(items.map(item => [item.id, { addedAt: '2026-12-15T17:55:48Z' }])), unknownGarmentIds: [] };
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
      expect(matchesCollection(garment, 'all', 'all')).toBe(isOutfitGarment(garment));
    }
    expect(matchesCollection(getGarment('white-tee'), 'bottom', 'oversized-full-sleeves')).toBe(false);
  });
});
