import { shortSleeveReference, type Outfit } from './wardrobe';

export type FashionDirection = { id: string; name: string; note: string; outfit: Outfit };

export const fashionDirections: FashionDirection[] = [
  { id: 'minimal', name: 'Minimal casual', note: 'Simple contrast. One top.',
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
  { id: 'normcore', name: 'Everyday normcore', note: 'Unfussy basics. Relaxed denim.',
    outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
  { id: 'utility', name: 'Utility casual', note: 'Muted ribs. Practical pockets.',
    outfit: { topId: 'olive-ribbed', bottomId: 'black-cargos' } },
  { id: 'tonal', name: 'Dark tonal', note: 'Related dark neutrals. One top.',
    outfit: { topId: 'charcoal-tee', bottomId: 'black-cargos' } },
  { id: 'texture', name: 'Texture-led casual', note: 'Waffle fabric meets washed denim.',
    outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
  { id: 'accent', name: 'Colour-accent casual', note: 'One strong colour. Quiet trousers.',
    outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
  { id: 'grunge', name: 'Grunge-inspired layers', note: 'Two tops. Outer details pending.',
    outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true } },
  { id: 'skater', name: 'Skater-inspired layers', note: 'Two tops. Relaxed denim.',
    outfit: { topId: 'charcoal-tee', bottomId: 'blue-jeans', layered: true } },
  { id: 'single-tee', name: 'Single short sleeve', note: 'One-top silhouette study only.',
    outfit: { topId: shortSleeveReference.id, bottomId: 'black-cargos', layered: false } },
];
