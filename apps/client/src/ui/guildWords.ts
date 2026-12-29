import {
  AREAS,
  BAITS,
  FISH,
  GUILDS,
  type GuildGift,
  LOOKS,
  RARITIES,
  RELICS,
  VARIANTS,
} from '@fishly/content';
import { fishName, type GuildNews, type GuildProblem } from '@fishly/shared';
import { formatWeight } from '../fishing/format';

export const GUILD_PROBLEMS: Record<GuildProblem, string> = {
  level: `Joining a guild opens at level ${GUILDS.joinLevel}, and founding one at level ${GUILDS.found.level}.`,
  coins: 'Not enough coins.',
  rating: 'The guild has not reached the rating for that yet.',
  days: `That is for members who joined ${GUILDS.taking.days} days ago or more.`,
  points: 'That asks for more points of your own.',
  rest: `You left a guild today. You can join another ${GUILDS.restHours} hours after that.`,
  name: `A name has ${GUILDS.name.shortest} to ${GUILDS.name.longest} letters, with single spaces between words.`,
  tag: `A tag has ${GUILDS.tag.shortest} to ${GUILDS.tag.longest} capital letters.`,
  rude: 'That name or tag cannot be used. Choose another.',
  taken: 'Another guild has that name or tag.',
  renamed: `The name and tag can change once in ${GUILDS.renameDays} days.`,
  full: 'There is no place left.',
  closed: 'That guild takes nobody just now.',
  gone: 'That is not there any more.',
  member: 'That does not go with the guild you are in, or are not in.',
  rank: 'That is for somebody of a higher rank.',
  waiting: 'Many asks are still waiting for an answer.',
  day: 'That is enough of those for one day.',
  self: 'That is you.',
  owned: 'You have that already.',
  pouch: 'Your pouch holds no more relics.',
  each: `Each member can keep ${GUILDS.fishEach} fish there.`,
  long: 'That fish is too long for this tank.',
  size: 'The guild cannot grow further, or has no such tank yet.',
  away: 'That is done with Ida Fairlead, on her square at the end of the market street.',
  trading: 'Finish your trade first.',
  unknown: 'That cannot be done.',
  unsaved: 'Sign in to join a guild.',
};

export const RANK_WORDS = { founder: 'Founder', officer: 'Officer', member: 'Member' } as const;
export const JOINING_WORDS = {
  open: 'Anybody may join',
  request: 'By request',
  closed: 'Closed',
} as const;

export const number = (value: number): string => value.toLocaleString('en-GB');

/** A guild's phrases in one line, such as "Relaxed. Filling the book." */
export const phrases = (ids: readonly string[]): string =>
  ids
    .flatMap((id) => GUILDS.words.find((one) => one.id === id)?.words ?? [])
    .map((words) => `${words}.`)
    .join(' ');

/** A month as it is sent, such as '2027-01', in words. */
export function monthWords(month: string): string {
  const [year = 0, at = 1] = month.split('-').map(Number);
  return new Date(Date.UTC(year, at - 1, 15)).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** What a gift brings, such as "20 Peeler Crab". */
export function giftWords({ bait, look, relic }: GuildGift): string {
  if (relic) {
    return `${relic.count} ${RELICS.find(({ id }) => id === relic.id)?.name ?? 'relic'}`;
  }
  const pieces = bait && `${bait.count} ${BAITS.find(({ id }) => id === bait.id)?.name ?? 'bait'}`;
  if (!look) return pieces ?? '';
  const name = LOOKS.styles.back.find(({ id }) => id === look)?.name ?? '';
  return `The ${name}, or ${pieces ?? 'bait'} if you have it`;
}

/** A stretch of time to wait, such as "23 more minutes" or "3 more hours". */
export function moreTime(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  if (minutes < 60) return `${minutes} more ${minutes === 1 ? 'minute' : 'minutes'}`;
  const hours = Math.round(minutes / 60);
  return `${hours} more ${hours === 1 ? 'hour' : 'hours'}`;
}

/** The time of day at some moment, by the player's own clock. */
export const clock = (at: number): string =>
  new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** A fish the player has not caught yet is not named: "An Epic fish of Coral Steps you have not met". */
export function bountyName(fishId: string, isKnown: boolean): string {
  const fish = FISH.find(({ id }) => id === fishId);
  if (!fish) return 'A fish';
  if (isKnown) return fish.name;
  const rarity = RARITIES.find(({ id }) => id === fish.rarity)?.name ?? '';
  const area = AREAS.find(({ id }) => id === fish.area)?.name ?? '';
  return `${/^[AEIOU]/.test(rarity) ? 'An' : 'A'} ${rarity} fish of ${area} you have not met`;
}

/** A place in words, such as "3rd" or "21st". */
export function ordinal(place: number): string {
  const tens = place % 100;
  const end = tens > 10 && tens < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][place % 10] ?? 'th');
  return `${place}${end}`;
}

/** One line of news in words. */
export function newsWords(news: GuildNews): string {
  const who = news.name ?? 'Somebody who is gone';
  switch (news.kind) {
    case 'joined':
      return `${who} joined.`;
    case 'left':
      return `${who} is no longer in the guild.`;
    case 'founder':
      return `${who} leads the guild now.`;
    case 'grew':
      return 'The guild has more places, and more of its hall is open.';
    case 'goal':
      return "This week's goal is reached. Take your prize.";
    case 'crest':
      return `${who} changed the crest.`;
    case 'fish':
      return `${who} landed ${fishName(news.fish, { fish: FISH, variants: VARIANTS })}, ${formatWeight(news.fish.grams)}.`;
    case 'place': {
      const board = GUILDS.boards.find(({ id }) => id === news.board)?.name ?? 'a board';
      return `${monthWords(news.month)}: ${ordinal(news.place)} place at ${board}.`;
    }
  }
}

/** A day, such as "4 January". */
export const dayWords = (at: number): string =>
  new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
