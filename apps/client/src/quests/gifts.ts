import { AQUARIUM, BOBBERS, CHARMS, type Earn, LOOKS, TITLES } from '@fishly/content';

/** Things that no money buys, which people give whoever has brought them enough fish (`Earn`, `asked`). */
const GIFTS: readonly { earn: Earn | undefined; words: string }[] = [
  ...CHARMS.map(({ name, earn }) => ({ earn, words: `${name} charm` })),
  ...BOBBERS.map(({ name, earn }) => ({ earn, words: `${name} bobber` })),
  ...AQUARIUM.decor.map(({ name, earn }) => ({ earn, words: `${name} for an aquarium` })),
  ...Object.values(LOOKS.styles)
    .flat()
    .map(({ name, earn }) => ({ earn, words: `${name} to wear` })),
  ...TITLES.map(({ name, earn }) => ({ earn, words: `the title ${name}` })),
];

/** What somebody gives besides coins, by how many fish they have to have had. */
export const giftsOf = (person: string): { count: number; words: string }[] =>
  GIFTS.flatMap(({ earn, words }) =>
    earn?.by === 'asked' && earn.person === person ? [{ count: earn.count, words }] : [],
  ).sort((a, b) => a.count - b.count);

/** The next of them and how far it is, or nothing once they have given all they have. */
export function nextGift(person: string, done: number): string | undefined {
  const next = giftsOf(person).find(({ count }) => count > done);
  return next && `At ${next.count} fish: ${next.words}. You have brought ${done}.`;
}
