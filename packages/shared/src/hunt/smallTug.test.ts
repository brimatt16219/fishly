import { HUNTS } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { nibbleAt, nibblesOf } from '../nibbles.ts';
import { WalkMap } from '../walk.ts';
import { HuntRun } from './run.ts';
import { hauledFor } from './things/nibble.ts';

/** The Small Tug, the hunt of the Dangles, and its rule of its own. */

const hunt = HUNTS.hunts.find(({ id }) => id === 'small-tug');
if (hunt?.thing.kind !== 'nibbles') throw new Error('No such hunt');
const { thing } = hunt;
const { corners } = hunt.way;
const X = corners.reduce((sum, [x]) => sum + x, 0) / corners.length;
const Z = corners.reduce((sum, [, z]) => sum + z, 0) / corners.length;
const ROD = { control: 33, calm: 33, strength: 100_000 };

function visit(seed = 3): HuntRun {
  const secret = CONTENT.huntSecrets['small-tug'];
  if (!hunt || !secret) throw new Error('No secret');
  const { fight: moves } = CONTENT;
  return new HuntRun({ hunt, secret, rules: HUNTS, moves, seed, now: 0, players: 1, kg: 1800 });
}
const put = (run: HuntRun, id: string, more: object = {}): void =>
  run.put({ id, x: X, z: Z, rod: ROD, casts: 9, ready: true, near: true, ...more });
const pass = (run: HuntRun, seconds: number): void => {
  for (const until = run.time + seconds; run.time < until && !run.isOver; )
    run.tick(run.time + 0.05);
};
const until = (run: HuntRun, mood: string): void => {
  for (let i = 0; i < 2000 && run.mood !== mood; i++) pass(run, 0.05);
  expect(run.mood).toBe(mood);
};

describe('something shy at a bait', () => {
  it('twitches a few times and then bites, by its seed alone', () => {
    const counts = new Set<number>();
    for (let seed = 1; seed < 200; seed++) {
      const nibbles = nibblesOf(thing, seed);
      expect(nibblesOf(thing, seed)).toEqual(nibbles);
      const all = [0, ...nibbles.twitches, nibbles.bite];
      counts.add(nibbles.twitches.length);
      for (let i = 1; i < all.length; i++) {
        const gap = (all[i] ?? 0) - (all[i - 1] ?? 0);
        expect(gap).toBeGreaterThanOrEqual(thing.gap[0]);
        expect(gap).toBeLessThanOrEqual(thing.gap[1]);
      }
      expect(nibbles.over - nibbles.bite).toBeCloseTo(thing.bite, 9);
    }
    expect([...counts].sort()).toEqual([2, 3, 4]);
  });

  it('is told apart at every moment', () => {
    const nibbles = nibblesOf(thing, 5);
    const [first = 0] = nibbles.twitches;
    expect(nibbleAt(nibbles, thing, 0)).toBe('waits');
    expect(nibbleAt(nibbles, thing, first + 0.1)).toBe('twitches');
    expect(nibbleAt(nibbles, thing, first + thing.twitch + 0.1)).toBe('waits');
    expect(nibbleAt(nibbles, thing, nibbles.bite + 0.1)).toBe('bites');
    expect(nibbleAt(nibbles, thing, nibbles.over)).toBe('gone');
  });
});

describe('the Small Tug', () => {
  it('takes a line only after somebody pulled at its bite', () => {
    const run = visit();
    put(run, 'a');
    pass(run, 1);
    expect(run.cast('a', run.time)).toBe(false);
    expect(run.refusal).toContain('bite');
    until(run, 'bites');
    expect(run.cast('a', run.time)).toBe(false);
    run.work('a', run.time);
    expect(run.mood).toBe('hauls');
    expect(run.cast('a', run.time)).toBe(true);
  });

  it('leaves whoever pulls at a twitch to the others, until it is at another line', () => {
    const run = visit();
    put(run, 'a');
    put(run, 'b');
    pass(run, 1);
    run.work('a', run.time);
    expect(run.mood).toBe('nibbles');
    expect(run.player('a')?.worked).toBe(0);
    until(run, 'bites');
    run.work('a', run.time);
    expect(run.mood).toBe('bites');
    run.work('b', run.time);
    expect(run.mood).toBe('hauls');
    until(run, 'slips');
    until(run, 'bites');
    run.work('a', run.time);
    expect(run.mood).toBe('hauls');
  });

  it('is held for longer the more of them pulled, up to a most', () => {
    expect(hauledFor(thing, 1)).toBe(thing.holds);
    expect(hauledFor(thing, 3)).toBe(thing.holds + 2 * thing.eachMore);
    expect(hauledFor(thing, 20)).toBe(thing.most);
    const run = visit();
    for (const id of ['a', 'b', 'c']) put(run, id);
    until(run, 'bites');
    for (const id of ['a', 'b', 'c']) run.work(id, run.time);
    const since = run.moodAt;
    until(run, 'slips');
    expect(run.time - since).toBeCloseTo(hauledFor(thing, 3), 0);
  });

  it('goes from line to line, and tells of a twitch only as it comes', () => {
    const run = visit();
    let was = -1;
    for (let i = 0; i < 6; i++) {
      until(run, 'nibbles');
      const [line = 0] = run.thing.sight.taken;
      expect(line).not.toBe(was);
      const [x = 0, z = 0] = corners[line] ?? [];
      expect(Math.hypot(run.at().x - x, run.at().z - z)).toBeLessThan(0.01);
      expect(run.thing.sight.count).toBe(0);
      was = line;
      until(run, 'bites');
      expect(run.thing.sight.count).toBeGreaterThanOrEqual(thing.twitches[0]);
      until(run, 'slips');
    }
  });

  it('pays whoever has no rod for it and pulls at the bite often enough', () => {
    const run = visit();
    put(run, 'a', { rod: { ...ROD, strength: 10 } });
    const works = CONTENT.huntSecrets['small-tug']?.works ?? 0;
    for (let i = 0; i < works; i++) {
      until(run, 'bites');
      run.work('a', run.time);
      expect(run.cast('a', run.time)).toBe(false);
      until(run, 'slips');
    }
    run.finish(false, run.time);
    expect(run.partOf('a')).toBe('gone');
  });

  it('has every line in reach from the end of the jetty, where one can stand', () => {
    const sea = new WalkMap(SEA_MAP);
    const stands = Array.from({ length: 900 }, (_, i) => ({
      x: X + ((i % 30) - 15) * 0.4,
      z: Z + (Math.floor(i / 30) - 15) * 0.4,
    })).filter(({ x, z }) => sea.fits(x, z));
    const within = hunt.within ?? 0;
    const all = stands.filter((spot) =>
      corners.every(([x, z]) => Math.hypot(x - spot.x, z - spot.z) <= within),
    );
    expect(all.length).toBeGreaterThan(5);
  });
});
