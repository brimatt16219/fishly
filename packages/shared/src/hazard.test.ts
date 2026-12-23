import { HAZARDS, type HazardZone } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  ailing,
  ailStep,
  asksMore,
  bestGear,
  endured,
  gearFor,
  HazardMap,
  lineWords,
  readAiling,
  readHazardRequest,
} from './hazard.ts';

const square = (kind: HazardZone['kind'], grade: number, x: number, more = {}): HazardZone => ({
  place: 'somewhere',
  kind,
  grade,
  outline: [
    [x, 0],
    [x + 10, 0],
    [x + 10, 10],
    [x, 10],
  ],
  ...more,
});
const owning =
  (...ids: string[]) =>
  (id: string) =>
    ids.includes(id);

describe('gear against cold, storm and depth', () => {
  it('guards against its own hazard, up to its grade', () => {
    const cold = { kind: 'cold', grade: 1 } as const;
    expect(asksMore(HAZARDS, owning(), cold)).toBe(true);
    expect(asksMore(HAZARDS, owning('oilskins', 'pressure-suit'), cold)).toBe(true);
    expect(asksMore(HAZARDS, owning('felted-coat'), cold)).toBe(false);
    expect(asksMore(HAZARDS, owning('down-suit'), cold)).toBe(false);
    expect(asksMore(HAZARDS, owning('felted-coat'), { kind: 'cold', grade: 2 })).toBe(true);
    expect(bestGear(HAZARDS, owning('canvas-suit', 'brass-suit'), 'depth')?.id).toBe('brass-suit');
    expect(gearFor(HAZARDS, { kind: 'depth', grade: 3 })?.id).toBe('pressure-suit');
  });

  it('says at the line what is missing', () => {
    const words = lineWords(HAZARDS, { kind: 'cold', grade: 1 }, () => undefined);
    expect(words).toContain('Felted Coat');
    const shops = [{ place: 'boot', name: 'Coats', x: 0, z: 0, reach: 2, sells: ['felted-coat'] }];
    const sold = lineWords({ ...HAZARDS, shops }, { kind: 'cold', grade: 1 }, () => 'the Boot');
    expect(sold).toContain('on the Boot for 40,000 coins');
  });
});

describe('a zone', () => {
  it('is where its outline is, and stops at the side of a boat unless it says otherwise', () => {
    const map = new HazardMap([square('cold', 1, 0), square('storm', 1, 20, { afloat: true })]);
    expect(map.at(5, 5)?.kind).toBe('cold');
    expect(map.at(5, 5, true)).toBeUndefined();
    expect(map.at(25, 5, true)?.kind).toBe('storm');
    expect(map.at(15, 5)).toBeUndefined();
    expect(map.at(5, 11)).toBeUndefined();
  });

  it('is endured for fifteen seconds in three steps, and passes in three', () => {
    const { holdsOut, passes, steps } = HAZARDS;
    expect([holdsOut, passes, steps]).toEqual([15, 3, 3]);
    const steps3 = [0, 4.9, 5, 9.9, 10, 15].map((at) => ailStep(HAZARDS, at, true));
    expect(steps3).toEqual([1, 1, 2, 2, 3, 3]);
    let out = 0;
    for (let i = 0; i < 48; i++) out = endured(HAZARDS, out, 0.25, true);
    expect(out).toBe(12);
    expect(endured(HAZARDS, 14.9, 5, true)).toBe(15);
    // Turned back in time, all of it is over within three seconds.
    for (let i = 0; i < 12; i++) out = endured(HAZARDS, out, 0.25, false);
    expect(out).toBe(0);
    expect(ailStep(HAZARDS, 0, false)).toBe(0);
  });

  it('is told to others as one small number', () => {
    for (const kind of ['cold', 'storm', 'depth'] as const) {
      for (const step of [1, 2, 3]) {
        expect(readAiling(ailing(kind, step))).toEqual({ kind, step });
        expect(ailing(kind, step)).toBeLessThan(256);
      }
      expect(ailing(kind, 0)).toBe(0);
    }
    expect(readAiling(0)).toBeUndefined();
    expect(readAiling(250)).toBeUndefined();
  });
});

describe('a request', () => {
  it('is read only as it should be', () => {
    expect(readHazardRequest({ type: 'buy', gear: 'oilskins' })).toEqual({
      type: 'buy',
      gear: 'oilskins',
    });
    expect(readHazardRequest({ type: 'wear', gear: null })).toEqual({ type: 'wear', gear: null });
    for (const bad of [
      null,
      7,
      {},
      { type: 'buy' },
      { type: 'buy', gear: null },
      { type: 'wear', gear: '../x' },
      { type: 'sell', gear: 'oilskins' },
    ]) {
      expect(readHazardRequest(bad)).toBeUndefined();
    }
  });
});
