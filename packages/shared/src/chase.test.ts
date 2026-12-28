import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { Chase, chaseWins, type Gate, gatesOf, HighWater, together, type Way } from './chase.ts';
import { type Along, LineTrack, readLineRequest } from './line.ts';

const RULES = CONTENT.lines.find((line) => line.chase);
if (!RULES?.chase) throw new Error('nothing comes after a raft');
const { legs, chase } = RULES;
const track = new LineTrack(RULES);

interface Went {
  end: 'first' | 'passed' | undefined;
  time: number;
}

/** A raft all the way down, whose riders lean at each stone as they are told, and are heard `late` seconds after. */
function down(
  seed: number,
  lean: (gate: Gate, nth: number) => Way | undefined,
  { late = 0, still = 0, tick = 0.2 } = {},
): Went {
  const one = new Chase(track, chase, seed);
  const riders = ['a'];
  let at: Along = { leg: track.indexOf(chase.from.leg), s: chase.from.s };
  let nth = 0;
  const waits: { due: number; way: Way; time: number }[] = [];
  const asked = new Set<string>();
  for (let i = 0; i < 1000; i++) {
    // They lean a second and a half before each stone.
    for (const gate of gatesOf(track, chase, seed, at.leg)) {
      const key = `${at.leg} ${gate.s}`;
      if (asked.has(key) || one.time < still || gate.s - at.s > chase.speed * 1.5) continue;
      asked.add(key);
      const way = lean(gate, nth++);
      if (way !== undefined) waits.push({ due: one.time + late, way, time: one.time });
    }
    while (waits[0] && waits[0].due <= one.time) {
      const said = waits.shift();
      if (said) one.lean('a', said.way, said.time);
    }
    const from = at;
    let s = at.s + chase.speed * tick;
    let { leg } = at;
    if (s >= track.long(leg)) {
      s -= track.long(leg);
      leg = track.after(leg, one.wayAt(one.time, riders) > 0 ? 1 : 0) ?? leg;
    }
    at = { leg, s };
    const end = one.step(from, at, tick, riders);
    if (end) return { end, time: one.time };
  }
  return { end: undefined, time: one.time };
}

const seeds = Array.from({ length: 200 }, (_, i) => i * 7919 + 3);
const firsts = (run: (seed: number) => Went): number =>
  seeds.filter((seed) => run(seed).end === 'first').length / seeds.length;
const other = (side: -1 | 1): Way => (side === 1 ? -1 : 1);

describe('the old pike', () => {
  it('is left behind by whoever goes with the small fish', () => {
    expect(firsts((seed) => down(seed, ({ side }) => side))).toBe(1);
    const { time } = down(3, ({ side }) => side);
    expect(time).toBeGreaterThan(45);
    expect(time).toBeLessThan(75);
  });

  it('forgives some of it, and not most', () => {
    const wrong = (every: number) => (seed: number) =>
      down(seed, ({ side }, nth) => (nth % every === every - 1 ? other(side) : side));
    expect(firsts(wrong(6))).toBeGreaterThan(0.95);
    expect(firsts(wrong(4))).toBeGreaterThan(0.5);
    expect(firsts(wrong(2))).toBe(0);
  });

  it('passes whoever does nothing, or always leans one way', () => {
    expect(firsts((seed) => down(seed, () => undefined))).toBe(0);
    expect(firsts((seed) => down(seed, () => 1))).toBeLessThan(0.02);
    // They have seen something of him by then.
    expect(down(3, () => undefined).time).toBeGreaterThan(14);
  });

  it('takes nothing from a page whose words come late, or that stood still as it began', () => {
    for (const late of [0.15, 0.4, 0.9]) {
      expect(firsts((seed) => down(seed, ({ side }) => side, { late }))).toBe(1);
    }
    expect(firsts((seed) => down(seed, ({ side }) => side, { still: 3 }))).toBe(1);
    // After three seconds of standing still, two and a half are left before anything counts.
    const from = track.indexOf(chase.from.leg);
    for (const seed of seeds.slice(0, 20)) {
      const [first, ...others] = gatesOf(track, chase, seed, from);
      expect(others).toHaveLength(0);
      expect(((first?.s ?? 0) - chase.from.s) / chase.speed).toBeGreaterThan(5.5);
    }
  });

  it('ends the same however often the clock of a room ticks', () => {
    for (const seed of seeds.slice(0, 30)) {
      const all = ({ side }: Gate): Way => side;
      const none = ({ side }: Gate): Way => other(side);
      for (const how of [all, none]) {
        expect(down(seed, how, { tick: 0.1 }).end).toBe(down(seed, how, { tick: 0.25 }).end);
      }
    }
  });

  it('believes a page only a second back, and never about what is to come', () => {
    const one = new Chase(track, chase, 1);
    const leg = track.indexOf(chase.from.leg);
    one.step({ leg, s: 1 }, { leg, s: 10.2 }, 2, ['a']);
    one.lean('a', 1, -50);
    expect(one.wayAt(0.9, ['a'])).toBe(0);
    expect(one.wayAt(1.1, ['a'])).toBe(1);
    one.lean('a', -1, 500);
    expect(one.now(['a']).way).toBe(-1);
    // Whoever is not on it any more leans on nothing.
    expect(one.now(['b']).way).toBe(0);
  });

  it('has a raft lean as most of its riders do', () => {
    expect(together([1, 1, -1])).toBe(1);
    expect(together([1, -1])).toBe(0);
    expect(together([0, 0, -1])).toBe(-1);
    expect(together([])).toBe(0);
  });

  it('lays the quick water on both sides, never three times running on one', () => {
    for (const seed of seeds.slice(0, 50)) {
      for (const { id } of legs) {
        const sides = gatesOf(track, chase, seed, track.indexOf(id)).map(({ side }) =>
          side === 1 ? 'r' : 'l',
        );
        expect(sides.join('')).not.toMatch(/rrr|lll/);
      }
    }
  });
});

describe('the river', () => {
  it('is high while it rains and some hours after', () => {
    const water = new HighWater();
    expect(water.tick(chase, 10, 'clear')).toBe(false);
    expect(water.tick(chase, 22, 'rain')).toBe(true);
    expect(water.tick(chase, 23, 'clear')).toBe(true);
    expect(water.tick(chase, 2, 'fog')).toBe(true);
    expect(water.tick(chase, 5, 'clear')).toBe(false);
  });

  it('knows a record, and what a page may ask', () => {
    expect(chaseWins([{ quest: 'old-pike', count: 4 }])).toBe(4);
    expect(chaseWins(undefined)).toBe(0);
    const steer = { type: 'steer', way: -1, time: 3 };
    expect(readLineRequest(steer)).toEqual(steer);
    expect(readLineRequest({ ...steer, way: 2 })).toBeUndefined();
    for (const time of [Number.NaN, '3', undefined]) {
      expect(readLineRequest({ ...steer, time })).toBeUndefined();
    }
    const board = { type: 'board', line: 'long-way-down', quiet: true };
    expect(readLineRequest(board)).toEqual(board);
    expect(readLineRequest({ ...board, quiet: 1 })).toEqual({ type: 'board', line: board.line });
  });
});
