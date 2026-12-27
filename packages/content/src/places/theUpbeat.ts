import { DECK, LAWN, type Row, SAND } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './theUpbeat.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/**
 * The Upbeat (task 5.123.4): three islets at the rim of the Choir's water, under a black
 * cloud that turns and never gets on with it. What one sees of it is its shadow
 * (`apps/client/src/isles/upbeatShade.ts`), which has an edge, and a dry round hole in its
 * middle. Something under there hums for the last hour before the song of the Choir changes
 * (`hum` in `src/isles.ts`), and other fish come up to it. Any rod does here, and any boat.
 */
export const UPBEAT_AT = { x: 94, z: 703 } as const;
export const UPBEAT_SHAPE = shape;

type Outline = readonly Corner[];
const RADIUS = 32;
/** The three ways from the podium in the middle, as they are turned, and how far out their pieces lie. */
const WAYS = [0, 120, 240];
const PIECES = [4, 7];
const out = (turn: number, far: number): readonly [number, number] => {
  const angle = (turn / 180) * Math.PI;
  return [
    Math.round(Math.sin(angle) * far * 100) / 100,
    Math.round(Math.cos(angle) * far * 100) / 100,
  ];
};
/** Seats in half a round, looking at the podium, on the two islets at the back. */
const seats = (turn: number): Row[] =>
  [-22, -11, 11, 22].map((aside, i): Row => {
    const [x, z] = out(turn + aside, 15.4);
    return ['upbeat-seat', x, LAWN, z, turn + aside + 180, i % 2];
  });

export const THE_UPBEAT: PlaceData = {
  sea: {
    id: 'the-upbeat',
    name: 'The Upbeat',
    note: 'A black cloud that turns, and has been about to begin for years. Dry in the middle.',
    ...UPBEAT_AT,
    radius: RADIUS,
    sky: {
      weather: 'rain',
      reach: shape.edge - RADIUS,
      eye: { x: 0, z: 0, radius: shape.eye },
    },
  },
  area: 'midway-isles',
  shore: [['isle-the-upbeat', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 24.2],
    ['dock-end', 0, 0, 27.5],
    ['upbeat-podium', 0, 0, 0],
    ...WAYS.flatMap((turn) =>
      PIECES.map((far): Row => {
        const [x, z] = out(turn, far);
        return ['dock-straight', x, 0, z, turn];
      }),
    ),
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 27.2],
    ['upbeat-lamp', 3.6, LAWN, 13],
    ['upbeat-lamp', -10.4, LAWN, -11.4],
    ['upbeat-lamp', 10.4, LAWN, -11.4],
  ],
  things: [
    ['upbeat-cymbal', -15.6, LAWN, -8.8, 60],
    ['upbeat-horn', 16.4, LAWN, -9.6, -60, 0],
    ['upbeat-horn', 13.6, LAWN, -12.6, -30, 1],
    ...seats(120),
    ...seats(240),
    ['upbeat-stand', -3.6, LAWN, 14.6, 170, 0],
    ['upbeat-stand', -4.4, LAWN, 17.4, 150, 1],
    ['upbeat-stand', 18, LAWN, -5.6, -80, 0],
    ['stuck-brolly', 4.4, LAWN, 17.6, 20, 1],
    ['duckboard', 0, LAWN, 19.6, 4],
    ['duckboard', 0.2, LAWN, 12.4, -6],
    ['rock', -6.6, SAND, 19, 0, 1],
    ['rock', 19.6, SAND, -11.6, 60, 3],
    ['bush', -17.8, LAWN, -5, 0, 1],
  ],
  afloat: [
    ['buoy', 9, 0, 27],
    ['rock', -24, -0.3, 6, 0, 3, 1.4],
    ['rock', 23, -0.3, 8, 80, 1, 1.3],
  ],
  land: {
    ...(shape.land as unknown as Readonly<Record<string, Outline>>),
  },
  // The middle first: where two lie over each other, the first of them is meant.
  waters: [
    { habitat: 'dry-middle', outline: shape.middle as unknown as Outline },
    { habitat: 'under-the-cloud', outline: shape.rim as unknown as Outline },
  ],
  blocking: {
    'upbeat-cymbal': 0.8,
    'upbeat-horn': 0.8,
    'upbeat-seat': 0.8,
    'upbeat-stand': 0.6,
    'upbeat-lamp': 0.5,
    'stuck-brolly': 0.5,
  },
  dock: {
    x: 0,
    z: 27.2,
    reach: 2.6,
    name: 'The Upbeat',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 26, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 32.5, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
