import { HALF_PINT } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type PintDrift, pintStep } from './halfPint.ts';
import {
  isPintBumped,
  pintBumpBy,
  pintBumpLasts,
  pintCarried,
  pintCorkAt,
  sincePintBump,
} from './pintCorks.ts';

const LAYER = HALF_PINT.layers.find(({ id }) => id === 'corks');
if (!LAYER?.corks) throw new Error('no corks');
const { corks, radius } = LAYER;

/** Goes on from a bump for as long as that lasts, with a push. */
function ride(from: PintDrift, push: { x: number; z: number }): PintDrift {
  const bump = pintBumpBy(from, 100);
  let at = from;
  for (let step = 0; step < pintBumpLasts(corks) * HALF_PINT.steps; step++) {
    at = pintStep(HALF_PINT, radius, at, push);
    at = pintCarried(HALF_PINT, corks, radius, at, bump, 100 + step / HALF_PINT.steps);
  }
  return at;
}

describe('a bump through the Corks', () => {
  it('begins at a cork that is touched', () => {
    const [x = 0, z = 0] = corks.spots[5] ?? [];
    expect(pintCorkAt(corks, { x: x + corks.touch - 0.1, z })).toBe(5);
    expect(pintCorkAt(corks, { x: 0, z: 0 })).toBeUndefined();
  });

  it('carries whoever is under way with it, far enough for the find', () => {
    const from = { x: 45, z: 0, vx: -2, vz: 0 };
    const at = ride(from, { x: -1, z: 0 });
    expect(from.x - at.x).toBeGreaterThan(corks.ride);
  });

  it('leaves whoever lies still where they lie', () => {
    const at = { x: 10, z: 4, vx: 0, vz: 0 };
    const bump = { x: 0, z: 0, at: 100 };
    for (let now = 100; now < 108; now += 0.1)
      expect(pintCarried(HALF_PINT, corks, radius, at, bump, now)).toBe(at);
  });

  it('carries nobody out of the layer', () => {
    const at = ride({ x: radius - 6, z: 0, vx: 2, vz: 0 }, { x: 1, z: 0 });
    expect(Math.hypot(at.x, at.z)).toBeLessThanOrEqual(radius + 1e-6);
  });

  it('passes a spot once, and has passed it after that', () => {
    const bump = { x: 0, z: 0, at: 100 };
    const spot = { x: 18, z: 0 };
    expect(isPintBumped(corks, bump, 101, spot)).toBe(false);
    expect(sincePintBump(corks, bump, 101, spot)).toBeUndefined();
    expect(isPintBumped(corks, bump, 102.1, spot)).toBe(true);
    expect(sincePintBump(corks, bump, 104, spot)).toBeCloseTo(2);
    expect(isPintBumped(corks, bump, 104, spot)).toBe(false);
    expect(sincePintBump(corks, bump, 200, { x: corks.goes + 1, z: 0 })).toBeUndefined();
  });
});
