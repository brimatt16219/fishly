import { placeNamed } from './districts.ts';
import type { Part, Recipe } from './gearTypes.ts';
import { CORAL_STEPS } from './maps/coralSteps.ts';
import { SEA } from './sea.ts';
import type { Decor } from './types.ts';

/**
 * The clams of Coral Steps (task 5.121): seven, one in each of seven pools. Each yawns in its
 * turn, by the clock, and whoever is there may take a pearl off its tongue, one a day from
 * each clam. Which of the seven pearls it is, the room rolls; the odds are here for all to
 * read, and the rarest is certain by a count. Pearls are parts like any other, for the
 * workbench. Nobody sells them, and nothing is ever paid with them.
 */
export interface Clam {
  /** Saved with the player. Never change one. */
  id: string;
  x: number;
  y: number;
  z: number;
  /** The way it opens, in degrees. */
  turn: number;
}

export interface PearlOdds {
  /** The part, by id. */
  pearl: string;
  /** Out of all pearls. They add up to 1. */
  chance: number;
}

export interface ClamRules {
  clams: readonly Clam[];
  /** How near one stands, in metres. */
  reach: number;
  /** Seconds from one yawn to the next, and how long it stays open. */
  every: number;
  open: number;
  /** From the plainest to the best. */
  pearls: readonly PearlOdds[];
  /** After so many pearls without the best one, the next is it. */
  by: number;
  words: { shut: string; had: string; first: string };
}

const HERE = placeNamed(SEA, 'coral-steps') ?? { x: 0, z: 0 };
/** Half under water, on the rim of the pool of that number. */
const clam = (id: string, pool: number, x: number, z: number, turn: number): Clam => ({
  id,
  x: HERE.x + x,
  y: (CORAL_STEPS.pools[pool]?.y ?? 0) - 0.12,
  z: HERE.z + z,
  turn,
});

export const CLAMS: ClamRules = {
  clams: [
    clam('clam-low', 3, 0.5, 11.6, -37),
    clam('clam-heel', 4, -24.1, 11.5, 7),
    clam('clam-edge', 7, 36.5, 17.4, 18),
    clam('clam-broad', 2, 11, 0.9, 58),
    clam('clam-ember', 5, -28.9, -5, 32),
    clam('clam-quiet', 6, -24.3, -15.6, 0),
    clam('clam-crown', 0, 9.4, -21, 15),
  ],
  reach: 2,
  every: 40,
  open: 18,
  pearls: [
    { pearl: 'milk-pearl', chance: 0.3 },
    { pearl: 'sand-pearl', chance: 0.24 },
    { pearl: 'dusk-pearl', chance: 0.18 },
    { pearl: 'kelp-pearl', chance: 0.12 },
    { pearl: 'rain-pearl', chance: 0.09 },
    { pearl: 'ink-pearl', chance: 0.045 },
    { pearl: 'moon-pearl', chance: 0.025 },
  ],
  by: 35,
  words: {
    shut: 'It has just shut. It yawns again in a moment.',
    had: 'This one has given you its pearl today.',
    first: 'The workbench has a use for it, on the page of Coral Steps.',
  },
};

const pearl = (id: string, name: string, description: string, worth: number): Part => ({
  id,
  name,
  description,
  area: 'coral-steps',
  worth,
  from: { by: 'clam' },
});

export const PEARL_PARTS: readonly Part[] = [
  pearl('milk-pearl', 'Milk Pearl', 'Warm from the clam, and white all through.', 150),
  pearl('sand-pearl', 'Sand Pearl', 'It remembers what it was, and is a little rough.', 180),
  pearl('dusk-pearl', 'Dusk Pearl', 'Pink on one side. It is always the side to the west.', 240),
  pearl('kelp-pearl', 'Kelp Pearl', 'Green, from a clam that would not eat its greens.', 360),
  pearl('rain-pearl', 'Rain Pearl', 'Blue-grey. Held to the ear, it drips.', 480),
  pearl('ink-pearl', 'Ink Pearl', 'So dark that one looks for it in the dark, and finds it.', 960),
  pearl('moon-pearl', 'Moon Pearl', 'It is full tonight. It is full every night.', 1700),
];

const decor = (id: string, name: string): Decor => ({
  id,
  name,
  kind: 'ornament',
  price: 0,
  earn: { by: 'made' },
});
export const PEARL_DECOR: readonly Decor[] = [
  decor('yawning-row', 'Yawning Row'),
  decor('night-shell', 'Night Shell'),
  decor('evening-string', 'Evening String'),
];

const some = (counts: Readonly<Record<string, number>>) =>
  Object.entries(counts).map(([id, count]) => ({ id: `${id}-pearl`, count }));

export const PEARL_RECIPES: readonly Recipe[] = [
  {
    id: 'yawning-row',
    makes: { kind: 'decor', id: 'yawning-row' },
    level: 15,
    area: 'coral-steps',
    parts: some({ milk: 4, sand: 3, dusk: 2, kelp: 1, ink: 1 }),
    coins: 1_500,
  },
  {
    id: 'tide-lantern',
    makes: { kind: 'bobber', id: 'tide-lantern' },
    level: 18,
    area: 'coral-steps',
    parts: some({ milk: 3, sand: 2, kelp: 2, rain: 1, moon: 1 }),
    coins: 2_500,
    xp: 600,
  },
  {
    id: 'night-shell',
    makes: { kind: 'decor', id: 'night-shell' },
    level: 20,
    area: 'coral-steps',
    parts: some({ milk: 2, dusk: 2, rain: 2, ink: 1, moon: 1 }),
    coins: 3_000,
  },
  {
    id: 'evening-string',
    makes: { kind: 'decor', id: 'evening-string' },
    level: 22,
    area: 'coral-steps',
    parts: some({ sand: 1, dusk: 1, kelp: 1, rain: 1, ink: 1, moon: 1 }),
    coins: 4_000,
  },
];
