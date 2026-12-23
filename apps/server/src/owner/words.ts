import { BAITS, BOBBERS, FISH, PARTS, SEA } from '@fishly/content';
import type { Told } from '@fishly/shared';

/** Words for the owner: on their page, and in the commands `pnpm trades` and `pnpm watch`. */

const nameIn = (list: readonly { id: string; name: string }[], id: string): string =>
  list.find((one) => one.id === id)?.name ?? id;

export const fishName = (id: string): string => nameIn(FISH, id);

/** Where somebody is: a place in the sea by its id, or one of the few that are none. */
export const placeName = (id: string): string =>
  ({ sea: 'The open sea', hall: 'An aquarium hall', grotto: 'The altar' })[id] ??
  nameIn(SEA.places, id);

/** What one side of a trade gave, a line for each thing. With `ids`, those of the fish too, for following one. */
export function givenInWords({ fish, things }: Told, ids = false): string[] {
  const lists = { bait: BAITS, bobber: BOBBERS, part: PARTS };
  return [
    ...fish.map(({ id, fishId, grams, size, shiny, blessed, coat }) => {
      const special = [size === 'normal' ? '' : size, shiny && 'shiny', blessed && 'blessed', coat];
      const weight = grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(1)} kg`;
      return `${[...special.filter(Boolean), fishName(fishId)].join(' ')}, ${weight}${ids ? `  ${id}` : ''}`;
    }),
    ...things.map(({ kind, id, count }) => `${count} x ${nameIn(lists[kind], id)}`),
  ];
}
