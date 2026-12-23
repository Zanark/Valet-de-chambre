import { describeOutfit, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, wardrobe, type Outfit } from './wardrobe';

export type WardrobeInsight = {
  look: Outfit;
  key: string;
  garmentIds: string[];
  rating?: number;
  excluded: boolean;
  relatedRatings: number;
  affinity: number;
  editorialRank: number;
};

const ownedIds = new Set(wardrobe.map(garment => garment.id));
export const compositionIdentity = (look: Outfit): string =>
  `${outfitGarmentIds(look).join('--')}--${outfitTuck(look) ?? 'layered'}`;

const compositions = new Map<string, Outfit[]>();
const editorialRanks = new Map<string, number>();
for (const look of outfitCombinations()) {
  if (outfitUsesReference(look) || !outfitGarmentIds(look).every(id => ownedIds.has(id))) continue;
  const identity = compositionIdentity(look);
  const group = compositions.get(identity) ?? [];
  group.push(look);
  compositions.set(identity, group);
  editorialRanks.set(outfitKey(look), describeOutfit(look).score);
}

export function wardrobeInsights(ratings: Readonly<Record<string, number>>): WardrobeInsight[] {
  const entries = [...compositions.entries()].map(([key, aliases]) => {
    const rated = aliases.filter(look => ratings[outfitKey(look)] !== undefined)
      .sort((a, b) => ratings[outfitKey(a)] - ratings[outfitKey(b)] || outfitKey(a).localeCompare(outfitKey(b)));
    const look = rated[0] ?? aliases[0];
    const rating = rated.length ? ratings[outfitKey(look)] : undefined;
    return { look, key, garmentIds: outfitGarmentIds(look), rating, excluded: rating !== undefined && rating <= 2,
      relatedRatings: 0, affinity: 0, editorialRank: editorialRanks.get(outfitKey(look))! };
  });
  const samples = entries.filter(entry => entry.rating !== undefined);
  for (const entry of entries) {
    let weighted = 0, weight = 0;
    for (const sample of samples) {
      if (sample.key === entry.key) continue;
      const overlap = sample.garmentIds.filter(id => entry.garmentIds.includes(id)).length;
      if (!overlap) continue;
      const similarity = overlap / new Set([...sample.garmentIds, ...entry.garmentIds]).size;
      weighted += (sample.rating! - 3) * similarity;
      weight += similarity;
      entry.relatedRatings++;
    }
    // Shared pieces are tentative evidence about a combination, never a garment ban.
    entry.affinity = weight ? weighted / weight * entry.relatedRatings / (entry.relatedRatings + 3) : 0;
  }
  const tier = (entry: WardrobeInsight) => entry.rating === undefined ? 0 : entry.rating - 2;
  return entries.sort((a, b) => Number(a.excluded) - Number(b.excluded) || tier(b) - tier(a)
    || b.affinity - a.affinity || b.editorialRank - a.editorialRank || a.key.localeCompare(b.key));
}

export function suggestedRotation(entries: readonly WardrobeInsight[], date: string) {
  const start = new Date(`${date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(start.valueOf()) || start.toISOString().slice(0, 10) !== date) {
    throw new Error('Cannot prepare a rotation without a valid local date.');
  }
  const remaining = entries.filter(entry => !entry.excluded);
  const deck: WardrobeInsight[] = [], recentTops: string[] = [];
  while (remaining.length) {
    const next = remaining.findIndex(candidate => !recentTops.slice(-2).includes(candidate.garmentIds[0]));
    const [entry] = remaining.splice(next < 0 ? 0 : next, 1);
    deck.push(entry); recentTops.push(entry.garmentIds[0]);
  }
  if (!deck.length) return [];
  const offset = ((Math.floor(start.valueOf() / 86_400_000) % deck.length) + deck.length) % deck.length;
  const used = new Set<string>();
  return Array.from({ length: 7 }, (_, index) => {
    const entry = deck[(offset + index) % deck.length];
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + index);
    const repeated = used.has(entry.key);
    used.add(entry.key);
    return { date: day.toISOString().slice(0, 10), entry, repeated };
  });
}

export function automaticCapsule(entries: readonly WardrobeInsight[]) {
  const eligible = entries.filter(entry => !entry.excluded);
  const garments = new Set(eligible[0]?.garmentIds ?? []);
  const covered = (ids: ReadonlySet<string>) => eligible.filter(entry => entry.garmentIds.every(id => ids.has(id)));
  const combinations = (choices: readonly WardrobeInsight[]) => new Set(choices.map(entry => entry.garmentIds.join('--'))).size;
  while (garments.size && garments.size < 4) {
    let selected: string | undefined, gain = 0;
    for (const id of [...new Set(eligible.flatMap(entry => entry.garmentIds))]) {
      if (garments.has(id)) continue;
      const increase = combinations(covered(new Set([...garments, id]))) - combinations(covered(garments));
      if (increase > gain) { gain = increase; selected = id; }
    }
    if (!selected) break;
    garments.add(selected);
  }
  const outfits = covered(garments);
  return { garmentIds: [...garments], outfits, garmentSets: combinations(outfits) };
}
