import type { OnboardedEntry } from './garment-onboarding';
import { heatherGreyInnerNames, heatherGreyWaffleScores } from './heather-grey-waffle-scores';
import type { Outfit } from './wardrobe';

export const heatherGreyWaffleId = 'heather-grey-half-sleeve';
export const heatherGreyWaffleOuter = `owned-${heatherGreyWaffleId}` as const;
export const heatherGreyWaffleIn = (outfit: Outfit): boolean => outfit.topId === heatherGreyWaffleId
  || outfit.shortSleeveColor === heatherGreyWaffleOuter;
export const heatherGreyProductLimits = 'Garment-only cutout from the supplied front product image; approximate colour and construction, not evidence of actual fit, fibre or size.';
export const heatherGreyScoreVersion = 'valet-fashion-v1-heather-grey-waffle';

const compositions: OnboardedEntry['compositions'] = {};
for (const [bottomId, { name, untucked, tucked, layers }] of Object.entries(heatherGreyWaffleScores)) {
  const rows = [
    { key: `${heatherGreyWaffleId}--${bottomId}`, title: `Heather waffle untucked / ${name}`, review: untucked, layered: false },
    { key: `${heatherGreyWaffleId}--${bottomId}--tucked`, title: `Heather waffle tucked / ${name}`, review: tucked, layered: false },
    ...Object.entries(layers).map(([inner, review]) => ({
      key: `${inner}--${bottomId}--${heatherGreyWaffleOuter}`,
      title: `Heather waffle over ${heatherGreyInnerNames[inner as keyof typeof heatherGreyInnerNames]} / ${name}`,
      review, layered: true,
    })),
  ];
  for (const { key, title, review: [points, note], layered } of rows) {
    compositions[key] = {
      recommendation: {
        title, reason: note, score: 0, status: 'held', mood: 'everyday',
        principle: layered ? 'Tucked full-sleeve inner and free-hem waffle outer' : 'A neutral waffle field with the selected hem',
        focalPoint: layered ? 'The heather torso and visible sleeve edges' : 'The waffle texture and stitched crew front',
      },
      assessment: {
        points: [...points], note, version: heatherGreyScoreVersion, reviewed: '2026-12-27',
        reviewer: 'GitHub Copilot (local authoring session; model identifier unavailable)',
        evidence: 'Metadata-led five-component review of the exact owned pieces and styling at base 622a942, informed by visual inspection of the supplied Heather grey waffle product front. No worn fit, actual fibre, model, footwear, pose, lighting or background is scored; no personal stars are inferred.',
      },
    };
  }
}

export const heatherGreyWaffleEntry: OnboardedEntry = {
  garment: {
    id: heatherGreyWaffleId,
    name: 'Heather grey oversized waffle half sleeve',
    category: 'top',
    color: '#c2c2c5',
    family: 'grey',
    detail: 'Heather grey waffle texture · Oversized short sleeves with dropped shoulders · Round crew neck with a stitched V below the collar, not a V-neck · Plain front, no visible chest pocket · Size, fibre, dimensions and fit unknown',
    size: null,
    model: 'short-sleeve',
    oversizedCut: true,
    texture: 'waffle',
    neckline: 'crew',
  },
  compositions,
};
