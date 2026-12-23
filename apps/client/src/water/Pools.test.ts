import { CORAL_STEPS, EMBERJAW_CALDERA } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { fallShape, poolShape, shoreOf } from './Pools';

const areaOf = (outline: readonly (readonly [number, number])[]): number =>
  Math.abs(
    outline.reduce((sum, [x, z], i) => {
      const [nextX, nextZ] = outline[(i + 1) % outline.length] ?? [x, z];
      return sum + (x * nextZ - nextX * z) / 2;
    }, 0),
  );

describe('the surface of a pool', () => {
  for (const pool of CORAL_STEPS.pools) {
    it(`covers all of its outline once, facing up (at ${pool.y.toFixed(2)} m, ${pool.outline.length} corners)`, () => {
      const shape = poolShape(pool);
      const at = shape.getAttribute('position');
      const inward = shape.getAttribute('inward');
      let area = 0;
      let deepest = 0;
      for (let i = 0; i < at.count; i += 3) {
        const [x = 0, z = 0] = [at.getX(i), at.getZ(i)];
        const piece =
          ((at.getZ(i + 1) - z) * (at.getX(i + 2) - x) -
            (at.getX(i + 1) - x) * (at.getZ(i + 2) - z)) /
          2;
        expect(piece).toBeGreaterThanOrEqual(-1e-6);
        area += piece;
        expect(at.getY(i)).toBeCloseTo(pool.y);
        deepest = Math.max(deepest, inward.getX(i));
      }
      expect(area).toBeCloseTo(areaOf(pool.outline), 2);
      // Its corners know how far they are from the rim, or there would be no foam along it.
      expect(deepest).toBeGreaterThan(0.4);
      expect(at.count / 3).toBeLessThan(1500);
    });
  }
});

describe('the lava of Emberjaw', () => {
  const pools = EMBERJAW_CALDERA.pools.map((pool) => ({ ...pool, liquid: 'lava' as const }));

  it('is one sheet: where its two parts meet there is no shore', () => {
    const [throat, slowfire] = pools;
    if (!throat || !slowfire) throw new Error('No lava');
    const met = pools.reduce(
      (sum, pool) => sum + pool.outline.length - shoreOf(pool, pools).length,
      0,
    );
    // Each side of the tongue, seen from either part, and the tongue's back edge is its own shore.
    expect(met).toBe(4);
    expect(shoreOf(throat, [throat])).toHaveLength(throat.outline.length);
  });

  it('is cut into few enough pieces for a phone', () => {
    const pieces = pools.reduce(
      (sum, pool) => sum + poolShape(pool, pools).getAttribute('position').count / 3,
      0,
    );
    expect(pieces).toBeLessThan(2000);
  });
});

describe('the falls', () => {
  it('leave one edge and land out from it', () => {
    const [fall] = CORAL_STEPS.falls;
    if (!fall) throw new Error('No falls');
    const at = fallShape([fall]).getAttribute('position');
    const last = at.count - 1;
    expect(at.getY(0)).toBeCloseTo(fall.from);
    expect(at.getZ(0)).toBeCloseTo(fall.z);
    expect(at.getY(last)).toBeCloseTo(fall.to);
    expect(at.getZ(last)).toBeCloseTo(fall.z + fall.out);
  });
});
