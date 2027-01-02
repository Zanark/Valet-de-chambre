import { garmentQuantity, historicalGarments, wardrobe, type Garment } from './wardrobe';
import { collectionTypes, garmentCollectionType } from './collection-filters';

export type GarmentSpending = { amountInr?: number; shoppingUrl?: string };
export type Spending = Record<string, GarmentSpending>;
const maxAmount = 1_000_000_000;
const spendingExportFormat = 'valet-spending-export';
const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

export function validShoppingUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 8192 || value !== value.trim()) return false;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !!url.hostname;
  } catch { return false; }
}

export function validSpending(value: unknown): value is Spending {
  if (!isRecord(value)) return false;
  const ids = new Set([...wardrobe, ...historicalGarments].map(garment => garment.id));
  return Object.entries(value).every(([id, entry]) => ids.has(id) && isRecord(entry)
    && Object.keys(entry).every(key => key === 'amountInr' || key === 'shoppingUrl')
    && (entry.amountInr === undefined || (typeof entry.amountInr === 'number'
      && Number.isFinite(entry.amountInr) && entry.amountInr >= 0 && entry.amountInr <= maxAmount
      && entry.amountInr === Math.round(entry.amountInr * 100) / 100))
    && (entry.shoppingUrl === undefined || validShoppingUrl(entry.shoppingUrl)));
}

export function spendingExport(spending: Readonly<Spending>) {
  const garmentSpending: Spending = {};
  for (const { id } of wardrobe) {
    const tag = spending[id];
    if (!tag || (tag.amountInr === undefined && tag.shoppingUrl === undefined)) continue;
    garmentSpending[id] = {
      ...(tag.amountInr === undefined ? {} : { amountInr: tag.amountInr }),
      ...(tag.shoppingUrl === undefined ? {} : { shoppingUrl: tag.shoppingUrl }),
    };
  }
  return { format: spendingExportFormat, version: 1, garmentSpending };
}

export function spendingTagsFromExport(value: unknown): unknown {
  if (isRecord(value) && value.format === spendingExportFormat && value.version === 1
      && Object.keys(value).length === 3 && Object.hasOwn(value, 'garmentSpending')) {
    return value.garmentSpending;
  }
  const state = isRecord(value) && value.version === 1
    ? value.format === 'valet-private-tools' ? value.data
      : value.format === 'valet-preference-handoff' ? value.privateTools : undefined
    : undefined;
  if (!isRecord(state) || state.version !== 1) throw new Error('Choose a Valet spending export, private tools backup or preferences export.');
  return state.garmentSpending;
}

export function spendingFromExport(value: unknown): Spending {
  const spending = spendingTagsFromExport(value);
  if (spending === undefined) throw new Error('This export does not contain any garment prices or shopping links.');
  if (!validSpending(spending)) throw new Error('The export contains an unknown garment, an invalid INR price or an invalid shopping link. No spending was changed.');
  const entries = Object.entries(spending).filter(([, tag]) => tag.amountInr !== undefined || tag.shoppingUrl !== undefined);
  if (!entries.length) throw new Error('This export does not contain any garment prices or shopping links.');
  return Object.fromEntries(entries);
}

export function mergeSpending(current: Spending, imported: Spending): { spending: Spending; updated: number } {
  const spending = { ...current };
  let updated = 0;
  for (const [id, tag] of Object.entries(imported)) {
    const next = { ...spending[id], ...tag };
    if (next.amountInr !== spending[id]?.amountInr || next.shoppingUrl !== spending[id]?.shoppingUrl) {
      spending[id] = next;
      updated++;
    }
  }
  return { spending, updated };
}

export function spendingEntry(amount: string, url: string): GarmentSpending {
  const entry: GarmentSpending = {};
  amount = amount.trim(); url = url.trim();
  if (amount) {
    if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || Number(amount) > maxAmount) {
      throw new Error('Enter INR from 0 to 1,000,000,000 with at most two decimal places, or leave cost blank for unknown.');
    }
    entry.amountInr = Number(amount);
  }
  if (url) {
    if (!validShoppingUrl(url)) throw new Error('Use a complete http:// or https:// shopping URL (up to 8,192 characters), or leave the link blank.');
    entry.shoppingUrl = url;
  }
  return entry;
}

export function tagSpending(spending: Spending, id: string, entry: GarmentSpending): void {
  if (!wardrobe.some(garment => garment.id === id)) throw new Error('Choose an owned garment to tag.');
  if (!validSpending({ [id]: entry })) throw new Error('This garment spending tag is invalid.');
  if (entry.amountInr === undefined && !entry.shoppingUrl) delete spending[id];
  else spending[id] = { ...entry };
}

export function spendingSummary(spending: Spending) {
  const count = (garments: readonly Garment[]) => garments.reduce((sum, item) => sum + garmentQuantity(item.id), 0);
  const groups = collectionTypes.map(type => {
    const garments = wardrobe.filter(garment => garmentCollectionType(garment) === type.id);
    const priced = garments.filter(garment => spending[garment.id]?.amountInr !== undefined);
    const owned = count(garments), recorded = count(priced);
    return { id: type.id, label: type.label, owned, recorded, unknown: owned - recorded,
      totalPaise: priced.reduce((sum, garment) => sum + Math.round(spending[garment.id].amountInr! * 100) * garmentQuantity(garment.id), 0) };
  }).filter(group => group.owned > 0);
  return { owned: count(wardrobe), recorded: groups.reduce((sum, group) => sum + group.recorded, 0),
    unknown: groups.reduce((sum, group) => sum + group.unknown, 0),
    totalPaise: groups.reduce((sum, group) => sum + group.totalPaise, 0), groups };
}

export const formatInr = (paise: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);
