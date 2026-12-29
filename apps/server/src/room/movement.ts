import { type Boat, QUAY_SPAWN } from '@fishly/content';
import { BODY, fitsDeck, type Move, ROOM_SLACK, type WalkMap } from '@fishly/shared';

/**
 * Where players are is told by their browser, and the room checks it. The
 * browser moves its own player at once, so walking never waits for the
 * network; the room only refuses what walking could not do.
 */

/** Walking may run this much over the walk speed, for frames that arrive in bunches. */
export const SPEED_SLACK = 1.25;
/** Seconds of walking allowed on top of the time between two reports, for a late one. */
export const LATE_SECONDS = 0.3;
/** The longest gap between two reports that counts as walking time. */
export const MOST_GAP_SECONDS = 1;
/**
 * Seconds of walking that may be saved up, for a connection that hangs and then
 * says everything at once. What the slack of each report comes to is taken from
 * it: without this, a page that reports sixty times a second would run.
 */
export const MOST_SAVED_SECONDS = 3;
/** How much is saved in this process. Tests that walk faster than time passes set it higher. */
export const walking = { mostSaved: MOST_SAVED_SECONDS };
/** Where a player arrives: on the pier of Lanternquay. */
export const SPAWN: Move = QUAY_SPAWN;

export interface Placed {
  x: number;
  z: number;
  facing: number;
  /** Milliseconds, on the room's clock, when this place was accepted. */
  at: number;
  /** Seconds of walking saved up then. Left out, as many as may be. */
  saved?: number;
}

/**
 * Reads a move, or gives nothing if it is not one: three finite numbers, the
 * boat it is on if any, and nothing else.
 */
export function readMove(value: unknown): Move | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const move = value as Record<string, unknown>;
  const { x, z, facing, aboard } = move;
  if (Object.keys(move).length !== (aboard === undefined ? 3 : 4)) return undefined;
  if (aboard !== undefined && typeof aboard !== 'string') return undefined;
  if (typeof x !== 'number' || typeof z !== 'number' || typeof facing !== 'number')
    return undefined;
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(facing)) return undefined;
  return { x, z, facing, ...(aboard && { aboard }) };
}

/** Where a reported move puts a player on a boat's deck, in the boat's own places. */
export function acceptDeckMove(
  boat: Boat,
  from: Placed,
  to: Move,
  now: number,
  walkSpeed: number,
): { placed: Placed; corrected: boolean } {
  // As on land, but nothing is in the way except the edge of the deck and its masts.
  const { placed, corrected } = acceptMove(from, to, now, walkSpeed);
  if (fitsDeck(boat, placed.x, placed.z, ROOM_SLACK)) return { placed, corrected };
  return { placed: { ...placed, x: from.x, z: from.z }, corrected: true };
}

/**
 * Where a reported move puts the player. A move farther than walking allows
 * since the last one stops where walking would have got to, and the room
 * then tells the browser so (`corrected`).
 * With a walk map, a move onto deep water, into something that blocks or
 * through a wall leaves the player where they were.
 */
export function acceptMove(
  from: Placed,
  to: Move,
  now: number,
  walkSpeed: number,
  walk?: WalkMap,
): { placed: Placed; corrected: boolean } {
  // A player who stood still has not saved up walking: the browser reports
  // several times a second while moving, so a second covers any gap.
  const passed = Math.max(0, now - from.at) / 1000;
  const seconds = Math.min(MOST_GAP_SECONDS, passed);
  const { mostSaved } = walking;
  const saved = Math.min(mostSaved, (from.saved ?? mostSaved) + passed);
  const pace = walkSpeed * SPEED_SLACK;
  const allowed = pace * Math.min(seconds + LATE_SECONDS, saved);
  let x = to.x;
  let z = to.z;
  let corrected = false;
  const dx = x - from.x;
  const dz = z - from.z;
  const distance = Math.hypot(dx, dz);
  if (distance > allowed) {
    x = from.x + (dx / distance) * allowed;
    z = from.z + (dz / distance) * allowed;
    corrected = true;
  }
  // Facing is drawn only, so any angle is fine once it is brought into one turn.
  const facing = Math.atan2(Math.sin(to.facing), Math.cos(to.facing));
  if (walk && !walkable(walk, from, x, z)) {
    return { placed: { x: from.x, z: from.z, facing, at: now, saved }, corrected: true };
  }
  const left = saved - Math.min(distance, allowed) / pace;
  return { placed: { x, z, facing, at: now, saved: left }, corrected };
}

/**
 * Whether the walk map allows a move, with the room's slack. It has to end on
 * ground that holds, wherever it began: the room puts a player who stands
 * nowhere back on firm ground (`IslandRoom.move`), so nobody is ever stuck.
 */
function walkable(walk: WalkMap, from: Placed, x: number, z: number): boolean {
  if (!walk.fits(x, z, ROOM_SLACK)) return false;
  // Two reports a fraction of a second apart can cut the corner round the
  // end of a wall that the walk itself went round.
  return !walk.crossesWall(from.x, from.z, x, z, BODY + ROOM_SLACK);
}
