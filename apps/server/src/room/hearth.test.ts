import { HEARTH } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { Hearth } from './Hearth.ts';

const pool = { area: HEARTH.area, habitat: HEARTH.habitat };
const far = { z: (HEARTH.bands.at(-1)?.behind ?? 0) - 1 };

describe('the hearth in a room', () => {
  it('burns only what somebody has carried to it', () => {
    const hearth = new Hearth();
    expect(hearth.feed('a', 0)).toBe('empty');
    hearth.take('a');
    expect(hearth.feed('b', 0)).toBe('empty');
    expect(hearth.feed('a', 0)).toBeUndefined();
    expect(hearth.now(0).fuel).toBe(HEARTH.armful);
    // The armful is gone with that.
    expect(hearth.feed('a', 0)).toBe('empty');
  });

  it('is full at some point, and leaves the wood in their arms', () => {
    const hearth = new Hearth();
    let fed = 0;
    for (; fed < 9; fed++) {
      hearth.take('a');
      if (hearth.feed('a', 0)) break;
    }
    expect(fed).toBeGreaterThan(1);
    expect(hearth.now(0).fuel).toBeLessThanOrEqual(HEARTH.most);
    expect(hearth.carries('a')).toBe(true);
    hearth.leave('a');
    expect(hearth.carries('a')).toBe(false);
  });

  it('opens the far water after a while, for everybody, and lets it freeze when it is out', () => {
    const hearth = new Hearth();
    expect(hearth.water(pool, far, 0)).toBeUndefined();
    hearth.take('a');
    hearth.feed('a', 0);
    expect(hearth.water(pool, far, HEARTH.thaws)?.habitat).toBe('under-lights');
    expect(hearth.water(pool, far, HEARTH.armful + HEARTH.freezes)).toBeUndefined();
    // Something always bites at the near shore.
    expect(hearth.water(pool, { z: Number.POSITIVE_INFINITY }, 0)?.habitat).toBe(HEARTH.habitat);
  });
});
