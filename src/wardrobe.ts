export type Category = 'top' | 'bottom';
export type Garment = {
  id: string;
  name: string;
  category: Category;
  color: string;
  family: 'charcoal' | 'white' | 'sand' | 'lilac' | 'red' | 'brown' | 'olive' | 'grey' | 'denim' | 'black';
  detail: string;
  size: string | null;
  model: 'long-sleeve' | 'short-sleeve' | 'jeans' | 'cargo';
  texture?: 'waffle' | 'vertical-rib';
};

// Only the garments identified by the owner are inventory, not the models' accessories.
export const wardrobe: Garment[] = [
  { id: 'charcoal-tee', name: 'Charcoal long sleeve', category: 'top', color: '#474944', family: 'charcoal', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'white-tee', name: 'Cloud white long sleeve', category: 'top', color: '#eeeef0', family: 'white', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'sand-tee', name: 'Sand long sleeve', category: 'top', color: '#c4a16d', family: 'sand', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'lilac-tee', name: 'Lilac long sleeve', category: 'top', color: '#d3bfdd', family: 'lilac', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'red-tee', name: 'Brick red long sleeve', category: 'top', color: '#b73540', family: 'red', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'brown-waffle', name: 'Brown waffle long sleeve', category: 'top', color: '#65503e', family: 'brown', detail: 'Waffle grid texture · Henley neckline', size: null, model: 'long-sleeve', texture: 'waffle' },
  { id: 'olive-ribbed', name: 'Olive green ribbed long sleeve', category: 'top', color: '#4d5744', family: 'olive', detail: 'Fine vertical ribs · Crew neck', size: null, model: 'long-sleeve', texture: 'vertical-rib' },
  { id: 'grey-ribbed', name: 'Grey-white ribbed long sleeve', category: 'top', color: '#c9cbcd', family: 'grey', detail: 'Silver-grey / greyish white · Fine vertical ribs', size: null, model: 'long-sleeve', texture: 'vertical-rib' },
  { id: 'blue-jeans', name: 'Washed blue jeans', category: 'bottom', color: '#7890a8', family: 'denim', detail: 'Washed denim · Wide leg', size: null, model: 'jeans' },
  { id: 'black-cargos', name: 'Black cargo trousers', category: 'bottom', color: '#292b2c', family: 'black', detail: 'Utility pockets · Straight leg', size: null, model: 'cargo' },
];

export const layeredStyling = {
  description: 'Long-sleeve inner tucked in; oversized charcoal short-sleeve outer untucked.',
  ownership: 'The outer tee and white sneakers illustrate the styling reference; they are not added to owned inventory. The reference watch is not inventoried.',
};

export const shortSleeveReference: Garment = {
  id: 'reference-short-tee', name: 'Short-sleeve tee (styling reference)', category: 'top',
  color: '#474944', family: 'charcoal', detail: 'Illustrative silhouette · Owned garment and colours not supplied',
  size: null, model: 'short-sleeve',
};
// Retained to decode historical private studies, not as available garment colours.
export const shortSleeveColors = [
  { id: 'charcoal', name: 'Charcoal', color: '#474944' },
  { id: 'white', name: 'Cloud white', color: '#eeeef0' },
  { id: 'sand', name: 'Sand', color: '#c4a16d' },
  { id: 'lilac', name: 'Lilac', color: '#d3bfdd' },
  { id: 'red', name: 'Brick red', color: '#b73540' },
  { id: 'brown', name: 'Brown', color: '#65503e' },
  { id: 'olive', name: 'Olive', color: '#4d5744' },
  { id: 'grey', name: 'Silver grey', color: '#c9cbcd' },
] as const;
export type ShortSleeveColor = typeof shortSleeveColors[number]['id'];
export type Outfit = { topId: string; bottomId: string; layered?: boolean; shortSleeveColor?: ShortSleeveColor };
export type OutfitMode = 'long' | 'short' | 'layered';
export type Recommendation = Outfit & { title: string; mood: string; reason: string; score: number };
export type Mood = 'all' | 'everyday' | 'minimal' | 'statement';

