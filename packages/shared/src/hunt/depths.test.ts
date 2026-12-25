import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { lipAt } from '../deep.ts';
import { WalkMap } from '../walk.ts';
import { readHuntRequest } from './messages.ts';
import { HuntRun } from './run.ts';
import { depthMark, depthMetres, depthOut } from './things/depths.ts';

/** What Took the Sinker, the hunt of the Godsdeep, and its rule of its own. */

const hunt = HUNTS.hunts.find(({ id }) => id === 'sinker-taker');
if (hunt?.thing.kind !== 'depths') throw new Error('No such hunt');
const { thing } = hunt;
const { x: X, z: Z } = { x: hunt.way.corners[0]?.[0] ?? 0, z: hunt.way.corners[0]?.[1] ?? 0 };
const ROD = { control: 33, calm: 33, strength: 100_000 };

function visit(seed = 3): HuntRun {
  const secret = CONTENT.huntSecrets['sinker-taker'];
  if (!hunt || !secret) throw new Error('No secret');
  const { fight: moves } = CONTENT;
  return new HuntRun({ hunt, secret, rules: HUNTS, moves, seed, now: 0, players: 1, kg: 1700 });
}
const put = (run: HuntRun, id: string, more: object = {}): void =>
  run.put({ id, x: X + 8, z: Z, rod: ROD, casts: 9, ready: true, near: true, ...more });
const at = (mark: number): number => (mark + 0.5) / thing.marks.length;
function pass(run: HuntRun, seconds: number): void {
  for (const until = run.time + seconds; run.time < until && !run.isOver; )
    run.tick(run.time + 0.05);
}
/** The mark it lies at, as somebody with a line for each finds out. */
function found(run: HuntRun): number {
  for (let mark = 0; mark < thing.marks.length; mark++) {
    put(run, `finds ${mark}`);
    if (run.cast(`finds ${mark}`, run.time, at(mark))) return mark;
  }
  throw new Error('It is nowhere');
}

describe('What Took the Sinker', () => {
  it('is held only by a line let down to its mark', () => {
    for (let seed = 1; seed < 9; seed++) {
      const mark = found(visit(seed));
      const run = visit(seed);
      put(run, 'a');
      thing.marks.forEach((_, i) => {
        if (i === mark) return;
        expect(run.cast('a', run.time, at(i))).toBe(false);
        expect(run.refusal).toContain(i < mark ? 'deeper' : 'too deep');
        expect(run.thing.sight.taken).toContain(i);
      });
      expect(run.thing.sight.taken).not.toContain(mark);
      expect(run.cast('a', run.time, at(mark))).toBe(true);
    }
  });

  it('lies at another mark after a while, where nothing is ruled out yet', () => {
    const run = visit();
    let was = found(run);
    for (let i = 0; i < 6; i++) {
      const since = run.moodAt;
      while (run.mood === 'lies') pass(run, 0.05);
      expect(run.time - since).toBeCloseTo(thing.lies, 0);
      put(run, 'a');
      expect(run.cast('a', run.time, at(was))).toBe(false);
      while (run.mood === 'sinks') pass(run, 0.05);
      expect(run.thing.sight.taken).toEqual([]);
      const is = found(run);
      expect(is).not.toBe(was);
      was = is;
    }
  });

  it('is told of by whoever listens, once each time it lies down, and never where it is', () => {
    const run = visit();
    const mark = found(visit());
    put(run, 'a');
    run.work('a', run.time);
    run.work('a', run.time);
    expect(run.thing.sight.taken).toHaveLength(1);
    for (let i = 0; i < 9; i++) {
      put(run, `b${i}`);
      run.work(`b${i}`, run.time);
    }
    expect(run.thing.sight.taken).toHaveLength(thing.marks.length - 1);
    expect(run.thing.sight.taken).not.toContain(mark);
    put(run, 'far', { x: X + 30 });
    run.work('far', run.time);
    expect(run.player('far')?.worked).toBe(0);
  });

  it('pays whoever only listened, and more if it was landed', () => {
    const works = CONTENT.huntSecrets['sinker-taker']?.works ?? 0;
    const run = visit();
    for (let i = 0; i < works; i++) {
      put(run, 'a');
      run.work('a', run.time);
      pass(run, thing.lies + thing.sinks + 0.2);
    }
    expect(run.partOf('a')).toBe('gone');
    run.finish(true, run.time);
    expect(run.partOf('a')).toBe('helped');
  });

  it('gives each mark the same share of the gauge', () => {
    expect(thing.marks.map((_, i) => depthMark(thing, at(i)))).toEqual([0, 1, 2, 3, 4]);
    expect(depthMark(thing, Number.NaN)).toBe(0);
    expect(depthOut(thing, 100)).toBe(1);
    expect(depthMetres(thing, 1)).toBe(thing.marks.at(-1)?.metres);
    expect(depthMetres(thing, 0)).toBe(0);
  });

  it('reads how far a line is out from a page, and nothing that is none', () => {
    expect(readHuntRequest({ type: 'cast' })).toEqual({ type: 'cast' });
    expect(readHuntRequest({ type: 'cast', out: 0.5 })).toEqual({ type: 'cast', out: 0.5 });
    for (const out of [-1, 2, Number.NaN, '1', null]) {
      expect(readHuntRequest({ type: 'cast', out })).toBeUndefined();
    }
  });

  it('is in reach wherever a line can be let down over the edge of the hole', () => {
    const [map] = CONTENT.maps;
    if (!map) throw new Error('No sea');
    const walk = new WalkMap(map);
    let count = 0;
    for (let x = X - 14; x <= X + 14; x += 0.5) {
      for (let z = Z - 14; z <= Z + 14; z += 0.5) {
        if (!walk.fits(x, z) || !lipAt(CONTENT.godsdeep, x, z)) continue;
        const run = visit();
        put(run, 'a', { x, z });
        count++;
        found(run);
        expect(run.away(x, z), `${x}, ${z}`).toBeLessThanOrEqual((hunt.within ?? 0) + 1.2);
      }
    }
    expect(count).toBeGreaterThan(100);
  });
});
