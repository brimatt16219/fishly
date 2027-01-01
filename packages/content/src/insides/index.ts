import type { Inside, InsideRoom, PlacedRoom } from '../insideTypes.ts';
import { CANDLE_INSIDE } from './candleInsides.ts';
import { CAVE_INSIDES } from './caveInsides.ts';
import { CHOIR_INSIDES, CITY } from './choirInsides.ts';
import { CLOAKROOM_INSIDE } from './cloakroom.ts';
import { CORAL_INSIDES } from './coralInsides.ts';
import { CROOKGABLE_INSIDE } from './crookgableInsides.ts';
import { DANGLES_INSIDES, SKY } from './danglesInsides.ts';
import { DAYLIGHT_INSIDES } from './daylightInsides.ts';
import { DUSKQUILL_INSIDE } from './duskquillInsides.ts';
import { EMBER_INSIDES } from './emberInsides.ts';
import { ENOUGH_AT, ENOUGH_INSIDE } from './enoughInside.ts';
import { FEN_INSIDES } from './fenInsides.ts';
import { BRIGHTFOOT_INSIDE, DOUBTFUL_INSIDE } from './fleetingInsides.ts';
import { FROST_INSIDES } from './frostInsides.ts';
import { GEODE_INSIDE } from './geode.ts';
import { GLASS_ENGINE } from './glassEngine.ts';
import { GLASS_WORKS } from './glassWorks.ts';
import { GLOWERING_INSIDE } from './gloweringInsides.ts';
import { GODSDEEP_INSIDES, LEDGES } from './godsdeepInsides.ts';
import { HALF_PINT_INSIDE } from './halfPintInside.ts';
import { HALF_PINT_LOWER_INSIDES } from './halfPintLowerInsides.ts';
import { HOLLOWKEEL_INSIDE } from './hollowkeelInsides.ts';
import { LARDER_INSIDE } from './larderInside.ts';
import { LASH_INSIDES } from './lashInsides.ts';
import { LENDING_INSIDE } from './lendingInsides.ts';
import { LIE_DOWN_INSIDE } from './lieDown.ts';
import { LONG_WAY_INSIDE } from './longWayInsides.ts';
import { LONGWHILE_INSIDE } from './longwhileInsides.ts';
import { MOON_INSIDE } from './moonInside.ts';
import { NIGHT_INSIDES } from './nightInsides.ts';
import { NINEPENNY_INSIDE } from './ninepennyInsides.ts';
import { NODAWAY_INSIDES } from './nodawayInsides.ts';
import { OVERLOCK_INSIDE } from './overlockInsides.ts';
import { PLUGHOLE_INSIDE } from './plugholeInsides.ts';
import { QUAY_INSIDES } from './quayInsides.ts';
import { QUAY_SHOPS } from './quayShops.ts';
import { REST_OF_WINTER } from './restOfWinter.ts';
import { SHUT_AT, SHUT_BEACH, SHUT_BEACH_INSIDE } from './shutBeachInside.ts';
import { SLACK_TIDE } from './slackTide.ts';
import { SNAP_HOUSE } from './snapHouse.ts';
import { INN_INSIDES } from './spareBlanket.ts';
import { STORM_INSIDES } from './stormInsides.ts';
import { SWALLOW_INSIDES } from './swallowInsides.ts';
import { SWELTER_INSIDES } from './swelterInsides.ts';
import { THE_HUSH } from './theHush.ts';
import { THUNDERHEARTH_INSIDE } from './thunderhearthInsides.ts';
import { FLAT_INSIDE } from './tidyFlat.ts';
import { UNDERSOLD_INSIDES } from './undersoldInsides.ts';
import { UNLANDED_INSIDES } from './unlandedInsides.ts';
import { UPPER_CRUST } from './upperCrust.ts';

/**
 * Every inside of the game, and where its rooms lie. No chart shows them and
 * nobody can sail there: a room is a floor by itself, far beyond the sea and
 * out of sight and hearing of the next. Nothing is saved by where they are,
 * so a new inside may go anywhere in the list.
 */
