import { DECK, LAWN, SAND } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './drizzleEnd.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** How high the big puddle stands: a finger's breadth over the grass, as it always has. */
export const PUDDLE = LAWN + 0.03;

/**
 * Drizzle End: a soggy green islet under one small grey cloud that never
 * leaves (`sky`), with washing that never dries, umbrellas stuck in the grass
 * and a puddle deep enough to fish. Win Puddock and Alder Gamp argue at the
 * table about when it will stop.
 */
export const DRIZZLE_END: PlaceData = {
  sea: {
    id: 'drizzle-end',
    name: 'Drizzle End',
    note: 'One small cloud that never leaves. Fish that like rain bite here on any day.',
    x: -156,
    z: -26,
    radius: 18,
    sky: { weather: 'rain', reach: 14 },
  },
  area: 'near-isles',
  shore: [['isle-drizzle-end', 0, 0, 0]],
  walkways: [
    ['dock-straight', 3, 0, 8.4],
    ['dock-straight', 3, 0, 11.4],
    ['dock-end', 3, 0, 14.7],
  ],
  lamps: [
    ['lantern-post', 1.9, DECK, 10.4],
    ['drizzle-shed', -7.4, LAWN, -3.8, 45],
    ['great-brolly', 5.4, LAWN, -3.6],
  ],
  things: [
    ['touch-rain-glass', 10, LAWN, -1.6, 0],
    ['landing-bell', 6.6, SAND, 5.7, -20],
    ['duckboard', 3, LAWN, 3.9, 4],
    ['duckboard', 3.3, LAWN, 2, -8],
    ['duckboard', 3.9, LAWN, 0.2, -14],
    ['duckboard', 1.4, LAWN, -3.4, 84],
    ['duckboard', -0.8, LAWN, -4, 74],
    ['duckboard', -3, LAWN, -4.3, 92],
    ['tally-board', 8.6, LAWN, -4.6, 20],
    ['wet-washing', 0.4, LAWN, -6.6, 6],
    ['rain-gauge', -5.6, LAWN, 3.2, 30],
    ['drip-willow', -9.4, LAWN, 1.6, 0, 0],
    ['drip-willow', 7, LAWN, -7, 60, 1],
    ['stuck-brolly', -2.4, LAWN, 4.1, 0, 0],
    ['stuck-brolly', 9.4, LAWN, 1.4, 70, 1],
    ['stuck-brolly', -10.4, SAND, 5.2, 20, 2],
    ['stuck-brolly', -4.6, LAWN, -6.6, 160, 3],
    ['stuck-brolly', 11.4, SAND, -5, 200, 0],
    ['puddle-frog', 0.9, PUDDLE, 1.2, 150, 0],
    ['puddle-frog', -4.9, LAWN, -1.7, 40, 1],
    ['puddle-frog', 1.2, SAND, 6.2, 60, 1],
    ['puddle-frog', 8, LAWN, -1.2, -30, 0],
    ['puddle-frog', -2.6, PUDDLE - 0.03, 0.9, 80, 2],
    ['bush', -7.4, LAWN, -6.6, 0, 1],
    ['bush', 2.8, LAWN, -8.6, 0, 2],
    ['rock', -12.4, SAND, -3.8, 0, 1],
    ['rock', 12, SAND, 2.6, 60, 3],
  ],
  afloat: [
    ['rock', -15.6, -0.3, 6.6, 0, 3, 1.5],
    ['rock', 15.4, -0.3, -7.6, 80, 1, 1.6],
    ['buoy', 12, 0, 11.6],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  waters: shape.waters as unknown as PlaceData['waters'],
  pools: [{ habitat: 'drizzle-water', y: PUDDLE, outline: shape.puddle as unknown as Outline }],
  blocking: {
    'touch-rain-glass': 0.9,
    'drizzle-shed': 0.95,
    'great-brolly': 0.9,
    'tally-board': 0.8,
    'rain-gauge': 1,
    'drip-willow': 0.2,
    'stuck-brolly': 0.5,
  },
  dock: {
    x: 5,
    z: 6.6,
    reach: 2.4,
    name: 'Drizzle End',
    sells: false,
    ferry: true,
    moorings: [
      { x: -1.6, z: 13, turn: 0, length: 6.3, beam: 2.4 },
      { x: 3, z: 19.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
