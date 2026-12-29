import type { Hunt, HuntRules, HuntThing } from '@fishly/content';
import { HUNTS, LAMP_ROUND, onQuay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { SeaMap } from '../sail.ts';
import { WalkMap } from '../walk.ts';
import { HuntCalls } from './calls.ts';
import { turnAt } from './rota.ts';
import { HuntRun } from './run.ts';
import { holdsLines } from './things/thing.ts';
import { placeWords, startOf, waterOf, wayOf } from './way.ts';

/** The rules of the hunts for the first days (`packages/content/src/nearHunts.ts`). */

const hunt = (id: string): Hunt => {
  const found = HUNTS.hunts.find((one) => one.id === id);
  if (!found) throw new Error(`No hunt ${id}`);
  return found;
};
const thingOf = <K extends HuntThing['kind']>(id: string, kind: K) => {
  const { thing } = hunt(id);
  if (thing.kind !== kind) throw new Error('Another thing');
  return thing as Extract<HuntThing, { kind: K }>;
};
const [map] = CONTENT.maps;
if (!map) throw new Error('No sea');
const walk = new WalkMap(map);
const ROD = { control: 20, calm: 20, strength: 100_000 };

function visit(id: string, turn = 0): HuntRun {
  const one = hunt(id);
  const secret = CONTENT.huntSecrets[id];
  const kg = CONTENT.fish.find(({ id: fish }) => fish === one.fish)?.weight.min ?? 0;
  if (!secret) throw new Error(`No secret ${id}`);
  const { fight: moves } = CONTENT;
  const options = { rules: HUNTS, moves, seed: 3, now: 0, players: 1, kg, turn };
  return new HuntRun({ hunt: one, secret, ...options });
}

const put = (run: HuntRun, id: string, x: number, z: number): void =>
  run.put({ id, x, z, rod: ROD, casts: 9, ready: true, near: true });

/** Lets time pass in steps, as the room does, until a test holds or it is over. */
function pass(run: HuntRun, seconds: number, test?: () => boolean): void {
  let now = run.time;
  const until = now + seconds;
  while (now < until && !run.isOver && !test?.()) {
    now += 0.05;
    run.tick(now);
  }
}
const beside = (run: HuntRun, id: string, out = 5): void => {
  const { x, z } = run.at();
  put(run, id, x + out, z);
};

describe('Old Douse', () => {
  const thing = thingOf('old-douse', 'lamps');
  const light = (run: HuntRun, lamp: number, id = 'a'): void => {
    const [x, z] = thing.lamps[lamp] ?? [0, 0];
    put(run, id, x, z);
    run.work(id, run.time);
  };

  it('is nowhere to be held in the dark, however near', () => {
    const run = visit('old-douse');
    beside(run, 'a', 2);
    pass(run, 40);
    expect(run.mood).toBe('dark');
    expect(run.cast('a', run.time)).toBe(false);
  });

  it('comes to a lamp that is lit, can be held there, and blows it out', () => {
    const run = visit('old-douse');
    light(run, 0);
    pass(run, 20, () => run.mood === 'basks');
    expect(run.thing.sight.taken).toEqual([0]);
    const [x, z] = hunt('old-douse').way.corners[0] ?? [0, 0];
    expect(run.at()).toMatchObject({ x, z });
    expect(run.cast('a', run.time)).toBe(true);
    pass(run, thing.basks + 1, () => run.mood === 'dark');
    expect(run.mood).toBe('dark');
    expect(run.thing.sight.taken).toEqual([]);
    expect(run.pull?.has('a')).toBe(false);
    // Its wick has to cool, and then the lamp takes a light again.
    light(run, 0);
    expect(run.player('a')?.worked).toBe(1);
    pass(run, thing.rests + 0.5);
    light(run, 0);
    expect(run.player('a')?.worked).toBe(2);
  });

  it('stays longer with two lamps lit, and then sees to the other', () => {
    const run = visit('old-douse');
    light(run, 1);
    pass(run, 20, () => run.mood === 'basks');
    light(run, 3, 'b');
    const at = run.time;
    pass(run, 60, () => run.mood === 'dark');
    expect(run.time - at).toBeGreaterThan(thing.basks + thing.dithers - 1);
    pass(run, 20, () => run.mood === 'basks');
    expect(run.thing.sight.taken).toEqual([3]);
  });

  it('keeps to one side of the quay, off its end, and off the lamps of the round', () => {
    const { corners } = hunt('old-douse').way;
    for (const [x, z] of thing.lamps) expect(walk.fits(x - 0.6, z)).toBe(true);
    for (const [x, z] of corners) {
      expect(walk.waterAt(x, z)?.habitat).toBe('harbour');
      expect(walk.fits(x, z)).toBe(false);
      expect(z).toBeLessThan(onQuay('pier', 0, 18).z);
    }
    for (const lamp of LAMP_ROUND.lamps) {
      for (const [x, z] of thing.lamps) {
        expect(Math.hypot(lamp.x - x, lamp.z - z)).toBeGreaterThan(lamp.reach + thing.reach);
      }
    }
  });

  it('can be held with the very first rod, as the guest can', () => {
    const weakest = Math.min(...CONTENT.rods.map(({ stats }) => stats.strength));
    expect(visit('old-douse').holds({ strength: weakest })).toBe(true);
    expect(visit('odd-guest').holds({ strength: weakest })).toBe(true);
  });
});

describe('the Stairgoer', () => {
  const { corners, heights = [] } = hunt('stairgoer').way;
  const thing = thingOf('stairgoer', 'climbs');
  const isAt = (run: HuntRun, pool: number): void => {
    const [x, z] = corners[pool] ?? [0, 0];
    expect(run.at().x).toBeCloseTo(x);
    expect(run.at().z).toBeCloseTo(z);
  };
  /** Tires it out where it sits, and waits until it sits again. */
  const tire = (run: HuntRun): void => {
    run.strength = 0;
    pass(run, 0.1);
    pass(run, 20, () => run.mood === 'sits');
  };

  it('climbs a pool each time it is tired, and is landed in the topmost', () => {
    const run = visit('stairgoer');
    for (let pool = 0; pool < corners.length; pool++) {
      isAt(run, pool);
      expect(run.mood).toBe('sits');
      expect(run.won).toBe(false);
      beside(run, 'a');
      expect(run.cast('a', run.time)).toBe(true);
      tire(run);
    }
    expect(run.won).toBe(true);
  });

  it('slides down by one if it is left sitting, and no farther', () => {
    const run = visit('stairgoer');
    tire(run);
    tire(run);
    isAt(run, 2);
    pass(run, thing.sits + 1, () => run.mood === 'slides');
    expect(run.mood).toBe('slides');
    pass(run, 20, () => run.mood === 'sits');
    isAt(run, 1);
    expect(run.strength).toBe(thing.keeps);
    pass(run, thing.sits * 1.5);
    isAt(run, 1);
  });

  it('sits for longer if it is cheered on, and there is an end to that', () => {
    const run = visit('stairgoer');
    tire(run);
    const from = run.time;
    for (let i = 0; i < 40 && run.mood === 'sits'; i++) {
      beside(run, 'a');
      run.work('a', run.time);
      run.work('a', run.time);
      expect(run.player('a')?.worked).toBe(i + 1);
      pass(run, thing.cheers.again + 0.1);
    }
    expect(run.time - from).toBeGreaterThan(thing.sits + thing.cheers.most - 2);
    expect(run.time - from).toBeLessThan(thing.sits + thing.cheers.most + 10);
  });

  it('is not to be held from the step below', () => {
    const run = visit('stairgoer');
    tire(run);
    const [x, z] = corners[0] ?? [0, 0];
    put(run, 'a', x, z);
    expect(run.cast('a', run.time)).toBe(false);
  });

  it('lies in water at each stop, each higher than the last', () => {
    corners.forEach(([x, z], pool) => {
      expect(walk.poolAt(x, z)?.y).toBeCloseTo(heights[pool] ?? 0);
      expect(waterOf(hunt('stairgoer'), wayOf(hunt('stairgoer')).stop(pool))).toBe(heights[pool]);
      expect(heights[pool]).toBeGreaterThan(heights[pool - 1] ?? 0);
    });
  });
});

describe('the Odd Guest', () => {
  const thing = thingOf('odd-guest', 'guest');
  const turnOf = (as: string): number => thing.stops.findIndex((stop) => stop.as === as);
  const takes = (run: HuntRun, spot: { x: number; z: number } = run.at()): boolean =>
    run.thing.hold(spot.x, spot.z, run.time) !== undefined;

  it('takes a hook under a lid only while that is lifted', () => {
    const run = visit('odd-guest', turnOf('lid'));
    expect(takes(run)).toBe(false);
    pass(run, thing.shuts + 1);
    expect(takes(run)).toBe(true);
    pass(run, thing.lifts);
    expect(takes(run)).toBe(false);
  });

  it('sleeps in the orchard until somebody greets it', () => {
    const run = visit('odd-guest', turnOf('dozes'));
    pass(run, 60);
    expect(takes(run)).toBe(false);
    beside(run, 'a');
    run.work('a', run.time);
    expect(takes(run)).toBe(true);
    pass(run, thing.wakes + 1);
    expect(takes(run)).toBe(false);
  });

  it('is not where one sees it in the mirror', () => {
    const run = visit('odd-guest', turnOf('mirror'));
    const [, [x, z] = [0, 0]] = thing.stops[turnOf('mirror')]?.spots ?? [];
    expect(takes(run)).toBe(false);
    expect(takes(run, { x, z })).toBe(true);
  });

  it('goes from spot to spot in the rain', () => {
    const run = visit('odd-guest', turnOf('hops'));
    const seen = new Set<number>();
    for (let i = 0; i < 6; i++) {
      expect(takes(run)).toBe(true);
      seen.add(run.at().x);
      pass(run, thing.stands + 1, () => run.mood === 'under');
      expect(takes(run)).toBe(false);
      pass(run, thing.moves + 1, () => run.mood === 'up');
    }
    expect(seen.size).toBe(3);
  });

  it('is somewhere else each time, and is said to be there and nowhere else', () => {
    const one = hunt('odd-guest');
    const said = [0, 1, 2, 3].map((turn) => placeWords(one, startOf(one, turn)));
    expect(said.map(({ where }) => where)).toEqual(thing.stops.map(({ where }) => where));
    expect(placeWords(one, startOf(one, 4))).toEqual(said[0]);
    // Two turns of the rota after each other send it to two isles.
    const now = Date.UTC(2026, 11, 24);
    const its = Array.from({ length: 60 }, (_, i) => turnAt(HUNTS, now, i)).filter(
      (turn) => turn?.hunt === 'odd-guest',
    );
    expect(its.length).toBeGreaterThan(10);
    its.forEach((turn, i) => {
      if (i > 0) expect(turn?.round).toBe((its[i - 1]?.round ?? 0) + 1);
    });
  });

  it('has water at every spot, within a throw of somewhere to stand', () => {
    for (const { spots, y } of thing.stops) {
      for (const [x, z] of spots) {
        expect(walk.waterAt(x, z)).toBeDefined();
        expect(walk.poolAt(x, z)?.y ?? 0).toBeCloseTo(y);
        let count = 0;
        for (let i = 0; i < 64; i++) {
          const out = 3 + (i % 6);
          const [fromX, fromZ] = [x + Math.sin(i) * out, z + Math.cos(i) * out];
          if (walk.fits(fromX, fromZ) && walk.castReaches(fromX, fromZ, x, z)) count++;
        }
        expect(count, `${x} ${z}`).toBeGreaterThan(3);
      }
    }
  });
});

describe("Nobody's Ship", () => {
  const thing = thingOf('nobodys-ship', 'lure');
  const ring = (run: HuntRun, id = 'a'): void => {
    beside(run, id, 9);
    run.work(id, run.time);
  };

  it('opens at the third bell, holds lines, and is a ship again', () => {
    const run = visit('nobodys-ship');
    for (let i = 0; i < thing.rings; i++) {
      expect(run.mood).toBe('poses');
      ring(run);
      ring(run);
      expect(run.player('a')?.worked).toBe(i + 1);
      pass(run, thing.again + 0.1);
    }
    expect(run.mood).toBe('gapes');
    expect(run.cast('a', run.time)).toBe(true);
    pass(run, thing.gapes + thing.shuts + 1, () => run.mood === 'poses');
    expect(run.mood).toBe('poses');
    expect(run.thing.sight.count).toBe(0);
  });

  it('takes fright at a hook before that, once, and comes up farther on', () => {
    const run = visit('nobodys-ship');
    beside(run, 'a', 9);
    const before = run.at();
    expect(run.cast('a', run.time)).toBe(false);
    expect(run.refusal).toContain('took fright');
    expect(run.mood).toBe('under');
    pass(run, thing.flees.seconds + 1, () => run.mood === 'poses');
    const after = run.at();
    expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(30);
    beside(run, 'a', 9);
    expect(run.cast('a', run.time)).toBe(false);
    expect(run.mood).toBe('poses');
  });

  it('listens for longer to whoever rings on, and pays them', () => {
    const run = visit('nobodys-ship');
    for (const id of ['a', 'b', 'c']) ring(run, id);
    expect(run.mood).toBe('gapes');
    const from = run.time;
    while (run.mood === 'gapes') {
      ring(run, 'd');
      pass(run, 1);
    }
    expect(run.time - from).toBeGreaterThan(thing.gapes + 6);
    expect(run.time - from).toBeLessThanOrEqual(thing.gapes + thing.stays.most + 2);
    run.finish(false, run.time);
    expect(run.partOf('d')).toBe('gone');
  });

  it('has open water all round its way', () => {
    const boat = CONTENT.boats.find(({ id }) => id === 'fishing-boat');
    if (!boat) throw new Error('No boat');
    const sea = new SeaMap(map, walk);
    const way = wayOf(hunt('nobodys-ship'));
    for (let along = 0; along < way.length; along += 6) {
      const { x, z } = way.at(along);
      for (const [dx, dz] of [
        [11, 0],
        [-11, 0],
        [0, 11],
        [0, -11],
      ] as const) {
        expect(sea.clearance(boat, { x: x + dx, z: z + dz, facing: 0 })).toBeGreaterThan(3);
      }
    }
  });
});

it('begins with nothing to hold, or with something, as the rule of each says', () => {
  const moods = ['old-douse', 'stairgoer', 'nobodys-ship'].map((id) => visit(id).mood);
  expect(moods.map(holdsLines)).toEqual([false, true, false]);
});

describe('how often the sea is told', () => {
  const few = (from: Hunt[]): HuntRules => ({ ...HUNTS, hunts: from });
  const always = (): boolean => true;

  it('fills no meter of one that was just here', () => {
    const calls = new HuntCalls(few([hunt('old-douse')]), () => 'x');
    const catchAll = (from: number): void => {
      for (let i = 0; i < 70; i++) calls.caught('a', 'lanternquay', from + i * 31_000);
    };
    catchAll(0);
    const [due] = calls.due(70 * 31_000, always);
    expect(due?.hunt.id).toBe('old-douse');
    if (due) calls.gone(due.hunt, true, 2_200_000);
    for (let i = 0; i < 40; i++) calls.caught('a', 'lanternquay', 2_201_000 + i * 31_000);
    expect(calls.sightings(2_300_000, () => 'x', 3)).toEqual([]);
    expect(calls.due(3_500_000, always)).toEqual([]);
    catchAll(3_800_000);
    expect(calls.due(6_100_000, always)).toHaveLength(1);
  });

  it('keeps the ship in the fog well apart from the news of the clock', () => {
    const told: { at: number; id: string }[] = [];
    const calls = new HuntCalls(HUNTS, () => 'x');
    const start = Date.UTC(2026, 11, 24);
    for (let second = 0; second < 6 * 3600; second += 5) {
      const now = start + second * 1000;
      // Fog comes and goes all the time.
      calls.sky(Math.floor(second / 600) % 2 ? 'fog' : 'clear', now);
      for (const { hunt: one } of calls.due(now, always)) {
        told.push({ at: second, id: one.id });
        calls.gone(one, true, now);
      }
    }
    const ships = told.filter(({ id }) => id === 'nobodys-ship');
    expect(ships.length).toBeGreaterThan(3);
    told.forEach(({ at, id }, i) => {
      const before = told[i - 1];
      if (!before || (id !== 'nobodys-ship' && before.id !== 'nobodys-ship')) return;
      expect(at - before.at).toBeGreaterThanOrEqual(95);
    });
    // Two rotas give ten an hour, and the ship one or two more at the very most.
    expect(told.length / 6).toBeLessThanOrEqual(12);
  });
});
