import type { AreaId } from '@fishly/content';
import type { CaughtFish } from './messages.ts';
import type { HookIndex } from './winches.ts';

/** What the page and the room say to each other about traps and nets. */

// ---------------------------------------------------------------- traps

/** From the browser. */
export type TrapRequest =
  /**
   * Let one down before the player, into the first free place, with bait or none. With
   * `hook`, on that hook of the winch the player stands at.
   */
  | { type: 'set'; kindId: string; baitId?: string; hook?: HookIndex }
  /** Take out of every trap in reach what fits the bag. */
  | { type: 'empty' }
  /** Put as much of a bait as it holds into one that is empty. */
  | { type: 'bait'; place: number; baitId: string }
  /** Take it out of the water. It must be empty, unless it is `lost`. */
  | { type: 'lift'; place: number };

/**
 * Why a request was turned down. `apart`: too near another of theirs. `places`: every
 * place their level opens has a trap in it. `empty`: nothing in reach has a fish yet.
 * `fish`: there are still fish in it.
 */
export type TrapProblem =
  | 'away'
  | 'moving'
  | 'fishing'
  | 'water'
  | 'apart'
  /** Something hangs on that hook already. */
  | 'hook'
  | 'places'
  | 'bag'
  | 'empty'
  | 'fish'
  | 'bait'
  | 'trading'
  | 'unknown';

/** One of the player's traps. What is in it is not said before it is emptied, only how many. */
export interface TrapView {
  place: number;
  kindId: string;
  area: AreaId;
  habitat: string;
  x: number;
  z: number;
  /** Fish in it, and milliseconds until the next, or null when it is full. */
  fish: number;
  nextIn: number | null;
  baitId: string | null;
  baitLeft: number;
  /** The map has changed and there is no water there any more: it may be brought back from anywhere, fish and all. */
  lost?: true;
}

/** A fish out of a trap, and which one. */
export interface Trapped {
  place: number;
  fish: CaughtFish;
}

/** From the room. */
export type TrapMessage =
  | { type: 'traps'; traps: TrapView[] }
  /** Out of the traps and into the bag, with half the XP. `left`: still inside, because the bag is full. */
  | { type: 'emptied'; fish: Trapped[]; left: number }
  | { type: 'refused'; problem: TrapProblem };

// ---------------------------------------------------------------- nets

export type NetRequest =
  /** Hang one over the stern, or with null none. */
  | { type: 'wear'; netId: string | null }
  /** At the helm, under way in a shoal. */
  | { type: 'drop' }
  /** Bring it in before it is full. */
  | { type: 'pull' };

/** `shoal`: not in one. `done`: this shoal has been hauled already. `net`: none is on, or one is in the water. */
export type NetProblem =
  'helm' | 'still' | 'shoal' | 'done' | 'bag' | 'net' | 'trading' | 'unknown';

export type NetMessage =
  | { type: 'down'; holds: number }
  | { type: 'holding'; fish: number }
  | { type: 'haul'; fish: CaughtFish[] }
  | { type: 'refused'; problem: NetProblem };

// ---------------------------------------------------------------- the readers

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const isId = (id: unknown): id is string => typeof id === 'string' && CONTENT_ID.test(id);
const isPlace = (place: unknown): place is number =>
  Number.isInteger(place) && (place as number) >= 1 && (place as number) <= 4;
const fieldsOf = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

/** A request from a browser, or nothing if it is not one. */
export function readTrapRequest(value: unknown): TrapRequest | undefined {
  const { type, kindId, baitId, place, hook } = fieldsOf(value);
  switch (type) {
    case 'set':
      if (!isId(kindId) || !(baitId === undefined || isId(baitId))) return undefined;
      if (!(hook === undefined || hook === 0 || hook === 1 || hook === 2)) return undefined;
      return {
        type,
        kindId,
        ...(baitId !== undefined && { baitId }),
        ...(hook !== undefined && { hook }),
      };
    case 'empty':
      return { type };
    case 'lift':
      return isPlace(place) ? { type, place } : undefined;
    case 'bait':
      return isPlace(place) && isId(baitId) ? { type, place, baitId } : undefined;
    default:
      return undefined;
  }
}

export function readNetRequest(value: unknown): NetRequest | undefined {
  const { type, netId } = fieldsOf(value);
  switch (type) {
    case 'wear':
      return isId(netId) || netId === null ? { type, netId } : undefined;
    case 'drop':
    case 'pull':
      return { type };
    default:
      return undefined;
  }
}
