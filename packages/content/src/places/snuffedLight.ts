import { edgeWalls } from '../maps/edges.ts';
import { DECK, ROCK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './snuffedLight.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** The tower: how wide a player finds it, and how high over the sea its flame stands. */
const TOWER = 2.15;
export const LAMP_HEIGHT = 6.3;

const tower = Array.from({ length: 12 }, (_, i): Corner => {
  const angle = (i / 12) * Math.PI * 2;
  return [TOWER * Math.cos(angle), TOWER * Math.sin(angle)];
});

/**
 * The Snuffed Light: what is left of a lighthouse, burnt down like a candle and
 * put out by something large, in a ring of flat rocks that one wades between.
 * Whoever has brought its lamp a can of oil can light it at dusk, for
 * everybody, and its beam goes round over the water until dawn (`isles.ts`).
 */
export const SNUFFED_LIGHT: PlaceData = {
  sea: {
    id: 'snuffed-light',
    name: 'The Snuffed Light',
    note: 'Light its lamp after dusk and follow the beam: fish bite sooner in it.',
    x: -74,
    z: 214,
    radius: 22,
  },
  area: 'near-isles',
  shore: [['isle-snuffed-light', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 13.3],
    ['dock-end', 0, 0, 16.6],
  ],
  lamps: [
    ['lantern-post', -1.1, DECK, 14.2],
    ['lantern-post', 1.2, DECK, 17.8],
  ],
  things: [
    ['landing-bell', 3, ROCK, 10.2, -15],
    ['candle-tower', 0, ROCK, 0, 45],
    ['candle-wax', 0, ROCK, 0],
    ['lamp-ladder', 2.35, ROCK, 0.16, 86],
    ['giant-snuffer', 7.4, ROCK, -6.8, 150],
    ['giant-match', -9.4, ROCK, 1.2, 82],
    ['tower-rubble', 9.6, ROCK, 2.4, 30, 0],
    ['tower-rubble', -6.8, ROCK, -7.2, -40, 1],
    ['lamp-filler', 0.7, ROCK, 2.5, 15],
    ['driftwood', -7.6, ROCK, 7, 40, 1],
    ['bench', -3.2, ROCK, 10, 200],
    ['crab-trap', 1.6, ROCK, -9.6, 20],
    ['rope-coil', -1.6, ROCK, 9.2],
    ['sea-thrift', 6.4, ROCK, 8, 0, 0],
    ['sea-thrift', -10.4, ROCK, -2.8, 40, 1],
    ['sea-thrift', -0.8, ROCK, -10.6, 90, 0],
    ['sea-thrift', 10.8, ROCK, -1.8, 10, 1],
    ['sea-thrift', -2.8, ROCK, 1.6, 200, 1],
    ['gull', 8.2, ROCK, 7, -30],
    ['gull', 7, ROCK, 7.8, 60],
    ['gull', -1.4, ROCK, -8.8, 200],
  ],
  afloat: [
    ['rock', 15.2, -0.3, 9, 20, 3, 1.6],
    ['rock', -16, -0.3, -7.4, 70, 1, 1.9],
    ['rock', 4.4, -0.3, -16.4, 0, 0, 1.6],
    ['buoy', 11.4, 0, 14.6],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: edgeWalls(tower, []),
  waters: shape.waters as unknown as PlaceData['waters'],
  blocking: {
    'giant-snuffer': 0.85,
    'tower-rubble': 0.85,
    'sea-thrift': 0.4,
    'lamp-filler': 0.8,
  },
  dock: {
    x: 1.6,
    z: 11.2,
    reach: 2.6,
    name: 'The Snuffed Light',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.6, z: 14.9, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 21.5, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
