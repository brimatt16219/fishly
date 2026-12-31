import {
  INSIDE_ROOMS,
  inRoom,
  LONGWHILE_RULES,
  QUARTERS,
  SEA,
  SEA_MAP,
  type Season,
} from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { placeSky } from './chart.ts';
import {
  holeAt,
  holeUnder,
  isHoleOpen,
  platformAt,
  platformIn,
  readLongwhileRequest,
  seasonsAt,
  thirteenthAt,
  turnedWater,
} from './longwhile.ts';
import { WalkMap } from './walk.ts';

const { turn, ice, thirteenth, works, middle } = LONGWHILE_RULES;
const walk = new WalkMap(SEA_MAP);

describe('the great lever', () => {
  const at = (gone: number, count = 1) => seasonsAt(turn, { at: 1000, count }, 1000 + gone);

  it('warns, turns the seasons, warns again, puts them back and rests', () => {
    expect(seasonsAt(turn, undefined, 5)).toEqual({ phase: 'still', shift: 0, left: 0 });
    expect(at(0)).toEqual({ phase: 'warns', shift: 0, left: turn.warns });
    expect(at(turn.warns)).toMatchObject({ phase: 'turned', shift: 1 });
    expect(at(turn.lasts - 0.1)).toMatchObject({ phase: 'turned', shift: 1 });
    expect(at(turn.lasts + 0.1)).toMatchObject({ phase: 'returns', shift: 1 });
    expect(at(turn.warns + turn.lasts)).toMatchObject({ phase: 'rests', shift: 0 });
    expect(at(turn.warns + turn.lasts + turn.rests)).toMatchObject({ phase: 'still', shift: 0 });
  });

  it('takes another turn each time, and never one that leaves them as they were', () => {
    const shifts = [1, 2, 3, 4, 5].map((count) => at(turn.warns + 1, count).shift);
    expect(shifts).toEqual([1, 2, 3, 1, 2]);
  });

  it('puts each season into one quarter, whichever turn it is', () => {
    for (const shift of [0, 1, 2, 3]) {
      const here = [
        [40, 40],
        [40, -40],
        [-40, -40],
        [-40, 40],
      ].map(
        ([x = 0, z = 0]) =>
          placeSky(SEA, middle.x + x, middle.z + z, { hour: 12, weather: 'clear', shift }).season,
      );
      expect(new Set(here).size).toBe(4);
      if (shift) expect(here[0]).not.toBe('summer');
    }
    // Nowhere else in the sea does anything come of it.
    expect(placeSky(SEA, 0, 0, { hour: 12, weather: 'clear', shift: 2 })).toEqual(
      placeSky(SEA, 0, 0, { hour: 12, weather: 'clear' }),
    );
  });

  it('gives a pond the fish of the season that lies there, and leaves other water alone', () => {
    const pond = { area: 'far-isles', habitat: QUARTERS.ponds.spring, wait: 1 };
    expect(turnedWater(QUARTERS, pond, 'winter')).toEqual({
      ...pond,
      habitat: QUARTERS.ponds.winter,
    });
    expect(turnedWater(QUARTERS, pond, 'spring')).toBe(pond);
    for (const habitat of [QUARTERS.odd.habitat, ice.habitat]) {
      const other = { area: 'far-isles', habitat };
      expect(turnedWater(QUARTERS, other, 'winter' as Season)).toBe(other);
    }
  });

  it('is come to on foot, from the jetty', () => {
    const { x, z } = turn.lever;
    const spots = Array.from({ length: 16 }, (_, i) => ({
      x: x + Math.sin((i * Math.PI) / 8) * (turn.lever.reach - 0.3),
      z: z + Math.cos((i * Math.PI) / 8) * (turn.lever.reach - 0.3),
    }));
    const from = { x: middle.x, z: middle.z + 90 };
    expect(
      spots.some((spot) => walk.fits(spot.x, spot.z) && walk.route(from, spot, 0.5, 320)),
    ).toBe(true);
  });
});

