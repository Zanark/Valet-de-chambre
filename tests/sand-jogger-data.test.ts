import { describe, expect, it } from 'vitest';
import { sandJoggerEntries, sandJoggerId } from '../src/sand-jogger-data';
import hoodieStyle from '../src/hoodie-style.json' with { type: 'json' };
import sweatshirtStyle from '../src/sweatshirt-style.json' with { type: 'json' };
import { getGarment } from '../src/wardrobe';
import { mauveJoggerEntries } from '../src/mauve-jogger-data';

describe('sand cargo jogger bounded preparation', () => {
  const entry = sandJoggerEntries[0];
  const rows = Object.values(entry.compositions);

  it('joins exactly the current owned hoodie, sweatshirt and standalone Raimon partners', () => {
    const tops = [...hoodieStyle.garmentIds, ...sweatshirtStyle.garmentIds, 'raimon-jersey'];
    expect(Object.keys(entry.compositions).sort()).toEqual(tops.map(top => `${top}--${sandJoggerId}`).sort());
    expect(new Set(rows.map(row => row.recommendation.title)).size).toBe(rows.length);
    for (const top of tops) {
      expect(getGarment(top).category).toBe('top');
      expect(entry.compositions[`${top}--${sandJoggerId}`].assessment.note).toMatch(/hem/);
    }
    expect(Object.keys(entry.compositions).some(key => /--tucked|--reference|--charcoal|--owned-/.test(key))).toBe(false);
  });

  it('keeps a distinct unknown-sized same-fit cargo item rather than importing reference construction', () => {
    expect(entry.garment).toMatchObject({ id: sandJoggerId, category: 'bottom', model: 'cargo-jogger', size: null });
    expect(entry.garment.id).not.toBe(mauveJoggerEntries[0].garment.id);
    expect(entry.garment.detail).toMatch(/colour reference only, not construction/);
    expect(entry.garment.detail).toMatch(/Two stacked flap cargo pockets/);
    expect(entry.garment.detail).toMatch(/Separate owned item from beige cargo joggers/);
    expect(entry.garment.texture).toBeUndefined();
  });

  it('retains valid individual reasoned judgments without turning them into personal ratings or rank', () => {
    for (const row of rows) {
      expect(row.assessment.points).toHaveLength(5);
      row.assessment.points.forEach((point, index) => {
        expect(Number.isInteger(point)).toBe(true);
        expect(point).toBeGreaterThanOrEqual(0);
        expect(point).toBeLessThanOrEqual([30, 20, 20, 15, 15][index]);
      });
      expect(row.assessment.note).toMatch(/sand|sandy/);
      expect(row.assessment.note).toMatch(/unknown|approximate|Approximate/);
      expect(row.assessment.evidence).toMatch(/durably saved exact-combination ratings/);
      expect(row.assessment.evidence).toMatch(/Pose-uniqueness checks remain paused/);
      expect(row.recommendation).toMatchObject({ score: 0, status: 'held', reason: row.assessment.note });
    }
    const black = entry.compositions[`black-oversized-sweatshirt--${sandJoggerId}`];
    const grey = entry.compositions[`grey-oversized-sweatshirt--${sandJoggerId}`];
    expect(black.assessment.points[1]).toBeGreaterThan(grey.assessment.points[1]);
    expect(new Set(rows.map(row => row.assessment.points.join(','))).size).toBeGreaterThan(5);
    expect(rows.map(row => row.assessment.note)).not.toEqual(Object.values(mauveJoggerEntries[0].compositions).map(row => row.assessment.note));
  });

  it('scores Raimon alone without an invented inner or character-accurate uniform claim', () => {
    const row = entry.compositions[`raimon-jersey--${sandJoggerId}`];
    expect(row.assessment.note).toMatch(/third colour rather than a character-accurate kit/);
    expect(row.assessment.evidence).toMatch(/Standalone jersey without an inner/);
    expect(row.recommendation.mood).toBe('statement');
  });
});
