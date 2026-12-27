import { COPPERWOOD } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  copperAt,
  copperDay,
  copperHeard,
  copperStrikes,
  copperTreeAt,
  copperWater,
} from './copper.ts';

const { trees, clock } = COPPERWOOD;

/** Random numbers that are the same in every run. */
const dice = (seed: number) => {
  let now = seed * 7919 + 1;
  return () => {
    now = (now * 16807) % 2147483647;
    return now / 2147483647;
  };
};

describe('the lightning of Copperwood', () => {
  it('strikes eighteen times a day, and each tree once a round', () => {
    expect(copperStrikes(COPPERWOOD)).toBe(18);
    for (let seed = 0; seed < 40; seed++) {
      const day = copperDay(COPPERWOOD, dice(seed));
      expect(day).toHaveLength(18);
      expect([...day.slice(0, 6)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      expect(day.slice(6, 12)).toEqual(day.slice(0, 6));
      const next = copperDay(COPPERWOOD, dice(seed + 100), day.at(-1));
      expect(next[0]).not.toBe(day.at(-1));
      expect([...next.slice(0, 6)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    }
  });

  it('counts its strikes by the hour', () => {
    expect(copperAt(COPPERWOOD, 0)).toMatchObject({ strike: 0, awake: true, hums: false });
    expect(copperAt(COPPERWOOD, clock.every)).toMatchObject({ strike: 1, awake: true });
    expect(copperAt(COPPERWOOD, clock.wakes + 0.01)).toMatchObject({ strike: 0, awake: false });
    expect(copperAt(COPPERWOOD, clock.every - 0.1)).toMatchObject({ strike: 0, hums: true });
    expect(copperAt(COPPERWOOD, 23.99)).toMatchObject({ strike: 17, hums: true });
  });

  it('is heard as soon, later or last', () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => copperHeard(COPPERWOOD, n))).toEqual([0, 0, 1, 1, 2, 2]);
  });

  it('wakes the pool of the struck tree alone, and longer for who said so', () => {
    const quiet = { area: COPPERWOOD.area, habitat: COPPERWOOD.quiet };
    const spot = trees[2]?.pool ?? { x: 0, z: 0 };
    const now = { struck: 2, awake: true, called: false };
    const habitat = (at: { x: number; z: number }, state: typeof now) =>
      copperWater(COPPERWOOD, quiet, at, state).habitat;
    expect(habitat(spot, now)).toBe(COPPERWOOD.woken);
    expect(habitat(spot, { ...now, awake: false })).toBe(COPPERWOOD.quiet);
    expect(habitat(spot, { ...now, awake: false, called: true })).toBe(COPPERWOOD.called);
    expect(habitat(trees[3]?.pool ?? spot, { ...now, called: true })).toBe(COPPERWOOD.quiet);
    const sea = { area: COPPERWOOD.area, habitat: 'open-water' };
    expect(copperWater(COPPERWOOD, sea, spot, now)).toBe(sea);
  });

  it('is listened to at the nearest trunk, within reach', () => {
    const [tree] = trees;
    if (!tree) throw new Error('No tree.');
    expect(copperTreeAt(COPPERWOOD, { x: tree.x + 2, z: tree.z }, 2.6)).toBe(0);
    expect(copperTreeAt(COPPERWOOD, { x: tree.x, z: tree.z - 3 }, 2.6)).toBeUndefined();
  });
});
