import { BOATS, type Boat, PLAYTEST, type PoolStrength } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { oneTurn, type Sailing } from '../sail.ts';
import { flowAt, goesDown, ownSpeed, ringAt, swirled, Whirlpool, wayOut } from './whirl.ts';

const RULES = PLAYTEST.whirl;
const STRENGTHS = Object.entries(RULES.strengths) as [
  PoolStrength,
  (typeof RULES.strengths)[PoolStrength],
][];
const MID = { x: 0, z: 0 };
const FRAME = 1 / 30;
const [ROWBOAT] = BOATS as [Boat, ...Boat[]];

/**
 * Sails straight at the middle from the outer ring. So many seconds after the
 * water begins to draw in, the helm is put over for the way out. Gives whether
 * the boat got out.
 */
function turnsAfter(strength: PoolStrength, boat: Boat, after: number): boolean {
  const pool = RULES.strengths[strength];
  let at: Sailing = { x: pool.curl, z: 0, facing: -Math.PI / 2, vx: -boat.speed, vz: 0, spin: 0 };
  let drawn: number | undefined;
  for (let t = 0; t < 120; t += FRAME) {
    const far = Math.hypot(at.x, at.z);
    if (far < pool.black) return false;
    if (far < pool.pull) drawn ??= t;
    if (drawn !== undefined && far > pool.pull) return true;
    const isTurning = drawn !== undefined && t - drawn >= after;
    const off = oneTurn(wayOut(at, MID) - at.facing);
    const turn = isTurning ? Math.max(-1, Math.min(1, -off * 3)) : 0;
    at = swirled(RULES, pool, MID, boat, at, { ahead: 1, turn }, FRAME);
  }
  return false;
}

describe('the water of a whirlpool', () => {
  it('never draws in faster than a boat sails out, but in the black ring', () => {
    for (const [name, pool] of STRENGTHS) {
      for (const boat of BOATS) {
        for (let far = pool.black + 0.1; far < pool.curl; far += 0.5) {
          const { inward } = flowAt(RULES, pool, boat, far, 0);
          expect(inward, `${name} ${boat.id} at ${far}`).toBeLessThan(
            ownSpeed(RULES, pool, boat, far) * 0.95,
          );
        }
        const { inward } = flowAt(RULES, pool, boat, pool.black - 0.5, 0);
        expect(inward).toBeGreaterThan(ownSpeed(RULES, pool, boat, pool.black));
      }
    }
  });

  it('lets any boat go that turns within 4, 3 or 2 seconds of being drawn in', () => {
    const seconds: Record<PoolStrength, number> = { gentle: 4, fair: 3, wild: 2 };
    for (const [name] of STRENGTHS) {
      for (const boat of BOATS) {
        expect(turnsAfter(name, boat, seconds[name]), `${name} ${boat.id}`).toBe(true);
        expect(turnsAfter(name, boat, 60), `${name} ${boat.id}`).toBe(false);
      }
    }
  });

  it('only carries a boat round that is left adrift in the outer ring', () => {
    for (const [, pool] of STRENGTHS) {
      let at: Sailing = { x: (pool.curl + pool.pull) / 2, z: 0, facing: 0, vx: 0, vz: 0, spin: 0 };
      let round = 0;
      for (let t = 0; t < 180; t += FRAME) {
        const next = swirled(RULES, pool, MID, ROWBOAT, at, { ahead: 0, turn: 0 }, FRAME);
        round += Math.hypot(next.x - at.x, next.z - at.z);
        at = next;
        expect(Math.hypot(at.x, at.z)).toBeGreaterThan(pool.pull);
      }
      expect(round).toBeGreaterThan(100);
    }
  });

  it('is told by its rings from far off', () => {
    const { fair } = RULES.strengths;
    const rings = [400, 120, 80, 50, 30, 5].map((far) => ringAt(RULES, fair, far));
    expect(rings).toEqual(['none', 'heard', 'near', 'curl', 'pull', 'black']);
  });

  it('takes a boat down from where it was, without a jump, to the middle', () => {
    const from = { x: 6, z: -7, facing: 2 };
    const start = goesDown(RULES, from, MID, 0);
    expect(Math.hypot(start.x - from.x, start.z - from.z)).toBeLessThan(0.01);
    expect(start.depth).toBe(0);
    const end = goesDown(RULES, from, MID, RULES.sinks);
    expect(Math.hypot(end.x, end.z)).toBeLessThan(0.01);
    expect(end.depth).toBeGreaterThan(3);
  });
});

