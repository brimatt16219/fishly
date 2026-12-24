import type { HiddenPlace, Quest, Town, Townsperson } from '@fishly/content';
import { nextGift } from '../quests/gifts';

/**
 * What a town still has for a player, as the one who knows it all would put it.
 * It is worked out from what the page has been told anyway: it never names a fish
 * that is not in the book, nor says of a hidden place more than its own hint does.
 */
export interface LeftFacts {
  town: Pick<Town, 'id'>;
  /** The quests somebody would give the player now. */
  offers: readonly Pick<Quest, 'giver' | 'name'>[];
  /** Everybody who stands in the town. */
  people: readonly Pick<Townsperson, 'id' | 'name'>[];
  /** The page of the book that is the town's: its name, how many kinds are on it, and how many the player has. */
  page: { name: string; kinds: number; have: number };
  hidden: readonly Pick<HiddenPlace, 'id' | 'island' | 'hint'>[];
  found: readonly string[];
  /** How many fish each person who asks for some has had. */
  brought: readonly { person: string; done: number }[];
}

/** The most people named one by one. */
const MOST_NAMED = 3;

const andList = (names: readonly string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export function leftHere({
  town,
  offers,
  people,
  page,
  hidden,
  found,
  brought,
}: LeftFacts): string[] {
  const lines: string[] = [];
  const givers = people.filter(({ id }) => offers.some(({ giver }) => giver === id));
  if (givers.length > 0) {
    const names = givers.slice(0, MOST_NAMED).map(({ name }) => name);
    const more = givers.length - names.length;
    const who = andList(more > 0 ? [...names, `${more} more`] : names);
    lines.push(`${who} ${givers.length === 1 ? 'has' : 'have'} something to ask you.`);
  }
  if (page.have < page.kinds) {
    lines.push(
      `Of the ${page.kinds} fish on the page of ${page.name} you have ${page.have === 0 ? 'none' : page.have}.`,
    );
  }
  const secret = hidden.filter(({ id, island }) => island === town.id && !found.includes(id));
  const [first] = secret;
  if (first) {
    const count = secret.length === 1 ? 'One hidden place' : `${secret.length} hidden places`;
    lines.push(`${count} you have not found. I may only give you the hint: "${first.hint}"`);
  }
  for (const { id, name } of people) {
    const done = brought.find(({ person }) => person === id)?.done;
    const gift = done === undefined ? undefined : nextGift(id, done);
    if (gift) lines.push(`${name} gives something for fish. ${gift}`);
  }
  return lines;
}
