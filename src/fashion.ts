import { type Outfit } from './wardrobe';

export type FashionDirection = { id: string; name: string; note: string; outfit: Outfit };

export const fashionDirections: FashionDirection[] = [
  { id: 'minimal', name: 'Minimal casual', note: 'Simple contrast. One top.',
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
  { id: 'normcore', name: 'Everyday normcore', note: 'Unfussy basics. Relaxed denim.',
    outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
  { id: 'utility', name: 'Utility casual', note: 'Muted ribs. Practical pockets.',
    outfit: { topId: 'olive-ribbed', bottomId: 'black-cargos' } },
  { id: 'tonal', name: 'Textured darks', note: 'Waffle texture gives dark neutrals depth.',
    outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
  { id: 'texture', name: 'Texture-led casual', note: 'Waffle fabric meets washed denim.',
    outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
  { id: 'accent', name: 'Colour-accent casual', note: 'One strong colour. Quiet trousers.',
    outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
];
