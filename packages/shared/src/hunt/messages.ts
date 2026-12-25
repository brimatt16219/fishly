import type { Weather } from '@fishly/content';
import type { Deeds } from '../loadout.ts';
import type { HuntEvent, HuntPart } from './run.ts';

/**
 * What the page and the room say to each other about the hunts. What all see
 * alike, where a great fish is and what it is about, is in the room's shared
 * state, which never says which one it is. That is told to pages near it.
 */

/** From the browser. */
export type HuntRequest =
  /** Throws a line at it, from where the room has the player, or lets it down: `out` is the share of the gauge, 0 to 1. */
  | { type: 'cast'; out?: number }
  /** The reel input went down or came up on this step of this turn. */
  | { type: 'press'; turn: number; step: number; held: boolean }
  /** The player's line is in: they walk, or put the rod away. */
  | { type: 'letGo' }
  /** Its other work. */
  | { type: 'work' }
  /** What is still to come, for the notice board. */
  | { type: 'board' };

/** What a player has done in one of the hunts. */
export interface HuntRecord {
  hunt: string;
  /** Visits they had a part in, and those they landed one in. */
  met: number;
  landings: number;
  /** When the first was landed, in milliseconds, and how many had a part in that visit. */
  firstLanded: number;
  company: number;
}

/** One to come, or here now, as the notice board has it. It says where, and never what. */
export type Sighting = {
  /** Where, in words. */
  where: string;
} & (
  | { /** Seconds until it comes; 0 or less if it is here. */ within: number }
  /** How full the meter is that brings it, from 0 to 1. */
  | { full: number }
  /** The weather that brings it. */
  | { weather: Weather }
);

/** From the room. */
export type HuntMessage =
  | HuntEvent
  /** A throw or its work was no good, in words for the player. */
  | { type: 'refused'; reason: string }
  /** One is near this page: which it is, by its place in the list of the game data. */
  | { type: 'near'; visit: string; kind: number }
  /** It is over for this player: what they had of it. The fish itself comes as any catch does. */
  | {
      type: 'over';
      hunt: string;
      part: HuntPart;
      coins: number;
      xp: number;
      /** Players who had a part in it, with them, and how many of this kind they have landed now. */
      company: number;
      landings: number;
    }
  | { type: 'records'; records: HuntRecord[] }
  | { type: 'sightings'; list: Sighting[] };

/** What a player's landings count for, among the things they can earn. */
export const huntDeeds = (records: readonly HuntRecord[]): NonNullable<Deeds['hunts']> =>
  records.map(({ hunt, landings }) => ({ hunt, landings }));

export function readHuntRequest(value: unknown): HuntRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, turn, step, held, out } = value as Record<string, unknown>;
  switch (type) {
    case 'cast':
      if (out === undefined) return { type };
      return typeof out === 'number' && out >= 0 && out <= 1 ? { type, out } : undefined;
    case 'letGo':
    case 'work':
    case 'board':
      return { type };
    case 'press':
      return isCount(turn) && isCount(step) && typeof held === 'boolean'
        ? { type, turn, step, held }
        : undefined;
    default:
      return undefined;
  }
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
