import { HALF_MADE } from '@fishly/content';
import type { BagFish } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { buildSpot, finishedSince, forThePot, readPlan, ribbonAt } from './halfMade';

const { works, upkeep, stations } = HALF_MADE;
const fish = (id: string, fishId: string, favourite = false) =>
  ({ id, fishId, favourite }) as unknown as BagFish;
const stage = (n: number, given = 0) => ({ n, given, needs: 240, began: 0 });

describe('the Half-Made Island on the page', () => {
  it('offers the cook the most ordinary fish, and never one that is loved or rare', () => {
    expect(forThePot([])).toBeUndefined();
    expect(forThePot([fish('a', 'finishing-touch'), fish('b', 'rough-draft', true)])).toBe(
      undefined,
    );
    const bag = [fish('a', 'rough-draft'), fish('b', 'rough-draft'), fish('c', 'spirit-level')];
    expect(forThePot(bag)?.id).toBe('b');
  });

  it('tells of what was finished while one was there, and not of what was long before', () => {
    const now = { finished: 1, stage: stage(1) };
    expect(finishedSince(undefined, now)).toBeUndefined();
    expect(finishedSince(now, { finished: 1, stage: stage(1, 9) })).toBeUndefined();
    expect(finishedSince({ finished: 0, stage: stage(0) }, now)).toBe(works[0]?.done);
    const all = works.length;
    expect(
      finishedSince({ finished: all, stage: stage(3) }, { finished: all, stage: stage(4) }),
    ).toBe(upkeep.done);
  });

  it('reads the plan with how much is left', () => {
    const plan = readPlan({ finished: 0, stage: stage(0, 60) }, 100 * 3_600_000, {
      all: 14,
      today: 2,
    });
    expect(plan).toContain(works[0]?.plan);
    expect(plan).toContain('Yours: 14 in all, 2 of 12 today.');
    expect(readPlan({ finished: 9, stage: stage(0) }, 0, { all: 0, today: 0 })).toContain(
      upkeep.plan,
    );
  });

  it('leads there, and hangs a ribbon within reach of whoever comes for it', () => {
    expect(stations).toContain(buildSpot('build'));
    expect(buildSpot('plug')).toBeUndefined();
    for (const work of works) {
      const at = ribbonAt(work);
      const near = (work.goes.along ?? [work.goes]).map((one) =>
        Math.hypot(one.x - at.x, one.z - at.z),
      );
      expect(Math.min(...near)).toBeLessThan(work.goes.reach);
    }
  });
});
