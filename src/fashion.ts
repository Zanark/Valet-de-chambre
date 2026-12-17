import { type Outfit } from './wardrobe';

export type FashionDirection = { id: string; name: string; note: string; outfit: Outfit };

export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Grunge / skater layering', note: 'Half sleeve over full sleeve. Your main direction; outer colour unconfirmed.',
    outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true } },
  { id: 'skater', name: 'Relaxed layered denim', note: 'Full sleeves, oversized outer and washed denim. Outer is a reference.',
    outfit: { topId: 'white-tee', bottomId: 'blue-jeans', layered: true } },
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
