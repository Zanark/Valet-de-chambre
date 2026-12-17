import { getGarment, outfitMode, outfitUsesReference, type Outfit } from './wardrobe';

export type GalleryOuter = 'charcoal' | 'light-olive' | 'cloud-white';

export type FashionVariant = { id: string; name: string; outfit: Outfit };
export type FashionDirection = { id: string; name: string; note: string; variants: FashionVariant[] };

export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Skater fashion', note: 'Denim leads with white waffle over lilac. Charcoal and olive alternatives remain available.',
    variants: [
      { id: 'grunge', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true } },
      { id: 'skater', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', layered: true } },
    ] },
  { id: 'minimal', name: 'Single-top casual', note: 'Crew necks share one style. Colour, ribs, trousers and tuck are outfit variants.',
    variants: [
      { id: 'minimal', name: 'White', outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
      { id: 'normcore', name: 'White', outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
      { id: 'accent', name: 'Red', outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
      { id: 'ribbed', name: 'Silver ribs', outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos' } },
    ] },
  { id: 'texture', name: 'Henley casual', note: 'Brown waffle and a buttoned neckline. Denim is a classic pairing; cargos are the darker utility alternative.',
    variants: [
      { id: 'tonal', name: 'Henley', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
      { id: 'texture', name: 'Henley', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
    ] },
  { id: 'oversized-half-sleeve', name: 'Oversized Half Sleeve', note: 'White, charcoal or khaki olive. Fine waffle texture, crossed neckline stitching, either hem.',
    variants: [
      { id: 'half-cargos', name: 'Cargo variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'half-denim', name: 'Denim variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' } },
      { id: 'olive-half-cargos', name: 'Olive / cargo', outfit: { topId: 'olive-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'olive-half-denim', name: 'Olive / denim', outfit: { topId: 'olive-half-sleeve', bottomId: 'blue-jeans' } },
      { id: 'white-half-cargos', name: 'White / cargo', outfit: { topId: 'white-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'white-half-denim', name: 'White / denim', outfit: { topId: 'white-half-sleeve', bottomId: 'blue-jeans' } },
    ] },
];

export function fashionOutfit(variant: FashionVariant, untucked: boolean, outer: GalleryOuter = 'charcoal'): Outfit {
  if (variant.outfit.layered && outer === 'cloud-white') {
    return variant.outfit.bottomId === 'blue-jeans'
      ? { topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' }
      : { ...variant.outfit };
  }
  if (variant.outfit.layered && outer === 'light-olive') {
    return { ...variant.outfit, shortSleeveColor: outer };
  }
  if (outfitMode(variant.outfit) === 'short' && !outfitUsesReference(variant.outfit)) {
    const { tuck: _, ...base } = variant.outfit;
    return untucked ? base : { ...base, tuck: 'tucked' };
  }
  return untucked && !variant.outfit.layered && !variant.outfit.shortSleeveColor
    && getGarment(variant.outfit.topId).model === 'long-sleeve'
    ? { ...variant.outfit, tuck: 'untucked' } : variant.outfit;
}
