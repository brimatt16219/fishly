import type { MistRules, SeaRules } from '@fishly/content';
import { placeNamed } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { oneTurn, type Pose, type Steer } from './sail.ts';
import { inside } from './walk.ts';

/**
 * The mist round a place in the sea. A boat with nobody aboard who has a
 * light the mist knows is turned round and sails itself out again. One that
 * has been let in keeps to the narrow way through. The page sails by this and
 * the room checks with it.
 */

interface Spot {
  x: number;
  z: number;
}

/** A mist, and where its middle lies. */
export interface Mist extends MistRules {
  x: number;
  z: number;
}

export function mistsOf(sea: SeaRules): Mist[] {
  return sea.mists.map((mist) => {
    const place = placeNamed(sea, mist.place);
    if (!place) throw new Error(`The mist round ${mist.place} is round no place`);
    return { ...mist, x: place.x, z: place.z };
  });
}

/** Whether a player has a light that the mist knows: from the step of its quest that gives it, for good. */
export function mistKnows(
  { quest, from }: Pick<MistRules, 'quest' | 'from'>,
  records: Iterable<Pick<QuestRecord, 'quest' | 'step' | 'done'>>,
): boolean {
  for (const record of records) {
    if (record.quest === quest) return record.done || record.step >= from;
  }
  return false;
}

/** The mist a spot is in, if any, and how far from its middle. */
export function mistAt(
  mists: readonly Mist[],
  { x, z }: Spot,
): { mist: Mist; far: number } | undefined {
  for (const mist of mists) {
    const far = Math.hypot(x - mist.x, z - mist.z);
    if (far < mist.edge) return { mist, far };
  }
  return undefined;
}

/** Whether a boat that was let in may go from one spot to another: it keeps to the way in, and is never kept from getting back to it. */
export function keepsToLane(mists: readonly Mist[], from: Spot, to: Spot): boolean {
  const off = (spot: Spot): boolean => {
    const found = mistAt(mists, spot);
    if (!found || found.far >= found.mist.narrows) return false;
    return !inside(found.mist.lane, spot.x, spot.z);
  };
  return !off(to) || off(from);
}

/** How a boat that is turned back steers itself: straight out, as fast as it goes. */
export function steerOut(mist: Mist, at: Pose): Steer {
  const out = Math.atan2(at.x - mist.x, at.z - mist.z);
  // Turning to its right turns its heading down.
  const turn = -oneTurn(out - at.facing) * 2;
  return { ahead: 1, turn: Math.max(-1, Math.min(1, turn)) };
}
