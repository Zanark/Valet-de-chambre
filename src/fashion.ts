import { getGarment, outfitMode, outfitUsesReference, wardrobe, type Outfit } from './wardrobe';

export type GalleryOuter = 'charcoal' | 'light-olive' | 'cloud-white';
export type TrouserKind = 'cargo' | 'jeans';

export function trouserKind(bottomId: string): TrouserKind {
  const garment = getGarment(bottomId);
  if (garment.category !== 'bottom' || (garment.model !== 'cargo' && garment.model !== 'jeans')) {
    throw new Error('Choose a known cargo trouser or plain denim garment.');
  }
  return garment.model;
}

export function trouserColours(kind: TrouserKind) {
  return wardrobe.filter(garment => garment.category === 'bottom' && garment.model === kind);
}

export function halfSleeveColours() {
  return wardrobe.filter(garment => garment.category === 'top' && garment.model === 'short-sleeve');
}

export type FashionVariant = { id: string; name: string; outfit: Outfit };
export type FashionDirection = {
  id: string; name: string; note: string; variants: FashionVariant[];
  plannedVariants?: { id: string; name: string; note: string }[];
};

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
  { id: 'oversized-half-sleeve', name: 'Oversized Half Sleeve', note: 'Choose your waffle shirt colour, trouser colour and hem. One card per trouser type.',
    variants: [
      { id: 'half-cargos', name: 'Cargo variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'half-denim', name: 'Denim variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' } },
    ],
    plannedVariants: [
      { id: 'cargo-joggers', name: 'Cargo jogger variant', note: 'Thick everyday fabric, not military or tactical styling. No owned pair, colour or garment reference has been supplied yet.' },
    ] },
];

export function fashionOutfit(variant: FashionVariant, untucked: boolean, outer: GalleryOuter = 'charcoal', bottomId = variant.outfit.bottomId, halfSleeveId?: string): Outfit {
  if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)) {
    throw new Error('A trouser colour must stay within the card\'s cargo or denim type.');
  }
  if (halfSleeveId !== undefined && (getGarment(variant.outfit.topId).model !== 'short-sleeve'
    || !halfSleeveColours().some(garment => garment.id === halfSleeveId))) {
    throw new Error('Choose an owned half sleeve only for a half-sleeve card.');
  }
  const outfit = { ...variant.outfit, topId: halfSleeveId ?? variant.outfit.topId, bottomId };
  if (outfit.layered && outer === 'cloud-white') {
    return trouserKind(bottomId) === 'jeans'
      ? { topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' }
      : outfit;
  }
  if (outfit.layered && outer === 'light-olive') {
    return { ...outfit, shortSleeveColor: outer };
  }
  if (outfitMode(outfit) === 'short' && !outfitUsesReference(outfit)) {
    const { tuck: _, ...base } = outfit;
    return untucked ? base : { ...base, tuck: 'tucked' };
  }
  return untucked && !outfit.layered && !outfit.shortSleeveColor
    && getGarment(outfit.topId).model === 'long-sleeve'
    ? { ...outfit, tuck: 'untucked' } : outfit;
}
