import { HALF_MADE, LONG_BENCH, SEA, SEA_MARKS_RULES } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import {
  awayFrom,
  doneToday,
  halfGrown,
  halfWait,
  laidDown,
  pictureOf,
  potWorth,
  readShare,
  stationNear,
  writeShare,
} from './halfMade.ts';
import { WalkMap } from './walk.ts';

const { works, aDay, thanks, stations, nail } = HALF_MADE;
const HOUR = 3_600_000;
const stage = (n: number, began: number, given = 0) => ({ n, given, needs: 240, began });

describe('a day of building', () => {
  it('is done at a dozen strokes, and begins again the next day', () => {
    let share = readShare(0, []);
    for (let i = 0; i < aDay; i++) {
      const laid = laidDown(HALF_MADE, share, '2026-12-27', 1);
      expect(laid?.bowl).toBe(i === aDay - 1);
      share = laid?.share ?? share;
    }
    expect(laidDown(HALF_MADE, share, '2026-12-27', 1)).toBeUndefined();
    // Kept and read again it is the same.
    share = readShare(share.all, writeShare(share));
    expect(doneToday(share, '2026-12-27')).toBe(aDay);
    // A clock that goes back does not begin a day anew.
    expect(laidDown(HALF_MADE, share, '2026-12-26', 1)).toBeUndefined();
    expect(laidDown(HALF_MADE, share, '2026-12-28', 2)?.share).toEqual({
      all: aDay + 2,
      day: '2026-12-28',
      today: 2,
    });
  });

  it('thanks each once, also when a stroke goes past the number', () => {
    const at = thanks[0]?.at ?? 0;
    const share = { all: at - 1, day: '2026-12-26', today: 3 };
    const laid = laidDown(HALF_MADE, share, '2026-12-27', 3);
    expect(laid?.thanks).toEqual([0]);
    const next = laidDown(HALF_MADE, laid?.share ?? share, '2026-12-27', 3);
    expect(next?.thanks).toEqual([]);
  });

  it('wants nothing rare for soup', () => {
    expect(potWorth(HALF_MADE, 'common')).toBe(1);
    expect(potWorth(HALF_MADE, 'legendary')).toBe(0);
    expect(potWorth(HALF_MADE, undefined)).toBe(0);
  });
});

describe('the building', () => {
  it('is never done in less than two days, and always in two weeks', () => {
    const at = (hours: number, given: number) =>
      halfGrown(HALF_MADE, { finished: 0, stage: stage(0, 0, given) }, hours * HOUR);
    expect(at(1, 100_000)).toBeLessThan(1);
    expect(at(48, 100_000)).toBe(1);
    expect(at(336, 0)).toBe(1);
    expect(at(168, 0)).toBeCloseTo(0.5);
    expect(pictureOf(0, 4)).toBe(0);
    expect(pictureOf(0.99, 4)).toBe(3);
    expect(pictureOf(1, 4)).toBe(3);
  });

  it('draws fish to look for an hour after something was finished, and not before anything was', () => {
    const spot = { x: HALF_MADE.x + 24, z: HALF_MADE.z };
    const now = { hour: 12, now: HOUR / 2, radius: 34 };
    expect(halfWait(HALF_MADE, { finished: 0, stage: stage(0, 0) }, spot, now)).toBeUndefined();
    const done = { finished: 1, stage: stage(1, 0) };
    expect(halfWait(HALF_MADE, done, spot, now)).toBe(HALF_MADE.party.wait);
    expect(halfWait(HALF_MADE, done, spot, { ...now, now: 2 * HOUR })).toBeUndefined();
  });
});

describe('where it all is', () => {
  const walk = new WalkMap(SEA_MAP);

  it('has a place for each gift that one can stand at, and only at that one', () => {
    for (const one of [...stations, nail]) {
      const spots = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const r = one.reach - 0.3;
        return { x: one.x + Math.sin(a) * r, z: one.z + Math.cos(a) * r };
      });
      expect(spots.some(({ x, z }) => walk.fits(x, z))).toBe(true);
    }
    for (const one of stations) expect(stationNear(HALF_MADE, one)).toBe(one);
  });

  it('sends the light to the farthest mark, and the bench to a shore of its length', () => {
    const [light, bench] = works;
    const far = (one: { x: number; z: number }) => Math.hypot(one.x, one.z);
    const farthest = [...SEA_MARKS_RULES.marks].sort((a, b) => far(b) - far(a))[0];
    expect(farthest && light && awayFrom(light, farthest)).toBeLessThan(9);
    expect(LONG_BENCH).toHaveLength(32);
    const flats = SEA.places.find(({ id }) => id === 'skyglass-flats') ?? { x: 0, z: 0 };
    for (const piece of LONG_BENCH) {
      expect(bench && awayFrom(bench, piece)).toBe(0);
      const from = { x: flats.x - piece.x, z: flats.z - piece.z };
      const long = Math.hypot(from.x, from.z);
      // One can walk up to every piece from the salt before it, and never past it into the sea.
      const by = (metres: number) => ({
        x: piece.x + (from.x / long) * metres,
        z: piece.z + (from.z / long) * metres,
      });
      expect(walk.fits(by(1.1).x, by(1.1).z)).toBe(true);
      expect(walk.crossesWall(by(1.1).x, by(1.1).z, by(-0.8).x, by(-0.8).z, 0)).toBe(true);
      // It looks at the sky in the salt, and not out to sea.
      const turn = (piece.turn * Math.PI) / 180;
      expect((Math.sin(turn) * from.x + Math.cos(turn) * from.z) / long).toBeGreaterThan(0.9);
    }
  });
});
