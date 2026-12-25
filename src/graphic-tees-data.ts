import type { Garment, Outfit } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import contract from './graphic-tees-contract.json' with { type: 'json' };
import assessments from './graphic-tees-assessments.json' with { type: 'json' };
import ironedProducts from './graphic-tees-ironed-products.json' with { type: 'json' };

const reviewedCompositions = assessments as OnboardedEntry['compositions'];
export type GraphicTeeGarment = Omit<Garment, 'model'> & { model: 'graphic-tee' };
export const graphicTeeIds: ReadonlySet<string> = new Set(contract.garmentIds);
export const graphicTeesEdition = 'valet-fashion-v56-graphic-tees';
export const graphicTeesOverviewArt = {
  name: 'styles/graphic-tees-meteor-brown-v1',
  alt: 'Graphic Tees Styles thumbnail only: rear three-quarter view of a fictional adult Indian man seated on a parked Royal Enfield Meteor 350 with a brown fuel tank, wearing the untucked black/red Berserk tee and brown cargo joggers. Back print, brown cargo pockets and cuffs, full motorcycle and right shoe visible; far shoe occluded by the motorcycle. Printed artwork and motorcycle are generated approximations. Bike and shoes are display props, not owned inventory. Not an outfit template, exact editorial, personal likeness or fit evidence; no face or pose-uniqueness verification claimed.',
};
const facts = [
  ['berserk-red-graphic-tee', 'Black / red Berserk graphic tee', '#202124', 'black', 'Red / black rectangular Berserk chest print, white lettering and red sleeve emblem · Large distinct red / black / white back print'],
  ['chainsaw-white-graphic-tee', 'White Chainsaw graphic tee', '#eeeeec', 'white', 'Small red / black character chest print · Large distinct red / black / pale character back print and red lettering'],
  ['berserk-monochrome-graphic-tee', 'Black / white Berserk graphic tee', '#202124', 'black', 'Small white front symbol · Distinct white back collage with face panel, lettering, skull and symbols'],
  ['green-red-lineart-graphic-tee', 'Black green / red line-art graphic tee', '#202124', 'black', 'Tiny green front lettering · Distinct large red back headline above white line-art'],
  ['van-gogh-skull-graphic-tee', 'Black Van Gogh skull graphic tee', '#202124', 'black', 'White Vincent van Gogh front lettering · Distinct cream text arch, skull and blue flowers with white back lettering'],
] as const;
export const graphicTeeProducts: GraphicTeeGarment[] = facts.map(([id, name, color, family, print]) => ({
  id, name, color, family, category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: `Explicitly owned · Owner-confirmed oversized half sleeves · ${print} · Graphic tee ALWAYS untucked, standalone or over qualified crew full sleeves with inner tucked · Both realistic garment-only sides share one inventory identity · ${ironedProducts.garments.find(product => product.id === id)!.limits}`,
}));

export function graphicTeeImageAlt(id: string): string {
  const product = graphicTeeProducts.find(garment => garment.id === id);
  if (!product) throw new Error('Unknown Graphic Tees product.');
  const edition = ironedProducts.garments.find(garment => garment.id === id)!;
  const arrangement = edition.layout === 'front-left-back-right' ? 'front left and back right' : 'front above back';
  return `${product.name}: realistic garment-only ${arrangement}, showing both distinct prints on one tee. ${edition.limits}`;
}

export function graphicTeeBottomAllowed(garment: Pick<Garment, 'id' | 'category' | 'model'>): boolean {
  return garment.category === 'bottom' && contract.bottomIdsAtReview.includes(garment.id)
    && contract.bottomModels.includes(garment.model);
}
export function graphicTeeInnerAllowed(garment: Pick<Garment, 'id' | 'category' | 'model' | 'neckline'>): boolean {
  return garment.category === 'top' && garment.model === 'long-sleeve'
    && (garment.neckline === undefined || garment.neckline === 'crew')
    && contract.innerIdsAtReview.includes(garment.id);
}
export function isGraphicTeeSelection(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const outfit = value as Record<string, unknown>;
  if (!contract.bottomIdsAtReview.includes(String(outfit.bottomId)) || outfit.outerId !== undefined) return false;
  if (graphicTeeIds.has(String(outfit.topId))) {
    return outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  return contract.innerIdsAtReview.includes(String(outfit.topId)) && outfit.layered === true
    && outfit.tuck === undefined && contract.garmentIds.some(id => outfit.shortSleeveColor === `owned-${id}`);
}
export function graphicTeeCombinations(): Outfit[] {
  return contract.garmentIds.flatMap(topId => contract.bottomIdsAtReview.flatMap(bottomId => [
    { topId, bottomId, tuck: 'untucked' as const },
    ...contract.innerIdsAtReview.map(inner => ({
      topId: inner, bottomId, layered: true, shortSleeveColor: `owned-${topId}`,
    } as Outfit)),
  ]));
}
export function graphicTeeKey(outfit: Outfit): string {
  if (!isGraphicTeeSelection(outfit)) throw new Error('Unsupported Graphic Tees selection.');
  return `${outfit.topId}--${outfit.bottomId}${outfit.layered ? `--${outfit.shortSleeveColor}` : ''}`;
}
export function graphicTeeGarmentIds(outfit: Outfit): string[] {
  if (!isGraphicTeeSelection(outfit)) throw new Error('Unsupported Graphic Tees selection.');
  return outfit.layered
    ? [outfit.topId, outfit.shortSleeveColor!.slice('owned-'.length), outfit.bottomId]
    : [outfit.topId, outfit.bottomId];
}
export const graphicTeeEntries = graphicTeeProducts.map(garment => ({
  garment,
  compositions: Object.fromEntries(Object.entries(reviewedCompositions).filter(([key]) =>
    key.startsWith(`${garment.id}--`) || key.endsWith(`--owned-${garment.id}`))),
})) satisfies { garment: GraphicTeeGarment; compositions: OnboardedEntry['compositions'] }[];
