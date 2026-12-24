import { CAVES, FOXFIRE, INSIDE_ROOMS, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable, rollCatch } from './catch.ts';
import {
  type CaveDeeds,
  cuttingsWait,
  heldBy,
  isSunk,
  lentWater,
  NO_DEEDS,
  readCaveDeeds,
  readCaveRequest,
  springsAt,
  writeCaveDeeds,
} from './caves.ts';
import { refusedHere } from './liquid.ts';
import { WalkMap } from './walk.ts';

const conditions = (habitat: string, rodId = 'driftwood-rod') => {
  const rod = CONTENT.rods.find(({ id }) => id === rodId);
  if (!rod) throw new Error(rodId);
  return {
    area: CAVES.area,
    habitat,
    time: 'day',
    weather: 'clear',
    season: 'summer',
    rod: rod.stats,
  } as const;
};
const idsIn = (habitat: string, rodId?: string): string[] =>
  catchTable(CONTENT, conditions(habitat, rodId)).map(({ fish }) => fish.id);

describe('what a player has done in the caves', () => {
  it('comes back out of its record as it went in, and without what nobody knows', () => {
    const deeds: CaveDeeds = {
      freed: ['bung'],
      opened: ['light-door'],
      tugs: 3,
      hues: ['rose', 'blue'],
      knots: ['low-corner'],
      warm: ['wax'],
      thawed: ['kettle'],
      rod: true,
      mended: true,
      turnedAt: 1234,
    };
    expect(readCaveDeeds(CAVES, { found: writeCaveDeeds(deeds) })).toEqual(deeds);
    expect(readCaveDeeds(CAVES, undefined)).toEqual(NO_DEEDS);
    const odd = { found: ['moon', 'opened:moon', 'tugs:99', 'hue:moon', 'knot:moon'] };
    expect(readCaveDeeds(CAVES, odd)).toEqual({ ...NO_DEEDS, tugs: CAVES.first.tugs });
  });

  it('is what the root lets go for, piece by piece', () => {
    for (const { id } of CAVES.pieces) expect(heldBy(CAVES, id, NO_DEEDS)).toBeGreaterThan(0);
    expect(heldBy(CAVES, 'stern-lamp', { ...NO_DEEDS, tugs: 5 })).toBe(0);
    expect(heldBy(CAVES, 'bung', { ...NO_DEEDS, hues: ['rose', 'gold', 'green', 'blue'] })).toBe(0);
  });

  it('is asked for in words that are understood, and nothing else is', () => {
    expect(readCaveRequest({ type: 'pull', piece: 'bung' })).toEqual({
      type: 'pull',
      piece: 'bung',
    });
    expect(readCaveRequest({ type: 'hang', hook: 3 })).toEqual({ type: 'hang', hook: 3 });
    for (const bad of [
      null,
      'pull',
      { type: 'pull' },
      { type: 'hang', hook: 1.5 },
      { type: 'hang', hook: 99 },
      { type: 'touch', coral: 'brown' },
      { type: 'haul' },
      { type: 'untie', knot: 'x'.repeat(99) },
    ]) {
      expect(readCaveRequest(bad)).toBeUndefined();
    }
  });
});

describe('the First Rods', () => {
  const water = { area: CAVES.area, habitat: CAVES.first.habitat };

  it('take the first rod of all and no other', () => {
    for (const { id } of CONTENT.rods) {
      expect(refusedHere(CONTENT, id, water) === undefined).toBe(id === 'driftwood-rod');
    }
  });

  it('have fish that this rod can hold, every one of them', () => {
    expect(idsIn(CAVES.first.habitat)).toHaveLength(4);
  });

  it('give the XP of the island above, as does every other cave', () => {
    const plain = (habitat: string): number => {
      const [common] = catchTable(CONTENT, conditions(habitat, 'hundredheat-rod')).map(
        ({ fish }) => fish,
      );
      for (let seed = 1; seed < 400; seed++) {
        const one = rollCatch(CONTENT, conditions(habitat, 'hundredheat-rod'), seed);
        if (one && one.fishId === common?.id) return one.xp;
      }
      throw new Error(`no common fish in ${habitat}`);
    };
    const above = (area: string): number =>
      CONTENT.areas.find(({ id }) => id === area)?.baseXp ?? 0;
    expect(plain('first-water')).toBe(above('lanternquay'));
    expect(plain('rose-light')).toBe(above('coral-steps'));
    expect(plain('peat-heart')).toBe(above('mistmere-fen'));
    expect(plain('left-spring')).toBe(above('emberjaw-caldera'));
  });
});

