import { edgeWalls } from '../maps/edges.ts';
import { DECK, ROCK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './longwhile/at.ts';
import shape from './stopclock.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

const outer = shape.outer as unknown as Outline;
const pool = shape.pool as unknown as Outline;

/** Which way twelve lies: the dial is turned so that it reads upright in the first picture. */
export const TWELVE = 45;
const HALF = Math.SQRT1_2;
/** A spot on the clock: so far towards twelve, and so far towards three. */
export const onDial = (up: number, right: number): { x: number; z: number } => ({
  x: Math.round((right - up) * HALF * 100) / 100,
  z: Math.round((-up - right) * HALF * 100) / 100,
});
const at = (
  model: string,
  up: number,
  right: number,
  turn = 0,
): readonly [string, number, number, number, number] => {
  const { x, z } = onDial(up, right);
  return [model, x, ROCK, z, TWELVE + turn];
};

/**
 * Stopclock: the top of a clock tower that lay down in the sea. Its face is a
 * ring of enamel to walk on, and the middle of it is still water, with the
 * wheels in it. Whoever has brought back its lost parts can set its hands, and
 * then it is that hour here, for them alone (`stopclock.ts` beside the areas).
 */
export const STOPCLOCK_PLACE: PlaceData = {
  sea: {
    id: 'stopclock',
    name: 'Stopclock',
    note: 'A clock that lay down in the sea. Set its hands, and it is that hour here.',
    ...OLD_AT.stopclock,
    radius: 16,
  },
  area: 'far-isles',
  shore: [
    ['isle-stopclock', 0, 0, 0],
    ['clock-post', 0, 0, 0],
  ],
  walkways: [
    ['dock-straight', 0, 0, 10.1],
    ['dock-end', 0, 0, 13.4],
  ],
  lamps: [
    ['lantern-post', -1.1, DECK, 11],
    at('lantern-post', 9.2, 4.3),
    at('tall-clock', 9, -4.4, -20),
  ],
  things: [
    ['landing-bell', 2.8, ROCK, 6.9, -15],
    at('clock-crank', 9.7, 0),
    at('clock-bell', 11.2, 3.1, 20),
    at('clock-shelf', 11.5, -2.7),
    ['gull', -8.1, ROCK, 1.2, 100],
    ['gull', 6.2, ROCK, -5, -30],
  ],
  afloat: [
    ['buoy', 10.6, 0, 11.4],
    ['rock', -14.2, -0.3, 6.8, 30, 1, 1.5],
  ],
  land: shape.land as unknown as PlaceData['land'],
  walls: [
    ...edgeWalls(pool, []),
    // It goes straight down into deep water all round, but for the way in.
    ...edgeWalls(outer, [{ x: 0, z: 8.8, width: 2.7, depth: 2 }]),
  ],
  waters: [{ habitat: 'still-hour', outline: pool }],
  blocking: {
    'clock-crank': 0.95,
    'clock-bell': 0.9,
    'clock-shelf': 0.95,
    'tall-clock': 0.95,
  },
  dock: {
    x: 1.3,
    z: 7.5,
    reach: 2.3,
    name: 'Stopclock',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.6, z: 12, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 18.3, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
