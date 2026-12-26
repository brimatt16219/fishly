import { LAWN } from './maps/rows.ts';
import {
  GLASS_AT,
  GLASS_PANS,
  GLASS_SAND,
  GLASS_SLAB,
  GLASS_WHEELS,
} from './places/upturnedGlass.ts';
import { ORCHARD_AT } from './places/windfallOrchard.ts';
import { GLASS_POOL } from './storm.ts';
import type { AreaId, Corner } from './types.ts';

/**
 * What a place can do (task 5.103): four rules, each at one place. The room keeps them
 * (`apps/server/src/room/PlaceTricks.ts`), by `packages/shared/src/placeTricks.ts`.
 *
 * The other three of that task stood before it: old rods that open doors and are kept, and
 * waters that take turns, in the caves (`caves.ts`), and doors that ask to see a thing, in
 * the Strongroom (`insides/lashInsides.ts`).
 */

/**
 * The charged catch: the pool on the Kiln Isle fills for each player by itself, with every
 * fish that they land in it and more with each lightning that they stand by. Once it is
 * full, their next fish out of it surely wears the coat of the place.
 */
export interface ChargeRules {
  area: AreaId;
  habitats: readonly string[];
  /** The pool, and how near it lightning has to find a player. */
  x: number;
  y: number;
  z: number;
  reach: number;
  outline: readonly Corner[];
  /** Points until it is full, for a fish, and for a stroke of lightning. */
  full: number;
  fish: number;
  strike: number;
  coat: string;
  /** Beads of glass round the pool that show how full it is. */
  beads: number;
  words: { near: string; some: string; full: string; worn: string };
}

/** A night gone wild: the same water after dark, with other fish in it, more XP, and a harder start at the reel. */
export interface WildRules {
  place: string;
  x: number;
  z: number;
  radius: number;
  area: AreaId;
  habitat: string;
  /** What it is while it is wild, whose XP is in `areas.ts`. */
  wild: string;
  /** Hours of the clock. */
  from: number;
  until: number;
  /** How much of the reel is gone at the start, from 0 to 1. */
  longer: number;
  words: { comes: string; there: string; goes: string };
}

/** Sand that runs in one of two bulbs, by the hour: only where it runs can one cast. */
export interface SandRules {
  area: AreaId;
  habitat: string;
  /** The middle of the place, and how high the sand lies. */
  x: number;
  y: number;
  z: number;
  /** In the sea's metres. The hours from one to the other, which may go over midnight. */
  pans: readonly { id: string; outline: readonly Corner[]; from: number; until: number }[];
  words: { still: string; turns: string };
}

/**
 * A door for two that opens for one as well: a slab with a wheel on either side. With hands
 * on both it is up in a few seconds; one alone turns one wheel for longer. It stays up for
 * everybody for a while, and nobody is ever shut in behind it.
 */
export interface SlabRules {
  door: string;
  /** The slab itself, and the ground it stands on. */
  x: number;
  y: number;
  z: number;
  wheels: readonly { x: number; z: number }[];
  reach: number;
  /** Seconds for one alone, how many times quicker hands on both wheels are, and how fast it sinks with none. */
  alone: number;
  both: number;
  sinks: number;
  /** Seconds that it stays up. */
  stays: number;
  words: { alone: string; both: string; up: string; falls: string };
}

export interface PlaceTrickRules {
  charge: ChargeRules;
  wild: WildRules;
  sand: SandRules;
  slab: SlabRules;
}

const onGlass = (outline: readonly Corner[]): Corner[] =>
  outline.map(([x, z]) => [GLASS_AT.x + x, GLASS_AT.z + z]);

export const PLACE_TRICKS: PlaceTrickRules = {
  charge: {
    area: 'stormcrown-isles',
    habitats: ['glass-pool', 'woken-pool'],
    ...GLASS_POOL,
    reach: 14,
    full: 40,
    fish: 1,
    strike: 5,
    coat: 'thundermarked',
    beads: 8,
    words: {
      near: 'Eight beads of glass lie round the pool. They fill with light for every fish you land here, and faster when lightning comes down.',
      some: 'The pool keeps a little of that.',
      full: 'All eight beads are lit. Your next fish out of this pool will be Thunderlit.',
      worn: 'It took all of the light with it. The beads go dark.',
    },
  },
  wild: {
    place: 'windfall-orchard',
    ...ORCHARD_AT,
    radius: 30,
    area: 'midway-isles',
    habitat: 'windfall-stream',
    wild: 'wild-stream',
    from: 21,
    until: 4,
    longer: 0.08,
    words: {
      comes:
        'The orchard goes quiet, and then wild. The fish bite back now, and there is more to learn from them.',
      there:
        'The orchard is wild until four in the morning. The fish bite back, and there is more to learn from them.',
      goes: 'All the eyes shut at once. It is only an orchard again.',
    },
  },
  sand: {
    area: 'far-isles',
    habitat: 'running-sand',
    ...GLASS_AT,
    y: GLASS_SAND,
    pans: [
      { id: 'west', outline: onGlass(GLASS_PANS.west), from: 6, until: 18 },
      { id: 'east', outline: onGlass(GLASS_PANS.east), from: 18, until: 6 },
    ],
    words: {
      still:
        'The sand lies still on this side. Cast where it runs, in the other half of the glass.',
      turns: 'The glass creaks. The sand stops on one side, and begins to run on the other.',
    },
  },
  slab: {
    door: 'hour-slab',
    x: GLASS_AT.x + GLASS_SLAB.x,
    y: LAWN,
    z: GLASS_AT.z + GLASS_SLAB.z,
    wheels: GLASS_WHEELS.map(({ x, z }) => ({ x: GLASS_AT.x + x, z: GLASS_AT.z + z })),
    reach: 1.7,
    alone: 24,
    both: 4,
    sinks: 2,
    stays: 120,
    words: {
      alone: 'One wheel turns it, slowly. Somebody at the other would make it quick.',
      both: 'Both wheels turn. It comes up like a drawer.',
      up: 'The slab is up. It stays there for two minutes, for everybody.',
      falls: 'The slab comes down again. From inside it always opens.',
    },
  },
};
