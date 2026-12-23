import type { OnboardedEntry } from './garment-onboarding';
import assessments from './carpenter-jeans-assessments.json' with { type: 'json' };
import contract from './carpenter-jeans-contract.json' with { type: 'json' };
import sweatshirtAssessments from './carpenter-sweatshirt-assessments.json' with { type: 'json' };

export const carpenterJeansProducts = contract.authoredPartners
  .filter(garment => garment.model === 'carpenter-jeans')
  .map(garment => ({ ...garment, construction: (contract.bottomConstructions as Record<string, string>)[garment.id] }));
// Supported construction identities are not an inventory registration.
export const carpenterJeansIds: ReadonlySet<string> = new Set(Object.keys(contract.bottomConstructions));
export const carpenterOuterColours: Record<string, string> = contract.outerColours;
export const carpenterJeansEntries: OnboardedEntry[] = carpenterJeansProducts.map(({ construction: _, ...garment }) => ({
  garment: garment as OnboardedEntry['garment'],
  compositions: {
    ...(assessments as Record<string, OnboardedEntry['compositions']>)[garment.id],
    ...(sweatshirtAssessments as Record<string, OnboardedEntry['compositions']>)[garment.id],
  },
}));
