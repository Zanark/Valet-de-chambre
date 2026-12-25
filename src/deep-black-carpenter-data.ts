import type { OnboardedEntry } from './garment-onboarding';
import assessments from './deep-black-carpenter-assessments.json' with { type: 'json' };

export const deepBlackCarpenterProduct: OnboardedEntry['garment'] = {
  id: 'deep-black-carpenter-jeans',
  name: 'Deep-black carpenter jeans',
  category: 'bottom',
  model: 'carpenter-jeans',
  texture: 'denim',
  color: '#1b1b1d',
  family: 'black',
  size: null,
  detail: 'Explicitly owned deep black · Owner-confirmed same relaxed / baggy straight construction as corrected reddish brown, narrower than wide olive · Six pockets, large front patch pockets, side tool pockets and wearer-left hammer loop · Product is a local colour derivative of the corrected generated brown photograph, not a photograph of the actual owned garment · Colour and geometry approximate · Size, fibre, weight, dimensions and personal fit unknown · Oversized half sleeves in both hems, crew-inner skater layers, standalone untucked owned sweatshirts and Mandarins, and Business Casual popover both hems; no Henleys',
};

// Historical routing token, not a regular-fit claim.
export const deepBlackCarpenterConstruction = 'regular' as const;

export const deepBlackCarpenterEntries: OnboardedEntry[] = [{
  garment: deepBlackCarpenterProduct,
  compositions: (assessments as Record<string, OnboardedEntry['compositions']>)[deepBlackCarpenterProduct.id],
}];
