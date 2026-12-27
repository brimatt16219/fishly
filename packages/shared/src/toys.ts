import type { Toy, ToyRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';

/**
 * Fireworks and toys (`packages/content/src/toys.ts`): what a player has of them, and whether
 * one may be let off here and now. The room decides by it; the page only asks.
 */

/**
 * Kept as one more quest without an end: `found` has each with how many, as `id:count`, and
 * `count` grows with every change, for a record is saved only when it has grown.
 */
export const TOYS_RECORD = 'toys';

export function readBox(
  { toys, most }: ToyRules,
  record: Pick<QuestRecord, 'found'> | undefined,
): Map<string, number> {
  const box = new Map<string, number>();
  for (const one of record?.found ?? []) {
    const [id = '', count = ''] = one.split(':');
    const toy = toys.find((entry) => entry.id === id);
    const has = Math.floor(Number(count));
    if (toy && has > 0) box.set(id, Math.min(has, toy.kind === 'toy' ? 1 : most));
  }
  return box;
}

export const writeBox = (box: ReadonlyMap<string, number>): string[] =>
  [...box].filter(([, count]) => count > 0).map(([id, count]) => `${id}:${count}`);

/** How many more of one a player may buy. A toy is bought once. */
export const roomFor = ({ most }: ToyRules, toy: Toy, has: number): number =>
  Math.max(0, (toy.kind === 'toy' ? 1 : most) - has);

/** One that was let off: whose, where, and when, in seconds of a clock that only goes forward. */
export interface LetOff {
  by: string;
  x: number;
  z: number;
  at: number;
}

export type ToyLimit = 'rest' | 'enough' | 'crowded';

/** Why somebody may not let one off here now: they just did, had enough, or the spot has. */
export function toyLimit(
  { limits }: ToyRules,
  before: readonly LetOff[],
  now: LetOff,
): ToyLimit | undefined {
  const lately = before.filter(({ at }) => now.at - at < limits.span);
  const own = lately.filter(({ by }) => by === now.by);
  if (own.some(({ at }) => now.at - at < limits.rest)) return 'rest';
  if (own.length >= limits.each) return 'enough';
  const near = lately.filter(({ x, z }) => Math.hypot(x - now.x, z - now.z) <= limits.near);
  return near.length >= limits.spot ? 'crowded' : undefined;
}

export type ToyRequest = { type: 'buy'; toy: string; count: number } | { type: 'use'; toy: string };

export type ToyProblem =
  ToyLimit | 'away' | 'busy' | 'coins' | 'inside' | 'none' | 'plenty' | 'trading';

export type ToyMessage =
  /** What is in the player's box, by id. `got` is what was bought just now. */
  | { type: 'box'; box: Record<string, number>; got?: { toy: string; count: number } }
  /** Somebody near let one off. Where is in tenths of a metre, and whole, which is a few bytes. */
  | { type: 'lit'; toy: string; by: string; x: number; z: number }
  | { type: 'refused'; problem: ToyProblem };

const ID = /^[a-z-]{1,32}$/;

export function readToyRequest(value: unknown): ToyRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, toy, count } = value as Record<string, unknown>;
  if (typeof toy !== 'string' || !ID.test(toy)) return undefined;
  if (type === 'use') return { type, toy };
  if (type !== 'buy' || !Number.isInteger(count)) return undefined;
  return (count as number) >= 1 && (count as number) <= 99
    ? { type, toy, count: count as number }
    : undefined;
}
