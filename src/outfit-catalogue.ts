import { outfitImageCoverage } from './outfit-image-coverage';
import { outfitGarmentIds, type Outfit } from './wardrobe';
import { standaloneCosplayFor } from './standalone-cosplay';
import { aquaDupattaCombinationKey, legacyAquaDupattaKey } from './traditional-wear-data';

export const garmentCombinationKey = (look: Outfit): string => outfitGarmentIds(look).join('--');
export const catalogueImageCoverage = outfitImageCoverage();
const variants = catalogueImageCoverage.combinations;
export type OutfitVariant = typeof variants[number];
export type OutfitCombination = { key: string; variants: OutfitVariant[] };
export function garmentOnlyPreview(recipe?: OutfitVariant) {
  if (recipe?.images) return undefined;
  const preview = recipe?.modelPreview;
  return preview?.status === 'polo-product-only' || preview?.status === 'traditional-product-only'
    || preview?.status === 'sweatpants-board-only' ? preview : undefined;
}
export function suppliedWornPreview(recipe?: OutfitVariant) {
  const preview = recipe?.modelPreview;
  return !recipe?.images && preview && 'image' in preview && preview.status === 'owner-supplied-worn-reference'
    ? preview : undefined;
}
const groups = new Map<string, OutfitCombination>();
for (const variant of variants) {
  const key = variant.garmentIds.join('--');
  const group = groups.get(key) ?? { key, variants: [] };
  group.variants.push(variant);
  groups.set(key, group);
}
export const outfitCatalogue = (): OutfitCombination[] => [...groups.values()];
export function outfitComposition(recipe: OutfitVariant): string {
  const standalone = standaloneCosplayFor(recipe.garmentIds[0]);
  return standalone && 'styleId' in standalone ? standalone.styleId === 'grunge' ? 'skater' : 'long' : recipe.cosplayId ? 'cosplay' : recipe.mode;
}
export const combinationKeys: ReadonlySet<string> = new Set(groups.keys());

export function combinationRatingKey(key: string): string {
  return key === legacyAquaDupattaKey ? `${key}--without-dupatta` : key;
}

export function legacyCombinationKey(key: string): string | undefined {
  return key === aquaDupattaCombinationKey ? legacyAquaDupattaKey : undefined;
}

export const storedCombinationRatingKeys: ReadonlySet<string> = new Set([
  ...[...combinationKeys].map(combinationRatingKey), legacyAquaDupattaKey,
]);

export function explicitCombinationRating(key: string, ratings: Readonly<Record<string, number>>): number | undefined {
  const legacy = legacyCombinationKey(key);
  return ratings[combinationRatingKey(key)] ?? (legacy ? ratings[legacy] : undefined);
}

export function combinationRating(group: OutfitCombination, ratings: Readonly<Record<string, number>>,
  combinationRatings: Readonly<Record<string, number>> = {}): number | undefined {
  const explicit = explicitCombinationRating(group.key, combinationRatings);
  if (explicit !== undefined) return explicit;
  const values = group.variants.flatMap(variant => variant.privateOutfitKeys)
    .map(key => ratings[key]).filter(value => value !== undefined);
  return values.length ? Math.min(...values) : undefined;
}

export function effectiveRatings(ratings: Readonly<Record<string, number>>, combinationRatings: Readonly<Record<string, number>>): Record<string, number> {
  const result = { ...ratings };
  for (const group of groups.values()) {
    const value = explicitCombinationRating(group.key, combinationRatings);
    if (value === undefined) continue;
    for (const variant of group.variants) for (const key of variant.privateOutfitKeys) result[key] = value;
  }
  return result;
}
