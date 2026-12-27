import { BOATS, OVERLOCK_RULES as RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { Lock, lockMouthAt, lockPose, outOfLock, tubHigh, underTub } from './lock.ts';

const boat = BOATS[0] ?? { length: 5 };
const turned = { ...outOfLock(RULES, boat, 0), facing: Math.PI };
const WHOLE = RULES.draws + RULES.lifts;

describe('the lift of the Overlock', () => {
  it('takes any boat that comes in bow first, and none that lies across it', () => {
    for (const one of BOATS) {
      const { foot } = RULES;
      const at = { x: foot.x, z: foot.z + one.length / 2, facing: Math.PI };
      expect(lockMouthAt(RULES, one, at), one.name).toBe(0);
      expect(lockMouthAt(RULES, one, { ...at, facing: 0 }), one.name).toBeUndefined();
      expect(lockMouthAt(RULES, one, { ...at, facing: Math.PI / 2 }), one.name).toBeUndefined();
      // Whatever comes out does not go straight back in.
      for (const level of [0, 1] as const) {
        const out = outOfLock(RULES, one, level);
        expect(lockMouthAt(RULES, one, out), one.name).toBeUndefined();
        expect(underTub(RULES, one, out), one.name).toBe(false);
      }
    }
  });

  it('knows a boat on the lake that has gone on to the end of the notch', () => {
    const { top } = RULES;
    for (const one of BOATS) {
      for (const past of [-2, 0, 2.5, 5]) {
        const at = { x: top.x + 1, z: top.z + past - one.length / 2, facing: 0 };
        expect(lockMouthAt(RULES, one, at), `${one.name} ${past}`).toBe(1);
      }
    }
  });

  it('draws a boat in, lifts it, and lets it down again', () => {
    const up = { kind: 'up' as const, from: turned };
    expect(lockPose(RULES, boat, up, 0)).toMatchObject({ high: 0, done: false });
    const drawn = lockPose(RULES, boat, up, RULES.draws);
    expect(drawn.at.x).toBeCloseTo(RULES.tub.x);
    expect(drawn.at.z).toBeCloseTo(RULES.tub.z);
    expect(drawn.high).toBe(0);
    expect(lockPose(RULES, boat, up, WHOLE)).toMatchObject({ high: RULES.high, done: true });
    const down = { kind: 'down' as const, from: turned };
    expect(lockPose(RULES, boat, down, 0).high).toBe(RULES.high);
    const end = lockPose(RULES, boat, down, WHOLE);
    expect(end.high).toBe(0);
    expect(end.at.z).toBeCloseTo(outOfLock(RULES, boat, 0).z);
  });

  it('takes one at a time, comes when it is called, and goes down by itself', () => {
    const lock = new Lock(RULES);
    expect(lock.asks('a', 0, turned, 0)).toBe('taken');
    expect(lock.owner).toBe('a');
    expect(lock.asks('b', 0, turned, 2)).toBe('busy');
    expect(lock.asks('b', 1, turned, 2)).toBe('busy');
    expect(lock.tick(WHOLE - 0.1)).toBe(false);
    expect(lock.tick(WHOLE)).toBe(true);
    expect(lock).toMatchObject({ level: 1, ride: undefined });
    // B still waits below: it comes for them.
    expect(lock.asks('b', 0, turned, 18)).toBe('comes');
    expect(lock.asks('b', 0, turned, 20)).toBe('comes');
    expect(lock.asks('a', 1, turned, 20)).toBe('busy');
    expect(lock.tick(18 + RULES.comes)).toBe(true);
    expect(lock.asks('b', 0, turned, 30)).toBe('taken');
    lock.tick(30 + WHOLE);
    const rested = 30 + WHOLE + RULES.rests;
    expect(lock.tick(rested - 0.1)).toBe(false);
    expect(lock.tick(rested)).toBe(true);
    expect(lock.ride).toMatchObject({ kind: 'comes', to: 0 });
    lock.tick(rested + RULES.comes);
    expect(lock.level).toBe(0);
    expect(lock.tick(500)).toBe(false);
  });

  it('hangs on every page as high as the boat in it', () => {
    const lock = new Lock(RULES);
    lock.asks('a', 0, turned, 0);
    for (let now = 0; now < WHOLE; now += 0.5) {
      const { high } = lockPose(RULES, boat, { kind: 'up', from: turned }, now);
      expect(tubHigh(RULES, lock.view(now))).toBeCloseTo(high);
    }
  });
});