describe('a whirlpool that wanders', () => {
  const home = { x: 0, z: 0 };
  const { fair } = RULES.strengths;
  const pool = (seed = 1, landings: { x: number; z: number }[] = []) =>
    new Whirlpool(RULES, fair, home, landings, seed, 0);

  it('keeps clear of boats that lie at anchor and of landings', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const landing = { x: -(fair.curl + RULES.landing + 15), z: 0 };
      const water = pool(seed, [landing]);
      const anchored = [
        { x: 80, z: 0, facing: 0 },
        { x: -10, z: 85, facing: 0 },
      ];
      anchored.forEach((at, i) => {
        water.join(`b${i}`, ROWBOAT, at, 0);
      });
      for (let t = 0; t < 1200; t += 0.25) {
        water.tick(t);
        // They are at the keyboard, fishing.
        for (const i of [0, 1]) water.heard(`b${i}`, 0, t);
        const mid = water.course.at(t) ?? home;
        for (const at of anchored) {
          expect(Math.hypot(mid.x - at.x, mid.z - at.z)).toBeGreaterThan(fair.curl);
        }
        expect(Math.hypot(mid.x - landing.x, mid.z)).toBeGreaterThan(fair.curl + RULES.landing / 2);
      }
      expect(water.freed).toEqual([]);
    }
  });

  /** A page that sails in as far as `far` and is then adrift. It speaks ten times a second. */
  const sailsIn = (water: Whirlpool, far: number, idle: (t: number) => number) => {
    const events: string[] = [];
    let now: Sailing = { ...outside };
    water.join('b', ROWBOAT, now, 0);
    for (let t = 0; t < 60 && !events.includes('out'); t += 0.1) {
      for (const event of water.tick(t)) events.push(event.type);
      const mid = water.course.at(t) ?? home;
      const away = Math.hypot(now.x - mid.x, now.z - mid.z);
      const turn = Math.max(
        -1,
        Math.min(1, 3 * oneTurn(wayOut(now, mid) + Math.PI - now.facing) * -1),
      );
      const steer = away > far ? { ahead: 1, turn } : { ahead: 0, turn: 0 };
      if (!water.isFree('b') && !water.isDown('b')) {
        for (let i = 0; i < 3; i++) now = swirled(RULES, fair, mid, ROWBOAT, now, steer, FRAME);
      }
      water.heard('b', idle(t), t);
      const taken = water.sailed('b', now, t, t);
      if (taken) events.push(taken.type);
    }
    return events;
  };
  const outside: Sailing = { x: fair.curl + 6, z: 0, facing: -1.57, vx: 0, vz: 0, spin: 0 };

  it('takes whoever goes on into it, once, and gives them back', () => {
    const water = pool();
    const events = sailsIn(water, fair.pull - 12, () => 0);
    expect(events.filter((type) => type === 'taken')).toHaveLength(1);
    expect(events.filter((type) => type === 'out')).toHaveLength(1);
  });

  it('lets go of a boat with nobody at the keyboard', () => {
    const water = pool();
    const events = sailsIn(water, fair.pull - 6, (t) => t - 8);
    expect(events).toContain('free');
    expect(events).not.toContain('taken');
  });

  it('lets go of a boat whose page has fallen silent', () => {
    const water = pool();
    water.join('b', ROWBOAT, { ...outside, x: 20 }, 0);
    for (let t = 0; t < 3; t += 0.1) water.tick(t);
    expect(water.isFree('b')).toBe(true);
    expect(water.sailed('b', { ...outside, x: 2 }, 3, 3)).toBeUndefined();
  });
});
