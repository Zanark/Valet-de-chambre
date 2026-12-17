import { type Outfit } from './wardrobe';

export type FashionVariant = { id: string; name: string; outfit: Outfit };
export type FashionDirection = { id: string; name: string; note: string; variants: FashionVariant[] };

export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Skater fashion', note: 'Half sleeve over full sleeve. Your main direction; outer colour unconfirmed.',
    variants: [
      { id: 'grunge', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true } },
      { id: 'skater', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', layered: true } },
    ] },
  { id: 'minimal', name: 'Single-top casual', note: 'Crew necks share one style. Colour, ribs, trousers and tuck are outfit variants.',
    variants: [
      { id: 'minimal', name: 'White / tucked', outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
      { id: 'minimal-untucked', name: 'White / untucked', outfit: { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' } },
      { id: 'normcore', name: 'White / tucked', outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
      { id: 'normcore-untucked', name: 'White / untucked', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', tuck: 'untucked' } },
      { id: 'accent', name: 'Red / tucked', outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
      { id: 'accent-untucked', name: 'Red / untucked', outfit: { topId: 'red-tee', bottomId: 'black-cargos', tuck: 'untucked' } },
      { id: 'ribbed', name: 'Silver ribs / tucked', outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos' } },
      { id: 'ribbed-untucked', name: 'Silver ribs / untucked', outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos', tuck: 'untucked' } },
    ] },
  { id: 'texture', name: 'Henley casual', note: 'Brown waffle and a buttoned neckline. Denim is a classic pairing; cargos are the darker utility alternative.',
    variants: [
      { id: 'tonal', name: 'Henley / tucked', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
      { id: 'tonal-untucked', name: 'Henley / untucked', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos', tuck: 'untucked' } },
      { id: 'texture', name: 'Henley / tucked', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
      { id: 'texture-untucked', name: 'Henley / untucked', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans', tuck: 'untucked' } },
    ] },
];
