/**
 * What a page and the room say to each other about the inns of the large
 * towns (`packages/content/src/inns.ts`). A bed costs nothing. It is taken by
 * lying down in it or by asking whoever keeps it, and one has one at a time.
 */

/** From the browser: a bed in the inn of a town, standing by the bed or by its keeper. */
export interface TownRequest {
  type: 'sleep';
  town: string;
}

export type TownProblem = 'away' | 'trading' | 'unknown';

/** From the room. */
export type TownMessage =
  /** Where the player's bed is, if they have one: at the start of a visit, and when it changes. */
  | { type: 'bed'; town: string | null }
  /** They have slept. `isNew`: in a bed that was not theirs until now. */
  | { type: 'slept'; town: string; isNew: boolean }
  /** This visit began in their bed. */
  | { type: 'woke'; town: string }
  | { type: 'refused'; problem: TownProblem };

const ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readTownRequest(value: unknown): TownRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, town } = value as Record<string, unknown>;
  if (type !== 'sleep' || typeof town !== 'string' || !ID.test(town)) return undefined;
  return { type, town };
}
