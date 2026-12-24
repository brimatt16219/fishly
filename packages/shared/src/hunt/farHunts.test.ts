import type { Hunt, HuntThing } from '@fishly/content';
import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from '../walk.ts';
import { HuntRun, type HuntSaid } from './run.ts';
import { ropesNeeded } from './things/ropes.ts';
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

function visit(id: string, seed = 3): HuntRun {
  const one = hunt(id);
  const secret = CONTENT.huntSecrets[id];
  const kg = CONTENT.fish.find(({ id: fish }) => fish === one.fish)?.weight.min ?? 0;
  if (!secret) throw new Error(`No secret ${id}`);
  const { fight: moves } = CONTENT;
  return new HuntRun({ hunt: one, secret, rules: HUNTS, moves, seed, now: 0, players: 1, kg });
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

describe("Nobody's Ship", () => {
  const thing = thingOf('nobodys-ship', 'lure');
  /** Lets it strike, and has players ring so many times each. */
  function answered(rings: (strokes: number) => number[]) {
    const run = visit('nobodys-ship');
    const { x, z } = run.at();
    const strikes = () => run.mood === 'listens';
    pass(run, 60, strikes);
    const strokes = run.thing.sight.count;
    const counts = rings(strokes);
    for (let i = 0; i < counts.length; i++) put(run, `p${i}`, x + 9, z);
    for (let ring = 0; ring < Math.max(...counts); ring++) {
      counts.forEach((count, i) => {
        if (ring < count) run.work(`p${i}`, run.time);
      });
      pass(run, 0.5);
    }
    const said = pass(run, 12, () => run.mood !== 'listens');
    return { run, said: said.filter(({ event }) => event.type === 'worked'), strokes };
  }

  it('opens its mouth for whoever rings as often as it struck', () => {
    const { run, said, strokes } = answered((count) => [count]);
    expect(strokes).toBeGreaterThanOrEqual(thing.strokes.least);
    expect(strokes).toBeLessThanOrEqual(thing.strokes.most);
    expect(run.mood).toBe('opens');
    expect(said).toMatchObject([{ to: 'p0', event: { type: 'worked', good: true, count: 1 } }]);
    expect(run.cast('p0', run.time)).toBe(true);
  });

  it('strikes again, another number, if nobody had it right', () => {
    const { run, said, strokes } = answered((count) => [count + 1, count - 1]);
    expect(run.mood).toBe('drifts');
    expect(said.map(({ event }) => 'good' in event && event.good)).toEqual([false, false]);
    expect(run.cast('p0', run.time)).toBe(false);
    pass(run, 60, () => run.mood === 'listens');
    expect(run.thing.sight.count).not.toBe(strokes);
  });

  it('stays open longer for each more who had it right', () => {
    const open = (players: number): number => {
      const { run } = answered((count) => Array(players).fill(count));
      const from = run.time;
      pass(run, 60, () => run.mood === 'shuts');
      return run.time - from;
    };
    expect(open(1)).toBeCloseTo(thing.opens, 0);
    expect(open(3)).toBeCloseTo(thing.opens + 2 * thing.longer.seconds, 0);
  });
});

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

  it('is within a throw of both its anvils somewhere, and those can be stood at', () => {
    const way = wayOf(hunt('slowburn'));
    for (const [x, z] of thing.anvils) {
      expect(standing(x, z, thing.reach)).toBeGreaterThan(4);
      let near = Number.POSITIVE_INFINITY;
      for (let along = 0; along < way.length; along++) {
        const at = way.at(along);
        near = Math.min(near, Math.hypot(at.x - x, at.z - z));
      }
      expect(near).toBeLessThan(7);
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

it('never holds more than one kind of rule twice: each hunt has one that no other has', () => {
  const kinds = HUNTS.hunts.map(({ thing }) => thing.kind);
  expect(new Set(kinds).size).toBe(kinds.length);
});
