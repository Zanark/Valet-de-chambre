import { describeOutfit, getGarment, hasOutfitArtwork, historicalGarments, outfitCombinations, outfitGarmentIds, outfitHasSweatpants, outfitKey, outfitMode, outfitTuck, outfitUsesReference, outfitWardrobe, recommendations, validOutfit, wardrobe, type Garment, type Mood, type Outfit, type Recommendation } from './wardrobe';
import { businessCasualBracesRole } from './business-casual-braces-data';
export { outfitKey } from './wardrobe';
import { wardrobeInsights } from './wardrobe-insights';
import { combinationKeys, combinationRatingKey, effectiveRatings, legacyCombinationKey, storedCombinationRatingKeys } from './outfit-catalogue';
import { isLegacyAquaPair, silverGrayDupattaId } from './traditional-wear-data';
import { validSpending, type Spending } from './spending';

export type WearEntry = Outfit & {
  id: string; date: string; occasion: string; note: string;
  verdict: 'again' | 'adjust' | 'avoid'; favorite: boolean; photo?: string;
};
export type Board = Outfit & { id: string; name: string; positions: number[] };
export type Plan = Outfit & { date: string; note: string };
export type Capsule = { id: string; name: string; garments: string[]; outfits: Outfit[]; requested: number; possible: number };
export type LifeState = {
  version: 1; revision: number; diary: WearEntry[]; boards: Board[]; laundry: string[];
  blocked: string[]; skipped: { date: string; key: string }[]; plans: Plan[];
  capsules: Capsule[]; photos: Record<string, string>; referenceColors: string[];
  ratings: Record<string, number>;
  combinationRatings: Record<string, number>;
  recommendationHistory: { date: string; key: string }[];
  garmentSpending: Spending;
};
export const initialLife = (): LifeState => ({
  version: 1, revision: 0, diary: [], boards: [], laundry: [], blocked: [],
  skipped: [], plans: [], capsules: [], photos: {}, referenceColors: [], ratings: {}, combinationRatings: {}, recommendationHistory: [], garmentSpending: {},
});
export const today = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export function validDate(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
    && !Number.isNaN(Date.parse(s)) && new Date(`${s}T12:00:00Z`).toISOString().slice(0, 10) === s;
}
const text = (v: unknown, max = 1200): v is string => typeof v === 'string' && v.length <= max;
const id = (v: unknown): v is string => text(v, 100) && /^[a-zA-Z0-9:_-]+$/.test(v);
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v: unknown, max: number, check: (v: unknown) => boolean): boolean => Array.isArray(v) && v.length <= max && v.every(check);
const supportedGarments = [...wardrobe, ...historicalGarments];
const garmentId = (v: unknown): v is string => supportedGarments.some(g => g.id === v);
const pairKeys = new Set(outfitCombinations(true).map(outfitKey));
// Historical base capsules stay valid; explicit owned shacket compositions retain all three pieces.
const ownedPairKeys = new Set(outfitCombinations().filter(o => o.outerId || (outfitMode(o) !== 'layered'
  && o.topId !== 'reference-short-tee' && (!o.tuck || (outfitMode(o) === 'short' && o.tuck === 'tucked'))
  && !o.shortSleeveColor)).map(outfitKey));
const hex = (v: unknown): v is string => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v);
export const photoData = (v: unknown): v is string => typeof v === 'string' && v.length <= 900_000
  && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v);

