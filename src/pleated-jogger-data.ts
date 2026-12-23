import type { OnboardedEntry } from './garment-onboarding';
import assessments from './pleated-jogger-assessments.json' with { type: 'json' };

export const pleatedJoggerProducts = [
  { id: 'beige-pleated-joggers', name: 'Beige Pleated Joggers', color: '#ded5c5', family: 'sand' as const },
  { id: 'black-pleated-joggers', name: 'Black Pleated Joggers', color: '#202124', family: 'black' as const },
  { id: 'navy-blue-pleated-joggers', name: 'Navy blue Pleated Joggers', color: '#141b2c', family: 'navy' as const },
  { id: 'olive-green-pleated-joggers', name: 'Olive green Pleated Joggers', color: '#2e3425', family: 'olive' as const },
  { id: 'brown-pleated-joggers', name: 'Brown Pleated Joggers', color: '#705649', family: 'brown' as const },
  { id: 'grey-pleated-joggers', name: 'Grey Pleated Joggers', color: '#96989a', family: 'grey' as const },
];

export const pleatedJoggerIds: ReadonlySet<string> = new Set(pleatedJoggerProducts.map(product => product.id));
export const pleatedJoggerEntries: OnboardedEntry[] = pleatedJoggerProducts.map(product => ({
  garment: {
    ...product, category: 'bottom', model: 'pleated-jogger', size: null,
    detail: 'Owner-confirmed joggers, not tailored trousers · Relaxed straight / wide legs · Open hems, not gathered cuffs · Drawstring waist · Permanently sewn raised front pintuck down each leg to the hem, forming a long trouser-like front fold and crease, not a flat decorative stitch or tailored waist pleat · Side pockets and rear pocket from references · No cargo pockets · Fibre, size, weight, dimensions and personal fit unknown'
      + (product.family === 'grey' ? ' · No grey reference photo supplied: colour and construction are an approximation of the supplied other colours' : ' · Colour and construction approximate from supplied listing references'),
  },
  compositions: (assessments as Record<string, OnboardedEntry['compositions']>)[product.id],
}));
