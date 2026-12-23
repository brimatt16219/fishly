import type { BookRules, FishSpecies, GuildRules } from '@fishly/content';
import { masteryTier } from './book.ts';

/**
 * Titles: a few words a player may wear under their name. The server keeps
 * and sends only the title's id; the words come from the game data. They are
 * for mastering one species, or for the points earned for guilds over all
 * months. Bosses and collections will add more.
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
  fish: readonly FishSpecies[],
  { titles }: Pick<GuildRules, 'titles'>,
): string | undefined {
  const species = mastered(title, fish);
  return species ? `${species.name} Master` : titles.find(({ id }) => id === title)?.words;
}

/** Whether a player who has caught this many of each species, and earned these points for guilds, has earned a title. */
export function titleEarned(
  title: string,
  content: { fish: readonly FishSpecies[]; book: BookRules; guilds: Pick<GuildRules, 'titles'> },
  catchesOf: (fishId: string) => number,
  guildPoints = 0,
): boolean {
  const forGuilds = content.guilds.titles.find(({ id }) => id === title);
  if (forGuilds) return guildPoints >= forGuilds.points;
  const species = mastered(title, content.fish);
  if (!species) return false;
  return masteryTier(catchesOf(species.id), content.book) >= content.book.title;
}
