import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { roomToDrag } from '../character/FishingLine';
import { poolLevel, waterLevel } from './level';
import { waveHeight } from './waves';

// The round pools. A stream winds, so its middle may lie on the bank.
const POOLS = (SEA_MAP.pools ?? []).filter(({ habitat }) =>
  /^(pools|(second|third|top)-step)$/.test(habitat),
);

describe('how high water lies', () => {
  it('is still and up on its step in a pool, and the waves anywhere else', () => {
    const [x, z] = [135, 389];
    const level = poolLevel(x, z);
    expect(level).toBeGreaterThan(2.2);
    expect(waterLevel(x, z, 3)).toBe(level);
    expect(poolLevel(0, 60)).toBeUndefined();
    expect(waterLevel(0, 60, 3)).toBe(waveHeight(0, 60, 3));
  });

  it('keeps a hooked fish in its pool, and gives it all the room there is at sea', () => {
    expect(roomToDrag(0, 60)).toBe(1);
    expect(POOLS.length).toBeGreaterThan(0);
    for (const { outline } of POOLS) {
      const [midX, midZ] = [0, 1].map(
        (axis) => outline.reduce((sum, at) => sum + (at[axis] ?? 0), 0) / outline.length,
      ) as [number, number];
      // Just inside each corner of its rim.
      const near = outline.map(([x, z]) => {
        const share = Math.min(0.08, 0.4 / Math.hypot(midX - x, midZ - z));
        return [x + (midX - x) * share, z + (midZ - z) * share] as const;
      });
      const inside = near.filter(([x, z]) => poolLevel(x, z) !== undefined);
      expect(inside.length).toBeGreaterThan(2);
      for (const [x, z] of inside) expect(roomToDrag(x, z)).toBeLessThan(1);
    }
  });
});
