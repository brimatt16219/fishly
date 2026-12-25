import type { HazardGround } from '../../hazardTypes.ts';
import type { PlacePart } from '../types.ts';
import { FIRST_BRIDGE } from './harbour.ts';
import { postsOn } from './jarSpots.ts';
import {
  barrier,
  basinWalls,
  bridge,
  LEVEL,
  line,
  type Outline,
  pointsIn,
  poolsOf,
  type Row,
  SHAPE,
  STORM_BLOCKING,
  steps,
  stepsGap,
  stepsSides,
} from './shape.ts';

/**
 * The Terraces, two isles of slate in broad steps with eighteen basins. The
 * seventh wave comes over the three lower steps, and on a day of storm over
 * the two above them as well (`../../storm.ts`).
 */
const { one: ONE, two: TWO, three: THREE, four: FOUR, five: FIVE } = LEVEL;
const { a, b, stairs } = SHAPE;
const xOf = (stair: keyof typeof stairs): number => stairs[stair][0]?.[0] ?? 0;

const storm = (outline: Outline): HazardGround => ({
  kind: 'storm',
  grade: 1,
  outline,
  name: 'the Terraces',
});

const FLIGHTS_A = [
  { x: xOf('aTwo'), brink: 110, y: ONE },
  { x: xOf('aThree'), brink: 92, y: TWO },
  { x: xOf('aFour'), brink: 74, y: THREE },
] as const;
const FLIGHTS_B = [
  { x: xOf('bFour'), brink: -8, y: THREE },
  { x: xOf('bFive'), brink: -32, y: FOUR },
] as const;

const LOW_BOX = [-160, 34, -50, 126] as const;
const HIGH_BOX = [-176, -62, -98, 34] as const;
const inBox = (
  rows: readonly Row[],
  [minX, minZ, maxX, maxZ]: readonly [number, number, number, number],
): Row[] => rows.filter(([, x, , z]) => x >= minX && x < maxX && z >= minZ && z < maxZ);
const SECOND = bridge(1);
const THIRD = bridge(2);
/** What of the bridge to the market lies beyond this part. */
export const THIRD_IN_MARKET = THIRD.filter(([, , , z]) => z < HIGH_BOX[1]);

/** Slabs that have come loose. */
const loose = (spots: readonly (readonly [number, number, number])[]): Row[] =>
  spots.map(([x, y, z], i): Row => {
    const turn = (i * 67) % 360;
    return i % 3 === 2
      ? ['ruin-rubble', x, y, z, turn, i % 2]
      : ['storm-slab', x, y, z, turn, i % 3];
  });

export const TERRACES: PlacePart = {
  id: 'terraces',
  box: LOW_BOX,
  givesWay: true,
  shore: [['isle-stormcrown-terraces', 0, 0, 0]],
  cliffs: [['isle-stormcrown-terraces-high', 0, 0, 0]],
  walkways: [
    ...FLIGHTS_A.map(({ x, brink, y }) => steps(x, brink, y)),
    ...inBox(FIRST_BRIDGE, LOW_BOX),
    ...inBox(SECOND, LOW_BOX),
  ],
  lamps: [
    ['storm-lamp', -66.4, TWO, 106.6, 0],
    ['storm-lamp', -100.8, TWO, 106.4, 0],
    ['storm-lamp', -89.4, THREE, 88.6, 0],
    ['storm-lamp', -115.4, FOUR, 70.6, 0],
    ['storm-lamp', -148.6, THREE, 49, 0],
  ],
  things: [
    ...loose([
      [-128, ONE, 113.4],
      [-96, ONE, 121.4],
      [-72, ONE, 112.6],
      [-148, TWO, 95.4],
      [-112, TWO, 95.6],
      [-93, TWO, 106.6],
      [-118, THREE, 78],
      [-84, THREE, 77.4],
      [-149, THREE, 72],
      [-103, FOUR, 69],
      [-134, FOUR, 50.4],
      [-79, FOUR, 54],
    ]),
    ['storm-shell', -131.4, TWO, 96.6, 40],
    ['bench', -108, FOUR, 50.4, 180],
    ['bit-lifebelt', -69.4, TWO, 100.6, 40],
    ['bit-bucket', -109, THREE, 86.6, 0, 0],
    ['anchor', -146.8, ONE, 112.6, 120],
    ['hull-scrap', -99, ONE - 0.1, 115, 20, 0],
    ...pointsIn(LOW_BOX),
    ...postsOn('low-step'),
  ],
  land: { one: line(a.one), two: line(a.two), three: line(a.three), four: line(a.four) },
  walls: [
    ...barrier(
      [
        [-150, 110],
        [-64, 110],
      ],
      [stepsGap(FLIGHTS_A[0].x, 110)],
    ),
    ...barrier(
      [
        [-152, 92],
        [-64, 92],
      ],
      [stepsGap(FLIGHTS_A[1].x, 92)],
    ),
    ...barrier(
      [
        [-64, 74],
        [-138, 74],
        [-138, 60],
        [-139, 46],
      ],
      [stepsGap(FLIGHTS_A[2].x, 74)],
    ),
    ...FLIGHTS_A.flatMap(({ x, brink }) => stepsSides(x, brink)),
    ...basinWalls('a'),
  ],
  waters: [
    {
      habitat: 'wild-sea',
      outline: [
        [-166, 60],
        [-164, 118],
        [-148, 134],
        [-110, 138],
        [-72, 134],
        [-60, 118],
        [-60, 70],
        [-74, 48],
        [-100, 40],
        [-140, 40],
      ],
    },
  ],
  pools: poolsOf('a'),
  terraces: [
    { y: ONE, outline: line(a.one) },
    { y: TWO, outline: line(a.two) },
    { y: THREE, outline: line(a.three) },
    { y: FOUR, outline: line(a.four) },
  ],
  hazards: [a.one, a.two, a.three, a.four].map((outline) => storm(line(outline))),
  sounds: [{ effect: 'crownRings', x: -158, z: 116, every: { least: 20, most: 48 }, size: 1 }],
  blocking: STORM_BLOCKING,
};

