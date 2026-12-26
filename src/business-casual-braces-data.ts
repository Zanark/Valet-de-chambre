import type { OnboardedEntry } from './garment-onboarding';
import type { Garment, Outfit } from './wardrobe';

export const businessCasualSuspendersId = 'black-clip-on-braces';
const [shirtId, tieId, trousersId] = ['mint-dress-shirt', 'teal-checked-necktie', 'charcoal-tailored-trousers'] as const;
const roles: Readonly<Record<string, string | undefined>> = {
  [shirtId]: 'Shirt', [tieId]: 'Necktie', [businessCasualSuspendersId]: 'Suspenders', [trousersId]: 'Trousers',
};

export const businessCasualBraces = {
  id: 'business-casual-braces',
  name: 'Mint Shirt, Tie and Suspenders',
  outfit: { topId: shirtId, bottomId: trousersId },
  garmentIds: [shirtId, tieId, businessCasualSuspendersId, trousersId],
  styling: 'Mint shirt tucked into charcoal tailored trousers, with a knotted checked tie and black clip-on suspenders.',
  photo: {
    name: 'styling/business-casual-braces-v1',
    path: 'editorial/styling/business-casual-braces-v1.png',
    sha256: 'd0c5061177681106a5d9fd1c138b4b7c0832dad2b92843cdf1596e5071c3cc51',
    width: 756,
    height: 1344,
    alt: 'Supplied styling photo: a tucked mint shirt with a dark teal checked tie, black clip-on suspenders and charcoal tailored trousers.',
  },
  limits: 'Unchanged owner-supplied styling photo for these four pieces only, not a try-on. The shoes and watch shown are styling details, not inventory.',
} as const;

export function businessCasualBracesRole(id: string): string | undefined {
  return Object.hasOwn(roles, id) ? roles[id] : undefined;
}

export function isBusinessCasualBracesOutfit(outfit: Partial<Record<keyof Outfit, unknown>>): boolean {
  return outfit.topId === shirtId && outfit.bottomId === trousersId && outfit.layered === undefined
    && outfit.outerId === undefined && outfit.shortSleeveColor === undefined
    && (outfit.tuck === undefined || outfit.tuck === 'tucked');
}

const pieces = [
  { id: shirtId, name: 'Mint Dress Shirt', category: 'top', model: 'collared-shirt', neckline: 'spread', color: '#d8e5dd', family: 'green', size: null,
    detail: 'Pale mint long-sleeved shirt with a spread collar, full-length button placket, cuffs down and rounded hem. The pictured set wears it tucked; fibre, size and fit are unknown.' },
  { id: tieId, name: 'Dark Teal Checked Necktie', category: 'accessory', model: 'necktie', color: '#25434a', family: 'blue', size: null,
    detail: 'Dark teal and charcoal checked tie, shown knotted with a pointed end. Kept in the pictured four-piece outfit; fibre and dimensions are unknown.' },
  { id: businessCasualSuspendersId, name: 'Black Clip-on Suspenders', category: 'accessory', model: 'suspenders', color: '#272728', family: 'black', size: null,
    detail: 'Black Y-back suspenders with two front adjusters and three metal-coloured clips. The supplied outfit shows the front straps over the shirt. Material and dimensions are unknown.' },
  { id: trousersId, name: 'Charcoal Tailored Trousers', category: 'bottom', model: 'tailored-trousers', color: '#27282a', family: 'charcoal', size: null,
    detail: 'Charcoal tailored trousers with belt loops, a flat front waistband, pressed creases and narrow open hems. Not denim or joggers. Fibre, size and fit are unknown.' },
] satisfies Garment[];

export const businessCasualBracesEntries: OnboardedEntry[] = pieces.map(garment => ({
  garment, compositions: {},
  ...(garment.id === shirtId ? { pendingRecommendations: { [`${shirtId}--${trousersId}`]: {
    title: businessCasualBraces.name, status: 'held', score: 0, mood: 'minimal',
    reason: businessCasualBraces.styling,
    principle: 'Keep the four pictured pieces and the tucked shirt.',
    focalPoint: 'The checked tie framed by the black suspenders.',
  } } } : {}),
}));
