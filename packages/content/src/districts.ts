import { EVENING_AT, onCrookgable, STACK_AT } from './places/crookgable/at.ts';
import { onHollowkeel, SPOTS } from './places/hollowkeel/at.ts';
import type { District, SeaPlace, SeaRules } from './types.ts';

/**
 * Fewer and bigger islands (task 5.133): the 46 small places of the sea become districts of
 * 13 big islands. This is the one table of what became of them. A small place is either still
 * in `SEA.places`, or it has a line in `DISTRICTS`; `packages/shared/src/districts.test.ts`
 * asks that of every one. How to add an island: `docs/research/big-islands.md`.
 *
 * Ids never change. A chart keeps `drizzle-end` as it always has, a quest may ask for it, a
 * map may say to dig there, and `placeNamed` finds it wherever it lies now.
 */

/** Where each small place lay before, and how far it reached: what an old save means by a spot. Never change one. */
export const OLD_PLACES: Readonly<Record<string, readonly [x: number, z: number, radius: number]>> =
  {
    'brokenback-reef': [-216, 142, 22],
    'snuffed-light': [-74, 214, 22],
    'drizzle-end': [-156, -26, 18],
    'gullwing-bar': [-282, 398, 34],
    'kettle-rock': [62, -186, 20],
    'fort-pretend': [-70, -146, 26],
    'tidelight-knoll': [188, -166, 22],
    'long-way-down': [60, -376, 34],
    'open-palm': [146, 34, 18],
    'pedlars-stack': [96, 186, 20],
    'everybodys-evening': [-2, 304, 22],
    'windfall-orchard': [276, 96, 36],
    'mothwick-wood': [-96, -352, 36],
    'overnight-wood': [-459, -58, 28],
    toadstools: [392, 10, 30],
    'long-legs': [-392, 54, 36],
    'ebb-street': [330, 510, 36],
    'the-lowering': [72, -656, 36],
    'half-made-island': [-330, -440, 34],
    'ninepenny-line': [60, 584, 28],
    'half-pint-yard': [496, -96, 21],
    'whistling-arches': [336, -100, 30],
    'kitehook-bluff': [226, -566, 36],
    'the-upbeat': [94, 703, 32],
    'seven-alone': [376, -272, 38],
    'the-unmoved': [-230, -520, 32],
    dullstone: [-360, -615, 24],
    turnturtle: [-390, 320, 34],
    stopclock: [500, 60, 16],
    'upturned-glass': [640, 420, 38],
    weighhouse: [-470, 238, 16],
    quarterholm: [-470, -478, 38],
    'slagwater-cut': [340, -440, 36],
    'cinderbloom-beds': [430, -640, 23],
    glasswrack: [660, -330, 20],
    copperwood: [820, -150, 40],
    'lending-rocks': [560, 200, 22],
    'brushwork-cove': [-500, 400, 28],
    'skyglass-flats': [388, 300, 40],
    'lodestone-rock': [820, -560, 26],
    candlemouth: [-598, -74, 45],
    overlock: [672, -120, 45],
    hush: [-880, 470, 20],
    'moon-basin': [240, 930, 22],
    'toll-rock': [-760, -330, 24],
    'the-toe': [960, -760, 21],
  };

/** The old places that lie on a big island now, and what else an island has names for. */
export const DISTRICTS: readonly District[] = [
  {
    id: 'brokenback-reef',
    of: 'hollowkeel',
    name: 'Brokenback Reef',
    note: 'What broke the Compromise. Reef fish live in the gap.',
    ...onHollowkeel(SPOTS.reef.x, SPOTS.reef.z),
    radius: 26,
    trap: [25, 24],
  },
  {
    id: 'snuffed-light',
    of: 'hollowkeel',
    name: 'The Snuffed Light',
    note: 'Light its lamp after dusk and follow the beam: fish bite sooner in it.',
    ...onHollowkeel(SPOTS.light.x, SPOTS.light.z),
    radius: 22,
    trap: [20, 0],
  },
  {
    id: 'drizzle-end',
    of: 'hollowkeel',
    name: 'Drizzle End',
    note: 'One small cloud that never leaves. Fish that like rain bite here on any day.',
    ...onHollowkeel(SPOTS.drizzle.x, SPOTS.drizzle.z),
    radius: 18,
    sky: { weather: 'rain', reach: 14 },
    trap: [-28, 0],
  },
  {
    id: 'gullwing-bar',
    of: 'hollowkeel',
    name: 'Gullwing Bar',
    note: 'Bare sand, bent round the cove like a wing.',
    ...onHollowkeel(SPOTS.bar.x, SPOTS.bar.z),
    radius: 30,
    trap: [0, 16],
  },
  {
    id: 'flotsam-row',
    of: 'hollowkeel',
    name: 'Flotsam Row',
    note: 'Houses that were boats, for the few here who are alive.',
    ...onHollowkeel(-60, 57),
    radius: 26,
  },
  {
    id: 'sextons-hill',
    of: 'hollowkeel',
    name: "Sexton's Hill",
    note: 'A grave for each of the crew, and not one of them in use.',
    ...onHollowkeel(-43, -54),
    radius: 26,
  },
  {
    id: 'the-diggings',
    of: 'hollowkeel',
    name: 'The Diggings',
    note: 'Eleven maps, one beach, no treasure so far.',
    ...onHollowkeel(80, 2),
    radius: 24,
  },
  {
    id: 'pedlars-stack',
    of: 'crookgable',
    name: "Pedlar's Stack",
    note: 'Tamsin Rook buys fish and sells bait here.',
    ...STACK_AT,
    radius: 20,
    trap: [-20, -31.5],
  },
  {
    id: 'everybodys-evening',
    of: 'crookgable',
    name: "Everybody's Evening",
    note: 'Each stone of the pier is a part of one tune. The more play, the more come to listen.',
    ...EVENING_AT,
    radius: 22,
    trap: [-4, 18],
  },
  {
    id: 'lookaway-quay',
    of: 'crookgable',
    name: 'Lookaway Quay',
    note: 'The front door. The Watch counts what comes in by it.',
    ...onCrookgable(-6, 51),
    radius: 24,
  },
  {
    id: 'elbow-lanes',
    of: 'crookgable',
    name: 'Elbow Lanes',
    note: 'The lowest streets. There is no market here, and no door to it.',
    ...onCrookgable(2, 20),
    radius: 22,
  },
  {
    id: 'the-slates',
    of: 'crookgable',
    name: 'The Slates',
    note: 'Streets that are roofs, and a cistern with something in it.',
    ...onCrookgable(-8, -30),
    radius: 24,
  },
  {
    id: 'the-vats',
    of: 'crookgable',
    name: 'The Vats',
    note: 'Where the smoke gets its colours.',
    ...onCrookgable(-82, -10),
    radius: 24,
  },
  {
    id: 'tall-story',
    of: 'crookgable',
    name: 'The Tall Story',
    note: 'Nine houses, one on top of another. Somebody is always up.',
    ...onCrookgable(-4, -62),
    radius: 24,
  },
];

type Placed = Pick<SeaRules, 'places' | 'districts'>;

/** A place by its id, or the district that it has become. */
export const placeNamed = (sea: Placed, id: string | undefined): SeaPlace | undefined =>
  sea.places.find((place) => place.id === id) ?? sea.districts.find((one) => one.id === id);
