import type { Garment, Outfit, Recommendation } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import contract from './graphic-tees-contract.json' with { type: 'json' };
import assessments from './graphic-tees-assessments.json' with { type: 'json' };
import ironedProducts from './graphic-tees-ironed-products.json' with { type: 'json' };
import stickerProducts from './graphic-tees-sticker-products.json' with { type: 'json' };
import { brownStraightJeansId } from './brown-straight-fit-jeans';
import { blackSwordsmanCompositions, blackSwordsmanGraphicTeeId } from './black-swordsman-graphic-tee-assessments';
import { microsoftHackathonGraphicTee, microsoftHackathonTeeId } from './microsoft-hackathon-graphic-tee';
import { faaaaaahGraphicTee, faaaaaahGraphicTeeEntry, faaaaaahGraphicTeeId } from './faaaaaah-graphic-tee-data';
import { chillOutGraphicTeeCompositions, chillOutGraphicTeeId } from './graphic-tees-chill-out';
import { unrealEngineCompositions, unrealEngineGraphicTeeId } from './unreal-engine-graphic-tee-assessments';

const reviewedCompositions = assessments as OnboardedEntry['compositions'];
export const graphicTeeBottomIds: readonly string[] = [...contract.bottomIdsAtReview, brownStraightJeansId];
export type GraphicTeeGarment = Omit<Garment, 'model'> & { model: 'graphic-tee' };
export const gojoGraphicTeeId = 'lavender-gojo-graphic-tee';
export const garudaGraphicTeeId = 'garuda-graphic-tee';
export const eepyGraphicTeeId = 'eepy-graphic-tee';
export const graphicTeesEdition = 'valet-fashion-v56-graphic-tees';
export const graphicTeesOverviewArt = {
  name: 'styles/graphic-tees-meteor-brown-v1',
  alt: 'Graphic Tees Styles thumbnail only: rear three-quarter view of a fictional adult Indian man seated on a parked Royal Enfield Meteor 350 with a brown fuel tank, wearing the untucked black/red Berserk tee and brown cargo joggers. Back print, brown cargo pockets and cuffs, full motorcycle and right shoe visible; far shoe occluded by the motorcycle. Printed artwork and motorcycle are generated approximations. Bike and shoes are display props, not owned inventory. Not an outfit template, exact editorial, personal likeness or fit evidence; no face or pose-uniqueness verification claimed.',
};
const facts = [
  ['berserk-red-graphic-tee', 'Black / red Berserk graphic tee', '#202124', 'black', 'Red / black rectangular Berserk chest print, white lettering and red sleeve emblem · Large distinct red / black / white back print'],
  ['chainsaw-white-graphic-tee', 'White Chainsaw Man graphic tee', '#eeeeec', 'white', 'Small red / black character chest print · Large distinct red / black / pale character back print and red lettering'],
  ['berserk-monochrome-graphic-tee', 'Black / white Berserk graphic tee', '#202124', 'black', 'Small white front symbol · Distinct white back collage with face panel, lettering, skull and symbols'],
  ['green-red-lineart-graphic-tee', 'Berserk White outline and red text', '#202124', 'black', 'Tiny green front lettering · Distinct large red back headline above white line-art'],
  ['van-gogh-skull-graphic-tee', 'Black Van Gogh skull graphic tee', '#202124', 'black', 'White Vincent van Gogh front lettering · Distinct cream text arch, skull and blue flowers with white back lettering'],
] as const;
const reviewedProducts: GraphicTeeGarment[] = facts.map(([id, name, color, family, print]) => ({
  id, name, color, family, category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: `Explicitly owned · Owner-confirmed oversized half sleeves · ${print} · Graphic tee ALWAYS untucked, standalone or over qualified crew full sleeves with inner tucked · Both realistic garment-only sides share one inventory identity · ${ironedProducts.garments.find(product => product.id === id)!.limits}`,
}));
const gojo: GraphicTeeGarment = {
  id: gojoGraphicTeeId, name: 'Lavender Gojo oversized graphic tee', color: '#b7a4d3', family: 'lilac',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned lavender oversized tee · Smooth body · Short sleeves · Crew neck · Small wearer-left chest graphic on the front · Larger white, ivory and purple Gojo ORA ORA back print · Always untucked, alone or over a tucked qualified crew full sleeve · Size and fibre unknown',
};
const garuda: GraphicTeeGarment = {
  id: garudaGraphicTeeId, name: 'Garuda', color: '#202122', family: 'black',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned black oversized graphic tee · Smooth-looking body · Short sleeves · Crew neck · Blue chest lettering framed by pale wing tips · Pale blue feather prints across both sleeves · Large blue, ivory and rust-red winged Garuda back print · Always untucked, alone or over a tucked qualified crew full sleeve · Size and fibre unknown',
};
const eepy: GraphicTeeGarment = {
  id: eepyGraphicTeeId, name: 'Eepy graphic tee', color: '#222222', family: 'black',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned black graphic tee · Short sleeves and crew neck · Square sleeping-cat chest print with eepy lettering · No back print, confirmed by the owner · Always untucked, alone or over a tucked qualified crew full sleeve · Size and fibre unknown',
};
const blackSwordsman: GraphicTeeGarment = {
  id: blackSwordsmanGraphicTeeId, name: 'Berserk Black Swordsman graphic tee', color: '#252423', family: 'black',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned washed black graphic tee · Oversized-looking cut, drop shoulders, short sleeves, ribbed crew neck and straight stitched hem · Ivory-grey eye panel, quote and red title accents on front · Tall black-and-white face panel, red vertical lettering and red symbol on back · Always untucked, alone or over a tucked qualified crew full sleeve · Size, fibre and actual fit unknown',
};
const chillOut: GraphicTeeGarment = {
  id: chillOutGraphicTeeId, name: 'Lavender Chill Out graphic tee', color: '#ac98c7', family: 'lilac',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned lavender graphic tee · Dropped shoulders and short sleeves · Ribbed crew collar · White CHILL OUT chest print with a burgundy-like shadow and small LEOTUDE mark · Always untucked, alone or over a tucked qualified crew full sleeve · No back view supplied; size and fibre unknown',
};
const unrealEngine: GraphicTeeGarment = {
  id: unrealEngineGraphicTeeId, name: 'Unreal Engine Graphic Tee Merch', color: '#ebe2d3', family: 'white',
  category: 'top', model: 'graphic-tee', neckline: 'crew', size: null,
  detail: 'Owned cream graphic tee · Short sleeves · Ribbed crew neckline · Circular sepia-brown chest graphic · Dark sleeve tab · Straight stitched hem · Front reference only; reverse, size, fibre and fit unknown · Always untucked, alone or over a tucked qualified crew full sleeve',
};
export const graphicTeeReferenceOnlyIds: ReadonlySet<string> = new Set([
  blackSwordsmanGraphicTeeId, microsoftHackathonTeeId, faaaaaahGraphicTeeId, chillOutGraphicTeeId, unrealEngineGraphicTeeId,
]);
export const graphicTeeProducts = [...reviewedProducts, gojo, garuda, eepy, blackSwordsman,
  microsoftHackathonGraphicTee.garment, faaaaaahGraphicTee, chillOut, unrealEngine];
