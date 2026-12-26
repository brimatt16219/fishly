import type { OnceGift } from '@fishly/content';
import type { QuestStanding } from './quests.ts';

/**
 * Small things that somebody gives a player once and never again
 * (`packages/content/src/onceGifts.ts`). The room decides by this, and the page
 * asks the same to know whether to put it on a button.
 */

/** The record in which the room keeps, beside the quests, which of them a player has had. */
export const GIVEN_RECORD = 'once-gifts';

/** Whether a player may have a gift now: they are who it is for, and have not had it. */
export function mayHaveGift(
  { id, needs }: OnceGift,
  { level, visited, records }: Pick<QuestStanding, 'level' | 'visited' | 'records'>,
  given: readonly string[],
): boolean {
  if (given.includes(id) || level < (needs.level ?? 1)) return false;
  if (needs.visited !== undefined && !visited.includes(needs.visited)) return false;
  return (
    needs.quest === undefined || records.some(({ quest, done }) => done && quest === needs.quest)
  );
}
