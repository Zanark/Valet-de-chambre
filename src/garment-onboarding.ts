import type { Garment, Outfit, Recommendation } from './wardrobe';

export type OnboardedEntry = {
  garment: Garment;
  pendingRecommendations?: Record<string, Omit<Recommendation, keyof Outfit>>;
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
