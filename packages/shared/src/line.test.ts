import { LINES, LONG_WAY_DOWN, NINEPENNY_LINE } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  type Along,
  carOf,
  carThen,
  type LineRun,
  LineTrack,
  pullBrake,
  readLineRequest,
  startRun,
  stepRun,
} from './line.ts';

const TICK = 0.2;
const mine = new LineTrack(NINEPENNY_LINE);
const river = new LineTrack(LONG_WAY_DOWN);

/** Rides to the end, and says how long that took and where it came through. */
function ride(track: LineTrack, lean: 0 | 1, change?: (run: LineRun, now: number) => void) {
  const run = startRun(track.rules, 0, 0);
  run.lean = lean;
  const legs = [0];
  for (let now = 0; now < 1200; now += TICK) {
    change?.(run, now);
    const step = stepRun(track, run, [run], now, TICK, false);
    if (step.turned) legs.push(run.leg);
    if (step.arrived) return { seconds: now, legs: legs.map((leg) => track.leg(leg)?.id), run };
  }
  throw new Error('it never arrived');
}

describe.each(LINES)('$name', (rules) => {
  const track = new LineTrack(rules);

  it('comes to its end in a few minutes, whichever way they lean', () => {
    for (const lean of [0, 1] as const) {
      const { seconds } = ride(track, lean);
      // The cart of the Points is a short way from cave to cave, and no outing.
      expect(seconds).toBeGreaterThan(rules.id === 'glow-cart' ? 30 : 90);
      expect(seconds).toBeLessThan(330);
    }
  });

  it('goes on without a jump from corner to corner', () => {
    rules.legs.forEach(({ id }, leg) => {
      let last = track.at({ leg, s: 0 });
      for (let s = 0.25; s < track.long(leg); s += 0.25) {
        const now = track.at({ leg, s });
        expect(Math.hypot(now.x - last.x, now.z - last.z)).toBeLessThan(0.3);
        const by = now.facing - last.facing;
        const turn = Math.abs(Math.atan2(Math.sin(by), Math.cos(by)));
        expect(turn, `${id} at ${s}`).toBeLessThan(0.25);
        last = now;
      }
    });
  });

  it('hangs its hooks where a car goes by them', () => {
    for (const hook of rules.hooks) {
      const { s, side } = track.beside(track.indexOf(hook.leg), hook.x, hook.z);
      expect(Math.abs(s - hook.at), hook.id).toBeLessThan(0.8);
      expect(Math.abs(side), hook.id).toBeGreaterThan(1.1);
      expect(Math.abs(side), hook.id).toBeLessThan(2.6);
    }
  });
});

describe('a line', () => {
  it('goes by how they lean, and there are only two ways', () => {
    expect(ride(river, 0).legs.join(' ')).toBe(
      'spring trickle to-reeds reeds broad to-dark dark mouth out',
    );
    expect(ride(river, 1).legs.join(' ')).toBe(
      'spring trickle to-chatter chatter broad to-meadow meadow mouth out',
    );
    const trickle = river.indexOf('trickle');
    expect(river.forkBy({ leg: trickle, s: 2 })).toBeUndefined();
    expect(river.forkBy({ leg: trickle, s: river.long(trickle) - 3 })).toEqual([
      'the Reeds',
      'the Chatter',
    ]);
  });

  it('waits for others, and holds still for a fish', () => {
    const run = startRun(mine.rules, 0, 100);
    stepRun(mine, run, [run], 105, TICK, false);
    expect(run).toMatchObject({ s: 0, stop: 'waits' });
    expect(carOf(run, 105)).toMatchObject({ stop: 'waits', left: 4 });
    stepRun(mine, run, [run], 110, TICK, false);
    expect(run.s).toBeCloseTo(0.32);
    stepRun(mine, run, [run], 110.2, TICK, true);
    expect(run).toMatchObject({ stop: 'fish' });
    expect(run.s).toBeCloseTo(0.32);
  });

  it('is braked for a minute at most, and not again at once', () => {
    let pulled = 0;
    const plain = ride(mine, 0).seconds;
    const braked = ride(mine, 0, (run, now) => {
      if (pullBrake(mine.rules, run, now)) pulled++;
    }).seconds;
    expect(pulled).toBeGreaterThan(3);
    // Whoever only brakes still comes home, at ten seconds of going to a minute of standing.
    expect(braked).toBeLessThan((plain * 70) / 10 + 90);
  });

  it('has no brake on a raft', () => {
    const run = startRun(river.rules, 0, 0);
    delete run.leaves;
    expect(pullBrake(river.rules, run, 50)).toBe(false);
  });

  it('keeps behind the one ahead, into the next leg too', () => {
    const ahead: LineRun = { car: 0, leg: 2, s: 1, lean: 0 };
    const run: LineRun = { car: 1, leg: 1, s: 0, lean: 0 };
    for (let now = 0; now < 90; now += TICK) stepRun(mine, run, [ahead, run], now, TICK, false);
    expect(run.stop).toBe('behind');
    expect(mine.gapTo(run, ahead)).toBeGreaterThan(mine.rules.gap - 0.4);
    ahead.s = 9;
    stepRun(mine, run, [ahead, run], 100, TICK, false);
    expect(run.stop).toBeUndefined();
  });

  it('never has two on one spot wait for each other', () => {
    const a: LineRun = { car: 0, leg: 1, s: 5, lean: 0 };
    const b: LineRun = { car: 1, leg: 1, s: 5, lean: 0 };
    stepRun(mine, a, [a, b], 0, TICK, false);
    expect(a.stop).toBeUndefined();
  });

  it('lies on a page where the room has it, over the end of a leg too', () => {
    const run: LineRun = { car: 0, leg: 1, s: 35, lean: 0 };
    const told = carOf(run, 0);
    for (let i = 1; i <= 50; i++) stepRun(mine, run, [run], i * TICK, TICK, false);
    const there = carThen(mine, told, 10);
    expect(there.leg).toBe(run.leg);
    expect(there.s).toBeCloseTo(run.s, 1);
  });

  it('carries a line round the bends, as far to the side as it was', () => {
    const leg = river.indexOf('meadow');
    const from: Along = { leg, s: 10 };
    const at = river.at(from);
    const x = at.x + Math.cos(at.facing) * 3;
    const z = at.z - Math.sin(at.facing) * 3;
    const was = river.beside(leg, x, z).side;
    for (let s = 12; s < 50; s += 2) {
      const there = river.carried(from, { leg, s }, x, z);
      const { side } = river.beside(leg, there.x, there.z);
      expect(Math.abs(side)).toBeCloseTo(3, 0);
      expect(Math.sign(side)).toBe(Math.sign(was));
    }
  });

  it('reads what a page asks, and nothing else', () => {
    const board = { type: 'board', line: 'long-way-down' };
    expect(readLineRequest({ ...board, x: 1 })).toEqual(board);
    expect(readLineRequest({ type: 'lean', to: 1 })).toEqual({ type: 'lean', to: 1 });
    const bad = [null, 'off', { type: 'board', line: 'x' }, { type: 'lean', to: 2 }];
    for (const one of [...bad, { type: 'brake' }]) expect(readLineRequest(one)).toBeUndefined();
  });
});
