import type { AreaId, Berth, RaftmarketRules, Swap } from '@fishly/content';
import { deckHeight, type Pose, toBoat } from './sail.ts';

/**
 * Raftmarket: where its rafts are tied up at a moment and where they go next,
 * what its stalls want there, and which water is theirs. Page, room and every
 * server work it out by these from the time alone. Players on it are placed as
 * on a boat's deck, by its id in place of an owner's, as on the Dawdler.
 */

/** One stay at a berth, counted from 1970, and how long it still lasts. */
export interface Stay {
  number: number;
  /** Seconds until it casts off. */
  left: number;
}

/** The stay it is at a moment, in milliseconds since 1970. */
export function stayAt({ staySeconds }: RaftmarketRules, milliseconds: number): Stay {
  const passed = milliseconds / 1000 / staySeconds;
  const number = Math.floor(passed);
  return { number, left: (number + 1 - passed) * staySeconds };
}

const inTurn = <T>(list: readonly T[], number: number): T => {
  const one = list[((number % list.length) + list.length) % list.length];
  if (one === undefined) throw new Error('Raftmarket has nowhere to go');
  return one;
};

/** Where it is tied up for a stay. The next stay's is always known, so it can be told a day ahead. */
export const berthOf = ({ berths }: RaftmarketRules, stay: number): Berth => inTurn(berths, stay);

/** The rafts always lie the same way round, their stalls to the first camera. */
export function raftAt(rules: RaftmarketRules, stay: number): Pose {
  const { x, z } = berthOf(rules, stay);
  return { x, z, facing: 0 };
}

/** What a stall wants for something during a stay. */
export const wantOf = ({ wants }: Pick<Swap, 'wants'>, stay: number): Swap['wants'][number] =>
  inTurn(wants, stay);

/** Where a bobber at a spot in the sea lies: in its shade, on its boards, or clear of it. */
export function raftWater(
  rules: RaftmarketRules,
  at: Pose,
  { x, z }: { x: number; z: number },
): 'shade' | 'boards' | undefined {
  if (Math.hypot(x - at.x, z - at.z) > rules.shade) return undefined;
  const spot = toBoat(at, x, z);
  return deckHeight(rules.body, spot.x, spot.z) === undefined ? 'shade' : 'boards';
}

/** Its water, as a cast there is told it. */
export const shadeOf = ({ area, water }: RaftmarketRules): { area: AreaId; habitat: string } => ({
  area,
  habitat: water,
});

// ---------------------------------------------------------------- the stalls

/** From the browser: gives a stall what it wants for something. `stay` is the one the page showed. */
export interface SwapRequest {
  swap: string;
  stay: number;
}

/**
 * `away`: not at that stall. `changed`: the rafts have moved on, and it wants
 * something else now. `full`: no more of that bait fits in the box.
 */
export type SwapProblem = 'away' | 'changed' | 'fish' | 'owned' | 'full' | 'trading' | 'unknown';

export type SwapMessage =
  { type: 'swapped'; swap: string } | { type: 'refused'; problem: SwapProblem };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;

export function readSwapRequest(value: unknown): SwapRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { swap, stay } = value as Record<string, unknown>;
  if (typeof swap !== 'string' || !CONTENT_ID.test(swap)) return undefined;
  return Number.isSafeInteger(stay) ? { swap, stay: stay as number } : undefined;
}

/** Why something cannot be given to a player now, or nothing if it can. The page and the room ask the same. */
export function whyNoSwap(
  swap: Swap,
  stay: number,
  player: {
    /** How many of a species they carry that may be handed over (`toHandOver`). */
    carries: (fish: string) => number;
    owns: (bobber: string) => boolean;
    /** How many more pieces of a bait fit in the box. */
    roomFor: (bait: string) => number;
  },
): Extract<SwapProblem, 'fish' | 'owned' | 'full'> | undefined {
  const { kind, id, count = 1 } = swap.gives;
  if (kind === 'bobber' && player.owns(id)) return 'owned';
  if (kind === 'bait' && player.roomFor(id) < count) return 'full';
  const want = wantOf(swap, stay);
  return player.carries(want.fish) < want.count ? 'fish' : undefined;
}

// ---------------------------------------------------------------- boats tied up

/** As a boat's place in the shared state says which carrier it is tied up to, and at which of its spots. */
const EACH = 20;
/** One number for a spot beside one of the carriers, by its place among them. 0 is for a boat that is not tied up. */
export const hitchCode = (carrier: number, spot: number): number => carrier * EACH + spot + 1;
export function readHitch(code: number): { carrier: number; spot: number } | undefined {
  if (!(code > 0)) return undefined;
  return { carrier: Math.floor((code - 1) / EACH), spot: (code - 1) % EACH };
}
