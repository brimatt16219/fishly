import type { BookRules, FishSpecies } from '@fishly/content';
import { masteryTier } from './book.ts';

/**
 * Titles: a few words a player may wear under their name. The server keeps
 * and sends only the title's id; the words come from the game data. So far
 * each is for mastering one species. Bosses and collections will add more.
 */
const MASTER = 'master:';

/** The id of the title for mastering a species. */
export function masterTitle(fishId: string): string {
  return `${MASTER}${fishId}`;
}

function mastered(title: string, fish: readonly FishSpecies[]): FishSpecies | undefined {
  if (!title.startsWith(MASTER)) return undefined;
  const fishId = title.slice(MASTER.length);
  return fish.find((species) => species.id === fishId);
}

/** A title in words, or nothing if the game has no such title. */
export function titleWords(title: string, fish: readonly FishSpecies[]): string | undefined {
  const species = mastered(title, fish);
  return species && `${species.name} Master`;
}

/** Whether a player who has caught this many of each species has earned a title. */
export function titleEarned(
  title: string,
  content: { fish: readonly FishSpecies[]; book: BookRules },
  catchesOf: (fishId: string) => number,
): boolean {
  const species = mastered(title, content.fish);
  if (!species) return false;
  return masteryTier(catchesOf(species.id), content.book) >= content.book.title;
}
