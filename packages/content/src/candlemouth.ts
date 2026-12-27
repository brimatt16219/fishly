import { inRoom } from './insides/index.ts';
import { CANDLEMOUTH_AT, SLIT } from './places/candlemouth.ts';
import type { AreaId } from './types.ts';

/**
 * Candlemouth (tasks 5.13 and 5.73.8): a cave that a boat sails into. This file has what
 * page and room both know: the ways between its halls that a boat takes, which boats fit,
 * the lamps one hangs from a boat, and the one thing there is to do in each hall. The room
 * keeps all of it by the rules of `packages/shared/src/candle.ts`. Which lamp calls which
 * fish is in `secret/candlemouth.ts` alone.
 */

export const CANDLE_LAMPS = ['tallow', 'brine', 'moss', 'madder'] as const;
export type CandleLampId = (typeof CANDLE_LAMPS)[number];

export interface CandleLamp {
  id: CandleLampId;
  name: string;
  /** Said of it on the shelf. */
  says: string;
  /** Every lamp has a shape as well as a colour, on its button and on its glass. */
  mark: 'round' | 'drop' | 'leaf' | 'star';
  /** The word for that shape, for whoever hears the button and does not see it. */
  shape: string;
  color: number;
  /** In coins, once. Everybody has the first. */
  price: number;
}

/** One end of a way for boats: once the bow gets here, going this way, the boat is through. */
export interface GateSide {
  /** Out on the open sea if left out. */
  room?: string;
  /** In the sea's metres. */
  x: number;
  z: number;
  /** Which way a boat goes that leaves by it, in degrees: 0 is +z, 90 is +x. */
  way: number;
}

export interface BoatGate {
  id: string;
  a: GateSide;
  b: GateSide;
  /** The quest, and its step, that opens it from `a`. From `b` it is always open. */
  opens?: { quest: string; from: number };
  shut?: string;
}

export interface CandleRules {
  place: string;
  area: AreaId;
  /** The longest and the broadest boat that gets through the slit, in metres. */
  fits: { length: number; beam: number };
  /**
   * How near the middle of a gate the bow has to come, how far off it a boat is put on the
   * other side, and from how far off the slit one that does not fit is told so.
   */
  gate: { reach: number; clear: number; warns: number };
  gates: readonly BoatGate[];
  lamps: readonly CandleLamp[];
  /** The halls whose fish go by the lamp, each with its water by the first one. */
  halls: readonly { room: string; name: string; habitat: string }[];
  /** Where lamps are sold. */
  shelf: { x: number; z: number; reach: number };
  /** The stubs of the second hall. With all of them lit, fish bite sooner there for a while. */
  wicks: {
    room: string;
    habitat: string;
    spots: readonly { x: number; y: number; z: number }[];
    reach: number;
    /** Seconds that one burns by itself, and all of them once the last is lit. */
    burns: number;
    lasts: number;
    /** What the wait is multiplied by. */
    wait: number;
  };
  /** The wall by the great candle that sailors leave their seal in. */
  seals: { x: number; z: number; reach: number; most: number };
  /** The cells of the Comb. One is warm at a time, by the hour. */
  cells: {
    room: string;
    habitat: string;
    spots: readonly { x: number; z: number }[];
    reach: number;
    /** Hours of the day that one stays warm. */
    hours: number;
    wait: number;
  };
  words: { long: string; broad: string; lit: string; dim: string; sealed: string };
}

const at = (room: string, x: number, z: number, way: number): GateSide => ({
  room,
  ...inRoom(room, x, z),
  way,
});

/** The stubs, round the middle of their hall. `insides/candleInsides.ts` stands them there. */
const WICK_SPOTS = [
  [-7, -4.4],
  [0.4, -0.6],
  [11, -5],
  [10.4, 5.6],
  [1, 8.6],
  [-10.6, 9.4],
] as const;
/** How high the flame of one is over the water. */
const WICK_HIGH = 1.75;
/** How far out the cells of the Comb lie, round its middle, and which way: none in the way in. */
const CELLS_OUT = 7;
const CELL_WAYS = [45, 90, 135, 225, 270, 315];