export const graphicTeeIds: ReadonlySet<string> = new Set(graphicTeeProducts.map(garment => garment.id));

export function graphicTeeImageAlt(id: string): string {
  const product = graphicTeeProducts.find(garment => garment.id === id);
  if (!product) throw new Error('Unknown Graphic Tees product.');
  const edition = stickerProducts.garments.find(garment => garment.id === id);
  if (!edition) throw new Error(`Missing current Graphic Tees product: ${id}`);
  if (id === eepyGraphicTeeId) return `${product.name}: front-only garment reference showing the sleeping-cat chest print. No back print.`;
  if (edition.layout === 'front-only') return `${product.name}: front-only garment reference. ${edition.limits}`;
  const arrangement = edition.layout === 'front-left-back-right' ? 'front left and back right' : 'front above back';
  return `${product.name}: realistic garment-only ${arrangement}, showing both distinct prints on one tee. ${edition.limits}`;
}

export function graphicTeeSupplementaryBack(id: string) {
  const product = stickerProducts.garments.find(garment => garment.id === id);
  return product?.layout === 'front-only' ? product.editions.back ?? null : null;
}

export function graphicTeeBottomAllowed(garment: Pick<Garment, 'id' | 'category' | 'model'>): boolean {
  return garment.category === 'bottom' && graphicTeeBottomIds.includes(garment.id)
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
  if (!graphicTeeBottomIds.includes(String(outfit.bottomId)) || outfit.outerId !== undefined) return false;
  if (graphicTeeIds.has(String(outfit.topId))) {
    return outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  return contract.innerIdsAtReview.includes(String(outfit.topId)) && outfit.layered === true
    && outfit.tuck === undefined && typeof outfit.shortSleeveColor === 'string'
    && outfit.shortSleeveColor.startsWith('owned-') && graphicTeeIds.has(outfit.shortSleeveColor.slice('owned-'.length));
}
function combinationsForTee(topId: string, bottoms = graphicTeeBottomIds): Outfit[] {
  return bottoms.flatMap(bottomId => [
    { topId, bottomId, tuck: 'untucked' as const },
    ...contract.innerIdsAtReview.map(inner => ({
      topId: inner, bottomId, layered: true, shortSleeveColor: `owned-${topId}`,
    } as Outfit)),
  ]);
}
export function graphicTeeCombinations(): Outfit[] {
  return [...graphicTeeIds].flatMap(topId => combinationsForTee(topId));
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
function pendingGraphicTee(garment: GraphicTeeGarment, reason: { standalone: string; layered: string },
  focalPoint: string): OnboardedEntry {
  return {
    garment,
    compositions: {},
    pendingRecommendations: Object.fromEntries(combinationsForTee(garment.id, contract.bottomIdsAtReview).map(outfit => {
      const bottom = outfit.bottomId.replaceAll('-', ' ');
      const inner = outfit.layered ? outfit.topId.replaceAll('-', ' ') : null;
      return [graphicTeeKey(outfit), {
        title: `${garment.name}${inner ? ` over ${inner}` : ''} / ${bottom}`,
        mood: 'statement', score: 0, status: 'held',
        reason: inner ? reason.layered : reason.standalone,
        principle: 'Untucked graphic tee styling with the exact selected owned pieces',
        focalPoint,
      } satisfies Omit<Recommendation, keyof Outfit>];
    })),
  };
}

export const graphicTeeEntries: OnboardedEntry[] = [
  ...reviewedProducts.map(garment => ({
    garment,
    compositions: Object.fromEntries(Object.entries(reviewedCompositions).filter(([key]) =>
      key.startsWith(`${garment.id}--`) || key.endsWith(`--owned-${garment.id}`))),
  })),
  pendingGraphicTee(gojo, {
    layered: 'The oversized lavender tee stays untucked over a tucked crew inner. The small front graphic and the bolder back print create different focal points.',
    standalone: 'The oversized lavender tee stays untucked. The small chest graphic keeps the front quieter than the bold back print.',
  }, 'Small chest graphic in front and larger Gojo ORA ORA print on the back'),
  pendingGraphicTee(garuda, {
    layered: 'Garuda stays untucked over the tucked crew inner. The pale wings on the black short sleeves remain visible above the inner sleeves.',
    standalone: 'Garuda stays untucked. The blue chest lettering and pale sleeve wings lead in front; the larger blue and rust-red print leads on the back.',
  }, 'Blue chest lettering and pale sleeve wings in front; larger winged Garuda print on the back'),
  pendingGraphicTee(eepy, {
    layered: 'The black tee stays untucked over the tucked crew inner. The square sleeping-cat chest print is the only graphic.',
    standalone: 'The black tee stays untucked. The square sleeping-cat photo makes a single clear focal point on the front.',
  }, 'Sleeping-cat chest print with eepy lettering'),
  { garment: blackSwordsman, compositions: blackSwordsmanCompositions },
  microsoftHackathonGraphicTee,
  faaaaaahGraphicTeeEntry,
  { garment: chillOut, compositions: chillOutGraphicTeeCompositions(graphicTeeKey) },
  { garment: unrealEngine, compositions: unrealEngineCompositions },
];