describe('the Borrowed Light', () => {
  const pool = { area: CAVES.area, habitat: CAVES.lent.habitat };

  it('has another two fish for each colour, beside the grey one', () => {
    const found = CAVES.lent.corals.map(({ id }) => {
      const { habitat } = lentWater(CAVES, pool, id);
      const ids = idsIn(habitat, 'spillway-rod');
      expect(ids).toContain('dimling');
      expect(ids).toHaveLength(3);
      return ids.join();
    });
    expect(new Set(found).size).toBe(4);
    expect(idsIn(pool.habitat, 'spillway-rod')).toEqual(['dimling']);
  });

  it('lends nothing to any other water', () => {
    const sea = { area: 'open-sea', habitat: 'reef' };
    expect(lentWater(CAVES, sea, 'rose')).toBe(sea);
    expect(lentWater(CAVES, pool, undefined)).toBe(pool);
  });
});

describe('the Cuttings', () => {
  const walk = new WalkMap(SEA_MAP);
  const room = INSIDE_ROOMS.find((one) => one.room.id === CAVES.cuttings.room);
  if (!room) throw new Error('no such room');
  const { x, z } = room.sea;
  const foot = { x: x - 12, z: z + 10.6 };

  it('can be walked to every hook and every knot, and to the water', () => {
    const { hooks, knots, reach } = CAVES.cuttings;
    for (const spot of [...hooks, ...knots, { id: 'heart', x: x + 3.4, z: z - 6 }]) {
      const near = Array.from({ length: 12 }, (_, i) => ({
        x: spot.x + Math.sin((i / 6) * Math.PI) * reach * 0.6,
        z: spot.z + Math.cos((i / 6) * Math.PI) * reach * 0.6,
      })).find((at) => walk.fits(at.x, at.z) && walk.route(foot, at, 0.25, 90));
      expect(near, spot.id).toBeDefined();
    }
  });

  it('have foxfire on the way on, more of it with every turn, and none in the way', () => {
    expect(FOXFIRE.length).toBeGreaterThan(20);
    for (const spot of FOXFIRE) expect(walk.fits(spot.x, spot.z)).toBe(true);
  });

  it('bring sooner bites for every lamp that is left there', () => {
    const { wait, hooks } = CAVES.cuttings;
    const all = (1 << hooks.length) - 1;
    expect(cuttingsWait(CAVES, 0)).toBe(wait.dark);
    expect(cuttingsWait(CAVES, all)).toBeCloseTo(wait.lit);
    expect(cuttingsWait(CAVES, 0b101)).toBeGreaterThan(cuttingsWait(CAVES, 0b111));
  });
});

describe('the Springs', () => {
  const [left, right] = CAVES.springs.waters;

  it('always have one pool to fish in and never two, at any hour of the day', () => {
    for (let hour = 0; hour < 24; hour += 0.01) {
      expect(isSunk(CAVES, left, hour), `${hour}`).not.toBe(isSunk(CAVES, right, hour));
    }
  });

  it('go on over midnight without a jump', () => {
    const [before, after] = [springsAt(CAVES, 23.999), springsAt(CAVES, 0)];
    expect(before.full).toBe(1);
    expect(after.full).toBe(0);
    before.heights.forEach((height, i) => {
      expect(height).toBeCloseTo(after.heights[i as 0 | 1], 2);
    });
  });

  it('say so before they turn', () => {
    const { every, warns, turns } = CAVES.springs;
    expect(springsAt(CAVES, every - warns / 2).state).toBe('groans');
    expect(springsAt(CAVES, every + turns / 2).state).toBe('turns');
    expect(springsAt(CAVES, every + turns * 2)).toMatchObject({ state: 'still', full: 1 });
  });

  it('have fish of their own on each side', () => {
    const [one, two] = [idsIn(left, 'pothook-rod'), idsIn(right, 'pothook-rod')];
    expect(one.filter((id) => !two.includes(id))).toEqual(['rustcheek', 'bedspring-eel']);
    expect(two.filter((id) => !one.includes(id))).toEqual(['steamfrill']);
  });

  it('leave every other water alone', () => {
    expect(isSunk(CAVES, 'reef', 1)).toBe(false);
  });
});