export const CANDLEMOUTH_RULES: CandleRules = {
  place: 'candlemouth',
  area: 'candlemouth',
  fits: { length: 11.5, beam: 4 },
  gate: { reach: 1.9, clear: 0.8, warns: 20 },
  gates: [
    {
      id: 'candle-slit',
      a: { x: CANDLEMOUTH_AT.x + SLIT.x, z: CANDLEMOUTH_AT.z + SLIT.z, way: 180 },
      b: at('candle-drip', 0, 15.8, 0),
    },
    {
      id: 'candle-first',
      a: at('candle-drip', 19.8, 0, 90),
      b: at('candle-stubs', -19.8, 4, 270),
    },
    {
      id: 'candle-second',
      a: at('candle-stubs', 6, -15.8, 180),
      b: at('candle-runs', 6, 15.8, 0),
    },
    {
      id: 'candle-third',
      a: at('candle-runs', -19.8, -2, 270),
      b: at('candle-burn', 19.8, 4, 90),
    },
    {
      id: 'candle-round',
      a: at('candle-burn', -3, 15.8, 0),
      b: at('candle-drip', -19.8, 0, 270),
    },
    {
      id: 'candle-warm',
      a: at('candle-burn', -6, -15.8, 180),
      b: at('candle-comb', 0, 16, 0),
      opens: { quest: 'a-warm-wall', from: 5 },
      shut: 'A wall of wax, right across. It is warm, and something behind it hums.',
    },
  ],
  lamps: [
    {
      id: 'tallow',
      name: 'Tallow',
      says: 'What every boat has. It smells of Sunday.',
      mark: 'round',
      shape: 'a ring',
      color: 0xffd27a,
      price: 0,
    },
    {
      id: 'brine',
      name: 'Brine',
      says: 'Burns blue, and a little cold.',
      mark: 'drop',
      shape: 'a drop',
      color: 0x78c8ff,
      price: 150,
    },
    {
      id: 'moss',
      name: 'Moss',
      says: 'Green as the underside of a jetty.',
      mark: 'leaf',
      shape: 'a leaf',
      color: 0x8ee88a,
      price: 150,
    },
    {
      id: 'madder',
      name: 'Madder',
      says: 'Red. Some take it for a warning.',
      mark: 'star',
      shape: 'a star',
      color: 0xff7a68,
      price: 150,
    },
  ],
  halls: [
    { room: 'candle-drip', name: 'The Drip', habitat: 'drip' },
    { room: 'candle-stubs', name: 'The Stubs', habitat: 'stubs' },
    { room: 'candle-runs', name: 'The Runs', habitat: 'runs' },
    { room: 'candle-burn', name: 'The Long Burn', habitat: 'burn' },
  ],
  shelf: { ...inRoom('candle-drip', -3.6, -10.9), reach: 2.6 },
  wicks: {
    room: 'candle-stubs',
    habitat: 'stubs',
    spots: WICK_SPOTS.map(([x, z]) => ({ ...inRoom('candle-stubs', x, z), y: WICK_HIGH })),
    // From wherever one stands on the longest boat, lying alongside.
    reach: 5.5,
    burns: 150,
    lasts: 300,
    wait: 0.75,
  },
  seals: { ...inRoom('candle-burn', -15.2, -1), reach: 2.6, most: 8 },
  cells: {
    room: 'candle-comb',
    habitat: 'comb',
    spots: CELL_WAYS.map((way) => {
      const turn = (way / 180) * Math.PI;
      return inRoom('candle-comb', CELLS_OUT * Math.sin(turn), CELLS_OUT * Math.cos(turn));
    }),
    reach: 2.6,
    hours: 1,
    wait: 0.7,
  },
  words: {
    long: 'Too long for the slit: she would never get round in there. Call a shorter boat at the landing.',
    broad: 'Too broad for the slit, by a hand or two. Call a slimmer boat at the landing.',
    lit: 'All six are lit. The whole hall comes up to look.',
    dim: 'The stubs burn down, one after another.',
    sealed: 'Your seal is in the wax. It keeps until the wall has run over it.',
  },
};
