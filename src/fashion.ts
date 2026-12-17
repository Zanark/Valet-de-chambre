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

function shirtsFor(outfit: Outfit) {
  const top = getGarment(outfit.topId);
  return wardrobe.filter(garment => garment.category === 'top' && garment.model === top.model
    && (outfit.layered || top.model !== 'long-sleeve'
      || (garment.neckline ?? 'crew') === (top.neckline ?? 'crew')));
}

export function fashionShirts(style: FashionDirection) {
  return shirtsFor(style.variants[0].outfit);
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
  { id: 'minimal', name: 'Full-sleeve casual', note: 'Crew-neck full sleeves share one style. Colour and smooth or ribbed texture are clothing options, not extra styles.',
    variants: [
      { id: 'minimal', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
      { id: 'normcore', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
    ] },
  { id: 'texture', name: 'Henley casual', note: 'The distinct buttoned neckline keeps its existing style. Choose shirt, trousers and hem inside its variants.',
    variants: [
      { id: 'tonal', name: 'Cargo variant', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
      { id: 'texture', name: 'Denim variant', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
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

export function fashionOutfit(variant: FashionVariant, untucked: boolean, outer: GalleryOuter = 'charcoal', bottomId = variant.outfit.bottomId, shirtId?: string): Outfit {
  if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)) {
    throw new Error('A trouser colour must stay within the card\'s cargo or denim type.');
  }
  if (shirtId !== undefined && !shirtsFor(variant.outfit).some(garment => garment.id === shirtId)) {
    throw new Error('Choose an owned shirt in the card\'s sleeve type and neckline.');
  }
  const outfit = { ...variant.outfit, topId: shirtId ?? variant.outfit.topId, bottomId };
  if (outfit.layered && outer === 'cloud-white') {
    return trouserKind(bottomId) === 'jeans'
      ? { topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' }
      : outfit;
  }
  if (outfit.layered && outer === 'light-olive') {
    return { ...outfit, topId: 'white-tee', shortSleeveColor: outer };
  }
  if (outfitMode(outfit) === 'short' && !outfitUsesReference(outfit)) {
    const { tuck: _, ...base } = outfit;
    return untucked ? base : { ...base, tuck: 'tucked' };
  }
  return untucked && !outfit.layered && !outfit.shortSleeveColor
    && getGarment(outfit.topId).model === 'long-sleeve'
    ? { ...outfit, tuck: 'untucked' } : outfit;
}