const pairings: Record<string, { denim: [number, string, string, Mood]; black: [number, string, string, Mood] }> = {
  charcoal: {
    denim: [94, 'Off-duty, on point', 'Washed blue breaks up a charcoal long sleeve. The relaxed denim keeps the single-top silhouette easy.', 'everyday'],
    black: [87, 'After hours', 'A charcoal long sleeve and black cargos make a quiet tonal look. Utility pockets add structure without another colour.', 'minimal'],
  },
  white: {
    denim: [98, 'The everyday classic', 'A white long sleeve and washed denim keep the light-and-blue contrast easy. No extra top is selected.', 'everyday'],
    black: [96, 'A little contrast', 'A white long sleeve stands out against black cargos. Utility pockets keep this simple two-piece outfit interesting.', 'minimal'],
  },
  sand: {
    denim: [93, 'A warmer kind of blue', 'A sand long sleeve adds warmth against cool washed denim. A single top keeps the warm colour visible across the torso.', 'everyday'],
    black: [97, 'Grounded in sand', 'Black grounds the warm sand top. Cargo pockets give the simple long-sleeve silhouette a little utility detail.', 'minimal'],
  },
  lilac: {
    denim: [96, 'Soft spot', 'Lilac and faded blue share a soft, cool palette. The long sleeve carries the pastel colour without an extra layer.', 'everyday'],
    black: [92, 'Pastel, with an edge', 'Black cargos contrast with a pale lilac long sleeve. The top supplies the colour; the trousers supply the utility detail.', 'statement'],
  },
  red: {
    denim: [91, 'Take the scenic route', 'A brick-red long sleeve brings warmth to washed blue. Relaxed denim keeps the stronger colour casual.', 'statement'],
    black: [95, 'A good first impression', 'Deep black gives a brick-red long sleeve a clear stage. Keep the colour contrast simple with just the selected top.', 'statement'],
  },
  brown: {
    denim: [94, 'Coffee, with a little blue', 'Brown waffle fabric brings warmth and texture to washed blue denim. Wearing it alone leaves the waffle front visible.', 'everyday'],
    black: [97, 'Texture after dark', 'Chocolate waffle fabric softens black without a loud colour break. A single long sleeve shows the texture across the torso.', 'minimal'],
  },
  olive: {
    denim: [95, 'An olive kind of day', 'Fine olive ribs introduce muted colour against washed blue jeans. One long sleeve keeps the shape simple.', 'everyday'],
    black: [96, 'Quiet utility', 'An olive ribbed long sleeve and black cargos share an understated utility mood. The visible front keeps the fine ribs part of the outfit.', 'minimal'],
  },
  grey: {
    denim: [96, 'Silver lining', 'A grey-white ribbed long sleeve brightens washed denim. The pale top and soft blue make a quiet single-layer palette.', 'everyday'],
    black: [97, 'Silver, after dark', 'Silver-grey ribs contrast with black cargos. Add a short sleeve only when you explicitly choose a two-top combination.', 'minimal'],
  },
};

export function getGarment(id: string): Garment {
  const garment = id === shortSleeveReference.id ? shortSleeveReference : wardrobe.find((item) => item.id === id);
  if (!garment) throw new Error(`Unknown garment: ${id}`);
  return garment;
}

export function validOutfit(value: unknown): value is Outfit {
  if (!value || typeof value !== 'object') return false;
  const outfit = value as Record<string, unknown>;
  return (outfit.topId === shortSleeveReference.id || wardrobe.some((g) => g.id === outfit.topId && g.category === 'top'))
    && wardrobe.some((g) => g.id === outfit.bottomId && g.category === 'bottom')
    && (outfit.layered === undefined || outfit.layered === false || (outfit.layered === true && outfit.topId !== shortSleeveReference.id))
    && (outfit.layered !== false || outfit.topId === shortSleeveReference.id || outfit.shortSleeveColor === undefined)
    && (outfit.shortSleeveColor === undefined || shortSleeveColors.some(color => color.id === outfit.shortSleeveColor));
}

export function outfitMode(outfit: Outfit): OutfitMode {
  return outfit.topId === shortSleeveReference.id ? 'short' : outfit.layered || outfit.shortSleeveColor ? 'layered' : 'long';
}

export function outfitKey(outfit: Outfit): string {
  const base = `${outfit.topId}--${outfit.bottomId}`;
  return outfitMode(outfit) === 'long' ? base : `${base}--${outfit.shortSleeveColor ?? (outfit.layered !== undefined ? 'reference' : 'charcoal')}`;
}

export function outfitLabel(outfit: Outfit): string {
  const color = shortSleeveColors.find(c => c.id === (outfit.shortSleeveColor ?? 'charcoal'))!;
  const short = outfit.shortSleeveColor ? `${color.name} short sleeve (historical unconfirmed colour study)`
    : 'Short sleeve (garment and colours not supplied)';
  return [outfit.topId === shortSleeveReference.id ? short : getGarment(outfit.topId).name,
    ...(outfitMode(outfit) === 'layered' ? [short] : []), getGarment(outfit.bottomId).name].join(' + ');
}

