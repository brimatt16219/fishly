/**
 * Where everything on Lanternquay is, named once (task 5.131). Each place has a
 * middle and a way it faces, and whatever belongs to it is written round it:
 * `at.harbourmaster(0, 2.5)` is two and a half metres before the harbourmaster's
 * hut, wherever that stands and however it is turned. So a district or a
 * house moves by changing one line here, with its lamps, its people, the spots of
 * its quests and the dress of the festivals.
 *
 * x runs east and z north, to the pier. A turn is in degrees: 0 faces north,
 * 90 east, 180 south and -90 west. This file imports nothing, so that any other
 * may read it.
 */

type Spot = readonly [x: number, z: number, turn?: number];

export const QUAY_PLACES = {
  /** The middle of the quay that the pier leaves from: north from here is the pier. */
  pier: [0, 32],
  /** The old well on the arrival quay. */
  well: [-4.4, 25.2, 20],
  /** The tackle shop on its terrace, west on the arrival quay, looking out to sea. */
  tackle: [-10.5, 17],
  /** The workshop yard west of it, under a roof of its own and open to the road: the workbench. */
  yard: [-17.9, 15.5],
  /** The fish stall, east on the arrival quay, looking out to sea. */
  fishStall: [6.6, 20.2],
  /** The notice board, between the two, where the market street begins. */
  notices: [-4.3, 20.4],
  /** The yard behind the fish stall: the net hut and the shack. */
  netYard: [10.4, 13.6],
  /** The guest berth, in the bay between the pier and the boat dock. */
  guests: [10.2, 25],

  /** The market street, from the arrival quay to the guild square: its middle, at the crossing. */
  market: [0, 2],
  /** The clothes shop, narrow and crooked, on the west side of the street. */
  boutique: [-5.7, 11.4, 90],
  /** The upturned boat over the way down to Undersold, on the east side. */
  oldBoat: [6.2, 5.2, 80],
  /** The low iron door, on the road from the crossing to the harbour lane. */
  lowDoor: [13.4, -2.2],
  /** The lamplighter's barrow. */
  barrow: [9.2, -0.6, -20],
  /** The guild square: the clerk and the four statues. */
  guilds: [0, -11],
  /** The aquarium hall, which closes the street. */
  aquarium: [-3, -24.4],

  /** Where the boat dock meets the shore, and the second dock east of it. */
  boatDock: [20, 30.4],
  eastDock: [33, 30.4],
  harbourmaster: [15.4, 18.6],
  warehouse: [28.5, 18.6],
  /** The shipwright's yard, by the shore east of the warehouse. */
  shipyard: [39.5, 20],

  /** The lighthouse on the cliff in the east. All that stands on the cliff is written round it. */
  lighthouse: [44, 0],
  /** The foot of the cliff stairs, which climb east. */
  stairs: [34.2, -10],

  /** The quiet quarter: its green. */
  green: [28.5, -26.5],
  inn: [28.5, -34.4],
  postOffice: [15.4, -16.4, 90],
  bakery: [15.4, -24.4, 90],
  cottage: [14.2, -31.4, 90],
  tallHouse: [26.2, -18.2],
  narrowHouse: [32.4, -19.6],
  /** The tall house east of the green. */
  eastHouse: [42, -26, -90],

  /** The woodcutter's cottage, behind his yard. */
  woodcutter: [-17, 6],
  /** The footbridge over the stream, which it crosses from east to west. */
  bridge: [-28.05, 20],
  /** The door of the First Rods. */
  rodsDoor: [-38.4, 8],
  /** The pond, which the stream leaves northwards. */
  pond: [-31, -6, 90],
  /** The meadow between the street and the pond. */
  meadow: [-14, -1],
  /** The Lie-Down, in the middle of the wood. */
  lieDown: [-34.5, -23.4],
  /** The clearing by the west shore. */
  clearing: [-46, -3],

  /** The south beach and the lawn above it, written round where the town began. */
  beach: [0, 4],
} as const satisfies Readonly<Record<string, Spot>>;

export type QuayPlace = keyof typeof QUAY_PLACES;

/** To the centimetre, so that nobody has to read what a sine leaves behind. */
const round = (value: number): number => Math.round(value * 100) / 100 || 0;

/** A spot as it is written round a place: so far to its left hand's side (x) and so far before it (z). */
export function onQuay(place: QuayPlace, dx = 0, dz = 0): { x: number; z: number } {
  const [x, z, turn = 0] = QUAY_PLACES[place] as Spot;
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  return { x: round(x + dx * cos + dz * sin), z: round(z - dx * sin + dz * cos) };
}

/** The way something faces that is turned so far from the way its place does, in degrees. */
export const turnedOn = (place: QuayPlace, turn = 0): number =>
  ((QUAY_PLACES[place] as Spot)[2] ?? 0) + turn;

type At = Readonly<Record<QuayPlace, (dx?: number, dz?: number) => { x: number; z: number }>>;

/** `at.pier(0, 4)`: the same as `onQuay('pier', 0, 4)`. */
export const at = Object.fromEntries(
  Object.keys(QUAY_PLACES).map((place) => [
    place,
    (dx = 0, dz = 0) => onQuay(place as QuayPlace, dx, dz),
  ]),
) as At;

type RowLike = readonly [
  model: string,
  x: number,
  y: number,
  z: number,
  turn?: number,
  ...unknown[],
];

/** Rows of a list that are written round a place, as they lie on the island. */
export const laidOn = <R extends RowLike>(place: QuayPlace, rows: readonly R[]): R[] =>
  rows.map(([model, dx, y, dz, turn = 0, ...rest]) => {
    const { x, z } = onQuay(place, dx, dz);
    return [model, x, y, z, turnedOn(place, turn), ...rest] as unknown as R;
  });

/** Corners of a path or an outline that are written round a place. */
export const cornersOn = (
  place: QuayPlace,
  corners: readonly (readonly [number, number])[],
): [number, number][] =>
  corners.map(([dx, dz]) => {
    const { x, z } = onQuay(place, dx, dz);
    return [x, z];
  });

/** Where a player first stands, on the pier, looking out to sea. */
export const QUAY_SPAWN = { ...onQuay('pier', 0, 4.6), facing: 0 } as const;
