import type { OnboardedEntry } from './garment-onboarding';
import type { Garment, Outfit, Recommendation } from './wardrobe';
import { garmentCollectionType } from './collection-filters';
import forest from './polo-items/forest-polo.json' with { type: 'json' };
import golfGreen from './polo-items/golf-green-polo.json' with { type: 'json' };
import ivoryCyan from './polo-items/ivory-cyan-polo.json' with { type: 'json' };

type PoloItem = { garment: Garment; product: { path: string; sha256: string; width: number; height: number } };
export const poloStyleId = 'oversized-polo-shirts';
export const poloStyleName = 'Oversized Polo Shirts';
export const golfGreenPoloId = 'golf-green-polo';
export const poloOverview = {
  name: 'styles/oversized-polos-golf-v1',
  alt: 'Style overview only: a fictional adult Indian golfer preparing a shot in the tucked Golf Green polo and beige pleated joggers. The golf gear and shoes are illustrative props, not inventory.',
};
export const poloItems = [forest, golfGreen, ivoryCyan] as readonly PoloItem[];
const products = new Map(poloItems.map(item => [item.garment.id, item.product]));
export const poloProductFor = (id: string) => products.get(id);
export const poloEntries: OnboardedEntry[] = poloItems.map(({ garment }) => ({ garment, compositions: {} }));

export function poloBottomAllowed(garment: Garment): boolean {
  return garment.category === 'bottom'
    && (garment.model === 'pleated-jogger' || garment.model === 'jeans' && garmentCollectionType(garment) === 'straight-fit-jeans');
}

export function poloRecommendation(top: Garment, bottom: Garment, hem: 'tucked' | 'untucked'): Omit<Recommendation, keyof Outfit> {
  return {
    title: `${top.name}, ${hem} / ${bottom.name}`, status: 'held', score: 0, mood: 'everyday',
    reason: `${top.name} worn ${hem} as a single top with ${bottom.name}. This describes the owner's polo styling options; a separate fashion assessment is pending.`,
    principle: 'Standalone polo over straight-fit jeans or pleated joggers, without layers',
    focalPoint: top.id === 'forest-polo' ? 'The sage botanical print and textured pale fabric' : 'The contrasting collar and sleeve tipping',
  };
}

export function poloPreviewMetadata(recipe: { garmentIds: string[]; hem?: string | null; images?: unknown }) {
  if (recipe.images || !poloProductFor(recipe.garmentIds[0])) return null;
  return {
    status: 'polo-product-only', sourcePhoto: null, family: null, generatedImageFiles: 0,
    garmentIds: [...recipe.garmentIds], hem: recipe.hem ?? null,
    limits: recipe.garmentIds[0] === 'forest-polo'
      ? 'Forest Polo stays as the supplied standalone product image. Its foliage is not transferred onto a model or another garment.'
      : 'The supplied polo and bottom photos are the outfit references. The golf photograph is only a style thumbnail, not a worn preview.',
  };
}