export const HIGH: PlacePart = {
  id: 'high',
  box: HIGH_BOX,
  givesWay: true,
  shore: [['isle-stormcrown-high', 0, 0, 0]],
  cliffs: [['isle-stormcrown-high-high', 0, 0, 0]],
  walkways: [
    ...FLIGHTS_B.map(({ x, brink, y }) => steps(x, brink, y)),
    ...inBox(SECOND, HIGH_BOX),
    ...inBox(THIRD, HIGH_BOX),
  ],
  lamps: [
    ['storm-lamp', -149, THREE, 11.4, 0],
    ['storm-lamp', -130.6, FOUR, -11.6, 0],
    ['storm-lamp', -116.6, FIVE, -35.6, 0],
    ['storm-lamp', -108.6, FIVE, -53.4, 0],
  ],
  things: [
    ...loose([
      [-124, THREE, -4],
      [-108, THREE, 9],
      [-165, THREE, -4.4],
      [-136, FOUR, -28.6],
      [-165, FOUR, -14],
      [-107, FOUR, -28.4],
      [-128, FIVE, -52.4],
      [-157, FIVE, -36.4],
    ]),
    ['bench', -124, FIVE, -53, 180],
    ['bit-spyglass', -120.6, FIVE, -53.4, 180],
    ...pointsIn(HIGH_BOX),
    ...postsOn('high-isle'),
  ],
  land: { three: line(b.three), four: line(b.four), five: line(b.five) },
  walls: [
    ...barrier(
      [
        [-167, -8],
        [-106, -8],
      ],
      [stepsGap(FLIGHTS_B[0].x, -8)],
    ),
    ...barrier(
      [
        [-168, -32],
        [-104, -32],
      ],
      [stepsGap(FLIGHTS_B[1].x, -32)],
    ),
    ...FLIGHTS_B.flatMap(({ x, brink }) => stepsSides(x, brink)),
    ...basinWalls('b'),
  ],
  waters: [
    {
      habitat: 'wild-sea',
      outline: [
        [-184, -30],
        [-180, 16],
        [-150, 26],
        [-104, 26],
        [-92, 4],
        [-92, -50],
        [-104, -64],
        [-150, -66],
        [-176, -52],
      ],
    },
  ],
  pools: poolsOf('b'),
  terraces: [
    { y: THREE, outline: line(b.three) },
    { y: FOUR, outline: line(b.four) },
    { y: FIVE, outline: line(b.five) },
  ],
  hazards: [b.three, b.four, b.five].map((outline) => storm(line(outline))),
  sounds: [{ effect: 'crownRings', x: -172, z: -12, every: { least: 24, most: 50 }, size: 1 }],
  blocking: STORM_BLOCKING,
};
