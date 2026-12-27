import { describe, expect, it } from 'vitest';
import { DriftClock } from './DriftClock';

describe('how far the Lantern Drift is along its way, on a page', () => {
  it('is nowhere before the first word and by day', () => {
    const clock = new DriftClock(540);
    expect(clock.at(10)).toBeUndefined();
    clock.hear(100, 10, false);
    expect(clock.at(12)).toBeCloseTo(102);
    clock.hear(-1, 14, false);
    expect(clock.at(14)).toBeUndefined();
    clock.hear(540, 900, false);
    expect(clock.at(900)).toBeCloseTo(540);
  });

  it('waits for the room where a night ends, and while its clock stands still', () => {
    const clock = new DriftClock(540);
    clock.hear(538, 0, false);
    expect(clock.at(5)).toBeLessThan(540);
    clock.hear(300, 10, true);
    expect(clock.at(60)).toBe(300);
    // With no word for long it does not go on alone.
    clock.hear(301, 60, false);
    expect(clock.at(100)).toBeLessThanOrEqual(307);
  });

  it('never leaps for a word that came a little late', () => {
    const clock = new DriftClock(540);
    clock.hear(100, 0, false);
    const before = clock.at(3.99) ?? 0;
    clock.hear(103.4, 4, false);
    expect(Math.abs((clock.at(4) ?? 0) - before)).toBeLessThan(0.3);
  });
});
