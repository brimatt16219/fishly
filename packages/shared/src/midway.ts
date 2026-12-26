import type { FruitId, MothId } from '@fishly/content';
import type { CapMove } from './caps.ts';
import type { GeodeRun } from './geode.ts';
import type { HearthState } from './hearth.ts';
import type { MothSeen } from './moths.ts';

/** What the page and the room say to each other about the small places that have a rule of their own. */

/** From the browser. */
export type MidwayRequest =
  /** Shakes the tree the player stands by. */
  | { type: 'shake'; tree: string }
  /** Swings the keeper's net, facing this way. */
  | { type: 'swing'; facing: number }
  /** Takes an armful from the woodpile of the Rest of Winter, or puts it into the stove. */
  | { type: 'wood' }
  | { type: 'feed' }
  /** Taps the crystal the player stands by, inside Dullstone. */
  | { type: 'tap' }
  /** Chips at the seam in a cave's wall that the player stands by. */
  | { type: 'chip' }
  /** Rings the bell on the counter of the Cloakroom. */
  | { type: 'ring' };

/**
 * Why nothing came of it. `away`: too far off. `bare`: the tree has been
 * shaken, and has to bear again first. `net`: they have no net, and Eudora lends one.
 * `empty`: they carry no wood. `full`: there is no room for it in the stove.
 * `runs`: a light is still on its way through Dullstone. `lies`: somebody else fishes by one.
 * `pegs`: nothing of theirs hangs in the Cloakroom. `swims`: it is in the pool already.
 * `hammer`: they have none for gems. `chipped`: the seam has given its gem today.
 */
export type MidwayProblem =
  | 'away'
  | 'bare'
  | 'net'
  | 'empty'
  | 'full'
  | 'runs'
  | 'lies'
  | 'hammer'
  | 'chipped'
  | 'trading'
  | 'pegs'
  | 'swims';

/** From the room. */
export type MidwayMessage =
  /** Fruit came down so many seconds ago. Told to everybody, and on joining. */
  | { type: 'fell'; tree: string; fruit: FruitId; ago: number; by?: string }
  /** These caps of Toadstools have turned round, or, on joining, are not at rest. */
  | { type: 'caps'; caps: CapMove[] }
  /** So many fish have been landed at the Lowering since dawn: when that changes, and on joining. */
  | { type: 'quarry'; landed: number }
  /** The fire in the Rest of Winter: whenever somebody feeds it, and on joining. */
  | ({ type: 'hearth'; by?: string } & HearthState)
  /** The player has an armful of wood now, or has not. */
  | { type: 'wood'; carries: boolean }
  /**
   * How the crystals of Dullstone look now, and the light that was sent on its way so many
   * seconds ago, if there is one: whenever somebody taps one, and on joining.
   */
  | { type: 'geode'; ways: number[]; run?: GeodeRun; ago?: number }
  /** The seams that have given the player their gem today, by id. */
  | { type: 'seams'; bare: string[] }
  /** A gem is in the player's pouch, out of this seam. `first`: they never had one. */
  | { type: 'gem'; seam: string; gem: string; first?: true }
  /**
   * The player's own old whispers in the Cloakroom, those of them that they met again, and
   * for how many seconds yet they swim, if they do.
   */
  | { type: 'cloaks'; hung: string[]; met: string[]; swim?: number }
  /** One came up with a fish: `first` if it had not before, with the keepsake that it may have brought. */
  | { type: 'whisper'; enchant: string; first?: true; decor?: string }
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
  if (type === 'wood' || type === 'feed' || type === 'tap' || type === 'chip' || type === 'ring')
    return { type };
  return undefined;
}