describe('the holes in the Long Ice', () => {
  it('are stood beside and cast into, each its own', () => {
    expect(ice.holes.length).toBeGreaterThanOrEqual(4);
    ice.holes.forEach((hole, i) => {
      expect(walk.waterAt(hole.x, hole.z)?.habitat).toBe(ice.habitat);
      expect(holeUnder(ice, hole.x, hole.z)).toBe(i);
      const stands = Array.from({ length: 16 }, (_, k) => ({
        x: hole.x + Math.sin((k * Math.PI) / 8) * (ice.reach - 0.1),
        z: hole.z + Math.cos((k * Math.PI) / 8) * (ice.reach - 0.1),
      })).filter((spot) => walk.fits(spot.x, spot.z));
      expect(stands.length).toBeGreaterThan(8);
      for (const spot of stands) expect(holeAt(ice, spot)).toBe(i);
    });
    expect(holeAt(ice, middle)).toBeUndefined();
    expect(isHoleOpen(0b101, 2)).toBe(true);
    expect(isHoleOpen(0b101, 1)).toBe(false);
  });
});

describe('the thirteenth stroke', () => {
  it('comes once a day, with the door behind it', () => {
    const hours = Array.from({ length: 24 * 20 }, (_, i) => thirteenthAt(thirteenth, i / 20));
    expect(hours.filter((one) => one === 'open')).toHaveLength(20);
    expect(hours.indexOf('strikes')).toBeLessThan(hours.indexOf('open'));
    expect(thirteenthAt(thirteenth, 0)).toBeUndefined();
  });
});

describe('the platforms of the Works', () => {
  const room = inRoom(works.room, 0, 0);
  const floors = INSIDE_ROOMS.find((one) => one.room.id === works.room)?.room.shape;
  const floorAt = (x: number, z: number) =>
    Object.values(floors?.raised ?? {}).find(({ outline }) => {
      const [xs, zs] = [outline.map((p) => p[0] + room.x), outline.map((p) => p[1] + room.z)];
      return (
        x > Math.min(...xs) && x < Math.max(...xs) && z > Math.min(...zs) && z < Math.max(...zs)
      );
    })?.y ?? floors?.floor;

  it('stand level with the floor they are stepped onto from, close to its edge', () => {
    for (const one of works.platforms) {
      for (const [end, from] of [
        [one.low, one.from],
        [one.high, one.to],
      ] as const) {
        const spot = { x: room.x + from.x, z: room.z + from.z };
        expect(walk.fits(spot.x, spot.z), one.id).toBe(true);
        expect(floorAt(spot.x, spot.z), one.id).toBe(end.y);
        expect(Math.hypot(end.x - from.x, end.z - from.z)).toBeLessThan(3);
      }
    }
  });

  it('are where the clock says, and never jump', () => {
    for (const one of works.platforms) {
      let before = platformAt(works, one, 0);
      for (let clock = 0.1; clock < 60; clock += 0.1) {
        const now = platformAt(works, one, clock);
        const gone = Math.hypot(now.x - before.x, now.y - before.y, now.z - before.z);
        expect(gone).toBeLessThan(0.12);
        before = now;
      }
      expect(platformIn(works, one, 0, 'low')).toBeLessThanOrEqual(24);
      const wait = platformIn(works, one, 3, 'high');
      expect(platformAt(works, one, 3 + wait + 0.01).at).toBe('high');
    }
  });
});

describe('what a page may ask', () => {
  it('is one of four things', () => {
    for (const type of ['pull', 'saw', 'off']) {
      expect(readLongwhileRequest({ type, more: 1 })).toEqual({ type });
    }
    expect(readLongwhileRequest({ type: 'step', platform: 'first' })).toEqual({
      type: 'step',
      platform: 'first',
    });
    for (const wrong of [null, 'pull', { type: 'push' }, { type: 'step', platform: 'A B' }, {}]) {
      expect(readLongwhileRequest(wrong)).toBeUndefined();
    }
  });
});
