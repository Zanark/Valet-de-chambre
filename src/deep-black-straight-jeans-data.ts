import type { OnboardedEntry } from './garment-onboarding';
import compositions from './deep-black-straight-jeans-assessments.json' with { type: 'json' };

export const deepBlackJeansId = 'deep-black-straight-jeans';
export const deepBlackJeansEdition = 'valet-fashion-v54-deep-black-straight-jeans';
export const deepBlackJeansEntries: OnboardedEntry[] = [{
  garment: {
    id: deepBlackJeansId, name: 'Deep-black relaxed straight jeans', category: 'bottom',
    model: 'jeans', texture: 'denim', color: '#171819', family: 'black', size: null,
    detail: 'Owner-confirmed solid deep black · Relaxed straight fit like the grey and light-blue denim · Plain jeans, not cargo or carpenter jeans · Ordinary hip pockets only; no extra utility pockets · Reused photographic construction and colour approximate · Size, fibre, dimensions, exact dye and personal fit unknown',
  },
  compositions: compositions as OnboardedEntry['compositions'],
}];
