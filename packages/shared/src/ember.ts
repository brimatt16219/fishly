/** What pages and the room tell each other about the places of the Ember Isles that have a rule of their own. */

export type EmberRequest =
  /** Blow a bobber at the kiln: a fish from the bag by its item id, one of a part and one of a bait. */
  | { type: 'blow'; fish: string; partId: string; baitId: string }
  /** Plant a scale of a fish in the bag, by its item id. The fish stays. */
  | { type: 'plant'; fish: string }
  /** Take out what is growing, for good, to plant something else. */
  | { type: 'dig' };

export type EmberProblem =
  /** Not standing there. */
  | 'away'
  | 'busy'
  | 'trading'
  /** That fish is not in the bag, or is a favourite, or one too good to melt. */
  | 'fish'
  | 'kept'
  | 'stuff'
  | 'coins'
  /** They have one just like it. */
  | 'owned'
  /** The bed is still full of clinker, or has something in it, or nothing. */
  | 'shut'
  | 'full'
  | 'empty';

/** A player's own bed, as their page is told of it. */
export interface BedView {
  /** The species the scale was from: its colours are the petals'. */
  fishId: string;
  /** The flower it is or will be, by its id. */
  flower: string;
  /** Milliseconds until it is out: 0 once it is. */
  left: number;
}

export type EmberMessage =
  | { type: 'bed'; bed: BedView | null }
  /** It worked, and this is the bobber, which is on the line now. */
  | { type: 'blown'; bobberId: string }
  | { type: 'refused'; problem: EmberProblem };

const isId = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 64;

export function readEmberRequest(value: unknown): EmberRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, fish, partId, baitId } = value as Record<string, unknown>;
  if (type === 'dig') return { type };
  if (type === 'plant') return isId(fish) ? { type, fish } : undefined;
  if (type !== 'blow' || !isId(fish) || !isId(partId) || !isId(baitId)) return undefined;
  return { type, fish, partId, baitId };
}
