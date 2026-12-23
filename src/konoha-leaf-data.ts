import type { OnboardedEntry } from './garment-onboarding';
import assessments from './konoha-leaf-assessments.json' with { type: 'json' };

export const konohaLeafId = 'konoha-leaf-long-sleeve';
export const konohaLeafEntries: OnboardedEntry[] = [{
  garment: {
    id: konohaLeafId, name: 'Konoha Leaf oversized full-sleeve T-shirt',
    category: 'top', model: 'long-sleeve', neckline: 'crew', color: '#344536', family: 'green', size: null,
    detail: 'Owned Naruto Shippuden Konoha Leaf tee, separate from the Naruto zip jacket · Oversized full sleeves · Dropped shoulders · Beige/taupe yoke, side body and plain back · Rounded cream/off-white front panel with dark contrast curved seam stitching · Deep muted forest-green sleeves, rib collar and wrist cuffs · Small dark embroidered Konoha leaf emblem at upper centre chest · Dominant swatch approximate, not calibrated · Size, fibre, weight, dimensions and personal fit unknown · Both standalone hems or compatible owned open shackets only; no short-over-full, shirts, sweatshirts, hoodies or closed costume jackets',
  },
  compositions: assessments as OnboardedEntry['compositions'],
}];
