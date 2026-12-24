import type { AreaId, DreamRules, DreamWord } from '@fishly/content';

/**
 * Whispering to the giant of Emberjaw and fishing in what he dreams of it
 * (`packages/content/src/dreams.ts`). What a player's dream is follows from the
 * word and the moment it was whispered, so the room says that once, and it and
 * the page reckon the rest alike.
 */

/** From the browser: a word for the horn in his ear. */
export interface DreamRequest {
  type: 'whisper';
  word: string;
}

export function readDreamRequest(value: unknown): DreamRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, word } = value as Record<string, unknown>;
  if (type !== 'whisper' || typeof word !== 'string' || word.length > 20) return undefined;
  return { type, word };
}

/** `away`: not by the horn. `shut`: nobody has taught them that word. */
export type DreamProblem = 'away' | 'shut' | 'trading';

/** From the room. */
export type DreamMessage =
  /** He dreams of this word since so many seconds ago: this player's own dream. */
  | { type: 'dream'; word: string; ago: number }
  /** He has turned over, and the dream is done with. */
  | { type: 'woke' }
  /** The dreams a player has landed a fish in, by their words: on joining, and when it is more. */
  | { type: 'dreamt'; words: string[] }
  | { type: 'unheard'; problem: DreamProblem };

/** The record that keeps the dreams a player has fished in, among their quests. */
export const DREAMS_RECORD = 'dreams';

export const wordOf = ({ words }: DreamRules, id: string): DreamWord | undefined =>
  words.find((word) => word.id === id);

/** How long a dream has left, or nothing once it is over. */
export function dreamLeft({ lasts }: DreamRules, since: number): number | undefined {
  const left = lasts - since;
  return since >= 0 && left > 0 ? left : undefined;
}

/** The water of a dream so many seconds after its word: whose it is, and how soon fish bite in it. */
export function dreamWater(
  rules: DreamRules,
  word: string,
  since: number,
): { area: AreaId; habitat: string; wait?: number } | undefined {
  const dream = wordOf(rules, word);
  const left = dreamLeft(rules, since);
  if (!dream || left === undefined) return undefined;
  const { last, wait } = rules.deepest;
  return { area: rules.area, habitat: dream.habitat, ...(left <= last && { wait }) };
}
