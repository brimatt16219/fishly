import type { FruitId, MothId } from '@fishly/content';
import type { CapMove } from './caps.ts';
import type { MothSeen } from './moths.ts';

/** What the page and the room say to each other about the small places that have a rule of their own. */

/** From the browser. */
export type MidwayRequest =
  /** Shakes the tree the player stands by. */
  | { type: 'shake'; tree: string }
  /** Swings the keeper's net, facing this way. */
  | { type: 'swing'; facing: number };

/**
 * Why nothing came of it. `away`: too far off. `bare`: the tree has been
 * shaken, and has to bear again first. `net`: they have no net, and Eudora lends one.
 */
export type MidwayProblem = 'away' | 'bare' | 'net';

/** From the room. */
export type MidwayMessage =
  /** Fruit came down so many seconds ago. Told to everybody, and on joining. */
  | { type: 'fell'; tree: string; fruit: FruitId; ago: number; by?: string }
  /** These caps of Toadstools have turned round, or, on joining, are not at rest. */
  | { type: 'caps'; caps: CapMove[] }
  /** Every moth in the wood: on joining. */
  | { type: 'moths'; moths: MothSeen[] }
  /** One has come, or those here before were startled and fly off to other lamps. */
  | { type: 'fly'; moths: MothSeen[] }
  /** They have gone: into somebody's net, or out of the wood. */
  | { type: 'gone'; ids: string[]; by?: string }
  /** Somebody else swung their net. */
  | { type: 'swung'; by: string }
  /** The player's own catch: the kinds, one for each moth, and how many pieces went into their box. */
  | { type: 'caught'; kinds: MothId[]; kept: number }
  | { type: 'refused'; problem: MidwayProblem };

const ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readMidwayRequest(value: unknown): MidwayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, tree, facing } = value as Record<string, unknown>;
  if (type === 'shake' && typeof tree === 'string' && ID.test(tree)) return { type, tree };
  if (type === 'swing' && typeof facing === 'number' && Number.isFinite(facing)) {
    return { type, facing };
  }
  return undefined;
}
