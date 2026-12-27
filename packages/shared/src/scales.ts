import { FISH, GREAT_PAGE, type WeighhouseRules } from '@fishly/content';
import type { FishVariant } from './variants.ts';

/**
 * The scales of the Weighhouse: how heavy a player's stone is, when the bowls
 * hang level, and which fish may be laid in. The page shows the bowls by it as
 * fish are chosen, and the room decides by it.
 */

/** Kept as one more quest without an end: until when the player's basin holds water, in milliseconds since 1970. */
export const SCALES_RECORD = 'weighhouse-basin';

/** How heavy a stone is for somebody whose heaviest fish weighs so many grams. In grams, to the hundred. */
export function stoneGrams({ stone }: WeighhouseRules, heaviest: number): number {
  return Math.round((stone.base + stone.per * Math.sqrt(heaviest / 1000)) * 10) * 100;
}

/** The least and the most that lies in the bowl when the scales hang level, in grams. */
export function levelBetween({ within }: WeighhouseRules, stone: number): [number, number] {
  return [Math.ceil(stone * (1 - within)), Math.floor(stone * (1 + within))];
}

export function hangsLevel(rules: WeighhouseRules, laid: number, stone: number): boolean {
  const [least, most] = levelBetween(rules, stone);
  return laid >= least && laid <= most;
}

/** How far the beam leans, from -1 with nothing laid in, over 0 when level, to 1 with twice the stone or more. */
export function leanOf(rules: WeighhouseRules, laid: number, stone: number): number {
  if (hangsLevel(rules, laid, stone)) return 0;
  return Math.max(-1, Math.min(1, laid / stone - 1));
}

/** From so many kilograms a fish is a giant, which nothing in a bag weighs up to. */
const GIANT_FROM = 10_000;
const GREAT = new Set(
  FISH.filter(({ area, weight }) => area === GREAT_PAGE || weight.max >= GIANT_FROM).map(
    ({ id }) => id,
  ),
);
/** A great fish of a hunt or a giant: too heavy to be measured against what others land. */
export const isGreat = (fishId: string): boolean => GREAT.has(fishId);

/**
 * The heaviest fish a stone goes by, in grams. The great fish of the hunts and
 * the giants are left out: one of them would make a stone that nothing in a bag weighs up to.
 */
export function heaviestForStone(
  records: Iterable<{ fishId: string; heaviestGrams: number }>,
): number {
  let most = 0;
  for (const { fishId, heaviestGrams } of records) {
    if (!isGreat(fishId)) most = Math.max(most, heaviestGrams);
  }
  return most;
}

/** Favourites, special fish and great ones are never laid in, so that nobody loses one by mistake. */
export const mayLay = (fish: { favourite: boolean; fishId?: string } & FishVariant): boolean =>
  !fish.favourite && !fish.shiny && !fish.blessed && !fish.coat && !isGreat(fish.fishId ?? '');

/** From the browser: lays these fish in the bowl, by their items' ids. They are gone if the scales hang level. */
export interface ScalesRequest {
  fish: string[];
}

/**
 * `away`: not at the bowl. `fish`: one of them is not there to give.
 * `uneven`: they do not weigh what the stone does. `open`: the basin is full already.
 */
export type ScalesProblem = 'away' | 'fish' | 'uneven' | 'open' | 'trading';

export type ScalesMessage =
  /** Milliseconds the basin still holds water. Sent on joining and when it fills. */
  { type: 'basin'; left: number; filled?: true } | { type: 'refused'; problem: ScalesProblem };

const ITEM_ID = /^[A-Za-z0-9-]{1,64}$/;
/** No bag needs more in one message, whatever the rules allow. */
const MOST_NAMED = 40;

export function readScalesRequest(value: unknown): ScalesRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { fish } = value as { fish?: unknown };
  if (!Array.isArray(fish) || fish.length === 0 || fish.length > MOST_NAMED) return undefined;
  if (!fish.every((id) => typeof id === 'string' && ITEM_ID.test(id))) return undefined;
  // The same fish does not weigh twice.
  return new Set(fish).size === fish.length ? { fish: [...(fish as string[])] } : undefined;
}

/** Until when a basin holds water, as it was saved. */
export function readBasin(found: readonly string[]): number {
  const until = Number(found[0] ?? 0);
  return Number.isSafeInteger(until) && until > 0 ? until : 0;
}
