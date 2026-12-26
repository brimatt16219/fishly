import type { AreaId, Corner } from './types.ts';
import type { CarrierRules } from './wanderTypes.ts';

/** The forms of the Swallow, a whale with an inn in her (`swallow.ts`). */

/** One of the places where she comes up for breath, and her way from there to the next. */
export interface Breath {
  x: number;
  z: number;
  /** Which way her head lies there, in degrees: 0 faces +z. */
  facing: number;
  /** As the notice board and the clock-mender say it: "north of Lanternquay". */
  words: string;
  /** The corners of her way under water to the next, round whatever stands between. */
  via: readonly Corner[];
}

/** A sea that she swallows some of where she passes near it, for as long as that is nearer than any other. */
export interface PassedSea {
  area: AreaId;
  habitat: string;
  /** From how near its middle, in metres. */
  x: number;
  z: number;
  within: number;
  /** As the gauge of painted tiles has it. */
  name: string;
  /** What the pool looks like while it holds that sea. */
  glow: { rim: number; deep: number; light: number };
}

/** A spot in one of her rooms, on the sea's own map. */
export interface SwallowSpot {
  room: string;
  x: number;
  z: number;
  reach: number;
}

export interface SwallowRules extends CarrierRules {
  breaths: readonly Breath[];
  /** Seconds that she lies at each, and seconds that she is under water after it. */
  up: number;
  under: number;
  /** Seconds of the first that she takes to come up, and of the last that she takes to go down. */
  rises: number;
  sinks: number;
  /** Seconds before she shuts at which whoever is about hears of it. */
  warns: number;
  /** Her mouth, round her own middle, and how near a boat comes for it to be swallowed. */
  mouth: { x: number; z: number; reach: number };
  /** The hatch on her back, over the ladder. */
  hatch: { x: number; z: number; reach: number };
  /** Where one stands on her back who has come up it, and which way they look, in degrees. */
  atHatch: { x: number; z: number; facing: number };
  /** The rooms, by their ids. */
  rooms: { porch: string; parlour: string; belly: string; heart: string; hatch: string };
  /** Where boats lie behind the baleen, on the sea's own map, with their bows at the quay. More than these go in her cheek. */
  berths: readonly { x: number; z: number }[];
  /** Where each room puts down whoever comes in by no door of it, on the sea's own map, with the way they face in degrees. */
  stands: Readonly<Record<'porch' | 'parlour' | 'hatch', { x: number; z: number; facing: number }>>;
  /** The curtain, from which one sails out; the pepper; the foot of the ladder; the rope over the pool. */
  curtain: SwallowSpot;
  pepper: SwallowSpot;
  ladder: SwallowSpot;
  rope: SwallowSpot;
  /** Seconds from the pepper to the sneeze. */
  sneezes: number;
  /** Seconds that a mouthful lasts, and seconds from one to the next. */
  mouthful: { lasts: number; rests: number };
  /** The page and the water of her own pool, and of the berths. */
  pool: string;
  berthWater: string;
  /** What there is out on the open sea, the first of these; the others where she passes them. */
  seas: readonly PassedSea[];
  /** Seconds after which whoever lost the connection in her is no longer in the parlour. */
  keeps: number;
}
