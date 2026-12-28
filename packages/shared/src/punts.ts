import type { Corner, PuntRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { inside } from './walk.ts';

/**
 * The punts on the sea of clouds under the Dangles (`packages/content/src/danglesPunts.ts`), as
 * page and room both have them: how one drifts, where it goes no farther, and what is said
 * between the two. Who sits in which is the room's (`apps/server/src/room/Punts.ts`).
 */

interface Spot {
  x: number;
  z: number;
}

export interface PuntDrift extends Spot {
  vx: number;
  vz: number;
  /** Which way its bow looks, in radians. */
  facing: number;
}

/** Below this speed the bow stays as it is, and how quickly it comes round above, in shares a second. */
const TURNS_FROM = 0.3;
const COMES_ROUND = 3.4;
/** How far past where a punt goes a line may still come down. */
const PAST = 8;

export const puntId = ({ id }: Pick<PuntRules, 'id'>, index: number): string => `${id}-${index}`;
/** Which of them somebody is aboard of, by its id. */
export function puntIndex(rules: PuntRules, aboard: string | undefined): number | undefined {
  const index = rules.moors.findIndex((_, i) => puntId(rules, i) === aboard);
  return index < 0 ? undefined : index;
}

function fromSide([ax, az]: Corner, [bx, bz]: Corner, { x, z }: Spot): number {
  const [dx, dz] = [bx - ax, bz - az];
  const long = dx * dx + dz * dz;
  const along = long === 0 ? 0 : ((x - ax) * dx + (z - az) * dz) / long;
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(ax + dx * t - x, az + dz * t - z);
}

/** Whether the middle of a punt can be at a spot: on the cloud, and clear of every isle and jetty. */
export function puntFits({ middle, radius, solids }: PuntRules, at: Spot, slack = 0): boolean {
  if (Math.hypot(at.x - middle.x, at.z - middle.z) > radius + slack) return false;
  return solids.every(
    ({ outline, gap }) =>
      !inside(outline, at.x, at.z) &&
      outline.every(
        (from, i) => fromSide(from, outline[(i + 1) % outline.length] ?? from, at) >= gap - slack,
      ),
  );
}

/** Whether a line comes down in cloud at a spot, and not on an isle. */
export const isOpenCloud = ({ middle, radius, solids }: PuntRules, { x, z }: Spot): boolean =>
  Math.hypot(x - middle.x, z - middle.z) <= radius + PAST &&
  !solids.some(({ outline }) => inside(outline, x, z));

/** One fixed step, with a push of up to 1. Along an isle it slides, and head on it stops. */
export function puntStep(rules: PuntRules, at: PuntDrift, push: Spot): PuntDrift {
  const dt = 1 / rules.steps;
  const strong = Math.max(1, Math.hypot(push.x, push.z));
  const isPushed = push.x !== 0 || push.z !== 0;
  const drags = isPushed ? 1 : 1 - rules.drags * dt;
  const next = (v: number, p: number): number =>
    (v + ((p / strong) * rules.gathers - v * (rules.gathers / rules.speed)) * dt) * drags;
  const [vx, vz] = [next(at.vx, push.x), next(at.vz, push.z)];
  let facing = at.facing;
  if (Math.hypot(vx, vz) > TURNS_FROM) {
    const turn = Math.atan2(vx, vz) - facing;
    facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * COMES_ROUND * dt;
  }
  const to = { x: at.x + vx * dt, z: at.z + vz * dt };
  if (puntFits(rules, to)) return { ...to, vx, vz, facing };
  if (puntFits(rules, { x: to.x, z: at.z })) return { x: to.x, z: at.z, vx, vz: 0, facing };
  if (puntFits(rules, { x: at.x, z: to.z })) return { x: at.x, z: to.z, vx: 0, vz, facing };
  // A corner that lets it go neither along nor across.
  return { x: at.x, z: at.z, vx: 0, vz: 0, facing };
}

export const nearLadder = ({ board, near }: PuntRules, at: Spot, slack = 0): boolean =>
  Math.hypot(at.x - board.x, at.z - board.z) <= near + slack;

/** The sheet that lies out for a player now: they come one after another, and none without the errand. */
export function sheetFor(
  { sheets }: PuntRules,
  quests: Iterable<Pick<QuestRecord, 'quest' | 'step' | 'count' | 'done'>>,
): (Spot & { index: number }) | undefined {
  for (const { quest, step, count, done } of quests) {
    if (quest !== sheets.quest || step !== 0 || done) continue;
    const spot = sheets.spots[count];
    return spot && { ...spot, index: count };
  }
  return undefined;
}

// ---------------------------------------------------------------- what is said

/** From the browser. */
export type PuntRequest =
  /** Down the ladder, into the first that is free, or in with somebody whose punt lies there. */
  | { type: 'in'; punt?: number }
  /** Up the ladder, from a punt that lies by it. */
  | { type: 'out' }
  /** Wherever they are, the cloud puts them back at the jetty. */
  | { type: 'home' }
  /** Where it is, from whoever has the pole. */
  | ({ type: 'helm' } & PuntDrift)
  /** The sheet beside the punt. */
  | { type: 'sheet' };

export const PUNT_PROBLEMS = {
  away: 'You are not near enough for that.',
  busy: 'First things first. You have your hands full.',
  none: 'All three are out. They come back by themselves.',
  full: 'There is only room for two.',
  apart: 'Not in with that one.',
} as const;
export type PuntProblem = keyof typeof PUNT_PROBLEMS;

/** One of them as a page is told of it, with who is in it, the one with the pole first. */
export type PuntSeen = readonly [
  index: number,
  x: number,
  z: number,
  vx: number,
  vz: number,
  facing: number,
  crew: readonly string[],
];

/** From the room. */
export type PuntMessage =
  /** Those that somebody is in. All others lie at the jetty. */
  | { type: 'out'; punts: readonly PuntSeen[] }
  /** The page had it go where it cannot have: this is where it is. */
  | ({ type: 'put' } & PuntDrift)
  /** They stand on the jetty again, and why if it was not their own wish. */
  | { type: 'back'; why?: 'idle' }
  | { type: 'refused'; problem: PuntProblem };

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export function readPuntRequest(raw: unknown): PuntRequest | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { type, punt, x, z, vx, vz, facing } = raw as Record<string, unknown>;
  if (type === 'in') return isNumber(punt) ? { type, punt } : { type };
  if (type === 'out' || type === 'home' || type === 'sheet') return { type };
  if (type !== 'helm') return undefined;
  if (!isNumber(x) || !isNumber(z) || !isNumber(vx) || !isNumber(vz) || !isNumber(facing))
    return undefined;
  return { type, x, z, vx, vz, facing };
}
