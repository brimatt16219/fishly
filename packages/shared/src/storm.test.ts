import { STORM } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  brightBasins,
  isWashed,
  readStormRequest,
  splinterOf,
  stormAt,
  stormWater,
  tolledSet,
  treeOf,
} from './storm.ts';

const { clock, basins } = STORM;
const SECONDS = 60;
const sets = Math.round(24 / clock.every);
const basin = (id: string) => {
  const found = basins.find((one) => one.id === id);
  if (!found) throw new Error(`No basin ${id}`);
  return found;
};
const low = basins.filter(({ high }) => !high);
const high = basins.filter((one) => one.high);
const slate = { area: 'stormcrown-isles', habitat: 'slate-basin' };

describe('the clock of the seventh wave', () => {
  it('goes round in whole sets, over midnight too', () => {
    expect(sets * clock.every).toBeCloseTo(24, 9);
    for (let set = 0; set < sets; set++) {
      expect(stormAt(STORM, set * clock.every + 0.001)).toMatchObject({
        set,
        count: 0,
        full: true,
      });
      expect(stormAt(STORM, (set + 1) * clock.every - 0.001)).toMatchObject({
        set,
        count: clock.count - 1,
        full: false,
      });
    }
    expect(stormAt(STORM, 24.5)).toEqual(stormAt(STORM, 0.5));
    expect(stormAt(STORM, -0.001).set).toBe(sets - 1);
  });

  it('strikes once between two of them, and the pool sleeps before the next', () => {
    const at = clock.every * clock.strikes;
    expect(stormAt(STORM, at + 0.001)).toMatchObject({ strike: 0, awake: true });
    // Before the first strike of a day it is still the last of the day before.
    expect(stormAt(STORM, at - 0.001).strike).toBe(sets - 1);
    let strikes = 0;
    let last = stormAt(STORM, 0).strike;
    let asleep = 0;
    for (let hour = 0; hour < 24; hour += 1 / SECONDS) {
      const now = stormAt(STORM, hour);
      if (now.strike !== last) strikes++;
      if (!now.awake) asleep++;
      last = now.strike;
    }
    expect(strikes).toBe(sets);
    expect(asleep).toBeGreaterThan(sets * 20);
  });

  it('finds every tree and lays down every splinter in a day', () => {
    const now = Array.from({ length: sets }, (_, set) => stormAt(STORM, (set + 0.7) * clock.every));
    expect(new Set(now.map((one) => treeOf(STORM, one))).size).toBe(STORM.trees.length);
    expect(new Set(now.map((one) => splinterOf(STORM, one))).size).toBe(STORM.splinters.length);
  });
});

describe('the basins', () => {
  it('holds something better in as many as it should, and in each of them on some day', () => {
    const seen = new Set<number>();
    for (let set = 0; set < sets; set++) {
      const bright = brightBasins(STORM, stormAt(STORM, set * clock.every + 0.1));
      expect(bright).toHaveLength(STORM.brights);
      for (const i of bright) {
        expect(basins[i]?.high).toBe(false);
        seen.add(i);
      }
    }
    expect(seen.size).toBe(low.length);
  });

  it('are what the wave has left in them, for as long as it stays', () => {
    const now = stormAt(STORM, 0.1);
    const bright = brightBasins(STORM, now);
    const water = (spot: { x: number; z: number }, hour: number, weather?: 'storm') =>
      stormWater(STORM, slate, spot, hour, weather).habitat;
    basins.forEach((one, i) => {
      const filled = bright.includes(i) ? 'bright-basin' : 'seventh-basin';
      expect(water(one, 0.1)).toBe(one.high ? 'slate-basin' : filled);
      expect(water(one, 0.1, 'storm')).toBe(one.high ? 'great-basin' : filled);
      expect(water(one, clock.holds + 0.01, 'storm')).toBe('slate-basin');
    });
    expect(high.length).toBeGreaterThan(1);
  });

  it('leave all other water alone, and the glass pool to the lightning', () => {
    const at = clock.every * clock.strikes;
    const spot = basin(low[0]?.id ?? '');
    const sea = { area: 'open-sea', habitat: 'slate-basin' };
    expect(stormWater(STORM, sea, spot, 0.1)).toBe(sea);
    const pool = { area: 'stormcrown-isles', habitat: 'glass-pool' };
    expect(stormWater(STORM, pool, spot, at + 0.1).habitat).toBe('woken-pool');
    expect(stormWater(STORM, pool, spot, at - 0.1)).toBe(pool);
  });
});

describe('who is where', () => {
  it('is washed on the low steps, and on the high ones only in a storm', () => {
    for (const one of basins) {
      expect(isWashed(STORM, one)).toBe(!one.high);
      expect(isWashed(STORM, one, 'storm')).toBe(true);
    }
    for (const dry of [STORM.bell, STORM.eye, ...STORM.to, ...STORM.trees]) {
      expect(isWashed(STORM, dry, 'storm')).toBe(false);
    }
  });

  it('rings with the seventh for a few seconds on either side of it', () => {
    const within = STORM.bell.within / SECONDS;
    const at = 3 * clock.every;
    expect(tolledSet(STORM, at - within * 0.9, SECONDS)).toBe(3);
    expect(tolledSet(STORM, at + within * 0.9, SECONDS)).toBe(3);
    expect(tolledSet(STORM, at - within * 1.2, SECONDS)).toBeUndefined();
    expect(tolledSet(STORM, at + within * 1.2, SECONDS)).toBeUndefined();
    expect(tolledSet(STORM, 24 - within * 0.5, SECONDS)).toBe(0);
  });

  it('reads only what a page may ask', () => {
    expect(readStormRequest({ type: 'toll', x: 1 })).toEqual({ type: 'toll' });
    expect(readStormRequest({ type: 'glass' })).toEqual({ type: 'glass' });
    for (const bad of [undefined, null, 'toll', { type: 'wave' }, {}]) {
      expect(readStormRequest(bad)).toBeUndefined();
    }
  });
});
