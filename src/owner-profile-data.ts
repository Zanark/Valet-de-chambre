import { initialLife, validateLife, type LifeState } from './life';
import { validSpending } from './spending';
import type { SavedLook } from './storage';
import { outfitKey, validOutfit, wardrobe } from './wardrobe';

type PrivateCollections = Pick<LifeState, 'garmentSpending' | 'ratings' | 'combinationRatings'>;
export type OwnerProfileData = PrivateCollections & { saved: SavedLook[] };
const fields = ['garmentSpending', 'ratings', 'combinationRatings', 'saved'] as const;
const savedFields = ['id', 'topId', 'bottomId', 'outerId', 'tuck', 'layered', 'shortSleeveColor'];
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

function toolsFromExport(value: unknown): { tools: Record<string, unknown>; saved?: unknown[] } {
  if (!record(value) || value.version !== 1) throw new Error('Choose a Valet private tools backup or a Valet preferences export.');
  const handoff = value.format === 'valet-preference-handoff';
  const tools = value.format === 'valet-private-tools' ? value.data : handoff ? value.privateTools : undefined;
  if (!record(tools) || tools.version !== 1) {
    throw new Error('Choose a readable Valet export. No private data was written.');
  }
  if (!handoff) return { tools };
  if (!record(value.preferences) || !Array.isArray(value.preferences.saved)
    || !Array.isArray(value.storageWarnings) || value.storageWarnings.length > 0) {
    throw new Error('Choose a readable Valet export without storage warnings. No private data was written.');
  }
  return { tools, saved: value.preferences.saved };
}

export function validateOwnerProfile(value: unknown): OwnerProfileData {
  if (!record(value) || Object.keys(value).length !== fields.length || !fields.every(field => Object.hasOwn(value, field))) {
    throw new Error('The owner profile contains unsupported fields.');
  }
  if (!validSpending(value.garmentSpending) || !record(value.ratings) || !record(value.combinationRatings)) {
    throw new Error('The owner profile contains invalid spending or ratings.');
  }
  if (!Array.isArray(value.saved) || value.saved.some(look =>
    !validOutfit(look) || !('id' in look) || typeof look.id !== 'string' || look.id !== outfitKey(look)
    || Object.keys(look).some(field => !savedFields.includes(field)))
    || new Set(value.saved.map(look => look.id)).size !== value.saved.length) {
    throw new Error('The owner profile contains an invalid or duplicate saved outfit.');
  }
  const state = validateLife({ ...initialLife(), ratings: value.ratings, combinationRatings: value.combinationRatings,
    garmentSpending: value.garmentSpending });
  return { garmentSpending: state.garmentSpending, ratings: state.ratings, combinationRatings: state.combinationRatings, saved: value.saved };
}

export function ownerProfileFromExport(value: unknown): Partial<OwnerProfileData> {
  const { tools, saved } = toolsFromExport(value);
  const projected = validateOwnerProfile({
    garmentSpending: Object.hasOwn(tools, 'garmentSpending') ? tools.garmentSpending : {},
    ratings: Object.hasOwn(tools, 'ratings') ? tools.ratings : {},
    combinationRatings: Object.hasOwn(tools, 'combinationRatings') ? tools.combinationRatings : {},
    saved: saved ?? [],
  });
  return Object.fromEntries(fields.filter(field => field === 'saved' ? saved !== undefined : Object.hasOwn(tools, field))
    .map(field => [field, projected[field]]));
}

export function ownerSpendingFromExport(value: unknown) {
  const { tools } = toolsFromExport(value);
  if (tools.garmentSpending === undefined) return {};
  if (!record(tools.garmentSpending)) throw new Error('Invalid garment spending in the export.');
  const owned = new Set(wardrobe.map(item => item.id));
  const spending = Object.fromEntries(Object.entries(tools.garmentSpending).filter(([id]) => owned.has(id)));
  if (!validSpending(spending)) throw new Error('A currently owned garment has an invalid price or link in the export.');
  return spending;
}
