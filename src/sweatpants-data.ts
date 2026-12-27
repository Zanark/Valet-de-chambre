import type { Garment, Outfit } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import { cosplayGarmentIds } from './cosplay-data';
import { solidOversizedTees } from './solid-oversized-tees';
import { ownedSweatpantEntries } from './sweatpants-owned-items';

export type SweatpantGarment = Garment & { category: 'bottom'; model: 'sweatpants' };
export type SweatpantHem = NonNullable<Outfit['tuck']>;
export type SweatpantEntry = Omit<OnboardedEntry, 'garment'> & { garment: SweatpantGarment };

export const sweatpantEntries = ownedSweatpantEntries;

// The general short-sleeve model also includes restricted and unconfirmed cuts.
const oversizedHalfSleeveIds = new Set([
  'charcoal-half-sleeve', 'olive-half-sleeve', 'white-half-sleeve', 'sand-half-sleeve', 'navy-half-sleeve',
  'deep-black-oversized-tee', 'maroon-oversized-tee',
  ...solidOversizedTees.map(tee => tee.id),
]);

export function isSweatpant(garment: Garment | undefined): garment is SweatpantGarment {
  return garment?.category === 'bottom' && garment.model === 'sweatpants';
}

export function sweatpantTopHems(top: Pick<Garment, 'id' | 'category' | 'model' | 'oversizedCut'> | undefined): readonly SweatpantHem[] {
  if (top?.category !== 'top' || cosplayGarmentIds.has(top.id)) return [];
  if (top.model === 'graphic-tee') return ['untucked'];
  return top.model === 'short-sleeve' && (top.oversizedCut === true || oversizedHalfSleeveIds.has(top.id))
    ? ['untucked', 'tucked'] : [];
}

export const sweatpantPreviewLimits = 'No construction-matched worn preview is registered for these sweatpants and this tee/hem. The garment board shows the selected pieces, not worn drape or fit.';
