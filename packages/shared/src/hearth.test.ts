import { HEARTH } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { bandsOpen, hearthNow, hearthWater, takesWood } from './hearth.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const pool = { area: HEARTH.area, habitat: HEARTH.habitat };
const [, black, lights] = HEARTH.bands;
if (!black || !lights) throw new Error('No bands');

describe('the fire in the Rest of Winter', () => {
  it('thaws the pool as long as it burns, and lets it freeze again once it is out', () => {
    const lit = { fuel: HEARTH.armful, thaw: 0 };
    expect(hearthNow(HEARTH, { ...lit, ago: 0 })).toEqual(lit);
    expect(hearthNow(HEARTH, { ...lit, ago: HEARTH.thaws / 2 }).thaw).toBeCloseTo(0.5);
    const out = hearthNow(HEARTH, { ...lit, ago: HEARTH.armful });
    expect(out).toEqual({ fuel: 0, thaw: 1 });
    const half = hearthNow(HEARTH, { ...lit, ago: HEARTH.armful + HEARTH.freezes / 2 });
    expect(half.thaw).toBeCloseTo(0.5);
    expect(hearthNow(HEARTH, { ...lit, ago: 99999 })).toEqual({ fuel: 0, thaw: 0 });
    // A page that is a moment ahead of the room has not gone wrong.
    expect(hearthNow(HEARTH, { ...lit, ago: -1 })).toEqual(lit);
  });

  it('opens all of the pool on a single armful, which is what one player has in their arms', () => {
    const { thaw } = hearthNow(HEARTH, { fuel: HEARTH.armful, thaw: 0, ago: HEARTH.armful });
    expect(bandsOpen(HEARTH, thaw)).toBe(HEARTH.bands.length);
    expect(bandsOpen(HEARTH, 0)).toBe(1);
  });

  it('takes no more wood than there is room for', () => {
    expect(takesWood(HEARTH, 0)).toBe(true);
    expect(takesWood(HEARTH, HEARTH.most - HEARTH.armful)).toBe(true);
    expect(takesWood(HEARTH, HEARTH.most)).toBe(false);
  });

  it('is ice from the far end on, and another water in each band', () => {
    const near = black.behind + 1;
    const middle = black.behind - 1;
    const far = lights.behind - 1;
    const seen = (thaw: number) =>
      [near, middle, far].map((z) => hearthWater(HEARTH, pool, z, thaw)?.habitat);
    expect(seen(0)).toEqual(['first-thaw', undefined, undefined]);
    expect(seen(black.from)).toEqual(['first-thaw', 'black-pool', undefined]);
    expect(seen(1)).toEqual(['first-thaw', 'black-pool', 'under-lights']);
    const sea = { area: 'open-sea', habitat: 'channels' } as const;
    expect(hearthWater(HEARTH, sea, far, 0)).toBe(sea);
  });

  it('has its woodpile, its stove and its pool where one can get to them', () => {
    const inside = { x: HEARTH.pile.x, z: HEARTH.pile.z };
    expect(walk.fits(inside.x, inside.z)).toBe(true);
    expect(walk.fits(HEARTH.stove.x, HEARTH.stove.z)).toBe(true);
  });
});
