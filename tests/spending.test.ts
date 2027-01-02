import { describe, expect, it } from 'vitest';
import { initialLife, validateLife } from '../src/life';
import { garmentQuantity, historicalGarments, wardrobe } from '../src/wardrobe';
import { garmentCollectionType } from '../src/collection-filters';
import { mergeSpending, spendingEntry, spendingExport, spendingFromExport, spendingSummary, tagSpending, validShoppingUrl } from '../src/spending';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';

describe('optional private garment spending', () => {
  it('distinguishes unknown and zero, supports link-only tags, edits and removes details independently', () => {
    const state = initialLife(), id = wardrobe[0].id;
    tagSpending(state.garmentSpending, id, spendingEntry('', ' https://any-shop.example/p?size=L&color=black#details '));
    expect(state.garmentSpending[id]).toEqual({ shoppingUrl: 'https://any-shop.example/p?size=L&color=black#details' });
    const owned = wardrobe.reduce((total, { id }) => total + garmentQuantity(id), 0);
    expect(spendingSummary(state.garmentSpending)).toMatchObject({ recorded: 0, unknown: owned, totalPaise: 0 });
    tagSpending(state.garmentSpending, id, spendingEntry('0', ''));
    expect(spendingSummary(state.garmentSpending)).toMatchObject({ recorded: 1, unknown: owned - 1, totalPaise: 0 });
    tagSpending(state.garmentSpending, id, spendingEntry('', ''));
    expect(state.garmentSpending).toEqual({});
    expect(() => tagSpending(state.garmentSpending, 'not-owned', {})).toThrow('owned');
  });

  it('sums integer paise by existing Collection subcategory, counting each owned piece once', () => {
    const spending = { [wardrobe[0].id]: spendingEntry('0.10', ''), [wardrobe[1].id]: spendingEntry('0.20', '') };
    const summary = spendingSummary(spending);
    const owned = wardrobe.reduce((total, { id }) => total + garmentQuantity(id), 0);
    expect(summary.totalPaise).toBe(30);
    expect(summary.owned).toBe(owned);
    expect(summary.groups.reduce((sum, group) => sum + group.owned, 0)).toBe(owned);
    for (const group of summary.groups) {
      expect(group.owned).toBe(wardrobe.filter(garment => garmentCollectionType(garment) === group.id)
        .reduce((sum, { id }) => sum + garmentQuantity(id), 0));
      expect(group.recorded + group.unknown).toBe(group.owned);
    }
  });

  it('counts exactly three Warm sand half sleeves at the unit price on one garment tag', () => {
    const summary = spendingSummary({ 'sand-half-sleeve': spendingEntry('12.34', '') });
    expect(summary).toMatchObject({ recorded: 3, totalPaise: 3702 });
  });

  it.each([
    { id: 'anthracite-grey-solid-oversized-tee', count: 3 },
    { id: 'mid-blue-solid-oversized-tee', count: 2 },
    { id: 'sand-solid-oversized-tee', count: 2 },
    { id: 'algae-green-solid-oversized-tee', count: 2 },
    { id: 'warm-off-white-grey-solid-oversized-tee', count: 2 },
    { id: 'beige-cargo-joggers', count: 2 },
    { id: 'black-cargo-joggers', count: 2 },
  ])('counts $count owned copies of $id from one Spending tag', ({ id, count }) => {
    const summary = spendingSummary({ [id]: spendingEntry('12.34', '') });
    expect(wardrobe.filter(garment => garment.id === id)).toHaveLength(1);
    expect(summary).toMatchObject({ recorded: count, totalPaise: count * 1234 });
  });

  it('accepts arbitrary HTTP(S) hosts and rejects unsafe protocols, invalid money and malformed backups', () => {
    for (const url of ['https://independent-shop.example/path?q=a&x=1#size', 'http://shop.example:8080/a']) {
      expect(validShoppingUrl(url)).toBe(true);
      expect(spendingEntry('', url).shoppingUrl).toBe(url);
    }
    for (const url of ['javascript:alert(1)', 'data:text/html,test', 'file:///a', '//shop.example/p', 'https://', 'not a URL']) {
      expect(() => spendingEntry('', url)).toThrow('http://');
    }
    for (const amount of ['-1', 'NaN', 'Infinity', '1e3', '1.001', '1,000', '1000000000.01']) {
      expect(() => spendingEntry(amount, '')).toThrow('INR');
    }
    for (const entry of [{ amountInr: -1 }, { amountInr: 1.001 }, { amountInr: .0000001 }, { amountInr: Infinity },
      { amountInr: '42' }, { shoppingUrl: 'javascript:alert(1)' }, { amountInr: null }]) {
      expect(() => validateLife({ ...initialLife(), garmentSpending: { [wardrobe[0].id]: entry } })).toThrow('invalid');
    }
    expect(() => validateLife({ ...initialLife(), garmentSpending: { unknown: { amountInr: 2 } } })).toThrow('invalid');
    expect(() => validateLife({ ...initialLife(), garmentSpending: [] })).toThrow('invalid');
  });

  it('normalizes old backups without mutation and preserves legacy records, retired-piece tags and exports', () => {
    const state = initialLife();
    state.boards = [{ id: 'legacy', topId: 'reference-short-tee', bottomId: 'blue-jeans', name: 'Historical',
      positions: [50, 25, 50, 75] }];
    state.laundry = ['white-tee'];
    const { garmentSpending: _, ...old } = state;
    expect(validateLife(old)).toEqual(state);
    expect(old).not.toHaveProperty('garmentSpending');
    tagSpending(state.garmentSpending, wardrobe[0].id, spendingEntry('1890.50', 'http://independent-shop.example/item'));
    const retired = historicalGarments.find(garment => !wardrobe.some(owned => owned.id === garment.id))!;
    state.garmentSpending[retired.id] = { amountInr: 777 };
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored).toEqual(state);
    expect(spendingSummary(restored.garmentSpending).totalPaise).toBe(189050);
    const exported = preferenceExport({ preferences: initialPreferences(), privateData: restored, session: {}, storageWarnings: [] });
    expect(exported.privateTools).toEqual(state);
    expect(exported.privateTools.garmentSpending[retired.id]).toEqual({ amountInr: 777 });
    expect(state.boards).toEqual(old.boards);
  });

  it('round-trips only locally recorded prices and links for owned garments through a Spending export', () => {
    const [first, second, third] = wardrobe.map(g => g.id);
    const retired = historicalGarments.find(g => !wardrobe.some(owned => owned.id === g.id))!.id;
    const fullUrl = 'http://any-shop.example/p?size=L#details';
    const prices = { [first]: { amountInr: 0 }, [second]: { shoppingUrl: fullUrl }, [third]: {}, [retired]: { amountInr: 91 } };
    const packet = spendingExport(prices);
    expect(packet).toEqual({ format: 'valet-spending-export', version: 1, garmentSpending: {
      [first]: { amountInr: 0 }, [second]: { shoppingUrl: fullUrl },
    } });
    expect(spendingFromExport(JSON.parse(JSON.stringify(packet)))).toEqual(packet.garmentSpending);
    packet.garmentSpending[first].amountInr = 9;
    expect(prices[first]).toEqual({ amountInr: 0 });
    expect(prices[retired]).toEqual({ amountInr: 91 });
  });

  it('imports only provided prices and full links from all supported exports, keeping omitted details', () => {
    const [first, second, third] = wardrobe.map(g => g.id);
    const fullUrl = 'https://any-shop.example/p?size=L&colour=black#details';
    const current = {
      [first]: { amountInr: 99, shoppingUrl: 'https://old-shop.example/first' },
      [second]: { amountInr: 15 },
      [third]: { amountInr: 20 },
    };
    const source = { version: 1, ratings: { ignored: 5 }, garmentSpending: {
      [first]: { amountInr: 0 }, [second]: { shoppingUrl: fullUrl }, [third]: {},
    } };
    const expected = { ...current, [first]: { ...current[first], amountInr: 0 }, [second]: { ...current[second], shoppingUrl: fullUrl } };
    for (const raw of [
      { format: 'valet-private-tools', version: 1, data: source },
      { format: 'valet-preference-handoff', version: 1, privateTools: source, preferences: { theme: 'dark' } },
      spendingExport(source.garmentSpending),
    ]) {
      const patch = spendingFromExport(raw);
      expect(mergeSpending(current, patch)).toEqual({ spending: expected, updated: 2 });
      expect(mergeSpending(expected, patch)).toEqual({ spending: expected, updated: 0 });
    }
    expect(current[first].amountInr).toBe(99);
    expect(current[second]).not.toHaveProperty('shoppingUrl');
  });

  it('rejects malformed or unsupported export rows rather than partially importing', () => {
    const id = wardrobe[0].id;
    const backup = (garmentSpending: unknown) => ({ format: 'valet-private-tools', version: 1, data: { version: 1, garmentSpending } });
    for (const entries of [undefined, {}, { [id]: {} }]) expect(() => spendingFromExport(backup(entries))).toThrow('does not contain');
    for (const badTag of [{ amountInr: -2 }, { shoppingUrl: 'javascript:alert(1)' }, { amountInr: 5, extra: true }]) {
      expect(() => spendingFromExport(backup({ [wardrobe[1].id]: { amountInr: 15 }, [id]: badTag }))).toThrow('invalid');
    }
    expect(() => spendingFromExport(backup({ 'not-in-this-wardrobe': { amountInr: 15 } }))).toThrow('unknown garment');
    expect(() => spendingFromExport({ ...backup({ [id]: { amountInr: 15 } }), version: 2 })).toThrow('Valet');
    expect(() => spendingFromExport({ ...spendingExport({ [id]: { amountInr: 15 } }), photos: {} })).toThrow('Valet');
  });
});
