import type { Hunt, HuntThing } from '@fishly/content';
import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { SeaMap } from '../sail.ts';
import { WalkMap } from '../walk.ts';
import { HuntRun, type HuntSaid } from './run.ts';
import { ropesNeeded } from './things/ropes.ts';
import { marksLeft } from './things/strikes.ts';
import { windowAt } from './things/windows.ts';
import { wayOf } from './way.ts';

/** The rules of the hunts past the first three (`packages/content/src/farHunts.ts`). */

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
const ROD = { control: 20, calm: 20, strength: 100_000, heatproof: true };

function visit(id: string, seed = 3, players = 1): HuntRun {
  const one = hunt(id);
  const secret = CONTENT.huntSecrets[id];
  const kg = CONTENT.fish.find(({ id: fish }) => fish === one.fish)?.weight.min ?? 0;
  if (!secret) throw new Error(`No secret ${id}`);
  const { fight: moves } = CONTENT;
  return new HuntRun({ hunt: one, secret, rules: HUNTS, moves, seed, now: 0, players, kg });
}

const put = (run: HuntRun, id: string, x: number, z: number, more: object = {}): void =>
  run.put({ id, x, z, rod: ROD, casts: 9, ready: true, near: true, ...more });

/** Lets time pass in steps, as the room does, until a test holds or it is over, and gives what was said. */
function pass(run: HuntRun, seconds: number, test?: () => boolean): HuntSaid[] {
  const said: HuntSaid[] = [];
  let now = run.time;
  const until = now + seconds;
  while (now < until && !run.isOver && !test?.()) {
    now += 0.05;
    said.push(...run.tick(now));
  }
  return said;
}

/** How many spots to stand on lie within so many metres of a spot, half a metre apart. */
function standing(x: number, z: number, most: number): number {
  let count = 0;
  for (let dx = -most; dx <= most; dx += 0.5) {
    for (let dz = -most; dz <= most; dz += 0.5) {
      if (Math.hypot(dx, dz) <= most && walk.fits(x + dx, z + dz)) count++;
    }
  }
  return count;
}

describe('the House That Left', () => {
  const thing = thingOf('house-that-left', 'windows');

  it('has a light on either side at every moment, and takes a hook at no dark one', () => {
    const run = visit('house-that-left');
    for (let i = 0; i < 400; i++) {
      pass(run, 0.5);
      const lit = run.thing.sight.taken;
      for (const side of [1, -1]) {
        expect(lit.some((one) => Math.sign(thing.windows[one]?.[0] ?? 0) === side)).toBe(true);
      }
      thing.windows.forEach((_, one) => {
        const { x, z } = windowAt(thing, run.at(), one);
        const held = run.thing.hold(x, z, run.time);
        if (lit.includes(one)) expect(held).toBe(one);
        else expect(held).not.toBe(one);
      });
    }
  });

  it('lights one more up on the side somebody knocks at, and not again at once', () => {
    const run = visit('house-that-left');
    pass(run, 1);
    const at = run.at();
    // To its right, whichever way it walks.
    const x = at.x + Math.cos(at.heading) * 6;
    const z = at.z - Math.sin(at.heading) * 6;
    put(run, 'a', x, z);
    const right = () => run.thing.sight.taken.filter((one) => (thing.windows[one]?.[0] ?? 0) > 0);
    const before = right().length;
    run.work('a', run.time);
    expect(right().length).toBe(before + 1);
    run.work('a', run.time);
    expect(right().length).toBe(before + 1);
    expect(run.player('a')?.worked).toBe(1);
  });

  it('pays whoever only knocked, more if somebody landed one', () => {
    const run = visit('house-that-left');
    const works = CONTENT.huntSecrets['house-that-left']?.works ?? 0;
    for (let i = 0; i < works; i++) {
      const { x, z } = run.at();
      put(run, 'a', x + 5, z);
      run.work('a', run.time);
      pass(run, thing.again + 1);
    }
    expect(run.partOf('a')).toBe('gone');
    put(run, 'b', 0, 0);
    run.landed('b');
    expect(run.partOf('a')).toBe('helped');
  });

  it('has a bank to stand on along all of its way', () => {
    const way = wayOf(hunt('house-that-left'));
    for (let along = 0; along < way.length; along += 4) {
      const { x, z } = way.at(along);
      expect(standing(x, z, 9), `${along}`).toBeGreaterThan(20);
    }
  });
});

