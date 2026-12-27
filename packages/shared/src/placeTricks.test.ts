import { INSIDES, PLACE_TRICKS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { hasDone } from './insides.ts';
import {
  beadsLit,
  chargedBy,
  chargeOf,
  discharged,
  isCharged,
  isChargeWater,
  isWild,
  liftSlab,
  runningPan,
  sandWater,
  wheelAt,
  wildWater,
} from './placeTricks.ts';

const { charge, wild, sand, slab } = PLACE_TRICKS;

describe('the charged catch', () => {
  it('fills by fish and by lightning, and never past full', () => {
    let points = 0;
    for (let i = 0; i < 100; i++) points = chargedBy(charge, points, charge.strike);
    expect(chargeOf(charge, points)).toBe(charge.full);
    expect(isCharged(charge, points)).toBe(true);
    expect(chargedBy(charge, points, 1)).toBe(points);
  });

  it('is taken once, and begins again with a number that only grows', () => {
    const full = charge.full;
    expect(discharged(charge, full)).toBe(full + 1);
    expect(chargeOf(charge, full + 1)).toBe(0);
    expect(discharged(charge, full + 1)).toBe(full + 1);
    const second = chargedBy(charge, full + 1, 1000);
    expect(isCharged(charge, second)).toBe(true);
    expect(second).toBeGreaterThan(full + 1);
  });

  it('lights its last bead only when it is full', () => {
    expect(beadsLit(charge, 0)).toBe(0);
    expect(beadsLit(charge, charge.full - 1)).toBe(charge.beads - 1);
    expect(beadsLit(charge, charge.full)).toBe(charge.beads);
  });

  it('wears a coat of the place, whose price is under the cap', () => {
    expect(CONTENT.rules.variants.coats[charge.coat]?.area).toBe(charge.area);
    const price = CONTENT.variants.coats.find(({ id }) => id === charge.coat)?.price ?? 99;
    expect(price).toBeLessThanOrEqual(25);
    expect(isChargeWater(charge, { area: charge.area, habitat: 'woken-pool' })).toBe(true);
    expect(isChargeWater(charge, { area: charge.area, habitat: 'wild-sea' })).toBe(false);
  });
});

describe('a night gone wild', () => {
  const stream = { area: wild.area, habitat: wild.habitat };
  it('comes at nine and is over at four', () => {
    expect([20.9, 21, 0, 3.9, 4, 12].map((hour) => isWild(wild, hour))).toEqual([
      false,
      true,
      true,
      true,
      false,
      false,
    ]);
    expect(wildWater(wild, stream, 12)).toBe(stream);
    expect(wildWater(wild, stream, 23)).toMatchObject({ habitat: wild.wild });
    const other = { area: wild.area, habitat: 'arch-water' };
    expect(wildWater(wild, other, 23)).toBe(other);
  });

  it('brings more XP, but less than half as much again, and everything that bites by day', () => {
    const area = CONTENT.areas.find(({ id }) => id === wild.area);
    const there = area?.habitats.find(({ id }) => id === wild.wild);
    const more = (there?.baseXp ?? 0) / (area?.baseXp ?? 1);
    expect(more).toBeGreaterThan(1.2);
    expect(more).toBeLessThan(1.5);
    for (const secret of Object.values(CONTENT.secrets)) {
      if (!secret.habitats.includes(wild.habitat)) continue;
      expect(secret.habitats).toContain(wild.wild);
    }
  });
});

describe('sand that runs by turns', () => {
  const water = { area: sand.area, habitat: sand.habitat };
  const middle = (id: string) => {
    const outline = sand.pans.find((pan) => pan.id === id)?.outline ?? [];
    const sum = (k: 0 | 1) => outline.reduce((all, corner) => all + corner[k], 0) / outline.length;
    return { x: sum(0), z: sum(1) };
  };

  it('runs in one half at every hour, and only there can one cast', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      const runs = runningPan(sand, hour);
      expect(runs).toBeDefined();
      const open = sand.pans.filter(
        ({ id }) => sandWater(sand, water, middle(id), hour).shut === undefined,
      );
      expect(open.map(({ id }) => id)).toEqual([runs]);
    }
  });

  it('leaves other water alone', () => {
    const blue = { area: sand.area, habitat: 'neck-pool' };
    expect(sandWater(sand, blue, middle('west'), 20)).toBe(blue);
  });

  it('is the one sand of the whole sea', () => {
    const swims = Object.values(CONTENT.secrets).filter(({ habitats }) =>
      habitats.includes(sand.habitat),
    );
    expect(swims.length).toBeGreaterThanOrEqual(5);
    for (const { habitats } of swims) expect(habitats).toEqual([sand.habitat]);
  });
});

describe('a door for two', () => {
  const lift = (held: number[]): number => {
    let up = 0;
    for (let second = 1; second < 100; second++) {
      up = liftSlab(slab, up, new Set(held), 1);
      if (up >= 1) return second;
    }
    return Number.POSITIVE_INFINITY;
  };

  it('opens for one alone, and much sooner for two', () => {
    expect(lift([0])).toBe(slab.alone);
    expect(lift([1])).toBe(slab.alone);
    expect(lift([0, 1])).toBe(slab.alone / slab.both);
    expect(lift([])).toBe(Number.POSITIVE_INFINITY);
    expect(liftSlab(slab, 0.5, new Set(), 1)).toBeLessThan(0.5);
  });

  it('has its wheels too far apart for one pair of hands', () => {
    const [left, right] = slab.wheels;
    if (!left || !right) throw new Error('It needs two wheels');
    expect(Math.hypot(left.x - right.x, left.z - right.z)).toBeGreaterThan(slab.reach * 2 + 2);
    expect(wheelAt(slab, left.x, left.z)).toBe(0);
    expect(wheelAt(slab, right.x, right.z + 1)).toBe(1);
    expect(wheelAt(slab, (left.x + right.x) / 2, left.z)).toBeUndefined();
  });

  it('is a door that only the slab holds, and that never asks for a level or a quest', () => {
    const door = INSIDES.flatMap(({ doors }) => doors).find(({ id }) => id === slab.door);
    expect(door?.opens).toEqual({ slab: true });
    const nobody = { records: [], places: [] };
    expect(hasDone({ slab: true }, nobody)).toBe(false);
    expect(hasDone({ slab: true }, { ...nobody, slab: true })).toBe(true);
  });
});
