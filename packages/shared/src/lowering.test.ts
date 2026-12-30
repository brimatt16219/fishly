import { QUARRY } from '@fishly/content';
import { LOWERING_AT, SEA_MAP, THE_LOWERING } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import {
  carriedTo,
  dawnPassed,
  dryLedges,
  fingersDown,
  quarryLevel,
  quarryWater,
} from './lowering.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const ids = QUARRY.ledges.map(({ id }) => id);
const at = (x: number, z: number) => ({ x: LOWERING_AT.x + x, z: LOWERING_AT.z + z });
const { dock } = THE_LOWERING;
const quay = at(dock.x, dock.z);
const NOON = 12;
const water = { area: QUARRY.area, habitat: QUARRY.habitat };
/** A spot on each ledge, the highest first, and one on the floor. */
const on = [at(-13, 0), at(-9.6, 1), at(-6, 4.4), at(4, -2)];

describe('the quarry of the Lowering', () => {
  it('goes down by a finger a fish, and not below its last', () => {
    expect(quarryLevel(QUARRY, 0, NOON)).toBe(QUARRY.brim);
    expect(quarryLevel(QUARRY, QUARRY.fingers, NOON)).toBeCloseTo(QUARRY.low);
    expect(quarryLevel(QUARRY, 999, NOON)).toBeCloseTo(QUARRY.low);
    for (const n of [1, 2, 30]) {
      const step = quarryLevel(QUARRY, n - 1, NOON) - quarryLevel(QUARRY, n, NOON);
      expect(step).toBeCloseTo((QUARRY.brim - QUARRY.low) / QUARRY.fingers);
    }
  });

  it('gives up its ledges one after another, all of them to one patient player in a day', () => {
    const counts = Array.from({ length: 40 }, (_, n) => n);
    const first = ids.map((id) =>
      counts.find((landed) => dryLedges(QUARRY, landed, NOON).includes(id)),
    );
    expect(first).toEqual([8, 15, 23, 31]);
    // A cast and its fish take about 27 seconds, and it stays down for 23 hours of a minute each.
    expect((23 * 60) / 27).toBeGreaterThan(31 * 1.4);
  });

  it('stays down through the night, and fills again before dawn, bit by bit', () => {
    expect(quarryLevel(QUARRY, 20, 23.9)).toBe(quarryLevel(QUARRY, 20, NOON));
    expect(quarryLevel(QUARRY, 20, 2)).toBe(quarryLevel(QUARRY, 20, NOON));
    expect(fingersDown(QUARRY, 20, 4.5)).toBeCloseTo(10);
    expect(quarryLevel(QUARRY, 32, 4.999)).toBeCloseTo(QUARRY.brim, 1);
  });

  it('knows a dawn however the clock came past it', () => {
    expect(dawnPassed(QUARRY, 4.99, 5.01)).toBe(true);
    expect(dawnPassed(QUARRY, 3, 14)).toBe(true);
    expect(dawnPassed(QUARRY, 22, 14)).toBe(true);
    expect(dawnPassed(QUARRY, 3, 2)).toBe(true);
    expect(dawnPassed(QUARRY, 12, 12.1)).toBe(false);
    expect(dawnPassed(QUARRY, 23.99, 0.01)).toBe(false);
    expect(dawnPassed(QUARRY, 5, 5)).toBe(false);
  });

  it('is no water over dry stone, always water in the sump, and older the lower it is', () => {
    const ledge = at(-13, 0);
    expect(quarryWater(QUARRY, water, ledge, 0, NOON)?.habitat).toBe('brim-water');
    expect(quarryWater(QUARRY, water, ledge, 8, NOON)).toBeUndefined();
    const seen = [0, 8, 22, 23, 32].map(
      (landed) => quarryWater(QUARRY, water, at(5, 4), landed, NOON)?.habitat,
    );
    expect(seen).toEqual(['brim-water', 'ledge-water', 'ledge-water', 'old-water', 'old-water']);
    const bog = { area: 'midway-isles', habitat: 'cap-shade' } as const;
    expect(quarryWater(QUARRY, bog, ledge, 8, NOON)).toBe(bog);
  });

  it('lies on the map over every ledge, and is reached by a line from the ground beside it', () => {
    for (const { x, z } of [...on, at(5, 4)]) expect(walk.waterAt(x, z)).toEqual(water);
    // At its lowest, from the edge of the sump.
    const [from, to] = [at(5, -1), at(5, 4)];
    expect(walk.castReaches(from.x, from.z, to.x, to.z)).toBe(true);
  });

  it('lets nobody down to a ledge under water, and everybody to one that is dry', () => {
    const rim = at(-17, 8);
    expect(walk.route(quay, rim)).toBeDefined();
    ids.forEach((_, i) => {
      const spot = on[i] ?? rim;
      expect(walk.with(ids.slice(0, i)).route(quay, spot, 0.5), `${i}, wet`).toBeUndefined();
      expect(walk.with(ids.slice(0, i + 1)).route(quay, spot), `${i}, dry`).toBeDefined();
    });
    // Each way that is not there is looked for through the whole of the city round it.
  }, 20_000);

  it('sets down whoever it reaches at the head of a stair, on ground with a way out', () => {
    const lifts = new Set<string>();
    for (const landed of [0, 7, 8, 14, 15, 22, 23, 30, 31, 32]) {
      for (const hour of [12, 4.1, 4.3, 4.5, 4.7, 4.9, 4.99]) {
        for (const spot of on) {
          const to = carriedTo(QUARRY, spot, landed, hour);
          if (!to) continue;
          // Once is enough: nobody is lifted from one wet ledge to the next.
          expect(carriedTo(QUARRY, to, landed, hour)).toBeUndefined();
          lifts.add(`${to.x},${to.z}|${dryLedges(QUARRY, landed, hour).join()}`);
        }
      }
    }
    expect(lifts.size).toBe(QUARRY.ledges.length);
    for (const lift of lifts) {
      const [where = '', dry = ''] = lift.split('|');
      const [x = 0, z = 0] = where.split(',').map(Number);
      const open = walk.with(dry.split(',').filter(Boolean));
      expect(open.fits(x, z), lift).toBe(true);
      expect(open.route({ x, z }, quay), lift).toBeDefined();
    }
    expect(carriedTo(QUARRY, at(-17, 8), 0, NOON)).toBeUndefined();
  });

  it('brings greater fish the lower it is, and a Common at any height', () => {
    const living = (habitat: string) =>
      catchTable(CONTENT, {
        area: QUARRY.area,
        habitat,
        time: 'day',
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 600 },
      }).map(({ fish }) => fish);
    const waters = QUARRY.waters.map(({ habitat }) => living(habitat));
    for (const fish of waters) expect(fish.some(({ rarity }) => rarity === 'common')).toBe(true);
    const kinds = waters.map((fish) => new Set(fish.map(({ rarity }) => rarity)).size);
    expect(kinds).toEqual([2, 3, 5]);
    // The hole in the hut's floor has the oldest of it.
    expect(living('snap-hole').map(({ id }) => id)).toEqual(
      living('old-water').map(({ id }) => id),
    );
  });
});
