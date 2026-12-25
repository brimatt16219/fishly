import type { Hunt, HuntThing } from '@fishly/content';
import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from '../walk.ts';
import { HuntCalls } from './calls.ts';
import { HuntRun, type HuntSaid } from './run.ts';
import { fromShore, rayLands, raySpot } from './things/flight.ts';
import { headAt } from './things/quarrel.ts';
import { holdsBoth, sideOf } from './things/sides.ts';
import { wayOf } from './way.ts';

/** The rules of the three hunts that something calls up by itself (`packages/content/src/loudHunts.ts`). */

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
const ROD = { control: 60, calm: 60, strength: 100_000, heatproof: true };

function visit(id: string, { players = 1, seed = 3, firstPull = 0 } = {}): HuntRun {
  const secret = CONTENT.huntSecrets[id];
  if (!secret) throw new Error(`No secret ${id}`);
  const { fight: moves } = CONTENT;
  const rules = HUNTS;
  return new HuntRun({
    hunt: hunt(id),
    secret,
    rules,
    moves,
    seed,
    now: 0,
    players,
    kg: 1,
    firstPull,
  });
}

const put = (run: HuntRun, id: string, x: number, z: number): void =>
  run.put({ id, x, z, rod: ROD, casts: 9, ready: true, near: true });

function pass(run: HuntRun, seconds: number, test?: () => boolean): HuntSaid[] {
  const said: HuntSaid[] = [];
  const until = run.time + seconds;
  while (run.time < until && !run.isOver && !test?.()) said.push(...run.tick(run.time + 0.05));
  return said;
}

describe('the Ash Flight', () => {
  const thing = thingOf('ash-flight', 'flight');

  it('comes down over a while, all of it off the shore, where somebody can stand and throw', () => {
    for (const players of [1, 20]) {
      const count = visit('ash-flight', { players }).thing.sight.count;
      expect(count).toBeGreaterThanOrEqual(players + 4);
      for (let ray = 0; ray < count; ray++) {
        const { x, z } = raySpot(thing, ray, count);
        expect(walk.waterAt(x, z), `${x} ${z}`).toBeDefined();
        expect(fromShore(thing, x, z)).toBeLessThan(2);
        const lands = rayLands(thing, ray, count);
        expect(lands).toBeGreaterThanOrEqual(thing.glides);
        expect(lands).toBeLessThan(thing.glides + thing.follows);
        let stands = 0;
        for (let dx = -8; dx <= 8; dx += 0.5) {
          for (let dz = -8; dz <= 8; dz += 0.5) {
            if (Math.hypot(dx, dz) <= 8 && walk.fits(x + dx, z + dz)) stands++;
          }
        }
        expect(stands, `${ray} of ${count}`).toBeGreaterThan(8);
      }
    }
  });

  it('gives a line the ray it lies by once that is down, and each to one only', () => {
    const run = visit('ash-flight');
    const { count } = run.thing.sight;
    const { x, z } = raySpot(thing, 4, count);
    expect(run.thing.hold(x, z, 1)).toBeUndefined();
    const lands = rayLands(thing, 4, count);
    expect(run.thing.hold(x, z, lands + 0.1)).toBe(4);
    run.thing.take(4);
    expect(run.thing.hold(x, z, 60)).not.toBe(4);
    run.thing.giveBack(4);
    expect(run.thing.hold(x, z, 60)).toBe(4);
  });
});

describe('the Quarrel', () => {
  const thing = thingOf('the-quarrel', 'quarrel');
  const beside = (run: HuntRun, id: string, side: 0 | 1): void => {
    const at = run.at();
    const head = headAt(thing, at, side);
    put(run, id, head.x + Math.sin(at.heading) * 6, head.z + Math.cos(at.heading) * 6);
  };

  it('sends a line to the nearer of them, and tires that one alone', () => {
    for (const side of [0, 1] as const) {
      const run = visit('the-quarrel');
      beside(run, 'a', side);
      expect(run.cast('a', run.time)).toBe(true);
      run.thing.drain('a', 0.05);
      const { taken } = run.thing.sight;
      expect(taken[side]).toBe(90);
      expect(taken[1 - side]).toBe(100);
    }
  });

  it('feeds the one that falls behind, and only then', () => {
    const run = visit('the-quarrel');
    for (const id of ['a', 'b']) beside(run, id, 0);
    run.cast('a', run.time);
    run.strength = run.thing.drain('a', thing.alone / 2 - 0.01);
    pass(run, 1);
    expect(run.mood).toBe('bickers');
    run.strength = run.thing.drain('a', 0.02);
    pass(run, 0.2);
    expect(run.mood).toBe('feeds');
    const before = run.thing.sight.taken[0] ?? 0;
    pass(run, thing.feeds + 0.1);
    expect(run.thing.sight.taken[0]).toBeGreaterThan(before + 100 * thing.gives - 4);
    expect(run.strength).toBeCloseTo((1 + 1 - 2 * (thing.alone / 2 + 0.01) + thing.gives) / 2, 1);
  });

  it('keeps the bite back for a while when it is scolded, and does not listen again at once', () => {
    const run = visit('the-quarrel');
    beside(run, 'a', 0);
    run.cast('a', run.time);
    run.strength = run.thing.drain('a', 0.25);
    pass(run, 1);
    expect(run.mood).toBe('feeds');
    run.work('a', run.time);
    expect(run.mood).toBe('bickers');
    pass(run, thing.hush - 0.5);
    expect(run.mood).toBe('bickers');
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(1);
    pass(run, 1);
    expect(run.mood).toBe('feeds');
  });

  it('pulls the same way whatever its turns are counted from', () => {
    const paths = [0, 5000].map((firstPull) => {
      const run = visit('the-quarrel', { firstPull });
      return pass(run, 2).flatMap((said) =>
        'event' in said && said.event.type === 'path'
          ? [[said.event.turn - firstPull, said.event.path]]
          : [],
      );
    });
    expect(paths[0]?.length).toBeGreaterThan(0);
    expect(paths[1]).toEqual(paths[0]);
  });

  it('gives in once neither has anything left', () => {
    const run = visit('the-quarrel');
    beside(run, 'a', 0);
    run.cast('a', run.time);
    run.strength = run.thing.drain('a', 0.5);
    expect(run.strength).toBe(0.5);
    beside(run, 'a', 1);
    run.drop('a');
    pass(run, 1.5);
    run.cast('a', run.time);
    run.strength = run.thing.drain('a', 0.6);
    pass(run, 0.1);
    expect(run.strength).toBeLessThan(0.1);
  });
});

