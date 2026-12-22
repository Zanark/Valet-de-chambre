import { historicalGarments, wardrobe } from './wardrobe';
import { collectionTypes, garmentCollectionType } from './collection-filters';

export type GarmentSpending = { amountInr?: number; shoppingUrl?: string };
export type Spending = Record<string, GarmentSpending>;
const maxAmount = 1_000_000_000;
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
  const groups = collectionTypes.map(type => {
    const garments = wardrobe.filter(garment => garmentCollectionType(garment) === type.id);
    const recorded = garments.filter(garment => spending[garment.id]?.amountInr !== undefined);
    return { id: type.id, label: type.label, owned: garments.length, recorded: recorded.length,
      unknown: garments.length - recorded.length,
      totalPaise: recorded.reduce((sum, garment) => sum + Math.round(spending[garment.id].amountInr! * 100), 0) };
  }).filter(group => group.owned > 0);
  return { owned: wardrobe.length, recorded: groups.reduce((sum, group) => sum + group.recorded, 0),
    unknown: groups.reduce((sum, group) => sum + group.unknown, 0),
    totalPaise: groups.reduce((sum, group) => sum + group.totalPaise, 0), groups };
}

export const formatInr = (paise: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);
