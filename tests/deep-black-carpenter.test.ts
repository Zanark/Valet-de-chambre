import { describe, expect, it, vi } from 'vitest';
import contract from '../src/carpenter-jeans-contract.json' with { type: 'json' };
import mandarinStyle from '../src/mandarin-style.json' with { type: 'json' };
import coloredStyle from '../src/colored-shirts-style.json' with { type: 'json' };
import { deepBlackCarpenterEntries, deepBlackCarpenterProduct } from '../src/deep-black-carpenter-data';
import { solidOversizedTeeIn, solidOversizedTees } from '../src/solid-oversized-tees';
import { heatherGreyWaffleId, heatherGreyWaffleIn, heatherGreyWaffleOuter } from '../src/heather-grey-waffle';

const id = deepBlackCarpenterProduct.id;
const rows = deepBlackCarpenterEntries[0].compositions;

describe('deep-black carpenter authored slice', () => {
  it('covers every exact supported hem/layer identity and no excluded recipe', () => {
    const originalOuters = contract.outerIds.filter(outer => outer !== heatherGreyWaffleId);
    const expected = [
      ...originalOuters.flatMap(top => [`${top}--${id}`, `${top}--${id}--tucked`]),
      ...contract.innerIds.flatMap(inner => [
        ...originalOuters.map(outer => `${inner}--${id}--${contract.outerColours[outer as keyof typeof contract.outerColours]}`),
        `${inner}--${id}--reference`,
      ]),
      ...contract.recipes.sweatshirt.topIds.map(top => `${top}--${id}`),
      ...mandarinStyle.garments.map(top => `${top.id}--${id}`),
      `${coloredStyle.garment.id}--${id}`, `${coloredStyle.garment.id}--${id}--untucked`,
    ];
    expect(Object.keys(rows).sort()).toEqual(expected.sort());
    expect(new Set(expected).size).toBe(130);
    for (const sweatshirt of contract.recipes.sweatshirt.topIds) {
      expect(rows[`${sweatshirt}--${id}--tucked`]).toBeUndefined();
      expect(rows[`${sweatshirt}--${id}--reference`]).toBeUndefined();
    }
    for (const inner of contract.innerIds) expect(rows[`${inner}--${id}`]).toBeUndefined();
    for (const top of mandarinStyle.garments) {
      expect(rows[`${top.id}--${id}--tucked`]).toBeUndefined();
      expect(rows[`${top.id}--${id}--reference`]).toBeUndefined();
    }
  });

  it('preserves alias scores without collapsing independently saved identities', () => {
    for (const inner of contract.innerIds) {
      expect(rows[`${inner}--${id}--reference`]).toEqual(rows[`${inner}--${id}--charcoal`]);
      expect(rows[`${inner}--${id}--reference`]).toBeTruthy();
    }
    expect(rows[`white-half-sleeve--${id}`].assessment.note)
      .not.toBe(rows[`white-half-sleeve--${id}--tucked`].assessment.note);
    const lilacWhite = rows[`lilac-tee--${id}--cloud-white`].assessment;
    const lilacOlive = rows[`lilac-tee--${id}--light-olive`].assessment;
    expect(lilacWhite.points).not.toEqual(lilacOlive.points);
    expect(lilacWhite.note).not.toBe(lilacOlive.note);
  });

  it('keeps bounded whole-outfit judgments independent of personal stars and recommendation rank', () => {
    const maxima = [30, 20, 20, 15, 15];
    for (const row of Object.values(rows)) {
      expect(row.assessment.points).toHaveLength(5);
      row.assessment.points.forEach((value, index) => {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(maxima[index]);
      });
      expect(row.assessment.note).toContain('personal fit unknown');
      expect(row.assessment.evidence).toContain('no on-person exact outfit photographs reviewed');
      expect(row.assessment.evidence).toContain('No copied brown/olive colour rows');
      expect(row.recommendation.status).toBe('held');
      expect(row.recommendation.score).toBe(0);
      expect(row).not.toHaveProperty('rating');
    }
    const total = (key: string) => rows[key].assessment.points.reduce((sum, n) => sum + n, 0);
    expect(total(`white-half-sleeve--${id}`)).toBeGreaterThan(total(`deep-black-oversized-tee--${id}`));
  });

  it('matches actual bounded runtime enumeration when the parent installs its contract and barrel entries', async () => {
    vi.resetModules();
    vi.doMock('../src/carpenter-jeans-contract.json', () => ({
      default: { ...contract, bottomConstructions: { ...contract.bottomConstructions, [id]: 'regular' } },
    }));
    vi.doMock('../src/onboarded-garments.generated', async () => {
      const actual = await vi.importActual<typeof import('../src/onboarded-garments.generated')>('../src/onboarded-garments.generated');
      return { ...actual, onboardedEntries: [
        ...actual.onboardedEntries.filter(entry => entry.garment.id !== id),
        ...deepBlackCarpenterEntries,
      ] };
    });
    try {
      const domain = await import('../src/wardrobe');
      const looks = [...domain.carpenterCombinations(), ...domain.sweatshirtCombinations(),
        ...domain.mandarinCombinations(),
        ...domain.coloredShirtCombinations().filter(look => look.topId === coloredStyle.garment.id)]
        .filter(look => look.bottomId === id);
      const newKeys = looks.filter(solidOversizedTeeIn).map(domain.outfitKey);
      const expectedNew = solidOversizedTees.flatMap(top => [
        `${top.id}--${id}`, `${top.id}--${id}--tucked`,
        ...contract.innerIds.map(inner => `${inner}--${id}--owned-${top.id}`),
      ]);
      expect(newKeys.sort()).toEqual(expectedNew.sort());
      expect(looks.filter(heatherGreyWaffleIn).map(domain.outfitKey).sort()).toEqual([
        `${heatherGreyWaffleId}--${id}`, `${heatherGreyWaffleId}--${id}--tucked`,
        ...contract.innerIds.map(inner => `${inner}--${id}--${heatherGreyWaffleOuter}`),
      ].sort());
      const keys = looks.filter(look => !solidOversizedTeeIn(look) && !heatherGreyWaffleIn(look)).map(domain.outfitKey);
      expect(keys.sort()).toEqual(Object.keys(rows).sort());
      expect(looks.every(domain.validOutfit)).toBe(true);
      const canonical = keys.map(key => key.replace(/--reference$/, '--charcoal'));
      expect(new Set(canonical).size).toBe(118);
      expect(new Set(canonical.map(key => key.replace(/--(?:un)?tucked$/, ''))).size).toBe(110);
      for (const topId of ['white-tee', 'black-henley']) {
        expect(domain.validOutfit({ topId, bottomId: id })).toBe(false);
      }
    } finally {
      vi.doUnmock('../src/carpenter-jeans-contract.json');
      vi.doUnmock('../src/onboarded-garments.generated');
      vi.resetModules();
    }
  });
});