describe('Bergback', () => {
  const thing = thingOf('bergback', 'sides');
  const beside = (run: HuntRun, id: string, side: -1 | 1): void => {
    const at = run.at();
    put(run, id, at.x + Math.cos(at.heading) * 9 * side, at.z - Math.sin(at.heading) * 9 * side);
  };

  it('tires only while it is held from both sides', () => {
    const run = visit('bergback');
    beside(run, 'a', -1);
    expect(sideOf(run.at(), run.player('a')?.x ?? 0, run.player('a')?.z ?? 0)).toBe(0);
    run.cast('a', run.time);
    expect(run.thing.drain('a', 0.1)).toBe(1);
    beside(run, 'b', 1);
    run.cast('b', run.time);
    expect(run.thing.drain('a', 0.1)).toBeCloseTo(0.9);
  });

  it('lets an anchor stand for a line, until it rolls', () => {
    const run = visit('bergback');
    beside(run, 'a', -1);
    run.cast('a', run.time);
    run.work('a', run.time);
    expect(run.thing.sight.taken).toEqual([1, 0, 0, 1]);
    expect(run.thing.drain('a', 0.1)).toBeCloseTo(0.9);
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(1);
    pass(run, thing.every, () => run.mood === 'rolls');
    expect(run.time).toBeCloseTo(thing.every, 0);
    expect(run.thing.drain('a', 0.1)).toBe(run.strength);
    pass(run, thing.rolls + 0.2);
    expect(run.mood).toBe('lumbers');
    expect(run.thing.sight.taken.slice(2)).toEqual([0, 0]);
  });

  it('asks for more on its other side the more lines there are', () => {
    const none = [false, false] as const;
    expect(holdsBoth(thing, [7, 1], none)).toBe(false);
    expect(holdsBoth(thing, [7, 1], [false, true])).toBe(true);
    expect(holdsBoth(thing, [6, 2], none)).toBe(true);
    expect(holdsBoth(thing, [15, 5], none)).toBe(true);
    expect(holdsBoth(thing, [0, 0], [true, true])).toBe(false);
  });
});

describe('what calls them', () => {
  const calls = (): HuntCalls => {
    let count = 0;
    return new HuntCalls(HUNTS, () => `visit ${++count}`, false);
  };
  const due = (all: HuntCalls, now: number): string[] =>
    all.due(now + 1000 * 3600, () => true).map(({ hunt: one }) => one.id);

  it('is the third lullaby, and no first or second', () => {
    const all = calls();
    all.deed('lullaby', 0);
    all.deed('lullaby', 0);
    expect(due(all, 0)).toEqual([]);
    const told = all
      .sightings(0, ({ words }) => words.where, 3)
      .find(({ where }) => where.includes('Warm Shore'));
    expect(told).toMatchObject({ full: 0.67 });
    all.deed('lullaby', 0);
    expect(due(all, 0)).toContain('ash-flight');
  });

  it('is the wind, and what has been caught out on the open sea', () => {
    const all = calls();
    all.sky('wind', 0);
    expect(due(all, 0)).toContain('bergback');
    const { begins } = hunt('the-quarrel');
    if (begins.by !== 'meter') throw new Error('No meter');
    for (let i = 0; i < begins.catches; i++) all.caught('a', 'open-sea', i * 31_000);
    expect(due(all, begins.catches * 31_000)).toContain('the-quarrel');
  });
});

it('leaves room for a boat all about the two that lie out at sea', () => {
  for (const id of ['the-quarrel', 'bergback']) {
    const way = wayOf(hunt(id));
    for (let along = 0; along < way.length; along += 6) {
      const { x, z } = way.at(along);
      for (let a = 0; a < 12; a++) {
        const [dx, dz] = [Math.sin((a * Math.PI) / 6) * 12, Math.cos((a * Math.PI) / 6) * 12];
        expect(walk.waterAt(x + dx, z + dz), `${id} ${along}`).toBeDefined();
      }
    }
  }
});
