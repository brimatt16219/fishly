import type { TurtleRules } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * How Turnturtle turns over. The room keeps when her oars were last pulled
 * through; how she lies follows from the seconds since then, so the room and
 * every page have it alike.
 */

export type TurtlePhase =
  /** Bottom up, as she always is. */
  | 'lies'
  /** She creaks: she is about to go over. */
  | 'stirs'
  /** She goes over, and comes up. */
  | 'rolls'
  | 'up'
  /** Up, and about to go back. */
  | 'tires'
  /** She goes back. */
  | 'returns';

export interface TurtleNow {
  phase: TurtlePhase;
  /** How far round she is: 0 bottom up, 1 right way up. */
  round: number;
  /** Whether what one walks on is the inside of a boat. She changes under people's feet half way round. */
  isUp: boolean;
  /** Seconds she is still up, or until she is. */
  left: number;
}

const LYING: TurtleNow = { phase: 'lies', round: 0, isUp: false, left: 0 };

/** Seconds from the pull to when she lies as before. */
export const turnLasts = ({ stirs, rolls, up }: TurtleRules): number => stirs + rolls + up + rolls;

/** How she lies so many seconds after her oars were pulled through; `undefined` if they never were. */
export function turtleAt(rules: TurtleRules, since: number | undefined): TurtleNow {
  const { stirs, rolls, up, tires } = rules;
  if (since === undefined || since < 0 || since >= turnLasts(rules)) return LYING;
  if (since < stirs) return { phase: 'stirs', round: 0, isUp: false, left: stirs + rolls - since };
  if (since < stirs + rolls) {
    const round = (since - stirs) / rolls;
    return { phase: 'rolls', round, isUp: round >= 0.5, left: stirs + rolls - since };
  }
  const left = stirs + rolls + up - since;
  if (left > 0) return { phase: left <= tires ? 'tires' : 'up', round: 1, isUp: true, left };
  const round = Math.max(0, 1 + left / rolls);
  return { phase: 'returns', round, isUp: round >= 0.5, left: 0 };
}

/**
 * Which of her two sets of walls stand for a player: those of a boat while she is up, and
 * none of them while she lies. The room asks with some `slack`, in seconds, and holds
 * neither against anybody so near the moment she changes, for a page a moment behind.
 */
export function turtleWays(
  rules: TurtleRules,
  since: number | undefined,
  slack = 0,
): 'lies' | 'up' | 'either' {
  const { isUp } = turtleAt(rules, since);
  if (slack > 0 && since !== undefined) {
    const other = [since - slack, since + slack].some((at) => turtleAt(rules, at).isUp !== isUp);
    if (other) return 'either';
  }
  return isUp ? 'up' : 'lies';
}

/** Whether a spot is on her or in her. */
export const isOnHull = ({ hull }: Pick<TurtleRules, 'hull'>, x: number, z: number): boolean =>
  inside(hull, x, z);

/** How far from the rim of the well somebody is set down, in metres. */
const DRY = 0.6;
const SIDES = [
  [0, 0],
  [DRY, 0],
  [-DRY, 0],
  [0, DRY],
  [0, -DRY],
] as const;

/** Whether somebody may stand at a spot in her while she is up: on her floor, and not in the well or on its rim. */
const isOnFloor = ({ inside: floor, well }: TurtleRules, x: number, z: number): boolean =>
  inside(floor, x, z) && !SIDES.some(([dx, dz]) => inside(well, x + dx, z + dz));

const STEP = 0.25;
const MOST = 9;
const WAYS = 16;

/**
 * Where somebody stands who was on her as she came up: where they were, if that is on her
 * floor, and else the nearest spot that is. `fits` is the walk map with her walls up.
 */
export function floorSpot(
  rules: TurtleRules,
  spot: { x: number; z: number },
  fits: (x: number, z: number) => boolean,
): { x: number; z: number } {
  const { x, z } = spot;
  const holds = (atX: number, atZ: number): boolean => isOnFloor(rules, atX, atZ) && fits(atX, atZ);
  if (holds(x, z)) return { x, z };
  for (let out = STEP; out <= MOST; out += STEP) {
    for (let i = 0; i < WAYS; i++) {
      const a = (i / WAYS) * Math.PI * 2;
      const [atX, atZ] = [x + Math.cos(a) * out, z + Math.sin(a) * out];
      if (holds(atX, atZ)) return { x: atX, z: atZ };
    }
  }
  return spot;
}
