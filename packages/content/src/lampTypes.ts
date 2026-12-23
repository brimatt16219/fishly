import type { AreaId } from './types.ts';

/** One of the old street lamps that want a flame carried to them. */
export interface OldLamp {
  id: string;
  /** Where it is, in words that follow "the lamp". */
  name: string;
  x: number;
  y: number;
  z: number;
  /** How far it is lit from, in metres. */
  reach: number;
}

/** The lamplighter's round of Lanternquay (`lamps.ts`). */
export interface LampRules {
  /** Where the pole is taken from. */
  start: { x: number; z: number; reach: number };
  lamps: readonly OldLamp[];
  /** One more, for whoever has found it as a hidden place. It pays a little more, and the round needs none of it. */
  tenth: OldLamp & { found: string; coins: number };
  /** Seconds the flame lasts from one lamp to the next, and in rain, snow or storm. */
  flame: number;
  wetFlame: number;
  /** Seconds a lamp burns for everybody once it is lit. */
  burns: number;
  /** While all of them burn, waits in the island's own waters are this many times as long. */
  area: AreaId;
  wait: number;
  /** What a whole round pays, at most once in so many minutes. */
  pay: { coins: number; xp: number };
  every: number;
  /** Seconds that make a quick round. */
  swift: number;
}
