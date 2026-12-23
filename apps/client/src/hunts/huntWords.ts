import { AQUARIUM, BOBBERS, type Earn, HUNTS, type Hunt, LOOKS, WEATHER } from '@fishly/content';
import type { HuntRecord, Sighting } from '@fishly/shared';
import { weatherKind } from '@fishly/shared';

const isOf = (earn: Earn | undefined, hunt: string): earn is Extract<Earn, { by: 'hunt' }> =>
  earn?.by === 'hunt' && earn.hunt === hunt;

/** What somebody keeps of a hunt besides its fish, and after how many landed, soonest first. */
export function keepsakes(hunt: string): { name: string; landings: number }[] {
  return [...BOBBERS, ...AQUARIUM.decor, ...Object.values(LOOKS.styles).flat()]
    .flatMap(({ name, earn }) => (isOf(earn, hunt) ? [{ name, landings: earn.landings }] : []))
    .sort((a, b) => a.landings - b.landings);
}

const times = (count: number): string => (count === 1 ? 'once' : `${count} times`);

/** What the book says of a great fish: before one was landed, and after. */
export function huntLines(hunt: Hunt, record: HuntRecord | undefined): string[] {
  const { landings = 0, met = 0, firstLanded = 0, company = 1 } = record ?? {};
  const gifts = keepsakes(hunt.id).map(({ name, landings: needed }) =>
    landings >= needed
      ? `${name}: yours`
      : `${landings === 0 ? 'Something' : name} of its own for landing ${needed}: ${landings} so far`,
  );
  if (landings === 0) {
    const helped = met > 0 ? [`You have helped with one ${times(met)}.`] : [];
    return [`It comes to: ${hunt.words.where}`, ...helped];
  }
  const day = new Date(firstLanded).toLocaleDateString('en-GB');
  const others = company > 1 ? `, with ${company - 1} ${company === 2 ? 'other' : 'others'}` : '';
  return [
    ...hunt.words.book,
    `It comes to: ${hunt.words.where}`,
    `Landed ${times(landings)}, first on ${day}${others}`,
    ...(met > landings ? [`Helped with it ${times(met - landings)} more`] : []),
    ...gifts,
  ];
}

export const huntOfFish = (fishId: string): Hunt | undefined =>
  HUNTS.hunts.find(({ fish }) => fish === fishId);

/** Minutes, or that it is there now. */
function soon(within: number): string {
  if (within <= 0) return 'now';
  const minutes = Math.ceil(within / 60);
  return minutes <= 1 ? 'in a minute' : `in ${minutes} minutes`;
}

/** The notice board's lines about what has been seen, the soonest first. It says where, and never what. */
export function sightingLines(list: readonly Sighting[]): string[] {
  return list.map((one) => {
    if ('within' in one) return `Something great: ${one.where}, ${soon(one.within)}.`;
    if ('full' in one)
      return `Something stirs: ${one.where}. ${Math.round(one.full * 100)}% of the way.`;
    return `Something waits for ${weatherKind(WEATHER, one.weather).name.toLowerCase()}: ${one.where}.`;
  });
}
