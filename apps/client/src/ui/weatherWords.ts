import { HAZARDS, QUESTS, type SafeGear, SEA } from '@fishly/content';

const placeName = (id: string): string => SEA.places.find((place) => place.id === id)?.name ?? id;

/** What a piece of gear is good against, and which ground it opens. */
export function gearOpens({ against, grade }: SafeGear): string[] {
  const { name } = HAZARDS.kinds[against];
  const above = HAZARDS.gear.some((one) => one.against === against && one.grade > grade);
  const below = HAZARDS.gear.some((one) => one.against === against && one.grade < grade);
  const much = above ? (below ? 'and worse' : 'the mildest of it') : 'the worst of it, too';
  const grounds = HAZARDS.zones.filter((zone) => zone.kind === against && zone.grade === grade);
  const names = [...new Set(grounds.map((zone) => zone.name ?? placeName(zone.place)))];
  return [`${name}: ${much}`, ...(names.length > 0 ? [`Opens ${listed(names)}`] : [])];
}

/** Where it is sold, and the other way to it. */
export function gearWays({ id, way }: SafeGear): string[] {
  const shop = HAZARDS.shops.find(({ sells }) => sells.includes(id));
  const quest = way?.by === 'quest' && QUESTS.find((one) => one.id === way.quest);
  return [
    ...(shop ? [`Sold on ${placeName(shop.place)}`] : []),
    ...(way?.by === 'made' ? ['Or made at a workbench'] : []),
    ...(quest ? [`Or for the tale "${quest.name}"`] : []),
  ];
}

const listed = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
