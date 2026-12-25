import { BOATS, CHOIR_ROUND, RING, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { CourseRun } from './arches.ts';
import { gateAt, ringAfter } from './ring.ts';
import { bestRing, sailRing } from './ringBot.ts';
import { SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

const DEGREE = Math.PI / 180;
/** Goes round by whole degrees, a second for each, from one to another, so far out. */
function goes(from: number, to: number, far = 225, run?: CourseRun, at = 0) {
  const spot = (angle: number, seconds: number) => ({
    x: RING.x + Math.sin(angle * DEGREE) * far,
    z: RING.z + Math.cos(angle * DEGREE) * far,
    at: seconds,
  });
  const way = Math.sign(to - from);
  let now = run;
  let finished: number | undefined;
  for (let angle = from; angle !== to; angle += way) {
    const step = ringAfter(RING, now, spot(angle, at), spot(angle + way, ++at));
    now = step.run;
    finished ??= step.finished;
  }
  return { run: now, finished, at };
}

describe('the round of the crown', () => {
  it('is done once every gate has been gone through, and the first again', () => {
    const { finished, run } = goes(21.5, 21.5 - 365);
    expect(finished).toBeCloseTo(360, 0);
    // Another needs the first gate anew, so nobody is paid for half a round.
    expect(run).toBeUndefined();
  });

  it('counts no gate from the wrong side, nor one passed too far out or in', () => {
    expect(goes(18.5, 30.5).run).toBeUndefined();
    expect(goes(21.5, 10.5, RING.outer + 3).run).toBeUndefined();
    expect(goes(21.5, 10.5, RING.inner - 3).run).toBeUndefined();
    const begun = goes(21.5, -20.5);
    expect(begun.run?.next).toBe(1);
    // Turned about before the second gate and home again: the first is not the end yet.
    const back = goes(-20.5, 30.5, 225, begun.run, begun.at);
    expect(goes(30.5, 10.5, 225, back.run, back.at)).toMatchObject({
      run: { next: 1 },
      finished: undefined,
    });
  });

  it('is over once it takes too long', () => {
    const { run } = goes(21.5, 10.5);
    const { x, z } = gateAt(RING, 3);
    const late = RING.most + 30;
    expect(ringAfter(RING, run, { x, z, at: late }, { x, z, at: late + 1 })).toEqual({});
  });

  it('can be sailed in every boat within its times, by who steers well and no better than that', () => {
    const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));
    for (const [rules, boat] of [RING, CHOIR_ROUND].flatMap((rules) =>
      BOATS.map((boat) => [rules, boat] as const),
    )) {
      const { fair, swift } = rules.times[boat.id] ?? { fair: 0, swift: 0 };
      const best = bestRing(rules, boat, sea) ?? Number.POSITIVE_INFINITY;
      expect(best, boat.id).toBeLessThan(swift);
      expect(swift, boat.id).toBeLessThan(best * 1.15);
      // Far out by the outer buoys is still fair.
      expect(sailRing(rules, boat, sea, rules.outer - 4), boat.id).toBeLessThan(fair);
    }
  }, 60_000);
});
