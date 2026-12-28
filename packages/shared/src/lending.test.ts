import { BOOK_IDS, INSIDE_ROOMS, LENDING } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { insideOutline } from './geometry.ts';
import {
  daysLate,
  errataAt,
  gapFrom,
  isLit,
  isWhereItIs,
  lendingWait,
  lendingWater,
  readLent,
  shelfAt,
  stepOnStone,
  sunAt,
  writeLent,
} from './lending.ts';

const { light, errata, bang } = LENDING;
const water = (habitat: string) => ({ area: 'lending-rocks' as const, habitat });
const poolOf = (room: string) =>
  INSIDE_ROOMS.find((one) => one.room.id === room)?.room.shape.pools?.pool?.outline ?? [];

describe('a book that is out', () => {
  it('is kept with the day it was taken and those that were brought back', () => {
    const lent = { out: 'bang', since: '2026-12-24', read: ['tunes', 'errata'] } as const;
    expect(readLent({ found: writeLent(lent) })).toEqual(lent);
    expect(readLent({ found: writeLent({ read: [] }) })).toEqual({ read: [] });
    expect(readLent(undefined)).toEqual({ read: [] });
    // A book that is no longer lent is no book.
    expect(readLent({ found: ['out:cookery', 'since:2026-12-24'] })).toEqual({ read: [] });
  });

  it('is late by whole days, and never by fewer than none', () => {
    expect(daysLate('2026-12-27', '2026-12-27')).toBe(0);
    expect(daysLate('2026-12-27', '2026-12-28')).toBe(1);
    expect(daysLate('2026-12-27', '2027-01-03')).toBe(7);
    expect(daysLate('2026-12-27', '2026-12-20')).toBe(0);
    expect(daysLate(undefined, '2026-12-27')).toBe(0);
  });

  it('comes from the shelf one stands at', () => {
    for (const id of BOOK_IDS) {
      const { x, z } = LENDING.shelves[id];
      expect(shelfAt(LENDING, { x, z: z + 0.5 })).toBe(id);
    }
    expect(shelfAt(LENDING, { x: 0, z: 2 })).toBeUndefined();
  });
});

describe('Forty Tunes', () => {
  it('begins with the note that asked, and answers when all of it is played back', () => {
    const asked = stepOnStone(undefined, 'low', [0.1, 0.5, 0.9]);
    expect(asked.heard).toBe('asks');
    const asks = asked.now?.asks ?? [];
    expect(asks).toHaveLength(4);
    expect(asks[0]).toBe('low');
    let now = asked.now;
    for (const [i, note] of asks.entries()) {
      const next = stepOnStone(now, note, []);
      expect(next.heard).toBe(i === asks.length - 1 ? 'answers' : 'right');
      now = next.now;
    }
    expect(now).toBeUndefined();
  });

  it('begins the same tune again after a wrong note', () => {
    const tune = { asks: ['low', 'high', 'low', 'middle'] as const, played: 2 };
    const { heard, now } = stepOnStone(tune, 'high', []);
    expect(heard).toBe('wrong');
    expect(now).toEqual({ ...tune, played: 0 });
  });
});

describe('A Short History of Bang', () => {
  it('leaves one to five whole seconds, each as often as the others', () => {
    const gaps = Array.from({ length: 100 }, (_, i) => gapFrom(bang, i / 100));
    for (let gap = 1; gap <= bang.most; gap++) {
      expect(gaps.filter((one) => one === gap)).toHaveLength(100 / bang.most);
    }
    expect(gapFrom(bang, 0.999999)).toBe(bang.most);
    expect(bang.stones).toHaveLength(bang.most);
  });
});

describe('Read by a Window', () => {
  it('goes round once and is where it was, a whole number of times a day', () => {
    expect((24 / light.round) % 1).toBe(0);
    expect(sunAt(light, 3)).toEqual(sunAt(light, 3 + light.round));
    expect(sunAt(light, 24).x).toBeCloseTo(sunAt(light, 0).x);
  });

  it('has fish only where the light lies', () => {
    const at = sunAt(light, 5.2);
    const pool = water('window-pool');
    expect(lendingWater(LENDING, pool, at, 5.2)).toBe(pool);
    const other = { x: light.middle.x * 2 - at.x, z: light.middle.z * 2 - at.z };
    expect(isLit(light, 5.2, other)).toBe(false);
    expect(lendingWater(LENDING, pool, other, 5.2).shut).toBe(light.dark);
    expect(lendingWait(LENDING, pool, at, { hour: 5.2, isAnswered: false })).toBe(light.wait);
  });
});

describe('Errata', () => {
  it('has its fish on the other side, never twice running in one place, and always in the pool', () => {
    const pool = poolOf('book-errata');
    let before: { x: number; z: number } | undefined;
    for (let i = 0; i < 24 / errata.every + 3; i++) {
      const { rises, fish } = errataAt(errata, (i + 0.5) * errata.every);
      expect(rises.x + fish.x).toBeCloseTo(errata.middle.x * 2);
      expect(rises.z + fish.z).toBeCloseTo(errata.middle.z * 2);
      expect(rises).not.toEqual(before);
      expect(insideOutline(pool, rises.x, rises.z)).toBe(true);
      expect(insideOutline(pool, fish.x, fish.z)).toBe(true);
      // So far apart that one throw is never both.
      expect(Math.hypot(rises.x - fish.x, rises.z - fish.z)).toBeGreaterThan(errata.reach * 2);
      before = rises;
    }
  });

  it('still counts the place of a moment ago, over midnight too', () => {
    for (const turn of [0, 4]) {
      const { fish } = errataAt(errata, ((turn + 71) % 72) * errata.every + 0.01);
      const hour = turn * errata.every;
      expect(isWhereItIs(errata, hour + errata.grace / 2, fish)).toBe(true);
      expect(isWhereItIs(errata, hour + errata.grace * 2, fish)).toBe(false);
    }
  });
});

describe('what a book does to its water', () => {
  it('leaves every other water as it is', () => {
    const sea = { area: 'open-sea' as const, habitat: 'window-pool' };
    const at = { x: 40, z: 40 };
    expect(lendingWater(LENDING, sea, at, 1)).toBe(sea);
    expect(lendingWait(LENDING, sea, at, { hour: 1, isAnswered: true })).toBeUndefined();
  });

  it('shortens a wait and never lengthens one, and bites only in one of them', () => {
    const { fish } = errataAt(errata, 1.1);
    const how = { hour: 1.1, isAnswered: true };
    expect(lendingWait(LENDING, water('tune-pool'), fish, how)).toBe(LENDING.tunes.wait);
    const quiet = { ...how, isAnswered: false };
    expect(lendingWait(LENDING, water('tune-pool'), fish, quiet)).toBeUndefined();
    expect(lendingWait(LENDING, water('errata-pool'), fish, quiet)).toBe(errata.wait);
    for (const wait of [LENDING.tunes.wait, light.wait, errata.wait]) {
      expect(wait).toBeGreaterThan(0);
      expect(wait).toBeLessThan(1);
    }
    expect(lendingWater(LENDING, water('finger-pool'), fish, 1)).toHaveProperty('bites');
    expect(lendingWater(LENDING, water('tune-pool'), fish, 1)).not.toHaveProperty('bites');
  });
});
