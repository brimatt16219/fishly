import { edgeWalls } from '../../maps/edges.ts';
import { ROCK } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import rocks from '../snuffedLight.json' with { type: 'json' };
import type { PlacePart } from '../types.ts';
import { JETTIES, jettyLamp, jettyWalk, LEVEL, SPOTS } from './at.ts';
import { LIGHT_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, line, type Outline, placed, type Row, SHAPE } from './shape.ts';

/** The tower: how wide a player finds it, and how high over the sea its flame stands. */
const TOWER = 2.15;
export const LAMP_HEIGHT = 6.3;
const { sand: SAND, lawn: Y } = LEVEL;

const tower = Array.from({ length: 12 }, (_, i): Corner => {
  const angle = (i / 12) * Math.PI * 2;
  return [SPOTS.light.x + TOWER * Math.cos(angle), SPOTS.light.z + TOWER * Math.sin(angle)];
});
const moved = (corners: Outline): Corner[] =>
  corners.map(([x, z]) => [x + SPOTS.light.x, z + SPOTS.light.z]);

/**
 * The Snuffed Light: what is left of a lighthouse, burnt down like a candle and put out
 * by something large, in a ring of flat rocks that one wades between. The Compromise was
 * steering by it on the night she struck. Whoever has brought its lamp a can of oil can
 * light it at dusk, for everybody, and its beam goes round over the water until dawn
 * (`isles.ts`).
 */
const LAMPS: readonly Row[] = [
  ...LIGHT_SCENES.lamps,
  jettyLamp(JETTIES.light),
  ['keel-lamp', 56.4, Y, -42, 0, 1],
  ['keel-lamp', 34, Y, -37, 180, 0],
  ['keel-lamp', 77.6, Y, -31, 60, 0],
];
const THINGS: readonly Row[] = [
  ...LIGHT_SCENES.things,
  ...placed('light', [
    ['candle-tower', 0, ROCK, 0, 45],
    ['candle-wax', 0, ROCK, 0],
    ['lamp-ladder', 2.35, ROCK, 0.16, 86],
    ['giant-snuffer', 7.4, ROCK, -6.8, 150],
    ['giant-match', -9.4, ROCK, 1.2, 82],
    ['tower-rubble', 9.6, ROCK, 2.4, 30, 0],
    ['tower-rubble', -6.8, ROCK, -7.2, -40, 1],
    ['lamp-filler', 0.7, ROCK, 2.5, 15],
    ['driftwood', -7.6, ROCK, 7, 40, 1],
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
  ]),
  ['keel-wreck-lights', 48.4, Y, -42.4, 30],
  ['keel-wax-drift', 63.2, Y, -41.4, 20, 0],
  ['keel-wax-drift', 67, Y, -39, 80, 1],
  ['keel-wax-drift', 38.4, SAND, -47.6, 140, 1],
  ['bench', 54.2, Y, -35, 180],
  ['tower-rubble', 72, SAND, -40.6, 100, 1],
];

export const LIGHT: PlacePart = {
  id: 'light',
  box: boxOf('light'),
  shore: [
    ['isle-hollowkeel-light', 0, 0, 0],
    ['isle-snuffed-light', SPOTS.light.x, 0, SPOTS.light.z],
  ],
  walkways: jettyWalk(JETTIES.light),
  lamps: LAMPS,
  things: [...THINGS, ...grown('light', [...LAMPS, ...THINGS], { moor: 66, sand: 34, seed: 5135 })],
  afloat: placed('light', [
    ['rock', 17, -0.3, 9, 20, 3, 1.6],
    ['rock', -16, -0.3, -7.4, 70, 1, 1.9],
    ['rock', 13, -0.3, -16.4, 0, 0, 1.6],
    ['buoy', 22, 0, -12],
  ]),
  land: {
    ...landOf('light'),
    ...Object.fromEntries(
      Object.entries(rocks.land).map(([name, corners]) => [name, moved(line(corners))]),
    ),
  },
  walls: edgeWalls(tower, []),
  waters: [{ habitat: 'lamplit-water', outline: line(SHAPE.waters['lamplit-water']) }],
  terraces: [{ y: Y, outline: landOf('light')['light-moor'] ?? [] }],
  givesWay: true,
  blocking: {
    'giant-snuffer': 0.85,
    'tower-rubble': 0.85,
    'sea-thrift': 0.4,
    'lamp-filler': 0.8,
    'keel-wreck-lights': 0.9,
    'keel-wax-drift': 0.6,
  },
};
