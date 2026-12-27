import { FORTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  cannonAt,
  fortCools,
  fortHits,
  fortMark,
  fortRing,
  fortStruck,
  fortsAtRest,
  fortWater,
  isTea,
} from './forts.ts';

const { heat, daze, tea, flight, hit } = FORTS;
const WEST = 0;
const EAST = 1;
const strait = { area: FORTS.area, habitat: FORTS.quiet };

describe('the war over the kettle', () => {
  it('has the mark of either cannon go over every ring, again and again', () => {
    FORTS.cannons.forEach((_, side) => {
      FORTS.rings.forEach((_ring, ring) => {
        let times = 0;
        let was = false;
        for (let now = 0; now < 120; now += 0.05) {
          const mark = fortMark(FORTS, side, now);
          const at = fortRing(FORTS, ring, now + flight);
          const is = Math.hypot(mark.x - at.x, mark.z - at.z) <= hit;
          if (is && !was) times++;
          was = is;
        }
        expect(times).toBeGreaterThanOrEqual(6);
      });
    });
  });

  it('dazes fish round a ring that was hit, which is under for so long', () => {
    const state = fortsAtRest(FORTS);
    const spot = fortRing(FORTS, 1, 50);
    expect(fortHits(FORTS, state, spot, 50)).toBe(1);
    expect(fortHits(FORTS, state, { x: spot.x + hit + 0.1, z: spot.z }, 50)).toBeUndefined();
    expect(fortStruck(FORTS, state, WEST, 1, 50)).toEqual({ ring: 1, pair: false, boils: false });
    expect(fortHits(FORTS, state, spot, 51)).toBeUndefined();
    const water = (x: number, now: number) =>
      fortWater(FORTS, state, strait, { x, z: spot.z }, now).habitat;
    expect(water(spot.x + daze.r - 0.1, 51)).toBe(FORTS.dazed);
    expect(water(spot.x + daze.r + 0.1, 51)).toBe(FORTS.quiet);
    expect(water(spot.x, 50 + daze.seconds)).toBe(FORTS.quiet);
    const sea = { area: FORTS.area, habitat: 'open-water' };
    expect(fortWater(FORTS, state, sea, spot, 51)).toBe(sea);
  });

  it('warms twice as fast when both forts hit one after the other', () => {
    const alone = fortsAtRest(FORTS);
    for (let i = 0; i < heat.full - 1; i++) fortStruck(FORTS, alone, WEST, i % 3, 10 + i * 5);
    expect(alone.heat).toBe(heat.full - 1);
    const both = fortsAtRest(FORTS);
    fortStruck(FORTS, both, WEST, 0, 10);
    expect(fortStruck(FORTS, both, EAST, 1, 12).pair).toBe(true);
    expect(both.heat).toBe(3);
    // Too long after the other's.
    expect(fortStruck(FORTS, both, WEST, 2, 13 + heat.pair).pair).toBe(false);
  });

  it('boils into tea, at which nothing is hit, and is cold after it', () => {
    const state = fortsAtRest(FORTS);
    for (let i = 0; i < heat.full - 1; i++) fortStruck(FORTS, state, WEST, 0, 10);
    expect(fortStruck(FORTS, state, WEST, 1, 20).boils).toBe(true);
    expect(isTea(state, 21)).toBe(true);
    expect(fortHits(FORTS, state, fortRing(FORTS, 2, 21), 21)).toBeUndefined();
    expect(fortWater(FORTS, state, strait, FORTS.kettle, 21).habitat).toBe(FORTS.truce);
    expect(isTea(state, 20 + tea)).toBe(false);
    expect(state.heat).toBe(0);
  });

  it('cools one by one while nobody hits anything', () => {
    const state = fortsAtRest(FORTS);
    fortStruck(FORTS, state, WEST, 0, 10);
    fortStruck(FORTS, state, WEST, 1, 10);
    expect(fortCools(FORTS, state, 10 + heat.cools - 1)).toBe(false);
    expect(fortCools(FORTS, state, 10 + heat.cools)).toBe(true);
    expect(fortCools(FORTS, state, 11 + heat.cools)).toBe(false);
    expect(fortCools(FORTS, state, 10 + heat.cools + heat.step)).toBe(true);
    expect(state.heat).toBe(0);
  });

  it('is fired from beside a cannon', () => {
    const [west] = FORTS.cannons;
    expect(cannonAt(FORTS, { x: (west?.x ?? 0) - 1.5, z: west?.z ?? 0 }, FORTS.reach)).toBe(WEST);
    expect(cannonAt(FORTS, FORTS, FORTS.reach)).toBeUndefined();
  });
});