describe('Slowburn', () => {
  const thing = thingOf('slowburn', 'crust');
  const [one, two] = thing.anvils;

  it('sheds its crust by strokes on both anvils by turns, and none by one alone', () => {
    const run = visit('slowburn');
    put(run, 'a', one[0], one[1]);
    put(run, 'b', two[0], two[1]);
    run.work('a', run.time);
    pass(run, 0.5);
    run.work('a', run.time);
    expect(run.thing.sight).toMatchObject({ count: 1, taken: [0] });
    for (let i = 1; i < thing.strokes; i++) {
      expect(run.cast('a', run.time)).toBe(false);
      pass(run, 0.5);
      run.work(i % 2 ? 'b' : 'a', run.time);
    }
    expect(run.mood).toBe('glows');
    pass(run, 60, () => run.mood === 'cools');
    expect(run.thing.sight.count).toBe(0);
  });

  it('has a smith at the other for somebody alone, who strikes only after them', () => {
    const run = visit('slowburn');
    put(run, 'a', one[0], one[1]);
    pass(run, 5);
    expect(run.thing.sight.count).toBe(0);
    let strokes = 0;
    while (run.mood === 'cools' && strokes < 20) {
      run.work('a', run.time);
      strokes++;
      pass(run, thing.smith + 0.2);
    }
    expect(strokes).toBe(thing.strokes / 2);
    expect(run.mood).toBe('glows');
  });

  it('is held by no rod that lava does not take', () => {
    const run = visit('slowburn');
    expect(run.holds(ROD)).toBe(true);
    expect(run.holds({ ...ROD, heatproof: false })).toBe(false);
    expect(run.holds({ ...ROD, strength: 100 })).toBe(false);
  });

  it('has an edge to throw from all along its way', () => {
    const way = wayOf(hunt('slowburn'));
    for (let along = 0; along < way.length; along += 3) {
      const { x, z } = way.at(along);
      expect(standing(x, z, 9)).toBeGreaterThan(15);
    }
  });

  it('is within a throw of both its anvils somewhere, and those can be stood at', () => {
    const way = wayOf(hunt('slowburn'));
    for (const [x, z] of thing.anvils) {
      expect(standing(x, z, thing.reach)).toBeGreaterThan(4);
      let near = Number.POSITIVE_INFINITY;
      for (let along = 0; along < way.length; along++) {
        const at = way.at(along);
        near = Math.min(near, Math.hypot(at.x - x, at.z - z));
      }
      // A few steps to the edge, and a throw.
      expect(near).toBeLessThan(13);
    }
  });
});

describe('the Walking Light', () => {
  const thing = thingOf('walking-light', 'candle');

  it('goes by where there is no hole, and stops at one on its way, once a round', () => {
    const run = visit('walking-light');
    const spot = run.way.at(12);
    run.holes = [{ id: 4, x: spot.x + 1, z: spot.z }];
    pass(run, 60, () => run.mood === 'looks');
    expect(run.along()).toBeGreaterThan(9);
    expect(run.along()).toBeLessThan(15);
    expect(run.thing.hold(spot.x + 1, spot.z, run.time)).toBe(0);
    pass(run, thing.looks + 1, () => run.mood === 'walks');
    expect(run.mood).toBe('walks');
    pass(run, 20);
    expect(run.mood).toBe('walks');
    expect(run.thing.hold(spot.x + 1, spot.z, run.time)).toBeUndefined();
  });

  it('keeps to the lake, and passes nothing that nobody may saw at', () => {
    const { lake } = CONTENT.frost;
    const way = wayOf(hunt('walking-light'));
    for (let along = 0; along < way.length; along++) {
      const { x, z } = way.at(along);
      expect(walk.poolAt(x, z)?.habitat).toBe(lake.habitat);
    }
  });
});

