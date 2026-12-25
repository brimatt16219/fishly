import { LATE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { CREAM, SHADE } from '../ui/palette';
import { LATE_PROBLEMS, moonPicture } from './panels';
import { countdown, doorNow, isLateWater, moonlessNow, moonNow, newLate } from './state';

const lit = (phase: number): number => {
  const { cells } = moonPicture(phase);
  return [...cells].filter((ink) => ink === CREAM || ink === SHADE).length;
};

describe('the late small places at the page', () => {
  it('counts a door down in minutes and seconds, and forgets it at none', () => {
    const state = { ...newLate(), door: { id: 'red', until: 100 } };
    expect(doorNow(state, 40)).toEqual({ id: 'red', left: 60 });
    expect(doorNow(state, 100)).toBeUndefined();
    expect(countdown(599.2)).toBe('10:00');
    expect(countdown(9)).toBe('0:09');
    expect(countdown(-3)).toBe('0:00');
  });

  it('has water in the basin only by night, and a moon of one’s own over the night’s', () => {
    const basin = { habitat: LATE.moon.habitat };
    const day = { ...newLate(), day: 8, hour: 12 };
    const night = { ...day, hour: 22 };
    expect(isLateWater(LATE, day, basin)).toBe(false);
    expect(isLateWater(LATE, night, basin)).toBe(true);
    expect(isLateWater(LATE, day, { habitat: 'toe-water' })).toBe(true);
    expect(isLateWater(LATE, day, undefined)).toBe(true);
    expect(moonNow(LATE, night)?.id).toBe('none');
    expect(moonNow(LATE, { ...night, lent: 4 })?.id).toBe('full');
    expect(moonlessNow(LATE, { ...night, lent: 4 })).toBe(true);
  });

  it('draws eight moons that wax and wane', () => {
    expect(lit(0)).toBe(0);
    for (const phase of [1, 2, 3, 4]) expect(lit(phase)).toBeGreaterThan(lit(phase - 1));
    for (const phase of [5, 6, 7]) expect(lit(phase)).toBeLessThan(lit(phase - 1));
  });

  it('has words for everything the room may refuse', () => {
    for (const words of Object.values(LATE_PROBLEMS)) expect(words.length).toBeGreaterThan(10);
  });
});
