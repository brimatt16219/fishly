import { LAMP_ROUND, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  burning,
  burns,
  flameSeconds,
  isQuick,
  type LampRun,
  lampLit,
  lampsOf,
  readLampRecord,
  readLampRequest,
  startRound,
  townLit,
  writeLampRecord,
} from './lampRound.ts';
import { WalkMap } from './walk.ts';

const rules = LAMP_ROUND;
const NINE = rules.lamps.length;
const lit = (run: LampRun | undefined, lamp: number, now: number) => {
  const next = lampLit(rules, run, lamp, now, 'clear');
  if ('problem' in next) throw new Error(next.problem);
  return next;
};

describe('the lamplighter’s round', () => {
  it('goes on while each lamp is reached before the flame is out, and is whole with all nine', () => {
    let run = startRound(rules, 100, 'clear');
    let now = 100;
    for (let i = 0; i < NINE; i++) {
      now += rules.flame - 1;
      const next = lit(run, i, now);
      expect(next.whole).toBe(i === NINE - 1);
      expect(next.run.until).toBe(now + rules.flame);
      run = next.run;
    }
    expect(run.lit).toHaveLength(NINE);
    expect(run.from).toBe(100);
  });

  it('counts a lamp once, and none once the flame is out', () => {
    const { run } = lit(startRound(rules, 0, 'clear'), 4, 5);
    expect(lampLit(rules, run, 4, 6, 'clear')).toEqual({ problem: 'lit' });
    expect(lampLit(rules, run, 5, 5 + rules.flame, 'clear')).toEqual({ problem: 'out' });
    expect(lampLit(rules, undefined, 5, 6, 'clear')).toEqual({ problem: 'out' });
    expect(lampLit(rules, run, 40, 6, 'clear')).toEqual({ problem: 'unknown' });
  });

  it('asks for none of the lamp that nobody counts', () => {
    let run = startRound(rules, 0, 'clear');
    run = lit(run, NINE, 1).run;
    for (let i = 0; i < NINE - 1; i++) run = lit(run, i, 1).run;
    const last = lit(run, NINE - 1, 1);
    expect(last.whole).toBe(true);
    expect(last.run.lit).toContain(NINE);
  });

  it('is harder in the wet', () => {
    expect(flameSeconds(rules, 'storm')).toBe(rules.wetFlame);
    expect(flameSeconds(rules, 'fog')).toBe(rules.flame);
  });

  it('lights the town only while all nine burn at once', () => {
    const until = new Map(rules.lamps.map((_, i) => [i, 100 + i]));
    const all = burning(until, 99);
    expect(townLit(rules, all)).toBe(true);
    const later = burning(until, 100);
    expect(burns(later, 0)).toBe(false);
    expect(burns(later, 1)).toBe(true);
    expect(townLit(rules, later)).toBe(false);
  });

  it('is asked for in one form only, and kept in one', () => {
    expect(readLampRequest({ type: 'take', more: 1 })).toEqual({ type: 'take' });
    expect(readLampRequest({ type: 'light', lamp: 3 })).toEqual({ type: 'light', lamp: 3 });
    for (const bad of [
      null,
      'take',
      { type: 'light' },
      { type: 'light', lamp: -1 },
      { type: 'x' },
    ]) {
      expect(readLampRequest(bad)).toBeUndefined();
    }
    const record = { rounds: 4, best: 71_250, paidAt: 1_790_000_000_000 };
    expect(readLampRecord({ count: 4, found: writeLampRecord(record) })).toEqual(record);
    expect(readLampRecord(undefined)).toEqual({ rounds: 0 });
    expect(readLampRecord({ count: 1, found: ['x'] })).toEqual({ rounds: 1 });
    expect(isQuick(rules, rules.swift * 1000)).toBe(true);
    expect(isQuick(rules, undefined)).toBe(false);
  });
});

describe('the old lamps on the island', () => {
  const sea = new WalkMap(SEA_MAP);
  const { walkSpeed } = CONTENT.world;
  const near = ({ x, z, reach }: { x: number; z: number; reach: number }) => {
    const spot = Array.from({ length: 48 }, (_, i) => {
      const [turn, out] = [i * 0.9, reach * (0.55 + 0.4 * ((i % 8) / 8))];
      return { x: x + Math.sin(turn) * out, z: z + Math.cos(turn) * out };
    }).find((one) => sea.fits(one.x, one.z));
    if (!spot) throw new Error(`Nobody can stand by ${x}, ${z}`);
    return spot;
  };
  const metres = (from: { x: number; z: number }, to: { x: number; z: number }): number => {
    const way = sea.route(from, to, 0.5, 120);
    if (!way) throw new Error('No way');
    return [from, ...way].reduce((sum, at, i, all) => {
      const before = all[i - 1];
      return before ? sum + Math.hypot(at.x - before.x, at.z - before.z) : sum;
    }, 0);
  };
  const spots = [rules.start, ...rules.lamps].map(near);
  const legs = rules.lamps.map((_, i) =>
    metres(spots[i] as { x: number; z: number }, spots[i + 1] as { x: number; z: number }),
  );

  it('can be reached one after another even in the rain, by somebody who looks about', () => {
    for (const [i, leg] of legs.entries()) {
      expect(leg / walkSpeed, rules.lamps[i]?.id).toBeLessThan(rules.wetFlame * 0.8);
      expect((leg / walkSpeed) * 1.8, rules.lamps[i]?.id).toBeLessThan(rules.flame);
    }
  });

  it('make a quick round for whoever never stops, and only for them', () => {
    const straight = legs.reduce((sum, leg) => sum + leg, 0) / walkSpeed;
    expect(rules.swift).toBeGreaterThan(straight * 1.08);
    expect(rules.swift).toBeLessThan(straight * 1.35);
  });

  it('have the one that nobody counts within reach too', () => {
    expect(metres(spots[0] as { x: number; z: number }, near(rules.tenth))).toBeGreaterThan(20);
    expect(lampsOf(rules)).toHaveLength(NINE + 1);
  });
});