describe('the Long Drink', () => {
  const thing = thingOf('long-drink', 'gulps');

  it('can be held only where the mouthful is, from its mouth to the trees', () => {
    const run = visit('long-drink');
    const { length } = run.way;
    const [low, high] = [run.way.at(2), run.way.at(length - 2)];
    put(run, 'low', low.x + 5, low.z);
    put(run, 'high', high.x + 5, high.z);
    expect(run.cast('low', run.time)).toBe(false);
    pass(run, 30, () => run.mood === 'gulps');
    pass(run, 0.3);
    expect(run.cast('high', run.time)).toBe(false);
    expect(run.cast('low', run.time)).toBe(true);
    pass(run, 30, () => run.along() > length - 3);
    expect(run.cast('high', run.time)).toBe(true);
    pass(run, 5, () => run.mood === 'drinks');
    expect(run.along()).toBe(0);
  });

  it('swallows more slowly for each who pours, once a mouthful', () => {
    const run = visit('long-drink');
    const mouth = run.way.at(0);
    for (const id of ['a', 'b']) {
      put(run, id, mouth.x + 5, mouth.z);
      run.work(id, run.time);
      run.work(id, run.time);
    }
    expect(run.thing.sight.count).toBe(2);
    pass(run, 30, () => run.mood === 'gulps');
    expect(run.going.speed).toBeCloseTo(thing.falls * thing.pours ** 2);
    pass(run, 60, () => run.mood === 'drinks');
    expect(run.thing.sight.count).toBe(0);
    for (let i = 0; i < 20; i++) {
      put(run, `p${i}`, mouth.x + 5, mouth.z);
      run.work(`p${i}`, run.time);
    }
    pass(run, 30, () => run.mood === 'gulps');
    expect(run.going.speed).toBe(thing.slowest);
  });

  it('has banks on both sides of its mouth and all along', () => {
    const way = wayOf(hunt('long-drink'));
    for (let along = 0; along < way.length; along += 4) {
      const { x, z } = way.at(along);
      expect(standing(x, z, 9)).toBeGreaterThan(150);
    }
  });
});

describe('the Bailiff', () => {
  const thing = thingOf('bailiff', 'ropes');
  const at = (rope: number) => thing.ropes[rope] ?? [0, 0];

  it('slips every line as it leans if no rope is held, and can be held again soon', () => {
    const run = visit('bailiff');
    const [x, z] = at(1);
    put(run, 'a', x, z);
    pass(run, 1);
    expect(run.cast('a', run.time)).toBe(true);
    pass(run, 60, () => run.mood === 'leans');
    run.drop('a');
    run.strength = 0.5;
    pass(run, 60, () => run.mood === 'slips');
    expect(run.cast('a', run.time)).toBe(false);
    expect(run.strength).toBeGreaterThan(0.5);
    pass(run, thing.slips + 1, () => run.mood === 'pulls');
    expect(run.cast('a', run.time)).toBe(true);
  });

  it('leans on a town that holds, once a rope is hauled', () => {
    const run = visit('bailiff');
    const [x, z] = at(1);
    put(run, 'a', x, z);
    pass(run, thing.every - 2, () => run.mood === 'leans');
    run.work('a', run.time);
    // Hauled a moment ago, it is as tight as it goes.
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(1);
    expect(run.thing.sight.taken).toEqual([1]);
    pass(run, thing.warns + 1, () => run.mood !== 'leans');
    expect(run.mood).toBe('pulls');
  });

  it('asks for more ropes of more players, and never for more than there are', () => {
    expect([1, 5, 6, 11, 20, 60].map((players) => ropesNeeded(thing, players))).toEqual([
      1, 1, 2, 3, 4, 4,
    ]);
  });

  it('has its ropes where one can stand, a throw from it', () => {
    const way = wayOf(hunt('bailiff'));
    for (const [x, z] of thing.ropes) {
      expect(walk.fits(x, z)).toBe(true);
      for (let along = 0; along < way.length; along += 2) {
        const spot = way.at(along);
        expect(Math.hypot(spot.x - x, spot.z - z)).toBeLessThan(17);
      }
    }
  });
});

