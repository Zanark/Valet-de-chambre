import type { Garment, Recommendation, Outfit } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';

export const plainBrownTeeId = 'warm-brown-solid-oversized-tee';
export const plainBlackTeeId = 'black-solid-oversized-tee';
export const blackAcidWashTeeId = 'black-acid-wash-oversized-tee';
export const blackAcidWashProductLimits = 'Garment-only front reference cut from the supplied image. The visible mottled acid-wash finish, crew collar and dropped sleeves are retained; size, fibre and worn fit are unknown.';

const facts = [
  ['blush-beige-solid-oversized-tee', 'Blush beige', '#c7aea8', 'pink'],
  ['sky-blue-solid-oversized-tee', 'Sky blue', '#86aecb', 'blue'],
  ['light-grey-solid-oversized-tee', 'Light grey', '#bec0c0', 'grey'],
  ['olive-solid-oversized-tee', 'Olive', '#4d5342', 'olive'],
  ['brown-ringer-oversized-tee', 'Brown ringer', '#48392b', 'brown', '#eee9dc'],
  ['navy-ringer-oversized-tee', 'Navy ringer', '#202534', 'navy', '#eee9dc'],
  ['anthracite-grey-solid-oversized-tee', 'Anthracite grey', '#383835', 'charcoal'],
  ['sand-solid-oversized-tee', 'Sand', '#e4d8bf', 'sand'],
  ['mid-blue-solid-oversized-tee', 'Mid blue', '#547598', 'blue'],
  ['algae-green-solid-oversized-tee', 'Algae green', '#858273', 'green'],
  [plainBrownTeeId, 'Warm brown', '#7c503f', 'brown'],
  [plainBlackTeeId, 'Black', '#1a1b1b', 'black'],
  ['warm-off-white-grey-solid-oversized-tee', 'Warm off-white grey', '#e7e5dc', 'grey'],
  ['russet-solid-oversized-tee', 'Russet', '#dd7e76', 'red'],
  ['purple-solid-oversized-tee', 'Purple', '#956c84', 'lilac'],
  ['indian-red-solid-oversized-tee', 'Indian Red', '#92545a', 'red'],
] as const satisfies readonly (readonly [string, string, string, Garment['family'], string?])[];

type OversizedTee = { label: string; garment: Garment; trim?: string; finish?: 'acid-wash' };
const records: OversizedTee[] = facts.map(([id, label, color, family, trim]) => ({
  label, trim,
  garment: {
    id, name: `${label} oversized half sleeve`, color, family, category: 'top',
    model: 'short-sleeve', neckline: 'crew', size: null,
    detail: `Owned ${label.toLowerCase()} oversized crew-neck tee. Plain smooth fabric, not waffle. ${
      trim ? 'Contrasting ivory neckline and sleeve bands. ' : ''
    }Colour approximate; size, fibre, dimensions and personal fit unknown.`,
  } satisfies Garment,
}));

records.push({
  label: 'Black acid wash', finish: 'acid-wash',
  garment: {
    id: blackAcidWashTeeId, name: 'Black Acid Wash Oversized T Shirt', color: '#323231',
    family: 'black', category: 'top', model: 'short-sleeve', neckline: 'crew', size: null,
    detail: 'Oversized plain half-sleeve tee · Dropped shoulders · Round ribbed crew collar · Straight stitched hem · Mottled black acid-wash appearance, not a print, waffle or uniform solid black · Front reference only; size, fibre, dimensions and personal fit unknown',
  },
});

const byId = new Map<string, typeof records[number]>(records.map(record => [record.garment.id, record]));
export const solidOversizedEntries: OnboardedEntry[] = records.map(({ garment }) => ({ garment, compositions: {} }));
export const solidOversizedTees: Garment[] = records.map(({ garment }) => garment);
export const solidOversizedTee = (id: unknown) => typeof id === 'string' ? byId.get(id) : undefined;
export const plainBrownOrBlackTee = (id: string) => id === plainBrownTeeId || id === plainBlackTeeId;
export const solidOversizedTeeIn = (outfit: Outfit) => solidOversizedTee(outfit.topId)
  ?? (outfit.shortSleeveColor?.startsWith('owned-') ? solidOversizedTee(outfit.shortSleeveColor.slice('owned-'.length)) : undefined);

export function solidOversizedRecommendation(tee: typeof records[number], outfit: Outfit, top: Garment, outer: Garment | undefined,
  bottom: Garment, hem: 'tucked' | 'untucked' | null): Omit<Recommendation, keyof Outfit> {
  const styling = outfit.outerId ? `${top.name} tucked under open ${outer!.name}`
    : outer ? `${outer.name} over tucked ${top.name}` : `${top.name}, ${hem}`;
  const trim = tee.trim ? ' with ivory collar and sleeve bands' : '';
  const acidWash = tee.finish === 'acid-wash';
  return {
    title: `${styling} / ${bottom.name}`, status: 'held', score: 0, mood: 'everyday',
    reason: `${styling} with the selected ${bottom.name}. ${acidWash
      ? 'The garment reference shows mottled black acid wash; the model preview retains the base fabric.'
      : `${tee.label} has a smooth fabric surface${trim}.`}`,
    focalPoint: acidWash ? 'The visible mottled black finish' : tee.trim ? 'The contrasting ivory trim' : `The ${tee.label.toLowerCase()} colour field`,
    principle: 'Keep the actual ordered pieces and hem; the independent fashion review is separate from this styling description.',
  };
}