export function validateLife(value: unknown): LifeState {
  if (!record(value) || value.version !== 1 || !Number.isSafeInteger(value.revision) || Number(value.revision) < 0
    || (value.garmentSpending !== undefined && !validSpending(value.garmentSpending))
    || !record(value.photos) || Object.keys(value.photos).length > Math.max(40, supportedGarments.length)
    || !Object.entries(value.photos).every(([key, data]) => id(key) && photoData(data))
    || !list(value.referenceColors, 5, hex)
    || !list(value.laundry, supportedGarments.length, garmentId)
    || !list(value.blocked, pairKeys.size, v => typeof v === 'string' && pairKeys.has(v))
    || (value.ratings !== undefined && (!record(value.ratings) || Object.keys(value.ratings).length > pairKeys.size
      || !Object.entries(value.ratings).every(([key, rating]) => pairKeys.has(key)
        && typeof rating === 'number' && Number.isInteger(rating) && rating >= 1 && rating <= 5)))
    || (value.combinationRatings !== undefined && (!record(value.combinationRatings)
      || !Object.entries(value.combinationRatings).every(([key, rating]) => storedCombinationRatingKeys.has(key)
        && typeof rating === 'number' && Number.isInteger(rating) && rating >= 1 && rating <= 5)))
    || (value.recommendationHistory !== undefined && !list(value.recommendationHistory, pairKeys.size * 4,
      v => record(v) && validDate(v.date) && typeof v.key === 'string' && pairKeys.has(v.key)))
    || !list(value.skipped, 100, v => record(v) && validDate(v.date) && typeof v.key === 'string' && pairKeys.has(v.key))
    || !list(value.boards, 30, v => record(v) && id(v.id) && text(v.name, 100)
      && Array.isArray(v.positions) && v.positions.length === 4 && v.positions.every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100) && validOutfit(v))
    || !list(value.plans, 100, v => record(v) && validDate(v.date) && text(v.note) && validOutfit(v))
    || !list(value.diary, 400, v => record(v) && id(v.id) && validDate(v.date)
      && text(v.occasion, 100) && text(v.note) && ['again', 'adjust', 'avoid'].includes(String(v.verdict))
      && typeof v.favorite === 'boolean' && (v.photo === undefined || (id(v.photo) && record(value.photos) && photoData(value.photos[v.photo]))) && validOutfit(v))
    || !list(value.capsules, 15, v => record(v) && id(v.id) && text(v.name, 100)
      && Number.isInteger(v.requested) && Number(v.requested) >= 1 && Number(v.requested) <= 14
      && Number.isInteger(v.possible) && Number(v.possible) >= 1 && Number(v.possible) <= ownedPairKeys.size
      && list(v.garments, supportedGarments.length, garmentId) && Array.isArray(v.outfits) && v.outfits.length <= 14
      && v.outfits.length > 0 && v.outfits.length <= Number(v.requested)
      && new Set(v.outfits.filter(validOutfit).map(outfitKey)).size <= Number(v.possible)
      && v.outfits.every(o => validOutfit(o) && o.shortSleeveColor === undefined && ownedPairKeys.has(outfitKey(o))
        && Array.isArray(v.garments) && outfitGarmentIds(o).every(id => (v.garments as unknown[]).includes(id)
          || id === silverGrayDupattaId && isLegacyAquaPair(o) && o.accessoryId === undefined)))) {
    throw new Error('Private wardrobe data is invalid or from an unsupported version. Existing data was not replaced.');
  }
  const state = value as LifeState;
  for (const entries of [state.diary, state.boards, state.capsules]) {
    if (new Set(entries.map(e => e.id)).size !== entries.length) throw new Error('Private wardrobe data contains duplicate identities.');
  }
  if (new Set(state.plans.map(p => p.date)).size !== state.plans.length) throw new Error('Private plan contains duplicate dates.');
  const history = state.recommendationHistory ?? [];
  if (new Set(history.map(entry => `${entry.date}:${entry.key}`)).size !== history.length) {
    throw new Error('Private recommendation history contains duplicate entries.');
  }
  return { ...state, ratings: state.ratings ?? {}, combinationRatings: state.combinationRatings ?? {}, recommendationHistory: history, garmentSpending: state.garmentSpending ?? {} };
}

export function rateCombination(state: LifeState, key: string, rating?: number): void {
  if (!combinationKeys.has(key)) throw new Error('Choose an owned garment combination.');
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) throw new Error('Choose a whole-number personal rating from 1 to 5.');
  if (rating === undefined) {
    const legacy = legacyCombinationKey(key);
    if (legacy) delete state.combinationRatings[legacy];
    delete state.combinationRatings[combinationRatingKey(key)];
  }
  else state.combinationRatings[combinationRatingKey(key)] = rating;
}

export function rateOutfit(state: LifeState, outfit: Outfit, rating?: number): void {
  if (!validOutfit(outfit)) throw new Error('Choose a supported outfit to rate.');
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new Error('Choose a whole-number personal rating from 1 to 5.');
  }
  const key = outfitKey(outfit);
  if (rating === undefined) delete state.ratings[key];
  else state.ratings[key] = rating;
}