export const INSIDES: readonly Inside[] = [
  ...CORAL_INSIDES,
  ...QUAY_INSIDES,
  ...FEN_INSIDES,
  ...EMBER_INSIDES,
  ...FROST_INSIDES,
  ...SWELTER_INSIDES,
  ...LASH_INSIDES,
  ...INN_INSIDES,
  ...UNDERSOLD_INSIDES,
  ...SWALLOW_INSIDES,
  ...CAVE_INSIDES,
  ...STORM_INSIDES,
  LARDER_INSIDE,
  ...CHOIR_INSIDES,
  ...GODSDEEP_INSIDES,
  ...NIGHT_INSIDES,
  MOON_INSIDE,
  FLAT_INSIDE,
  ...DAYLIGHT_INSIDES,
  HALF_PINT_INSIDE,
  ...UNLANDED_INSIDES,
  ...DANGLES_INSIDES,
  ...HALF_PINT_LOWER_INSIDES,
  UPPER_CRUST,
  REST_OF_WINTER,
  SNAP_HOUSE,
  GEODE_INSIDE,
  GLASS_WORKS,
  SLACK_TIDE,
  CLOAKROOM_INSIDE,
  CANDLE_INSIDE,
  LONG_WAY_INSIDE,
  LIE_DOWN_INSIDE,
  NINEPENNY_INSIDE,
  OVERLOCK_INSIDE,
  DOUBTFUL_INSIDE,
  BRIGHTFOOT_INSIDE,
  PLUGHOLE_INSIDE,
  ENOUGH_INSIDE,
  SHUT_BEACH_INSIDE,
  LENDING_INSIDE,
  HOLLOWKEEL_INSIDE,
  CROOKGABLE_INSIDE,
  GLASS_ENGINE,
  THE_HUSH,
  LONGWHILE_INSIDE,
  THUNDERHEARTH_INSIDE,
  GLOWERING_INSIDE,
  DUSKQUILL_INSIDE,
  ...NODAWAY_INSIDES,
  ...QUAY_SHOPS,
];

/** The first row of rooms lies here, past the sea and everything else that is off the chart. */
const FROM_Z = 3000;
/** From the middle of one to the next, in metres: more than twice what the widest picture shows. */
const APART = 130;
const IN_A_ROW = 16;

/**
 * The caverns of Glowering lie by themselves, past all rows: some reach 58 m from their middle, so they
 * stand wider apart than the rest. From the first on, row by row.
 */
const CAVERNS: Readonly<Record<string, { x: number; z: number }>> = Object.fromEntries(
  GLOWERING_INSIDE.rooms.map(({ id }, i) => [
    id,
    { x: ((i % 5) - 2) * 180, z: 5000 + Math.floor(i / 5) * 180 },
  ]),
);

/** How far its shell reaches from its middle. */
const reachOf = ({ shape: { shell } }: InsideRoom): number =>
  Math.ceil(Math.max(...shell.map(([x, z]) => Math.hypot(x, z)))) + 2;

export const INSIDE_ROOMS: readonly PlacedRoom[] = INSIDES.flatMap((inside) =>
  inside.rooms.map((room) => ({ inside, room })),
).map(({ inside, room }, index) => ({
  inside,
  room,
  sea: {
    id: room.id,
    name: room.name,
    note: inside.name,
    x: ((index % IN_A_ROW) - (IN_A_ROW - 1) / 2) * APART,
    z: FROM_Z + Math.floor(index / IN_A_ROW) * APART,
    radius: reachOf(room),
    // The drowned city lies together, where the plan of the world has it (`planned.ts`).
    ...CITY[room.id],
    ...LEDGES[room.id],
    ...SKY[room.id],
    ...CAVERNS[room.id],
    // So does the island of gold, for whoever has all of its map.
    ...(room.id === ENOUGH_INSIDE.id && ENOUGH_AT),
    // And the beach that is shut till June, up a wrong turn under the sea.
    ...(room.id === SHUT_BEACH && SHUT_AT),
  },
}));

/** A spot in a room, given from the room's own middle, on the sea's map: for people, quests and hidden places. */
export function inRoom(id: string, x: number, z: number): { x: number; z: number } {
  const place = INSIDE_ROOMS.find(({ room }) => room.id === id);
  if (!place) throw new Error(`No inside has a room called ${id}`);
  return { x: place.sea.x + x, z: place.sea.z + z };
}
