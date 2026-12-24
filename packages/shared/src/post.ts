import type { Present, Sent } from '@fishly/content';

/**
 * Letters from the maker of the game, which wait in the mailbox of every large
 * town. The room decides who has which, and gives what comes with them.
 */

/** A letter as its reader has it. What is in it is told only once it is opened, at a mailbox. */
export interface LetterView {
  id: number;
  title: string;
  /** When it was written, in milliseconds since 1970, and when it goes if nobody opens it. */
  at: number;
  until?: number;
  opened: boolean;
  lines?: readonly string[];
  /** What came with it, and whether it has been taken out. */
  presents?: readonly Present[];
  taken?: boolean;
}

/** From the browser. */
export type PostRequest =
  /** What is in the mailbox, standing at one. */
  { type: 'look' } | { type: 'open' | 'take'; id: number };

/** Why nothing came of it. `full`: no room in the bag. `gone`: it is not there any more. */
export type PostProblem = 'away' | 'full' | 'gone' | 'trading' | 'unknown';

/** From the room. */
export type PostMessage =
  /** How many wait to be opened, or to have something taken out. Told wherever one is. */
  | { type: 'waits'; count: number; sent?: Sent }
  | { type: 'letters'; letters: LetterView[] }
  /** Taken out. `had`: what they had already, of things one has once. */
  | { type: 'taken'; id: number; got: Present[]; had: Present[] }
  | { type: 'refused'; problem: PostProblem };

/** What came with the last letter they opened, as one could tell by the weight of it, or nothing if there was none. */
export function lastSent(
  letters: readonly Pick<LetterView, 'at' | 'opened' | 'presents'>[],
): Sent | undefined {
  const [last] = letters.filter(({ opened }) => opened).sort((a, b) => b.at - a.at);
  if (!last) return undefined;
  const gives = (last.presents ?? []).map(({ give }) => give);
  if (gives.length === 0) return 'words';
  // A fish is what one would remember, and then whatever has a shape.
  if (gives.includes('fish')) return 'fish';
  if (gives.some((give) => give !== 'coins' && give !== 'bait')) return 'thing';
  return gives.includes('bait') ? 'bait' : 'coins';
}

/** Whether a letter still wants something of its reader. */
export const letterWaits = ({
  opened,
  taken,
  presents,
}: Pick<LetterView, 'opened' | 'taken' | 'presents'>): boolean =>
  !opened || (!taken && (presents?.length ?? 0) > 0);

/** A request from a browser, or nothing if it is not one. */
export function readPostRequest(value: unknown): PostRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, id } = value as Record<string, unknown>;
  if (type === 'look') return { type };
  if (type !== 'open' && type !== 'take') return undefined;
  return Number.isSafeInteger(id) && (id as number) > 0 ? { type, id: id as number } : undefined;
}
