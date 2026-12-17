import { describe, expect, it } from 'vitest';
import { nextSunAngle, unwrapSunAngle } from '../src/theme-toggle';

describe('Career OS sunrise orbit', () => {
  it('continues east to west across several complete days', () => {
    let angle = -180;
    for (let day = 1; day <= 4; day++) {
      angle = nextSunAngle(angle, 'light');
      expect(angle).toBe(-360 * day);
      angle = nextSunAngle(angle, 'dark');
      expect(angle).toBe(-360 * day - 180);
    }
  });

  it('recovers interrupted CSS matrix phases before choosing the next endpoint', () => {
    expect(unwrapSunAngle(170, { from: -185, to: -540 })).toBe(-190);
    expect(nextSunAngle(-190, 'light')).toBe(-360);
    expect(unwrapSunAngle(-90, { from: -720, to: -900 })).toBe(-810);
    expect(nextSunAngle(-810, 'light')).toBe(-1080);
    expect(nextSunAngle(-360.00000001, 'light')).toBe(-360);
  });

  it('rejects invalid orbit coordinates', () => {
    expect(() => nextSunAngle(NaN, 'dark')).toThrow('finite');
    expect(() => unwrapSunAngle(Infinity, { from: 0, to: -180 })).toThrow('finite');
  });
});
