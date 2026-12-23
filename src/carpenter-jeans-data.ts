import type { OnboardedEntry } from './garment-onboarding';
import assessments from './carpenter-jeans-assessments.json' with { type: 'json' };

export const carpenterJeansProducts = [
  { id: 'reddish-brown-carpenter-jeans', name: 'Reddish brown carpenter jeans', color: '#704344', family: 'brown' as const, construction: 'regular' },
  { id: 'olive-green-carpenter-jeans', name: 'Olive green carpenter jeans', color: '#414638', family: 'olive' as const, construction: 'wide' },
];
export const carpenterJeansIds: ReadonlySet<string> = new Set(carpenterJeansProducts.map(product => product.id));
export const carpenterOuterColours: Record<string, string> = {
  'charcoal-half-sleeve': 'charcoal', 'olive-half-sleeve': 'light-olive', 'white-half-sleeve': 'cloud-white',
  'sand-half-sleeve': 'warm-sand', 'navy-half-sleeve': 'navy-blue',
};
export const carpenterJeansEntries: OnboardedEntry[] = carpenterJeansProducts.map(({ construction, ...product }) => ({
  garment: {
    ...product, category: 'bottom', model: 'carpenter-jeans', size: null,
    detail: `Owner-confirmed six pockets · Wearer's left thigh hammer loop · Side tool pockets · ${
      construction === 'regular'
        ? 'Reddish brown washed colour · Narrower regular / straight legs · Large front patch pockets'
        : 'Dark muted olive green · Wider straight legs and broad hems · Distinct long front panels and horizontal thigh / knee seams'
    } · Separate constructions, not recolours · Colour and geometry approximate from listing references · Size, fibre, weight, dimensions and personal fit unknown · Scoped to oversized half sleeves and crew-inner skater layering; no Henleys`,
  },
  compositions: (assessments as Record<string, OnboardedEntry['compositions']>)[product.id],
}));
