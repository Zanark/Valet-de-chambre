import { afterEach, expect, it, vi } from 'vitest';
import request from '../onboarding/requests/baby-pink-textured-mandarin-shirt/manifest.json' with { type: 'json' };
import type { OnboardedEntry } from '../src/garment-onboarding';

async function installPink() {
  vi.resetModules();
  vi.doMock('../src/onboarded-garments.generated', async () => {
    const actual = await vi.importActual<typeof import('../src/onboarded-garments.generated')>('../src/onboarded-garments.generated');
    return { ...actual, onboardedEntries: [
      ...actual.onboardedEntries.filter(entry => entry.garment.id !== request.garment.id),
      { garment: request.garment, compositions: request.compositions } as unknown as OnboardedEntry,
    ] };
  });
}

afterEach(() => {
  vi.doUnmock('../src/onboarded-garments.generated');
  vi.resetModules();
});

it('baby-pink-textured-mandarin-shirt runtime admits its exact basketweave descriptor and complete installed pairs', async () => {
  await installPink();
  const domain = await import('../src/wardrobe');
  expect(domain.mandarinTops().find(top => top.id === request.garment.id)?.texture).toBe('basketweave');
  const looks = domain.mandarinCombinations().filter(look => look.topId === request.garment.id);
  expect(looks.map(domain.outfitKey).sort()).toEqual(Object.keys(request.compositions).sort());
  for (const look of looks) {
    expect(domain.validOutfit(look)).toBe(true);
    for (const invalid of [{ tuck: 'tucked' }, { layered: true }, { bottomId: 'black-cargo-joggers' }]) {
      expect(domain.validOutfit({ ...look, ...invalid })).toBe(false);
    }
  }
});

it('baby-pink-textured-mandarin-shirt reviewed cargo-denim edition does not inherit the historical reassessment warning', async () => {
  await installPink();
  const { fashionReview } = await import('../src/fashion-score');
  const outfit = { topId: request.garment.id, bottomId: 'black-cargos' };
  const review = fashionReview(outfit);
  expect(review.edition).toBe('valet-fashion-baby-pink-basketweave-v1');
  expect(review.basis).not.toContain('reassessment pending');
  expect(review.scope).not.toContain('pre-correction snapshot');
  expect(fashionReview({ topId: 'white-tee', bottomId: 'black-cargos' }).scope).toContain('pre-correction snapshot');
});
