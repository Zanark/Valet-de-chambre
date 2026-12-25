import type { Garment } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import contract from './collared-shirts-contract.json' with { type: 'json' };
import assessments from './collared-shirts-assessments.json' with { type: 'json' };

const reviewedCompositions = assessments as OnboardedEntry['compositions'];

export const collaredShirtIds = contract.garmentIds;
export const collaredShirtsEdition = 'valet-fashion-v55-full-button-collared-shirts';
export const collaredShirtProducts: Garment[] = [
  {
    id: 'black-white-checked-collared-shirt',
    name: 'Black / white checked collared shirt',
    category: 'top', model: 'collared-shirt', neckline: 'spread',
    texture: 'checks', color: '#343639', family: 'black', size: null,
    detail: 'Explicitly owned · Black / white checks · Folded pointed spread collar · Full sleeves · FULL button-through placket with ordinary light buttons, not the three-button popover · Copilot-reviewed AI-generated ironed garment-only product approximation, not a photograph of the actual owned garment · Colour, collar and geometry approximate · Size, fibre, weight, dimensions and personal fit unknown · Standalone Business Casual with plain jeans, cargo DENIM or carpenter jeans, both hems; no joggers or layers',
  },
  {
    id: 'washed-blue-snap-collared-shirt',
    name: 'Washed-blue cotton snap shirt',
    category: 'top', model: 'collared-shirt', neckline: 'spread',
    color: '#7595ad', family: 'blue', size: null,
    detail: 'Explicitly owned · Washed-blue denim-looking COTTON, owner-confirmed fibre; not a claim of denim fabric · Folded pointed spread collar · Full sleeves · FULL press-stud SNAP placket, not ordinary buttons or a short popover · Two flap chest pockets with snaps · Orange contrast stitching · Copilot-reviewed AI-generated ironed garment-only product approximation with straight unrolled sleeves and closed front, not extra outfit variants or a photograph of the actual owned garment · Colour, fabric and geometry approximate · Size, weight, dimensions and personal fit unknown · Standalone Business Casual with plain jeans, cargo DENIM or carpenter jeans, both hems; no joggers or layers',
  },
];

export function isFullButtonCollaredShirt(garment: Garment): boolean {
  return collaredShirtProducts.some(product => garment.id === product.id
    && garment.category === 'top' && garment.model === 'collared-shirt'
    && garment.neckline === 'spread' && garment.color === product.color
    && garment.family === product.family && garment.texture === product.texture);
}

export function collaredShirtBottomAllowed(garment: Garment): boolean {
  return garment.category === 'bottom'
    && (contract.bottomModels.includes(garment.model)
      || garment.model === contract.denimCargo.model && garment.texture === contract.denimCargo.texture);
}

export const collaredShirtEntries: OnboardedEntry[] = collaredShirtProducts.map(garment => ({
  garment,
  compositions: Object.fromEntries(Object.entries(reviewedCompositions)
    .filter(([key]) => key.startsWith(`${garment.id}--`))),
}));
