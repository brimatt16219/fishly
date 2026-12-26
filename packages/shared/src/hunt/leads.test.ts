import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { WalkMap } from '../walk.ts';
import { HuntCalls } from './calls.ts';
import { HuntRun } from './run.ts';
import { turnsBehind, wantedAfter } from './things/leads.ts';
import { sideOf } from './things/sides.ts';
import { wayOf } from './way.ts';

const HUNT = HUNTS.hunts.find(({ id }) => id === 'one-outside');
if (HUNT?.thing.kind !== 'leads') throw new Error('Nobody is outside');
const { thing } = HUNT;
const [map] = CONTENT.maps;
if (!map) throw new Error('No sea');
const walk = new WalkMap(map);
const secret = CONTENT.huntSecrets['one-outside'];
if (!secret) throw new Error('No secret');
const ROD = { control: 60, calm: 60, strength: 100_000, heatproof: true };
const [first = 0] = thing.turns;

const visit = (): HuntRun =>
  new HuntRun({
    hunt: HUNT,
    secret,
    rules: HUNTS,
    moves: CONTENT.fight,
    seed: 3,
    now: 0,
    players: 1,
    kg: 1,
  });
const pass = (run: HuntRun, seconds: number): void => {
  const until = run.time + seconds;
  while (run.time < until && !run.isOver) run.tick(run.time + 0.05);
};
/** Puts somebody nine metres to its side: 0 is where the shore is, 1 where the sea is. */
const beside = (run: HuntRun, id: string, side: 0 | 1): void => {
  const at = run.at();
  const out = side === 0 ? -9 : 9;
  const x = at.x + Math.cos(at.heading) * out;
  const z = at.z - Math.sin(at.heading) * out;
  run.put({ id, x, z, rod: ROD, casts: 9, ready: true, near: true });
  expect(sideOf(at, x, z)).toBe(side);
};

describe('the One Outside', () => {
  it('is to be turned to the shore first, and to its other side at every point', () => {
    expect(wantedAfter(0)).toBe(0);
    expect(wantedAfter(1)).toBe(1);
    const behind = [0, 0.19, 0.2, 0.5, 0.9].map((share) => turnsBehind(thing, share));
    expect(behind).toEqual([0, 0, 1, 2, 4]);
    // The nearest shore lies on its left all along.
    const way = wayOf(HUNT);
    for (const along of [2, 20, 40]) expect(sideOf(way.at(along), 704, 857)).toBe(0);
  });

  it('comes along for whoever is on that side, and for nobody on the other', () => {
    const run = visit();
    beside(run, 'a', 1);
    run.cast('a', run.time);
    expect(run.thing.drain('a', 0.1)).toBe(1);
    beside(run, 'b', 0);
    run.cast('b', run.time);
    expect(run.thing.drain('b', 0.1)).toBeCloseTo(0.9);
    run.strength = 0.9;
    pass(run, 3);
    expect(run.along()).toBeGreaterThan(5);
    expect(Math.abs(run.along() - run.way.length * (1 - run.strength))).toBeLessThan(1);
  });

  it('takes the boat with the lamp for a line, for as long as it stays', () => {
    const run = visit();
    beside(run, 'a', 1);
    run.cast('a', run.time);
    run.work('a', run.time);
    expect(run.thing.sight.taken).toEqual([0, 1, 1, 0]);
    expect(run.thing.drain('a', 0.1)).toBeCloseTo(0.9);
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(1);
    run.drop('a');
    pass(run, thing.boat + 0.2);
    expect(run.thing.sight.taken[2]).toBe(0);
    // Without a line the boat alone leads nobody.
    run.work('a', run.time);
    expect(run.player('a')?.worked).toBe(2);
    expect(run.thing.drain('a', 0.1)).toBe(run.strength);
  });

  it('swings out again when nobody is there, but never behind the last point', () => {
    const run = visit();
    beside(run, 'a', 0);
    run.cast('a', run.time);
    expect(run.pull?.has('a')).toBe(true);
    run.strength = 1 - first - 0.05;
    pass(run, 0.1);
    // It has shaken the line off, which one would be holding from the wrong side and ever farther away.
    expect(run.pull?.has('a')).toBe(false);
    // It has passed the first point, and wants to go the other way now.
    expect(run.thing.sight.taken[3]).toBe(1);
    pass(run, thing.minds * 3 - 0.5);
    expect(run.mood).toBe('follows');
    pass(run, 1);
    expect(run.mood).toBe('strays');
    pass(run, 60);
    expect(run.strength).toBeCloseTo(1 - first);
  });

  it('is in when it has come all the way', () => {
    const run = visit();
    beside(run, 'a', 0);
    run.strength = 0;
    run.thing.tired(run.time);
    expect(run.won).toBe(true);
    expect(run.along()).toBeCloseTo(run.way.length);
  });

  it('has room for a boat all along its way', () => {
    const way = wayOf(HUNT);
    for (let along = 0; along <= way.length; along += 4) {
      const { x, z } = way.at(along);
      for (let a = 0; a < 12; a++) {
        const [dx, dz] = [Math.sin((a * Math.PI) / 6) * 12, Math.cos((a * Math.PI) / 6) * 12];
        expect(walk.waterAt(x + dx, z + dz), `${along}`).toBeDefined();
      }
    }
  });

  it('comes after the third full ring', () => {
    const calls = new HuntCalls(HUNTS, () => 'x');
    const full = () =>
      calls.sightings(0, ({ id }) => id, 0).find((one) => JSON.stringify(one).includes(HUNT.id));
    calls.deed('full-ring', 0);
    expect(full()).toMatchObject({ full: 0.33 });
    calls.deed('full-ring', 0);
    expect(full()).toMatchObject({ full: 0.67 });
  });
});
