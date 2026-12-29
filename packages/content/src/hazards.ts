import { storesAt } from './camps.ts';
import { placeNamed } from './districts.ts';
import type { KeyThing } from './gearTypes.ts';
import type { GearShop, HazardGround, HazardRules, HazardZone, SafeGear } from './hazardTypes.ts';
import { INSIDE_ROOMS } from './insides/index.ts';
import { SMALL_PLACES } from './places/index.ts';
import { LARGE_PLACES } from './places/large.ts';
import { onSwelter } from './places/swelter/at.ts';
import { SWEET_NOD } from './places/swelter/night.ts';
import { SEA } from './sea.ts';
import { SHRINE } from './shrine.ts';

/**
 * Cold, storm, depth and the Huff: one rule (`packages/shared/src/hazard.ts`). With gear
 * of its grade a hazard is not there at all, and nothing runs down or wears
 * out. Without it a player may run in for some seconds and look, and turn
 * back, and is knocked out softly in the end.
 *
 * A place says where its ground asks for gear (`hazards`, beside its walls),
 * and where its shrine lets people wake (`wakes`). Its shop is a line below.
 *
 * Prices are a proposal: one and a half to four hours of fishing at what an
 * hour is meant to bring in the area that needs each, by the targets in
 * section 7 of the design bible.
 */
const GEAR: readonly SafeGear[] = [
  {
    id: 'felted-coat',
    name: 'Felted Coat',
    description: 'Thick as a thumb, with mittens on a string.',
    against: 'cold',
    grade: 1,
    price: 40_000,
    way: { by: 'made', recipe: 'felted-coat' },
  },
  {
    id: 'down-suit',
    name: 'Down Suit',
    description: 'Mostly feathers. The rest of it is pockets.',
    against: 'cold',
    grade: 2,
    price: 70_000,
    way: { by: 'quest', quest: 'three-warm-things' },
  },
  {
    id: 'oilskins',
    name: 'Oilskins',
    description: 'Yellow, so that they can find you. They will not need to.',
    against: 'storm',
    grade: 1,
    price: 80_000,
    way: { by: 'quest', quest: 'ringing-in' },
  },
  {
    id: 'glass-clogs',
    name: 'Glass Clogs',
    description:
      'They come with a coat to match. Lightning looks for a way down, and it is not you.',
    against: 'storm',
    grade: 2,
    price: 150_000,
    way: { by: 'quest', quest: 'glass-for-clogs' },
  },
  {
    id: 'canvas-suit',
    name: 'Canvas Suit',
    description: 'Tarred canvas, and a brass hat with a window in it.',
    against: 'depth',
    grade: 1,
    price: 120_000,
    way: { by: 'quest', quest: 'five-parts' },
  },
  {
    id: 'brass-suit',
    name: 'Brass Suit',
    description: 'A bell that goes for walks along the bottom.',
    against: 'depth',
    grade: 2,
    price: 240_000,
    way: { by: 'quest', quest: 'a-bell-that-walks' },
  },
  {
    id: 'pressure-suit',
    name: 'Pressure Suit',
    description: 'Ribbed and riveted. The sea leans on it and sighs.',
    against: 'depth',
    grade: 3,
    price: 320_000,
    way: { by: 'made', recipe: 'pressure-suit' },
  },
  {
    id: 'sweet-nod',
    name: 'Sweet-nod',
    description: 'A sprig for behind the ear. It is asleep, and nods.',
    against: 'huff',
    grade: 1,
    price: 0,
    picked: {
      spots: SWEET_NOD.map(({ x, z }) => onSwelter(x, z)),
      reach: 1.8,
      // Once the garden lies open, until the dawn.
      from: 19,
      to: 5,
      where: 'in the Night Bed, after dark',
    },
  },
];

/** Those kept among the key things a player owns: all but what is picked. */
export const GEAR_KEYS: readonly KeyThing[] = GEAR.filter(({ picked }) => !picked).map(
  ({ id, name, description }) => ({
    id,
    name,
    description,
  }),
);

const SHOPS: readonly GearShop[] = [
  ...LARGE_PLACES.flatMap(({ sea, gearShop }) =>
    gearShop ? [{ ...gearShop, place: sea.id, x: gearShop.x + sea.x, z: gearShop.z + sea.z }] : [],
  ),
  // Before the cold begins, and before it is twice as cold.
  ...(['camp-one', 'camp-three'] as const).map(
    (id): GearShop => ({
      place: 'frostspire-reach',
      ...storesAt(id),
      reach: 1.6,
      name: 'Camp stores',
      sells: ['felted-coat', 'down-suit'],
    }),
  ),
];

type At = { id: string; x: number; z: number };
const lies = ({ id, x, z }: At, grounds: readonly HazardGround[] = []): HazardZone[] =>
  grounds.map((ground) => ({
    ...ground,
    place: id,
    outline: ground.outline.map(([atX, atZ]) => [atX + x, atZ + z] as const),
  }));
const woken = ({ x, z }: At, spots: readonly (readonly [number, number])[] = []) =>
  spots.map(([atX, atZ]) => ({ x: atX + x, z: atZ + z }));

export const HAZARDS: HazardRules = {
  holdsOut: 15,
  steps: 3,
  passes: 3,
  kinds: {
    cold: {
      name: 'Cold',
      line: 'It is bitterly cold from here on.',
      out: 'The cold was too much. You wake at the shrine under a blanket, with everything you had.',
      noCast: 'Your hands shake too much to cast here.',
    },
    storm: {
      name: 'Storm',
      line: 'The storm has hold of everything from here on.',
      out: 'The storm put you down. You wake at the shrine, wrung out, with everything you had.',
      noCast: 'The wind would only throw your line back at you.',
    },
    depth: {
      name: 'Depth',
      line: 'From here on the water is too deep to hold your breath.',
      out: 'You ran out of breath. You wake at the shrine, a little damp, with everything you had.',
      noCast: 'You cannot hold your breath and a rod.',
    },
    huff: {
      name: 'The Huff',
      line: 'The trees have turned their backs, and breathe out.',
      out: 'The trees would not have you. You wake in the Night Bed, a little violet, with everything you had.',
      noCast: 'Nobody can cast with so many backs turned to them.',
    },
  },
  gear: GEAR,
  shops: SHOPS,
  zones: [
    ...SMALL_PLACES.flatMap(({ sea, hazards }) => lies(sea, hazards)),
    ...LARGE_PLACES.flatMap(({ sea, parts }) => parts.flatMap(({ hazards }) => lies(sea, hazards))),
    ...INSIDE_ROOMS.flatMap(({ sea, inside, room }) => {
      const over = placeNamed(SEA, inside.of);
      return lies(sea, room.hazards).map((zone) => ({
        ...zone,
        place: inside.of,
        ...(over && { under: { x: over.x, z: over.z } }),
      }));
    }),
  ],
  wakes: [
    ...SHRINE.wakes,
    ...SMALL_PLACES.flatMap(({ sea, wakes }) => woken(sea, wakes)),
    ...LARGE_PLACES.flatMap(({ sea, wakes }) => woken(sea, wakes)),
  ],
};
