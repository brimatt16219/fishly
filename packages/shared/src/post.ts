import type { Present } from '@fishly/content';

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
  | { type: 'waits'; count: number }
  | { type: 'letters'; letters: LetterView[] }
  /** Taken out. `had`: what they had already, of things one has once. */
  | { type: 'taken'; id: number; got: Present[]; had: Present[] }
  | { type: 'refused'; problem: PostProblem };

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
