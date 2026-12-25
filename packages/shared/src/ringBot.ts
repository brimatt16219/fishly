import type { Boat, RingRules } from '@fishly/content';
import type { CourseRun } from './arches.ts';
import { gateAt, ringAfter } from './ring.ts';
import { oneTurn, type Sailing, sail, type Waters } from './sail.ts';

const STEP = 1 / 30;

/** A stand-in who sails round the crown or round the bells, for tests and for its times (`pnpm ring`). Not part of the game. */
export function sailRing(
  rules: RingRules,
  boat: Boat,
  sea: Waters,
  far: number,
): number | undefined {
  // It steers for a mark a little ahead of itself on a circle so far out.
  const angleOf = (x: number, z: number): number => Math.atan2(x - rules.x, z - rules.z);
  const start = gateAt(rules, 0);
  const begin = angleOf(start.x, start.z) + 20 / far;
  let at: Sailing = {
    x: rules.x + Math.sin(begin) * far,
    z: rules.z + Math.cos(begin) * far,
    facing: begin - Math.PI / 2,
    vx: -Math.cos(begin) * boat.speed,
    vz: Math.sin(begin) * boat.speed,
    spin: 0,
  };
  let run: CourseRun | undefined;
  const ahead = Math.max(10, boat.speed * 1.5) / far;
  for (let step = 0; step < rules.most / STEP; step++) {
    const mark = angleOf(at.x, at.z) - ahead;
    const to = { x: rules.x + Math.sin(mark) * far, z: rules.z + Math.cos(mark) * far };
    const off = oneTurn(Math.atan2(to.x - at.x, to.z - at.z) - at.facing);
    const next = sail(
      boat,
      at,
      { ahead: 1, turn: Math.max(-1, Math.min(1, -off * 2.5)) },
      STEP,
      sea,
    );
    const seconds = (step + 1) * STEP;
    const passed = ringAfter(
      rules,
      run,
      { x: at.x, z: at.z, at: seconds - STEP },
      { x: next.x, z: next.z, at: seconds },
    );
    run = passed.run;
    if (passed.finished !== undefined) return passed.finished;
    at = next;
  }
  return undefined;
}

/** The best round it knows, from close in to far out. */
export function bestRing(rules: RingRules, boat: Boat, sea: Waters): number | undefined {
  const all = [3, 6, 10].flatMap((in_) => sailRing(rules, boat, sea, rules.inner + in_) ?? []);
  return all.length > 0 ? Math.min(...all) : undefined;
}
