import type { ArchesRules, Boat } from '@fishly/content';
import { type CourseRun, courseAfter } from './arches.ts';
import { oneTurn, type Sailing, sail, type Waters } from './sail.ts';

/**
 * A stand-in who sails the course of the Whistling Arches, for tests and for
 * setting its times (`pnpm arches`). It is not part of the game. It steers for
 * one mark after another: the middle of each arch, and a spot off the pier it
 * goes round, `deep` metres out. Turning hard it eases off to `ease` of its
 * speed ahead.
 */
export interface BotHand {
  deep: number;
  ease: number;
  /** How near a mark it turns for the next, as a share of the boat's turning circle. */
  early: number;
  /** Where it lines a long boat up, in metres before each arch: 0 not at all. */
  line: number;
}

const STEP = 1 / 30;

export function sailCourse(
  rules: ArchesRules,
  boat: Boat,
  sea: Waters,
  hand: BotHand,
): number | undefined {
  const marks: { x: number; z: number; way?: number }[] = [];
  rules.course.forEach(({ arch: index, way }, i) => {
    const arch = rules.arches[index];
    if (!arch) return;
    const x = (arch.left + arch.right) / 2;
    const before = rules.course[i - 1];
    const last = before && rules.arches[before.arch];
    if (before && last) {
      const lastX = (last.left + last.right) / 2;
      const z = arch.z + before.way * hand.deep;
      // Turning about in the open after the great arch takes a wider sweep.
      if (last === arch) {
        const wide = Math.max(3, boat.speed * 0.8);
        marks.push({ x: x + wide * 0.8, z: z + before.way * wide * 0.6 });
        marks.push({ x: x + wide * 0.2, z: z + before.way * wide * 1.2 });
      } else {
        // A long boat swings wide of where it is going, to come at it straight.
        const wide = hand.line > 0 ? Math.sign(x - lastX) * hand.line * 0.5 : 0;
        marks.push({ x: (x + lastX) / 2 + wide, z });
      }
      if (hand.line > 0) marks.push({ x, z: arch.z - way * hand.line });
    }
    marks.push({ x, z: arch.z, way });
  });
  const [first] = marks;
  const [gate] = rules.course;
  if (!first || !gate) return undefined;
  const heading = gate.way < 0 ? Math.PI : 0;
  let at: Sailing = {
    x: first.x,
    z: first.z - gate.way * 14,
    facing: heading,
    vx: 0,
    vz: gate.way * boat.speed,
    spin: 0,
  };
  let run: CourseRun | undefined;
  let mark = 0;
  const circle = boat.speed / ((boat.turn * Math.PI) / 180);
  for (let step = 0; step < 180 / STEP; step++) {
    const to = marks[mark];
    if (!to) return undefined;
    const off = oneTurn(Math.atan2(to.x - at.x, to.z - at.z) - at.facing);
    const next = sail(
      boat,
      at,
      {
        ahead: Math.abs(off) > 0.7 ? hand.ease : 1,
        turn: Math.max(-1, Math.min(1, -off * 2.5)),
      },
      STEP,
      sea,
    );
    const seconds = (step + 1) * STEP;
    const passed = courseAfter(
      rules,
      run,
      { x: at.x, z: at.z, at: seconds - STEP },
      { x: next.x, z: next.z, at: seconds },
    );
    run = passed.run;
    if (passed.finished !== undefined) return passed.finished;
    at = next;
    const away = Math.hypot(to.x - at.x, to.z - at.z);
    const isPast = to.way !== undefined && (at.z - to.z) * to.way > 0;
    if (isPast || (to.way === undefined && away < Math.max(1, circle * hand.early))) mark++;
  }
  return undefined;
}

/** The best of the ways it tries. */
export function bestCourse(
  rules: ArchesRules,
  boat: Boat,
  sea: Waters,
): { seconds: number; hand: BotHand } | undefined {
  let best: { seconds: number; hand: BotHand } | undefined;
  for (const deep of [3, 4.5, 6, 7.5, 9, 12, 15]) {
    for (const ease of [0, 0.5, 1]) {
      for (const early of [0.3, 0.6, 0.9]) {
        // Only a boat that has to is brought in line: it is the longer way.
        for (const line of boat.length > 9 ? [0, 6, 10] : [0]) {
          const hand = { deep, ease, early, line };
          const seconds = sailCourse(rules, boat, sea, hand);
          if (seconds !== undefined && seconds < (best?.seconds ?? 1e9)) best = { seconds, hand };
        }
      }
    }
  }
  return best;
}
