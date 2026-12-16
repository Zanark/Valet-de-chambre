export type Category = 'top' | 'bottom';
export type Garment = {
  id: string;
  name: string;
  category: Category;
  color: string;
  family: 'charcoal' | 'white' | 'sand' | 'lilac' | 'red' | 'brown' | 'olive' | 'grey' | 'denim' | 'black';
  detail: string;
  size: string | null;
  model: 'long-sleeve' | 'jeans' | 'cargo';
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

export type Outfit = { topId: string; bottomId: string };
export type Recommendation = Outfit & { title: string; mood: string; reason: string; score: number };
export type Mood = 'all' | 'everyday' | 'minimal' | 'statement';

const pairings: Record<string, { denim: [number, string, string, Mood]; black: [number, string, string, Mood] }> = {
  charcoal: {
    denim: [94, 'Off-duty, on point', 'Washed blue breaks up the tonal charcoal layers. Keep the long-sleeve inner tucked and the short-sleeve outer loose over the wide denim.', 'everyday'],
    black: [87, 'After hours', 'Charcoal sleeves, an oversized charcoal outer and black cargos create a quiet tonal look. Utility pockets add structure without another colour.', 'minimal'],
  },
  white: {
    denim: [98, 'The everyday classic', 'White inner sleeves brighten the charcoal outer tee and washed denim. Tuck the inner, leave the outer untucked, and let the light-and-blue contrast stay easy.', 'everyday'],
    black: [96, 'A little contrast', 'White sleeves stand out beneath charcoal short sleeves, with black cargos anchoring the contrast. Utility pockets keep the layered palette from feeling too plain.', 'minimal'],
  },
  sand: {
    denim: [93, 'A warmer kind of blue', 'Sand inner sleeves add warmth between the charcoal outer and cool washed denim. Keep the tucked inner hidden beneath the relaxed outer hem.', 'everyday'],
    black: [97, 'Grounded in sand', 'Black grounds the warm sand sleeves beneath the charcoal outer tee. The untucked outer hem meets the sharper utility detail of cargo pockets.', 'minimal'],
  },
  lilac: {
    denim: [96, 'Soft spot', 'Lilac sleeves and faded blue share a soft, cool palette, framed by the charcoal outer tee. The colour accents stay relaxed rather than loud.', 'everyday'],
    black: [92, 'Pastel, with an edge', 'Black cargos and the charcoal outer frame pale lilac inner sleeves. Pastel becomes an accent rather than a full-torso block of colour.', 'statement'],
  },
  red: {
    denim: [91, 'Take the scenic route', 'Brick-red sleeves bring warmth to washed blue beneath the charcoal outer tee. Tuck only the inner to keep the stronger colour casual.', 'statement'],
    black: [95, 'A good first impression', 'Deep black and the charcoal outer give brick-red sleeves a clear stage. The inner colour is the accent; the outer hem stays loose.', 'statement'],
  },
  brown: {
    denim: [94, 'Coffee, with a little blue', 'Brown waffle sleeves add warmth beneath the charcoal outer tee. Washed blue denim keeps this layered streetwear palette relaxed; tuck the inner, not the outer.', 'everyday'],
    black: [97, 'Texture after dark', 'Chocolate waffle sleeves soften charcoal and black without a loud colour break. The untucked outer tee and loose cargos retain the layered silhouette.', 'minimal'],
  },
  olive: {
    denim: [95, 'An olive kind of day', 'Fine olive ribs introduce muted colour at the sleeves beneath the charcoal outer tee. Washed blue jeans keep the layers easy and casual.', 'everyday'],
    black: [96, 'Quiet utility', 'Olive ribbed sleeves and black cargos share an understated utility mood. Keep the inner tucked and the charcoal short-sleeve outer loose.', 'minimal'],
  },
  grey: {
    denim: [96, 'Silver lining', 'Grey-white ribbed sleeves brighten the charcoal outer tee while washed denim adds a soft blue contrast. The visible ribs make the layering intentional.', 'everyday'],
    black: [97, 'The layered original', 'Silver-grey ribbed sleeves contrast with the oversized charcoal outer and washed-black cargo silhouette in your styling reference. Tuck only the inner layer.', 'minimal'],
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
