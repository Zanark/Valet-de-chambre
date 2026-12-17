import { type Outfit } from './wardrobe';

export type FashionVariant = { id: string; name: string; outfit: Outfit };
export type FashionDirection = { id: string; name: string; note: string; variants: FashionVariant[] };

export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Grunge / skater layering', note: 'Half sleeve over full sleeve. Your main direction; outer colour unconfirmed.',
    variants: [
      { id: 'grunge', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true } },
      { id: 'skater', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', layered: true } },
    ] },
  { id: 'minimal', name: 'Minimal / everyday casual', note: 'One plain top, unfussy basics. Different trousers, the same style.',
    variants: [
      { id: 'minimal', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
      { id: 'normcore', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
    ] },
  { id: 'texture', name: 'Texture-led casual', note: 'Waffle fabric is the focal point. Dark trousers or washed denim are variants.',
    variants: [
      { id: 'tonal', name: 'Cargo variant', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
      { id: 'texture', name: 'Denim variant', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
    ] },
  { id: 'utility', name: 'Utility casual', note: 'Muted ribs. Practical pockets.',
    variants: [
      { id: 'utility', name: 'Cargo pairing', outfit: { topId: 'olive-ribbed', bottomId: 'black-cargos' } },
    ] },
  { id: 'accent', name: 'Colour-accent casual', note: 'One strong colour. Quiet trousers.',
    variants: [
      { id: 'accent', name: 'Cargo pairing', outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
    ] },
];
