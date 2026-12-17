import { getGarment, outfitMode, outfitUsesReference, type Outfit } from './wardrobe';

export type FashionVariant = { id: string; name: string; outfit: Outfit };
export type FashionDirection = { id: string; name: string; note: string; variants: FashionVariant[] };

export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Skater fashion', note: 'Your charcoal or khaki-olive half sleeve over white. Two tops, one relaxed silhouette.',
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
  { id: 'oversized-half-sleeve', name: 'Oversized Half Sleeve', note: 'Charcoal or khaki olive. Fine waffle texture, crossed neckline stitching, either hem.',
    variants: [
      { id: 'half-cargos', name: 'Cargo variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'half-denim', name: 'Denim variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' } },
      { id: 'olive-half-cargos', name: 'Olive / cargo', outfit: { topId: 'olive-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'olive-half-denim', name: 'Olive / denim', outfit: { topId: 'olive-half-sleeve', bottomId: 'blue-jeans' } },
    ] },
];

export function fashionOutfit(variant: FashionVariant, untucked: boolean, outer: 'charcoal' | 'light-olive' = 'charcoal'): Outfit {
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
