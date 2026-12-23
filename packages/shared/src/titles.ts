import type { BookRules, FishSpecies, Title } from '@fishly/content';
import { masteryTier } from './book.ts';
import { type Deeds, type EarnRules, isEarned } from './loadout.ts';

/**
 * Titles: a few words a player may wear under their name. The server keeps
 * and sends only the title's id; the words come from the game data. One is
 * for each species mastered, and the others are listed (`TITLES`), each with
 * what earns it.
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
export function titleWords(
  title: string,
  { fish, titles }: { fish: readonly FishSpecies[]; titles: readonly Title[] },
): string | undefined {
  const species = mastered(title, fish);
  return species ? `${species.name} Master` : titles.find(({ id }) => id === title)?.name;
}

/** Whether a player who has caught this many of each species, and done this, has earned a title. */
export function titleEarned(
  title: string,
  content: { titles: readonly Title[]; book: BookRules } & EarnRules,
  catchesOf: (fishId: string) => number,
  deeds: Deeds = {},
): boolean {
  const listed = content.titles.find(({ id }) => id === title);
  if (listed) return isEarned(listed.earn, content, [], deeds);
  const species = mastered(title, content.fish);
  if (!species) return false;
  return masteryTier(catchesOf(species.id), content.book) >= content.book.title;
}
