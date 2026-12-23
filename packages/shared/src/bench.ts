import type { BenchRules, MadeKind, Recipe } from '@fishly/content';
import { toHandOver } from './quests.ts';
import { hasAll } from './stock.ts';
import type { FishVariant } from './variants.ts';

/**
 * The workbench: what it asks, and what the page and the room say to each other.
 * Both ask `whyNot`, so a button is grey exactly when the room would refuse.
 */

/** The most of one thing made in one go. */
export const MOST_AT_ONCE = 20;

/** From the browser. */
export type BenchRequest =
  | { type: 'make'; recipeId: string; times: number }
  /** Show its parts under the player panel, or with null none. */
  | { type: 'follow'; recipeId: string | null };

/**
 * Why a request was turned down. `away`: not at a bench. `needs`: something has to be
 * done first. `full`: the pouch or the bait box holds no more. The rest say what is short.
 */
export type BenchProblem =
  | 'away'
  | 'level'
  | 'needs'
  | 'parts'
  | 'fish'
  | 'coins'
  | 'owned'
  | 'full'
  | 'trading'
  | 'unknown';

/** From the room. */
export type BenchMessage =
  /** `xp` for the first of a thing that is made once. */
  | { type: 'made'; recipeId: string; times: number; xp: number }
  | { type: 'refused'; problem: BenchProblem };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const isId = (id: unknown): id is string => typeof id === 'string' && CONTENT_ID.test(id);

/** A request from a browser, or nothing if it is not one. */
export function readBenchRequest(value: unknown): BenchRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, recipeId, times } = value as Record<string, unknown>;
  if (type === 'follow') {
    return isId(recipeId) || recipeId === null ? { type, recipeId } : undefined;
  }
  if (type !== 'make' || !isId(recipeId)) return undefined;
  if (!Number.isInteger(times)) return undefined;
  const count = times as number;
  return count >= 1 && count <= MOST_AT_ONCE ? { type, recipeId, times: count } : undefined;
}

export const madeAgain = ({ makes }: Recipe, { again }: BenchRules): boolean =>
  again.includes(makes.kind);

type Carried = { fishId: string; grams: number; favourite: boolean } & FishVariant;

/**
 * The fish a recipe would take, the lightest first. Favourites are never taken, nor
 * one more special than what is asked for, so nobody gives one up by mistake.
 */
export function fishFor<F extends Carried>({ fish: asked }: Recipe, carried: Iterable<F>): F[] {
  if (!asked) return [];
  if (asked.species) return toHandOver(carried, asked.species);
  return [...carried]
    .filter((fish) => fish.coat === asked.coat && !fish.favourite && !fish.shiny && !fish.blessed)
    .sort((a, b) => a.grams - b.grams);
}

/** All of a player that a recipe asks after. */
export interface Maker<F extends Carried = Carried> {
  level: number;
  coins: number;
  pouch: ReadonlyMap<string, number>;
  fish: Iterable<F>;
  owns: (kind: MadeKind, id: string) => boolean;
  /** How many more of a bait or a relic there is room for. */
  roomFor: (kind: MadeKind, id: string) => number;
  /** Whether they have done what the recipe needs besides. */
  hasDone: (needs: NonNullable<Recipe['needs']>) => boolean;
}

/** Why somebody cannot make this many now, or nothing if they can. */
export function whyNot(
  recipe: Recipe,
  times: number,
  maker: Maker,
  bench: BenchRules,
): BenchProblem | undefined {
  const { makes, level, needs, parts, fish, coins } = recipe;
  if (maker.level < level) return 'level';
  if (madeAgain(recipe, bench)) {
    if (maker.roomFor(makes.kind, makes.id) < times * (makes.count ?? 1)) return 'full';
  } else {
    if (times !== 1) return 'unknown';
    if (maker.owns(makes.kind, makes.id)) return 'owned';
  }
  if (needs && !maker.hasDone(needs)) return 'needs';
  const all = parts.map(({ id, count }) => ({ id, count: count * times }));
  if (!hasAll(all, maker.pouch)) return 'parts';
  if (fish && fishFor(recipe, maker.fish).length < fish.count * times) return 'fish';
  return maker.coins < coins * times ? 'coins' : undefined;
}
