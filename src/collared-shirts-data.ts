import type { Garment, Outfit, Recommendation } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import contract from './collared-shirts-contract.json' with { type: 'json' };
import assessments from './collared-shirts-assessments.json' with { type: 'json' };

const reviewedCompositions = assessments as OnboardedEntry['compositions'];

export const floralCollaredShirtId = 'grey-floral-collared-shirt';
export const collaredShirtsEdition = 'valet-fashion-v55-full-button-collared-shirts';
export const floralSourceDescription = 'Owner-supplied pressed front image, displayed unchanged';
export const floralStickerDescription = 'Pressed front cutout from the owner-supplied image';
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
  {
    id: floralCollaredShirtId,
    name: 'Grey floral collared shirt',
    category: 'top', model: 'collared-shirt', neckline: 'spread',
    color: '#494948', family: 'grey', size: null,
    detail: `Owned grey shirt with dense upright charcoal flowers over fine crosshatched cloth · Folded pointed spread collar · Ordinary dark buttons on a full-length button-through placket · Full sleeves with unrolled cuffs · ${floralStickerDescription} · Size, fibre, dimensions and personal fit unknown · Standalone Business Casual with plain jeans, cargo denim or carpenter jeans, tucked or untucked`,
  },
];
export const collaredShirtIds = collaredShirtProducts.map(garment => garment.id);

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

function floralRecommendations(): NonNullable<OnboardedEntry['pendingRecommendations']> {
  return Object.fromEntries(contract.bottomIdsAtReview.flatMap(bottom => contract.hems.map(hem => {
    const tucked = hem === 'tucked';
    return [`${floralCollaredShirtId}--${bottom}${tucked ? '' : '--untucked'}`, {
      title: `Grey floral collared shirt / ${bottom.replaceAll('-', ' ')} / ${hem}`,
      mood: 'everyday', score: 0, status: 'held',
      reason: tucked
        ? 'The tucked grey floral shirt keeps its upright botanical print and dark button line visible above the selected denim.'
        : 'The untucked grey floral shirt keeps its complete shirt front, upright botanical print and extended sleeves visible over the selected denim.',
      principle: 'Standalone full-button styling with the exact selected owned trousers',
      focalPoint: 'Fine upright floral linework and the dark full-length button placket',
    } satisfies Omit<Recommendation, keyof Outfit>];
  })));
}

export const collaredShirtEntries: OnboardedEntry[] = collaredShirtProducts.map(garment => garment.id === floralCollaredShirtId
  ? { garment, compositions: {}, pendingRecommendations: floralRecommendations() }
  : { garment, compositions: Object.fromEntries(Object.entries(reviewedCompositions)
      .filter(([key]) => key.startsWith(`${garment.id}--`))) });
