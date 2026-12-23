import type { FruitId } from '@fishly/content';

/** What the page and the room say to each other about the small places that have a rule of their own. */

/** From the browser. */
export type IslesRequest =
  /** Shakes the tree the player stands by. */
  { type: 'shake'; tree: string };

/**
 * Why nothing came of it. `away`: too far off. `bare`: the tree has been
 * shaken, and has to bear again first.
 */
export type IslesProblem = 'away' | 'bare';

/** From the room. */
export type IslesMessage =
  /** Fruit came down so many seconds ago. Told to everybody, and on joining. */
  | { type: 'fell'; tree: string; fruit: FruitId; ago: number; by?: string }
  | { type: 'refused'; problem: IslesProblem };

const ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readIslesRequest(value: unknown): IslesRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, tree } = value as Record<string, unknown>;
  if (type === 'shake' && typeof tree === 'string' && ID.test(tree)) return { type, tree };
  return undefined;
}
