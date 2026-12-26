import { type BookRules, type FishSpecies, isWonder, type Title } from '@fishly/content';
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

/** The rank of a crew, the level and the guild's points from which a title is among the hardest. */
const HARD = { rank: 5, level: 200, points: 200_000 };

/** Whether a title shimmers: those for what hardly anybody does. */
export function titleShimmers(
  title: string,
  { fish, titles }: { fish: readonly FishSpecies[]; titles: readonly Title[] },
): boolean {
  const species = mastered(title, fish);
  if (species) return species.rarity === 'mythic' || isWonder(species.rarity);
  const earn = titles.find(({ id }) => id === title)?.earn;
  switch (earn?.by) {
    case 'book':
      return true;
    case 'boss':
      return earn.unhurt === true;
    case 'crew':
      return earn.rank >= HARD.rank;
    case 'level':
      return earn.level >= HARD.level;
    case 'guildPoints':
      return earn.points >= HARD.points;
    default:
      return false;
  }
}
