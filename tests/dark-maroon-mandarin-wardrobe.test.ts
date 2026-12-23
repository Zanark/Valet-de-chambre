import { describe, expect, it } from 'vitest';
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { fashionReview } from '../src/fashion-score';

const entry = onboardedEntries.find(entry => entry.garment.id === 'dark-maroon-mandarin-collar-shirt');

describe.skipIf(!entry)('owned dark-maroon Mandarin denim-led assessments', () => {
  it('presents the newly authored exact cargo-denim reviews without a false pre-correction warning', () => {
    for (const bottomId of ['black-cargos', 'deep-charcoal-cargos', 'olive-cargos']) {
      const authored = entry!.compositions[`${entry!.garment.id}--${bottomId}`].assessment;
      const review = fashionReview({ topId: entry!.garment.id, bottomId });
      expect(authored.version).toBe('valet-fashion-dark-maroon-mandarin-v1');
      expect(authored.note).toMatch(/denim/i);
      expect(review.edition).toBe(authored.version);
      expect(review.points).toEqual(authored.points);
      expect(review.total).toBe(authored.points.reduce((sum, point) => sum + point, 0));
      expect(review.basis).toBe('Owned pairing / AI editorial');
      expect(review.scope).not.toContain('denim reassessment');
      expect(review.scope).not.toContain('pre-correction snapshot');
    }
  });

  it('retains the denim reassessment disclosure on the unchanged older white-crew review', () => {
    const review = fashionReview({ topId: 'white-tee', bottomId: 'black-cargos' });
    expect(review.scope).toContain('not recalibrated denim assessments');
    expect(review.edition).not.toBe('valet-fashion-dark-maroon-mandarin-v1');
  });
});