const pickIdentity = (look: Outfit): string => [...outfitGarmentIds(look), outfitTuck(look) ?? 'layered'].join('--');
const ownedPickSupported = (look: Outfit) => !outfitUsesReference(look) && !outfitHasSweatpants(look)
  && (hasOutfitArtwork(look) || ((getGarment(look.bottomId).model === 'carpenter-jeans'
    || getGarment(look.topId).model === 'graphic-tee'
    || wardrobe.some(g => g.model === 'graphic-tee' && look.shortSleeveColor === `owned-${g.id}`)
    || getGarment(look.topId).model === 'mandarin-shirt' || getGarment(look.topId).model === 'collared-popover-shirt' || getGarment(look.topId).model === 'collared-shirt'
    || ['polo-shirt', 'kurta', 'sherwani'].includes(getGarment(look.topId).model)) && validOutfit(look)));
const ownedPickAliases = new Map(outfitCombinations().filter(ownedPickSupported)
  .map(look => [outfitKey(look), pickIdentity(look)]));
const ownedPickIdentities = new Set(ownedPickAliases.values());
const ownedPicks = [...new Map(outfitCombinations().filter(ownedPickSupported)
  .map(look => [pickIdentity(look), look])).values()].map(describeOutfit);

function candidatesFromInsights(insights: ReturnType<typeof wardrobeInsights>): Recommendation[] {
  const order = new Map(insights.map((entry, index) => [entry.key, index]));
  return ownedPicks.map(look => ({ look, position: order.get(pickIdentity(look)) }))
    .filter(candidate => candidate.position !== undefined)
    .sort((a, b) => a.position! - b.position!)
    .map(candidate => candidate.look);
}

function todayPickInsights(state: LifeState, key?: string) {
  return wardrobeInsights(effectiveRatings(state.ratings, state.combinationRatings),
    entry => !entry.excluded && (key === undefined ? ownedPickIdentities.has(entry.key) : entry.key === key));
}

export function todayPickCandidates(state: LifeState): Recommendation[] {
  return candidatesFromInsights(todayPickInsights(state));
}

export function todayPickEligible(state: LifeState, look: Outfit): boolean {
  if (!validOutfit(look)) return false;
  const key = pickIdentity(look);
  return ownedPickIdentities.has(key) && todayPickInsights(state, key).length > 0;
}

