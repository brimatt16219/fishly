import { type AreaId, RARITY_IDS, type RarityId, type UnlandedRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import type { FishSize } from './weight.ts';

/**
 * The Unlanded (`packages/content/src/unlanded.ts`): which fish count as lost, which of them
 * are kept, what telling one does, and which bites in the pool. The room decides by this and
 * the page shows by it.
 *
 * **What a page may know.** A fish that got away is a secret until it is landed, here as
 * everywhere. A page is told what its player has seen at the bite already, how rare it was
 * and how it splashed, with the area where they stood and the day: a `LostView`. Which fish
 * it was, and what it weighed, comes with the result of landing it and not a moment sooner,
 * not in the telling either.
 */

/** Kept as one more quest without an end: the card is owed, and how many were ever told and landed. */
export const UNLANDED_RECORD = 'unlanded-card';

/** What an area of fish that nobody believes is worth to a page of the book: it counts for no other. */
export const HEARSAY_PAGE: AreaId = 'hearsay';

export type LostHow = 'slipped' | 'missed';

/** A fish that got away, as the room and the database keep it. Its first three fields never leave them. */
export interface LostFish {
  fishId: string;
  grams: number;
  size: FishSize;
  id: string;
  rarity: RarityId;
  /** How it splashed at the bite, as its player saw (`Tell`). */
  splash: 1 | 2 | 3;
  /** Where it was hooked: also for one that comes back in open water (task 5.61). */
  area: AreaId;
  habitat: string;
  how: LostHow;
  /** Milliseconds since 1970. */
  at: number;
  /** What was said of it in the chair, by the ids of the phrases. None: it has not been told. */
  said: readonly string[];
  /** When it was told, which puts it in the pool. */
  toldAt?: number;
  /** When it was landed out of the pool, which ends it. */
  landedAt?: number;
}

/** The same as its player's page has it. Once landed, it is no secret any more. */
export interface LostView {
  id: string;
  rarity: RarityId;
  splash: 1 | 2 | 3;
  area: AreaId;
  how: LostHow;
  at: number;
  said: readonly string[];
  landed?: { fishId: string; grams: number };
}

export const viewLost = (fish: LostFish): LostView => ({
  id: fish.id,
  rarity: fish.rarity,
  splash: fish.splash,
  area: fish.area,
  how: fish.how,
  at: fish.at,
  said: fish.said,
  ...(fish.landedAt !== undefined && { landed: { fishId: fish.fishId, grams: fish.grams } }),
});

const rank = (rarity: RarityId): number => RARITY_IDS.indexOf(rarity);

/** Whether a fish that got away was a great one, of which a card comes. */
export const isGreatLoss = (rules: UnlandedRules, rarity: RarityId): boolean =>
  rank(rarity) >= rank(rules.least);

/**
 * What becomes of the list as one more gets away: the fish kept, and the one that gives way
 * to it, if there is no room. The greatest are kept: what gives way is the least rare that
 * was not told yet, the oldest of those, and only to one as rare or rarer. A fish that was
 * told stays until it is landed.
 */
export function keepLost(
  rules: UnlandedRules,
  kept: readonly LostFish[],
  fresh: LostFish,
): { keeps: boolean; drops?: string } {
  const waiting = kept.filter(({ landedAt }) => landedAt === undefined);
  if (waiting.length < rules.keeps) return { keeps: true };
  const [least] = waiting
    .filter(({ toldAt }) => toldAt === undefined)
    .sort((a, b) => rank(a.rarity) - rank(b.rarity) || a.at - b.at);
  if (!least || rank(least.rarity) > rank(fresh.rarity)) return { keeps: false };
  return { keeps: true, drops: least.id };
}

/** Those landed so long ago that the wall has no more room for them, by id. */
export const forgotten = (rules: UnlandedRules, kept: readonly LostFish[]): string[] =>
  kept
    .filter(({ landedAt }) => landedAt !== undefined)
    .sort((a, b) => (b.landedAt ?? 0) - (a.landedAt ?? 0))
    .slice(rules.landed)
    .map(({ id }) => id);

/** What a telling is refused for, if anything. */
export function whyNotTold(
  rules: UnlandedRules,
  fish: Pick<LostFish, 'toldAt' | 'landedAt'> | undefined,
  said: readonly string[],
): UnlandedProblem | undefined {
  if (!fish || fish.landedAt !== undefined) return 'gone';
  if (fish.toldAt !== undefined) return 'told';
  const isFine =
    said.length >= 1 &&
    said.length <= rules.most &&
    new Set(said).size === said.length &&
    said.every((id) => rules.phrases.some((phrase) => phrase.id === id));
  return isFine ? undefined : 'words';
}

/** How many times its size an outline is, after so many things were said of it. */
export function grownBy(rules: UnlandedRules, said: number): number {
  let times = 1;
  for (let i = 0; i < Math.min(said, rules.most); i++) times *= 1 + rules.grows;
  return times;
}

/** What its player said that it weighed, in grams: a joke on the card, and nothing it is ever paid by. */
export const saidGrams = (
  rules: UnlandedRules,
  { grams, said }: Pick<LostFish, 'grams' | 'said'>,
): number => Math.round(grams * grownBy(rules, said.length));

/** Which fish bites in the pool: the one told last. One that has just slipped again leaves the next cast alone. */
export function nextInPool(kept: readonly LostFish[], sulks: boolean): LostFish | undefined {
  if (sulks) return undefined;
  return kept
    .filter(({ toldAt, landedAt }) => toldAt !== undefined && landedAt === undefined)
    .sort((a, b) => (b.toldAt ?? 0) - (a.toldAt ?? 0))[0];
}

/** What a player's record says: how many they ever told and landed. No record: no card was ever owed. */
export interface UnlandedDeeds {
  card: boolean;
  told: number;
  landed: number;
}
export function readUnlanded(
  record: Pick<QuestRecord, 'count' | 'found'> | undefined,
): UnlandedDeeds {
  const landed = Number(record?.found[0] ?? 0);
  return {
    card: record !== undefined,
    told: record?.count ?? 0,
    landed: Number.isSafeInteger(landed) && landed > 0 ? landed : 0,
  };
}
export const writeUnlanded = ({
  told,
  landed,
}: Pick<UnlandedDeeds, 'told' | 'landed'>): QuestRecord => ({
  quest: UNLANDED_RECORD,
  step: 0,
  count: told,
  found: [String(landed)],
  done: false,
});

// ---- messages

/** From the browser: picks up the card, or tells a fish in the chair, with one to three things that it did. */
export type UnlandedRequest = { type: 'take' } | { type: 'tell'; fish: string; said: string[] };

/**
 * `away`: not in the chair. `gone`: no such fish. `told`: it was told already. `words`: not
 * so many things of that kind may be said. `none`: no card lies there.
 */
export type UnlandedProblem = 'away' | 'busy' | 'trading' | 'gone' | 'told' | 'words' | 'none';

export type UnlandedMessage =
  /** The card: lying at the player's feet as soon as they stand on land, or picked up just now. */
  | { type: 'card'; is: 'lying' | 'taken' }
  /** All that is kept for the player, and what they have ever done here. Nobody else is ever sent it. */
  | { type: 'lost'; fish: LostView[]; told: number; landed: number }
  | { type: 'told'; fish: string }
  /** What got away just now may come back by itself to the water it was lost in. */
  | { type: 'about' }
  | { type: 'refused'; problem: UnlandedProblem };

const ID = /^[0-9a-f-]{36}$/;
const WORD = /^[a-z]{2,16}$/;

export function readUnlandedRequest(value: unknown): UnlandedRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, fish, said } = value as Record<string, unknown>;
  if (type === 'take') return { type };
  if (type !== 'tell' || typeof fish !== 'string' || !ID.test(fish)) return undefined;
  if (!Array.isArray(said) || said.length > 9) return undefined;
  if (!said.every((one): one is string => typeof one === 'string' && WORD.test(one))) {
    return undefined;
  }
  return { type, fish, said: [...said] };
}
