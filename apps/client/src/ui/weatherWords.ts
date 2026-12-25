import { HAZARDS, QUESTS, type SafeGear, SEA } from '@fishly/content';

/** As a name goes in the middle of a line. */
const placeName = (id: string): string =>
  (SEA.places.find((place) => place.id === id)?.name ?? id).replace(/^The /, 'the ');

/** What a piece of gear is good against, and which ground it opens. */
export function gearOpens({ against, grade }: SafeGear): string[] {
  const { name } = HAZARDS.kinds[against];
  const grades = HAZARDS.gear.filter((one) => one.against === against).length;
  const grounds = HAZARDS.zones.filter((zone) => zone.kind === against && zone.grade === grade);
  const names = [...new Set(grounds.map((zone) => zone.name ?? placeName(zone.place)))];
  // A phone has no room for a long row of rooms.
  const told = names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} more places`] : names;
  return [
    `${name}, grade ${grade} of ${grades}`,
    ...(told.length > 0 ? [`Opens ${listed(told)}`] : []),
  ];
}

/** Where it is sold, unless the player stands there, and the other way to it. */
export function gearWays({ id, way }: SafeGear, isThere = false): string[] {
  const shop = !isThere && HAZARDS.shops.find(({ sells }) => sells.includes(id));
  const quest = way?.by === 'quest' && QUESTS.find((one) => one.id === way.quest);
  return [
    ...(shop ? [`Sold on ${placeName(shop.place)}`] : []),
    ...(way?.by === 'made' ? ['Or made at a workbench'] : []),
    ...(quest ? [`Or for the tale "${quest.name}"`] : []),
  ];
}

const listed = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