describe('the Stray Point', () => {
  const thing = thingOf('stray-point', 'strikes');
  const beside = (run: HuntRun, id: string): void => {
    const { x, z } = run.at();
    put(run, id, x + 7, z);
  };
  const stepNow = (run: HuntRun): number => run.pull?.stepAt(run.time) ?? 0;

  it('takes the line of whoever holds the button as it is struck, and of nobody else', () => {
    const run = visit('stray-point');
    pass(run, thing.every - 2.5);
    for (const id of ['taut', 'loose']) {
      beside(run, id);
      expect(run.cast(id, run.time)).toBe(true);
    }
    const said = pass(run, 2);
    run.press('taut', run.pull?.turn ?? 0, stepNow(run), true);
    said.push(...pass(run, 3));
    const lost = said.flatMap((one) => (one.event.type === 'snapped' ? [one.to] : []));
    expect(lost).toEqual(['taut']);
    expect(run.pull?.has('loose')).toBe(true);
  });

  it('is steadied by whoever hums along, once a strike each, and pays them', () => {
    const run = visit('stray-point');
    const works = CONTENT.huntSecrets['stray-point']?.works ?? 0;
    beside(run, 'a');
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(0);
    for (let i = 0; i < works; i++) {
      pass(run, thing.every + 1, () => run.mood === 'hums');
      beside(run, 'a');
      run.work('a', run.time);
      run.work('a', run.time);
      expect(run.player('a')?.worked).toBe(i + 1);
      pass(run, thing.every, () => run.mood === 'pulls');
    }
    expect(run.strength).toBeCloseTo(1 - thing.helps * works);
    expect(run.partOf('a')).toBe('gone');
  });

  it('puts its marks out one after another', () => {
    const { warns } = thing;
    expect([0, 0.4, 0.7, 1].map((share) => marksLeft(thing, warns * share))).toEqual([3, 2, 1, 0]);
  });

  it('stands on open water a boat can lie on all round', () => {
    const boat = CONTENT.boats.find(({ id }) => id === 'fishing-boat');
    if (!boat) throw new Error('No boat');
    const sea = new SeaMap(map, walk);
    const way = wayOf(hunt('stray-point'));
    for (let along = 0; along < way.length; along += 6) {
      const { x, z } = way.at(along);
      for (const [dx, dz] of [
        [9, 0],
        [-9, 0],
        [0, 9],
        [0, -9],
      ] as const) {
        expect(sea.clearance(boat, { x: x + dx, z: z + dz, facing: 0 })).toBeGreaterThan(3);
      }
    }
  });
});

describe('the Empty Robes', () => {
  const thing = thingOf('empty-robes', 'robes');
  const { every } = thing.drum;
  /** Beside the first of them at a stroke, or so much off it. */
  const step = (run: HuntRun, id: string, stroke: number, off = 0): void => {
    pass(run, 100, () => run.time >= stroke * every + off);
    const { x, z } = run.at(run.time);
    put(run, id, x + 2, z);
    run.work(id, run.time);
  };

  it('turn a hood to whoever goes eight steps in time, and to nobody else', () => {
    const run = visit('empty-robes');
    const { x, z } = run.at(run.time);
    for (let i = 1; i <= thing.steps; i++) {
      expect(run.thing.hold(x + 14, z, run.time, 'a')).toBeUndefined();
      step(run, 'a', i);
    }
    expect(run.player('a')?.worked).toBe(thing.steps);
    expect(run.thing.hold(x + 14, z, run.time, 'a')).toBeDefined();
    expect(run.thing.hold(x + 14, z, run.time, 'b')).toBeUndefined();
    expect(run.partOf('a')).toBe('gone');
  });

  it('do not count a step out of time, nor drumming on the button', () => {
    const run = visit('empty-robes');
    step(run, 'a', 1, every / 2);
    expect(run.player('a')?.worked).toBe(0);
    for (let press = 0; press < 60; press++) step(run, 'a', 3 + press * 0.25);
    expect(run.player('a')?.worked).toBeLessThan(thing.steps);
  });

  it('have a hood for each of twenty', () => {
    const run = visit('empty-robes', 3, 20);
    const taken = new Set<number>();
    for (let i = 0; i < 20; i++) {
      const id = `p${i}`;
      const { x, z } = run.at(run.time);
      put(run, id, x, z);
      for (let good = 0; good < thing.steps; good++) run.credit(id, true);
      const one = run.thing.hold(x + 12, z, run.time, id);
      if (one === undefined) throw new Error(`None for ${id}`);
      run.thing.take(one);
      taken.add(one);
    }
    expect(taken.size).toBe(20);
  });
});

it('never holds more than one kind of rule twice: each hunt has one that no other has', () => {
  const kinds = HUNTS.hunts.map(({ thing }) => thing.kind);
  expect(new Set(kinds).size).toBe(kinds.length);
});
