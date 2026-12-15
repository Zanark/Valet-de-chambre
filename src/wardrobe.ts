export type Category = 'top' | 'bottom';
export type Garment = {
  id: string;
  name: string;
  category: Category;
  color: string;
  family: 'charcoal' | 'white' | 'sand' | 'lilac' | 'red' | 'denim' | 'black';
  detail: string;
  size: string | null;
  model: 'long-sleeve' | 'jeans' | 'cargo';
};

// Only the garments identified by the owner are inventory, not the models' accessories.
export const wardrobe: Garment[] = [
  { id: 'charcoal-tee', name: 'Charcoal long sleeve', category: 'top', color: '#474944', family: 'charcoal', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'white-tee', name: 'Cloud white long sleeve', category: 'top', color: '#eeeef0', family: 'white', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'sand-tee', name: 'Sand long sleeve', category: 'top', color: '#c4a16d', family: 'sand', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'lilac-tee', name: 'Lilac long sleeve', category: 'top', color: '#d3bfdd', family: 'lilac', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'red-tee', name: 'Brick red long sleeve', category: 'top', color: '#b73540', family: 'red', detail: 'Relaxed fit · Crew neck', size: 'L', model: 'long-sleeve' },
  { id: 'blue-jeans', name: 'Washed blue jeans', category: 'bottom', color: '#7890a8', family: 'denim', detail: 'Washed denim · Wide leg', size: null, model: 'jeans' },
  { id: 'black-cargos', name: 'Black cargo trousers', category: 'bottom', color: '#292b2c', family: 'black', detail: 'Utility pockets · Straight leg', size: null, model: 'cargo' },
];

export type Outfit = { topId: string; bottomId: string };
export type Recommendation = Outfit & { title: string; mood: string; reason: string; score: number };
export type Mood = 'all' | 'everyday' | 'minimal' | 'statement';

const pairings: Record<string, { denim: [number, string, string, Mood]; black: [number, string, string, Mood] }> = {
  charcoal: {
    denim: [94, 'Off-duty, on point', 'Washed blue breaks up the deep charcoal. The relaxed sleeves and wide denim keep the silhouette easy and balanced.', 'everyday'],
    black: [87, 'After hours', 'Charcoal and black create a quiet tonal look. Cargo pockets add structure without introducing another color.', 'minimal'],
  },
  white: {
    denim: [98, 'The everyday classic', 'A clean white crew neck lets washed denim do the talking. The light-and-blue contrast is simple, fresh, and easy to repeat.', 'everyday'],
    black: [96, 'A little contrast', 'White against black makes a crisp two-tone outfit. Utility pockets give the simplest palette a little more character.', 'minimal'],
  },
  sand: {
    denim: [93, 'A warmer kind of blue', 'Warm sand and cool washed blue give each other room. Two relaxed shapes make this a natural everyday pairing.', 'everyday'],
    black: [97, 'Grounded in sand', 'Black grounds the warm sand tone and brings out its texture. A soft top meets the sharper detail of cargo pockets.', 'minimal'],
  },
  lilac: {
    denim: [96, 'Soft spot', 'Lilac and faded blue share a soft, cool palette. The low contrast makes the color feel relaxed rather than loud.', 'everyday'],
    black: [92, 'Pastel, with an edge', 'Black cargos anchor the pale lilac, so the top becomes the focal point. Soft color, a little utility, no extra noise.', 'statement'],
  },
  red: {
    denim: [91, 'Take the scenic route', 'Brick red brings warmth to washed blue. Keeping both pieces relaxed makes the stronger color feel casual.', 'statement'],
    black: [95, 'A good first impression', 'Deep black gives brick red a clear stage. The red is the statement; the rest of the palette stays deliberately quiet.', 'statement'],
  },
};

export function getGarment(id: string): Garment {
  const garment = wardrobe.find((item) => item.id === id);
  if (!garment) throw new Error(`Unknown garment: ${id}`);
  return garment;
}

export function validOutfit(value: unknown): value is Outfit {
  if (!value || typeof value !== 'object') return false;
  const outfit = value as Record<string, unknown>;
  return wardrobe.some((g) => g.id === outfit.topId && g.category === 'top')
    && wardrobe.some((g) => g.id === outfit.bottomId && g.category === 'bottom');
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
  const result = recommendations().find((r) => r.topId === outfit.topId && r.bottomId === outfit.bottomId);
  if (!result) throw new Error('Outfit must contain one known top and one known bottom.');
  return result;
}

export function garmentSvg(item: Garment): string {
  const top = `<path d="M69 32 91 23Q100 36 109 23L131 32 151 93 131 100 117 62 119 146 81 146 83 62 69 100 49 93Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".18" stroke-width="1.5"/><path d="M91 24Q100 43 109 24M81 138h38M55 86l16 6m58 0 16-6M86 46l-2 76m30-76 2 76" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="2"/>`;
  const bottom = `<path d="M73 25h54l2 41 13 83-31 4-11-82-11 82-31-4 13-83Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".2" stroke-width="1.5"/><path d="M74 34h52M100 34v35M80 37q2 15-9 19m49-19q-2 15 9 19M69 144l20 2m22 0 25-2" fill="none" stroke="currentColor" stroke-opacity=".23" stroke-width="2"/>${item.model === 'cargo' ? '<path d="M65 77h23v26H65m47-26h23v26h-23M65 83h23m24 0h23" fill="none" stroke="#8b9090" stroke-opacity=".6"/>' : '<path d="m76 61-9 74m57-74 9 74" stroke="#d6e0e8" stroke-opacity=".35" fill="none"/>'}`;
  return `<svg viewBox="0 0 200 176" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="100" cy="158" rx="43" ry="5" fill="currentColor" opacity=".05"/>${item.category === 'top' ? top : bottom}</svg>`;
}
