import type { Garment } from './wardrobe';
import { collectionTypes, garmentCollectionType } from './collection-filters';
import publications from './collection-added.json' with { type: 'json' };

export const collectionSortMethods = [
  { id: 'collection', label: 'Collection order' },
  { id: 'added', label: 'Date added online' },
  { id: 'name', label: 'Name' },
  { id: 'type', label: 'Garment type' },
] as const;
export type CollectionSort = typeof collectionSortMethods[number]['id'];
export type CollectionSortDirection = 'asc' | 'desc';
type AdditionDates = Readonly<Record<string, { addedAt: string }>>;
export const collectionAddedDates: AdditionDates = publications.garments;

export function sortCollection(items: readonly Garment[], method: CollectionSort, direction: CollectionSortDirection,
  dates: AdditionDates = collectionAddedDates): Garment[] {
  const factor = direction === 'asc' ? 1 : -1;
  const typeNames = new Map(collectionTypes.map(type => [type.id, type.label]));
  const compareText = (a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true });
  return items.map((item, index) => ({ item, index })).sort((a, b) => {
    let order = 0;
    if (method === 'collection') order = a.index - b.index;
    else if (method === 'name') order = compareText(a.item.name, b.item.name);
    else if (method === 'type') order = compareText(typeNames.get(garmentCollectionType(a.item)) ?? '',
      typeNames.get(garmentCollectionType(b.item)) ?? '');
    else {
      const left = Date.parse(dates[a.item.id]?.addedAt ?? '');
      const right = Date.parse(dates[b.item.id]?.addedAt ?? '');
      if (Number.isFinite(left) !== Number.isFinite(right)) return Number.isFinite(left) ? -1 : 1;
      if (Number.isFinite(left)) order = left - right;
    }
    return factor * order || a.index - b.index;
  }).map(({ item }) => item);
}
