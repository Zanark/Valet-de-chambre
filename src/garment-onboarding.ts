import type { Garment, Outfit, Recommendation } from './wardrobe';

export type OnboardedEntry = {
  garment: Garment & { category: 'top' | 'outerwear' };
  compositions: Record<string, {
    recommendation: Omit<Recommendation, keyof Outfit>;
    assessment: {
      points: number[];
      note: string;
      version: string;
      reviewed: string;
      reviewer: string;
      evidence: string;
    };
  }>;
};