function recentPickHistory(state: LifeState, date: string): LifeState['recommendationHistory'] {
  if (!validDate(date)) throw new Error('Choose a valid recommendation date.');
  const start = new Date(`${date}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 3);
  const since = start.toISOString().slice(0, 10);
  return state.recommendationHistory.filter(entry => entry.date >= since && entry.date <= date);
}

export function pickForToday(state: LifeState, date: string, previous?: Outfit, random = Math.random): {
  look?: Recommendation; repeated: boolean;
} {
  const history = recentPickHistory(state, date);
  const seen = new Map<string, string>();
  for (const entry of history) {
    const identity = ownedPickAliases.get(entry.key);
    if (identity && (!seen.has(identity) || seen.get(identity)! < entry.date)) seen.set(identity, entry.date);
  }
  const insights = todayPickInsights(state);
  const eligible = candidatesFromInsights(insights);
  const alternatives = eligible.filter(look => !previous || pickIdentity(look) !== pickIdentity(previous));
  const choices = alternatives.length ? alternatives : eligible;
  const fresh = choices.filter(look => !seen.has(pickIdentity(look)));
  if (!choices.length) return { repeated: false };
  let pool = fresh;
  if (!pool.length) {
    const oldest = choices.map(look => seen.get(pickIdentity(look)) ?? '').sort()[0];
    pool = choices.filter(look => (seen.get(pickIdentity(look)) ?? '') === oldest);
  }
  const draw = random();
  if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new Error('The outfit draw must be between zero and one.');
  const preferences = new Map(insights.map(entry => [entry.key, entry.rating]));
  const preference = (look: Outfit) => Math.max(3, preferences.get(pickIdentity(look)) ?? 3);
  const highest = Math.max(...pool.map(preference));
  pool = pool.filter(look => preference(look) === highest);
  return { look: pool[Math.floor(draw * pool.length)], repeated: !fresh.length };
}

export function recordTodayPick(state: LifeState, date: string, look: Outfit): void {
  const history = recentPickHistory(state, date);
  if (!todayPickEligible(state, look)) {
    throw new Error('This outfit is no longer eligible for today. Choose another pick.');
  }
  const key = outfitKey(look);
  state.recommendationHistory = [...history.filter(entry => entry.date !== date || entry.key !== key), { date, key }];
}

export function available(state: LifeState, mood: Mood = 'all'): Recommendation[] {
  return recommendations(mood).filter(l => outfitGarmentIds(l).every(id => !state.laundry.includes(id))
    && !state.blocked.includes(outfitKey(l)));
}
export function dailyLooks(state: LifeState, date: string, mood: Mood, avoidLast: boolean): Recommendation[] {
  if (!validDate(date)) throw new Error('Choose a valid date.');
  const previous = [...state.diary, ...state.plans].filter(e => e.date < date).sort((a, b) => b.date.localeCompare(a.date))[0];
  const used = (id: string): number => state.diary.filter(e => e.date < date && e.topId === id).length;
  return available(state, mood).filter(l => (!avoidLast || l.topId !== previous?.topId)
    && !state.skipped.some(s => s.date === date && s.key === outfitKey(l)))
    .sort((a, b) => used(a.topId) - used(b.topId) || b.score - a.score);
}
export function addWear(state: LifeState, entry: WearEntry): void {
  if (!validDate(entry.date) || entry.date > today()) throw new Error('Wear history must be today or an earlier date. Use the calendar for future plans.');
  if (state.diary.some(e => e.date === entry.date && outfitKey(e) === outfitKey(entry))) throw new Error('That outfit is already logged on that date. Edit its existing note instead.');
  if (state.diary.length >= 400) throw new Error('This edition supports 400 wear records. Export a backup before removing old entries.');
  state.diary.unshift(entry);
}

export function rgb(color: string): number[] {
  if (!hex(color)) throw new Error('Choose a six-digit colour.');
  return [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
}
const distance = (a: string, b: string): number => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function matchInspiration(state: LifeState, topColor: string, bottomColor: string, shape: string, brief: string): {
  matches: Recommendation[]; missing: string[];
} {
  rgb(topColor); rgb(bottomColor);
  const penalty = (l: Outfit): number => distance(getGarment(l.topId).color, topColor)
    + distance(getGarment(l.bottomId).color, bottomColor)
    + (shape === 'utility' && getGarment(l.bottomId).model !== 'cargo' ? 100 : 0);
  const absent = ['blazer', 'coat', 'jacket', 'dress', 'skirt', 'shorts', 'shoes', 'boots', 'knitwear', 'bag', 'belt'];
  return {
    matches: available(state).sort((a, b) => penalty(a) - penalty(b) || b.score - a.score).slice(0, 3),
    missing: absent.filter(word => new RegExp(`\\b${word}\\b`, 'i').test(brief)),
  };
}

type CapsuleOptions = { days: number; limit: number; topWears: number; bottomWears: number; repeat: boolean; mood: Mood };
export function buildCapsule(state: LifeState, options: CapsuleOptions): { garments: string[]; outfits: Outfit[]; possible: number; requested: number } {
  const { days, limit, topWears, bottomWears, repeat, mood } = options;
  if (![days, limit, topWears, bottomWears].every(Number.isInteger) || days < 1 || days > 14
    || limit < 2 || limit > outfitWardrobe.length || topWears < 1 || topWears > 14 || bottomWears < 1 || bottomWears > 14) {
    throw new Error(`Use 1-14 days/wears and a garment limit of 2-${outfitWardrobe.length}.`);
  }
  const looks = available(state, mood);
  const candidates = outfitWardrobe.filter(g => looks.some(look => look.topId === g.id || look.bottomId === g.id));
  let best = { garments: [] as string[], outfits: [] as Outfit[], possible: 0, requested: days };
  for (let mask = 1; mask < 1 << candidates.length; mask++) {
    const garments = candidates.filter((_, i) => mask & (1 << i)).map(g => g.id);
    if (garments.length > limit) continue;
    const choices = looks.filter(l => garments.includes(l.topId) && garments.includes(l.bottomId));
    if (!choices.length) continue;
    // This tiny bipartite flow respects both per-garment wear budgets, even with banned pairings.
    const n = outfitWardrobe.length + 2, sink = n - 1;
    const capacity = Array.from({ length: n }, () => Array<number>(n).fill(0));
    const node = (id: string): number => outfitWardrobe.findIndex(g => g.id === id) + 1;
    for (const g of outfitWardrobe.filter(g => garments.includes(g.id))) {
      if (g.category === 'top') capacity[0][node(g.id)] = topWears;
      else capacity[node(g.id)][sink] = bottomWears;
    }
    for (const l of choices) capacity[node(l.topId)][node(l.bottomId)] = repeat ? days : 1;
    const residual = capacity.map(row => [...row]);
    let flow = 0;
    while (flow < days) {
      const parent = Array<number>(n).fill(-1), queue = [0];
      parent[0] = 0;
      for (let q = 0; q < queue.length && parent[sink] < 0; q++) {
        const from = queue[q];
        for (let to = 0; to < n; to++) if (parent[to] < 0 && residual[from][to] > 0) {
          parent[to] = from; queue.push(to);
        }
      }
      if (parent[sink] < 0) break;
      for (let to = sink; to !== 0; to = parent[to]) {
        residual[parent[to]][to]--; residual[to][parent[to]]++;
      }
      flow++;
    }
    const outfits = choices.flatMap(l => Array.from({
      length: capacity[node(l.topId)][node(l.bottomId)] - residual[node(l.topId)][node(l.bottomId)],
    }, () => ({ topId: l.topId, bottomId: l.bottomId })));
    if (outfits.length > best.outfits.length || (outfits.length === best.outfits.length
      && (garments.length < best.garments.length || (garments.length === best.garments.length && choices.length > best.possible)))) {
      best = { garments, outfits, possible: choices.length, requested: days };
    }
  }
  return best;
}

export function assessPurchase(category: 'top' | 'bottom', color: string, model: string): {
  duplicates: Garment[]; partners: Garment[]; verdict: string;
} {
  if (category !== 'top' && category !== 'bottom') throw new Error('Purchase comparison supports only tops and bottoms.');
  rgb(color);
  const duplicates = wardrobe.filter(g => g.category === category && g.model === model && distance(g.color, color) < 40);
  const fixedPairModels = ['kurta', 'sherwani', 'traditional-bottom', 'tailored-trousers'];
  return {
    duplicates,
    partners: wardrobe.filter(g => {
      if (!((category === 'top' && g.category === 'bottom') || (category === 'bottom' && g.category === 'top'))) return false;
      if (g.model === 'sweatpants' || model === 'sweatpants') return false;
      if (businessCasualBracesRole(g.id) || fixedPairModels.includes(g.model) || fixedPairModels.includes(model)) return false;
      if (category === 'top' && ['collared-popover-shirt', 'collared-shirt'].includes(model)) return ['jeans', 'carpenter-jeans'].includes(g.model)
        || g.model === 'cargo' && g.texture === 'denim';
      if (category === 'bottom' && ['collared-popover-shirt', 'collared-shirt'].includes(g.model)) return ['jeans', 'carpenter-jeans'].includes(model)
        || model === 'cargo' && g.texture === 'denim';
      if (category === 'top' && model === 'mandarin-shirt') return ['jeans', 'carpenter-jeans', 'pleated-jogger'].includes(g.model)
        || g.model === 'cargo' && g.texture === 'denim';
      if (category === 'bottom' && g.model === 'mandarin-shirt') return ['jeans', 'carpenter-jeans', 'pleated-jogger'].includes(model);
      if (category === 'bottom' && model === 'carpenter-jeans') return g.model === 'short-sleeve' || g.model === 'sweatshirt';
      if (category === 'top' && g.model === 'carpenter-jeans') return model === 'short-sleeve' || model === 'sweatshirt';
      if (category === 'top' && model === 'sweatshirt') return g.model === 'cargo-jogger' || g.model === 'pleated-jogger' || g.model === 'cargo' && g.texture === 'denim';
      if (category === 'bottom' && g.model === 'sweatshirt') return model === 'cargo-jogger' || model === 'pleated-jogger';
      const hoodie = category === 'top' ? model === 'hoodie' : g.model === 'hoodie';
      const cargoJogger = category === 'bottom' ? model === 'cargo-jogger' : g.model === 'cargo-jogger';
      return hoodie === cargoJogger;
    }),
    verdict: duplicates.length
      ? 'Probably skip: a similar colour and cut is already owned. A replacement need could change that decision.'
      : 'Consider, not a buy instruction: this colour/cut differs from the closest owned pieces. Verify fabric, comfort and a real need first.',
  };
}
