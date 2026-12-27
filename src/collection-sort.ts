import { garmentQuantity, type Garment } from './wardrobe';
import { collectionTypes, garmentCollectionType } from './collection-filters';
import publications from './collection-added.json' with { type: 'json' };

export const collectionSortMethods = [
  { id: 'collection', label: 'Collection order' },
  { id: 'added', label: 'Date added online' },
  { id: 'name', label: 'Name' },
  { id: 'type', label: 'Garment type' },
  { id: 'quantity', label: 'Number of pieces' },
] as const;
export type CollectionSort = typeof collectionSortMethods[number]['id'];
export type CollectionSortDirection = 'asc' | 'desc';
type AdditionEvidence = {
  garments: Readonly<Partial<Record<string, { addedAt: string }>>>;
  unknownGarmentIds: readonly string[];
};
export const collectionAddedDates: AdditionEvidence['garments'] = publications.garments;

function collectionDate(id: string, evidence: AdditionEvidence) {
  const record = Object.hasOwn(evidence.garments, id) ? evidence.garments[id] : undefined;
  const timestamp = Date.parse(record?.addedAt ?? '');
  if (Number.isFinite(timestamp)) return { state: 'dated', timestamp } as const;
  if (record || evidence.unknownGarmentIds.includes(id)) return { state: 'unknown' } as const;
  return { state: 'pending' } as const;
}

export function collectionDateState(id: string) {
  return collectionDate(id, publications).state;
}

export function sortCollection(items: readonly Garment[], method: CollectionSort, direction: CollectionSortDirection,
  evidence: AdditionEvidence = publications): Garment[] {
  const factor = direction === 'asc' ? 1 : -1;
  const typeNames = new Map(collectionTypes.map(type => [type.id, type.label]));
  const compareText = (a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true });
  return items.map((item, index) => ({ item, index, date: method === 'added' ? collectionDate(item.id, evidence) : null })).sort((a, b) => {
    let order = 0;
    if (method === 'collection') order = a.index - b.index;
    else if (method === 'name') order = compareText(a.item.name, b.item.name);
    else if (method === 'type') order = compareText(typeNames.get(garmentCollectionType(a.item)) ?? '',
      typeNames.get(garmentCollectionType(b.item)) ?? '');
    else if (method === 'quantity') order = garmentQuantity(a.item.id) - garmentQuantity(b.item.id);
    else if (a.date && b.date) {
      if (a.date.state !== b.date.state) {
        if (a.date.state === 'unknown' || b.date.state === 'unknown') return a.date.state === 'unknown' ? 1 : -1;
        return a.date.state === 'pending' ? factor : -factor;
      }
      if (a.date.state === 'dated' && b.date.state === 'dated') order = a.date.timestamp - b.date.timestamp;
    }
    return factor * order || a.index - b.index;
  }).map(({ item }) => item);
}
