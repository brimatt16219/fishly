import { EIGHT_MARKS } from '../../quietThings.ts';
import type { PlacePart } from '../types.ts';
import { LAST_IN_EYE } from './kiln.ts';
import { LEVEL, line, pointsIn, SHAPE, STORM_BLOCKING } from './shape.ts';

/**
 * The Eye: ninety metres of round, still, sunny water, and in it one green
 * island with a bench, a cabbage and everybody's washing. The storm goes round
 * it and has never been in.
 */
const { eye: Y } = LEVEL;
export const EYE = { x: 0, z: -24, radius: 47 } as const;
/** The bench with room for two: one half of it is worn. */
export const BENCH = { x: 1.6, y: Y, z: -25 } as const;

export const EYE_ISLE: PlacePart = {
  id: 'eye',
  box: [-50, -88, 50, 22],
  shore: [['isle-stormcrown-eye', 0, 0, 0]],
  walkways: LAST_IN_EYE,
  things: [
    ['eye-bench', BENCH.x, Y, BENCH.z, 0],
    EIGHT_MARKS,
    ['storm-cabbage', -6.4, Y, -19.4, 0],
    ['storm-cabbage', -8, Y, -20.6, 40],
    ['storm-cabbage', -7, Y, -22, 80],
    ['storm-hook', 7.4, Y, -31, 0, 0],
    ['storm-hook', 10.4, Y, -27.4, 0, 0],
    ['bit-washing', 8.8, Y + 2.2, -29.4, -48, 1],
    ['bit-basket', 6, Y, -29.6, 0, 1],
    ['bit-bucket', -5, Y, -21.6, 0, 0],
  ],
  land: { eye: line(SHAPE.eye) },
  waters: [{ habitat: 'eye-water', outline: line(SHAPE.eyeWater) }],
  terraces: [{ y: Y, outline: line(SHAPE.eye) }],
  blocking: STORM_BLOCKING,
};

/** The open side of the ring, by which boats come in to the Eye. */
const SOUTH = [98, -30, 192, 72] as const;
const NORTH = [98, -84, 192, -30] as const;
export const GATE: PlacePart = {
  id: 'gate',
  box: SOUTH,
  shore: [],
  things: pointsIn(SOUTH),
  land: {},
  waters: [],
  afloat: [
    ['buoy', 120, 0, 34],
    ['buoy', 122, 0, 12],
    ['buoy', 146, 0, 42],
    ['buoy', 148, 0, 14],
  ],
  blocking: STORM_BLOCKING,
};
export const GATE_NORTH: PlacePart = {
  id: 'gate-north',
  box: NORTH,
  shore: [],
  things: pointsIn(NORTH),
  land: {},
  waters: [],
  // The buoys lead on along the points, and a boat has come loose from somebody.
  afloat: [
    ['buoy', 124, 0, -40],
    ['buoy', 120, 0, -62],
    ['buoy', 148, 0, -44],
    ['buoy', 146, 0, -70],
    ['rowboat', 134, 0, -56, 70, 0],
  ],
  blocking: STORM_BLOCKING,
};