export function outfitImage(outfit: Outfit): string {
  if (outfitMode(outfit) === 'long') return `combinations/long/${outfit.topId}--${outfit.bottomId}`;
  if (outfitMode(outfit) === 'short') return `combinations/short/${outfit.shortSleeveColor ?? 'charcoal'}--${outfit.bottomId}`;
  return `combinations/layered/${outfit.topId}--${outfit.bottomId}--${outfit.shortSleeveColor ?? 'charcoal'}`;
}

export function outfitCombinations(): Outfit[] {
  return wardrobe.filter(g => g.category === 'bottom').flatMap(bottom => [
    ...wardrobe.filter(g => g.category === 'top').flatMap(top => [
      { topId: top.id, bottomId: bottom.id },
      { topId: top.id, bottomId: bottom.id, layered: true as const },
      ...shortSleeveColors.map(color => ({ topId: top.id, bottomId: bottom.id, shortSleeveColor: color.id })),
    ]),
    ...shortSleeveColors.map(color => ({ topId: shortSleeveReference.id, bottomId: bottom.id, shortSleeveColor: color.id })),
    { topId: shortSleeveReference.id, bottomId: bottom.id, layered: false },
  ]);
}

export function recommendations(mood: Mood = 'all', locked?: { category: Category; id: string }): Recommendation[] {
  return wardrobe.filter((g) => g.category === 'top').flatMap((top) =>
    wardrobe.filter((g) => g.category === 'bottom').map((bottom) => {
      const family = bottom.family === 'denim' ? 'denim' : 'black';
      const [score, title, reason, pairingMood] = pairings[top.family][family];
      return { topId: top.id, bottomId: bottom.id, score, title, reason, mood: pairingMood };
    }),
  ).filter((look) => (mood === 'all' || look.mood === mood)
    && (!locked || (locked.category === 'top' ? look.topId : look.bottomId) === locked.id))
    .sort((a, b) => b.score - a.score || a.topId.localeCompare(b.topId));
}

export function describeOutfit(outfit: Outfit): Recommendation {
  if (!validOutfit(outfit)) throw new Error('Outfit must contain known top selections and one known bottom.');
  if (outfitMode(outfit) === 'short') return {
    ...outfit, title: 'One tee. Your way.', mood: 'everyday', score: 0,
    reason: 'One illustrative short-sleeve tee with bare forearms, plus your selected trousers. The half-sleeve garment and colours have not been supplied; the reference image does not establish ownership.',
  };
  const result = recommendations().find((r) => r.topId === outfit.topId && r.bottomId === outfit.bottomId);
  if (!result) throw new Error('Outfit must contain one known top and one known bottom.');
  return outfitMode(outfit) === 'long' ? result : {
    ...result, ...outfit, title: `${result.title}, layered`,
    reason: `Two explicitly selected tops: ${outfitLabel(outfit)}. The outer is an illustrative reference, not confirmed inventory. Half-sleeve garment details and colours are still needed.`,
  };
}

export function garmentSvg(item: Garment): string {
  const top = `<path d="M69 32 91 23Q100 36 109 23L131 32 151 93 131 100 117 62 119 146 81 146 83 62 69 100 49 93Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".18" stroke-width="1.5"/><path d="M91 24Q100 43 109 24M81 138h38M55 86l16 6m58 0 16-6M86 46l-2 76m30-76 2 76" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="2"/>`;
  const bottom = `<path d="M73 25h54l2 41 13 83-31 4-11-82-11 82-31-4 13-83Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".2" stroke-width="1.5"/><path d="M74 34h52M100 34v35M80 37q2 15-9 19m49-19q-2 15 9 19M69 144l20 2m22 0 25-2" fill="none" stroke="currentColor" stroke-opacity=".23" stroke-width="2"/>${item.model === 'cargo' ? '<path d="M65 77h23v26H65m47-26h23v26h-23M65 83h23m24 0h23" fill="none" stroke="#8b9090" stroke-opacity=".6"/>' : '<path d="m76 61-9 74m57-74 9 74" stroke="#d6e0e8" stroke-opacity=".35" fill="none"/>'}`;
  return `<svg viewBox="0 0 200 176" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="100" cy="158" rx="43" ry="5" fill="currentColor" opacity=".05"/>${item.category === 'top' ? top : bottom}</svg>`;
}
