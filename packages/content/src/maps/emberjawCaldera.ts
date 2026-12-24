/**
 * Emberjaw Caldera: what stands on it, and how it is walked about (task 4.8). A
 * fire giant sleeps on his back in the sea with his mouth open. His tongue is
 * the square of a forge town that lies in his throat's light; people live in
 * his teeth, and the smoke of his breath goes up from his nostrils.
 *
 * His outlines are in `emberjawCaldera.json`, which Blender also reads
 * (tools/models/emberjaw.py). They and every row here are written as he is seen
 * by the first camera: x to the right, his chin and the shore towards +z, his
 * brow towards -z. The whole island is then turned by 45 degrees (`TURN`), so
 * that his face is upright in the first picture.
 *
 * - The shore of black sand under his chin, with the dock, and his fingers over its hem.
 * - The jaw, up the chin stair: a ring of teeth with a way behind them, and a
 *   missing tooth that is the town's gate.
 * - The tongue, over a chain bridge: the forge, the stalls and the four anvils
 *   of the lullaby (`sleeper.ts`), with lava on every side.
 * - The face, up the stairs by the corners of his mouth: cheeks to live on, the
 *   ridge of the nose to look down from, two shut eyes, and a shrine between
 *   the brows.
 */

import type { Corner, Placement } from '../types.ts';
import { edgeWalls, type Opening, sideWalls } from './edges.ts';
import shape from './emberjawCaldera.json' with { type: 'json' };
import footprintsData from './footprints.json' with { type: 'json' };
import { innThings } from './innThings.ts';
import { postThings } from './postThings.ts';
import { DECK, placements, type Row, SAND, scatter } from './rows.ts';

type Outline = readonly Corner[];
type Level = 'jaw' | 'tongue' | 'face' | 'nose';
const outlines = shape.land as unknown as Record<'shore' | Level, Outline>;

/** The tops of its levels and of the lava, in metres above the sea. The nose climbs to its tip from the face. */
export const JAW = { jaw: 2.2, tongue: 1.7, face: 4.8, nose: 8, lava: 1.2 } as const;
const { jaw: LIP, tongue: TONGUE, face: FACE, nose: NOSE, lava: LAVA } = JAW;

/** Degrees that everything here is turned by, about the island's middle. */
const TURN = 45;
const SHARE = Math.SQRT1_2;
/** A spot as it is written here, turned to where it is in the sea round the island's middle. */
export const turned = (x: number, z: number): Corner => [(x + z) * SHARE, (z - x) * SHARE];
const turnedLine = (corners: Outline): Corner[] => corners.map(([x, z]) => turned(x, z));
const turnedSpots = (spots: readonly Placement[]): Placement[] =>
  spots.map((spot) => {
    const [x, z] = turned(spot.x, spot.z);
    return { ...spot, x, z, turn: (spot.turn ?? 0) + (TURN * Math.PI) / 180 };
  });

/** Stairs climb towards -z: the middle of the top edge, how far they run and how wide they are. */
const CHIN_STAIR = { x: 0, z: 31.1, run: 3.24, width: 3 } as const;
const CHEEK_STAIRS = [
  { x: -25.4, z: -10.6, run: 4.68, width: 2.4 },
  { x: 25.4, z: -10.6, run: 4.68, width: 2.4 },
] as const;
/** The chain bridge from the missing tooth to the tip of the tongue, along z. */
const BRIDGE = { x: 0, z: 18.25, width: 2.6, depth: 4.2 } as const;

const flights = [CHIN_STAIR, ...CHEEK_STAIRS];
const openings: Opening[] = flights.map(({ x, z, width }) => ({ x, z, width, depth: 1.6 }));
/** The jaw goes on under the face, where nothing stops anybody. */
const UNDER_FACE: Opening = { x: 0, z: -30, width: 90, depth: 40 };

const walls: Outline[] = [
  ...edgeWalls(outlines.jaw, [...openings, UNDER_FACE]),
  ...edgeWalls(outlines.face, openings),
  ...edgeWalls(shape.mouth as unknown as Outline, [BRIDGE]),
  ...edgeWalls(outlines.tongue, [BRIDGE]),
  ...edgeWalls(outlines.nose, [{ x: 0, z: -25.6, width: 3.4, depth: 0.6 }]),
  ...sideWalls(BRIDGE, 'z'),
  ...flights.flatMap(({ x, z, run, width }) =>
    sideWalls({ x, z: z + run / 2, width, depth: run + 0.4 }, 'z'),
  ),
];

const WALKWAYS: readonly Row[] = [
  ['dock-straight', -6, 0, 43],
  ['dock-straight', -6, 0, 46],
  ['dock-end', -6, 0, 49.3],
  ['chin-stair', CHIN_STAIR.x, SAND, CHIN_STAIR.z],
  ...CHEEK_STAIRS.map(({ x, z }): Row => ['cheek-stair', x, LIP, z]),
  ['chain-bridge', BRIDGE.x, TONGUE, BRIDGE.z],
];

/** The teeth, by which half of the mouth they stand in: x from its middle, z, and how far each is turned outward. */
const LOWER: readonly (readonly [
  x: number,
  z: number,
  turn: number,
  model: string,
  left: number,
  right: number,
])[] = [
  [3.1, 20.9, 4, 'lower-tooth', 0, 1],
  [6.2, 20.8, 10, 'lower-tooth', 1, 0],
  [9.4, 19.9, 26, 'lower-tooth', 2, 2],
  [12.6, 17.9, 40, 'tooth-home', 0, 1],
  [16, 15.2, 50, 'tooth-home', 2, 3],
  [18.8, 11.2, 63, 'tooth-home', 1, 0],
  [20.6, 6.6, 78, 'tooth-home', 3, 2],
  [21.4, 1.8, 87, 'lower-tooth', 3, 3],
  [21.4, -2.8, 92, 'tooth-home', 0, 1],
];
const UPPER: readonly (readonly [
  x: number,
  z: number,
  turn: number,
  left: number,
  right: number,
])[] = [
  [1.7, -10.5, -2, 0, 1],
  [5.0, -10.3, -6, 1, 0],
  [8.2, -9.9, -10, 2, 3],
  [11.2, -9.3, -14, 4, 4],
  [14.0, -8.6, -18, 3, 2],
  [16.6, -7.7, -23, 5, 5],
];
const TEETH: readonly Row[] = [
  ...LOWER.flatMap(([x, z, turn, model, left, right]): Row[] => [
    [model, -x, LIP, z, -turn, left],
    [model, x, LIP, z, turn, right],
  ]),
  ...UPPER.flatMap(([x, z, turn, left, right]): Row[] => [
    ['upper-tooth', -x, LAVA, z, -turn, left],
    ['upper-tooth', x, LAVA, z, turn, right],
  ]),
];

/** What burns or is lit. The town first: only the lamps nearest a player shine on the ground. */
const LAMPS: readonly Row[] = [
  ['maw-forge', -7.4, TONGUE, 5.6],
  ['ember-lamp', -3.2, TONGUE, 14.6],
  ['ember-lamp', 3.2, TONGUE, 14.6],
  ['ember-lamp', 12.4, TONGUE, 7.4],
  ['ember-lamp', -12.4, TONGUE, 9.4],
  ['ember-lamp', 2.8, TONGUE, 3.2],
  ['ember-lamp', -2.4, LIP, 23.4],
  ['ember-lamp', 2.4, LIP, 23.4],
  ['ember-lamp', -14.8, LIP, 22.6],
  ['ember-lamp', 14.8, LIP, 22.6],
  ['ember-lamp', -24.6, LIP, 9.6],
  ['ember-lamp', 24.6, LIP, 9.6],
  ['ember-lamp', -23.4, LIP, -5],
  ['ember-lamp', 23.4, LIP, -5],
  ['sleep-shrine', 0, FACE, -34.6],
  ['ember-lamp', -3.4, FACE, -30.4],
  ['ember-lamp', 3.4, FACE, -30.4],
  ['ember-lamp', -22.6, FACE, -14.4],
  ['ember-lamp', 22.6, FACE, -14.4],
  ['ember-lamp', -7.2, FACE, -19.4],
  ['ember-lamp', 7.2, FACE, -19.4],
  ['slag-hut', -27, FACE, -20.6, 60, 0],
  ['slag-hut', 27.2, FACE, -20.4, -60, 1],
  ['slag-hut', -27.2, LIP, 4.6, 86, 1],
  ['slag-hut', 27.2, LIP, 4.2, -86, 0],
  ['lantern-post', -7.3, DECK, 44.6],
  ['lantern-post', -4.6, DECK, 50],
  ['ember-lamp', 3, SAND, 35.6],
  ['ember-lamp', -16.4, SAND, 34.4],
  ['ember-lamp', 18, SAND, 32.6],
];

/** The four anvils of the lullaby, the lowest note first. `sleeper.ts` says how it goes. */
export const ANVILS = [
  { x: -10, z: 9.6 },
  { x: -4, z: 12.2 },
  { x: 4, z: 12.2 },
  { x: 10, z: 9.6 },
] as const;

const TOWN: readonly Row[] = [
  ...ANVILS.map(({ x, z }, note): Row => ['lullaby-anvil', x, TONGUE, z, 0, note]),
  // Ysolt's side: her five rods, and one that is still cooling.
  ['rod-front', -1.4, TONGUE, 4.4, 0],
  ['quench-trough', -11.8, TONGUE, 6.9, 20],
  ['coal-heap', -11.2, TONGUE, 4.6, 0, 0],
  ['ingot-stack', -4.4, TONGUE, 8.2, 24],
  ['ladle-crane', 5, TONGUE, 3.7, 0],
  // Maud's counter, and the rack her fish hang on over the heat.
  ['smoke-stall', 9.6, TONGUE, 5.4, -14],
  ['fish-crate', 11.9, TONGUE, 5.9, 20],
  ['barrel', 6.9, TONGUE, 6.4],
  ['coal-heap', 7.6, TONGUE, 14, 40, 1],
  ['crate', -8, TONGUE, 13.6, 30, 1],
  ['barrel', -7, TONGUE, 14.4],
  ['bench', 0, TONGUE, 7.4, 0],
  // Down to the Bellows (`bellows.ts`).
  ['bellows-hatch', 1.6, TONGUE, 4.3, 0],
];

const ON_THE_LIP: readonly Row[] = [
  ['tooth-ladder', -7.7, LIP, 22.4, 0],
  ['brush-rack', -10.6, LIP, 23.2, 20],
  ['bucket', -9.4, LIP, 24.2, 40],
  ['signpost', 1.9, LIP, 27.4, 20],
  ['barrel', 9.6, LIP, 23.2],
  ['crate', 10.6, LIP, 22.6, 15, 0],
  ['washing-pole', 17.4, LIP, 20.6, 52],
  ['washing-pole', -17.6, LIP, 20.4, -52],
  ['coal-heap', -25.8, LIP, 13.2, 40, 1],
  ['ingot-stack', 25.4, LIP, 12.6, 70],
  // Behind the last tooth on that side, where hardly anybody looks.
  ['very-small-door', -22.6, LIP, -8.6, 0],
  ['bench', 6.6, LIP, 27, 160],
  ['bench', 25.4, LIP, -1.4, -90],
  ['log-pile', -27, LIP, -1.4, 90],
  ['ash-bloom', 13.4, LIP, 24.4, 0, 0],
  ['ash-bloom', -13.2, LIP, 25.2, 60, 1],
  ['ash-bloom', 27.6, LIP, 8.4, 0, 2],
  ['ash-bloom', -26.8, LIP, 9, 0, 0],
  ['chin-bristle', -5.6, LIP, 28.8, 0, 0],
  ['chin-bristle', -9.2, LIP, 27.8, 60, 1],
  ['chin-bristle', -12.6, LIP, 26.6, 10, 2],
  ['chin-bristle', 5.4, LIP, 29.4, 90, 1],
  ['chin-bristle', 10, LIP, 27.6, 20, 0],
  ['chin-bristle', 13.8, LIP, 25.9, 130, 2],
  ['chin-bristle', -20.6, LIP, 20.9, 0, 1],
  ['chin-bristle', 21, LIP, 20.4, 40, 0],
];

const BEACH: readonly Row[] = [
  ...postThings('emberjaw-caldera'),
  ...innThings('emberjaw-caldera'),
  ['landing-bell', -2.6, SAND, 38.6, -10],
  ['signpost', 2.2, SAND, 37.4, 30],
  ['crate', -9.6, SAND, 37.4, 20, 1],
  ['crate', -10.8, SAND, 36.4, -10],
  ['barrel', -8.8, SAND, 36.2],
  ['fish-crate', -10.7, SAND, 38.6, 15],
  ['net-rack', -21.4, SAND, 33.2, 40],
  ['rowboat', 24.2, SAND, 31, 58],
  // He has pulled the beach up to his chin like a blanket, and holds on to it.
  ['giant-fingers', -20.6, SAND, 38, -9, 0],
  ['giant-fingers', 13.2, SAND, 39.3, 9, 1],
  ['coal-heap', 7.4, SAND, 36.6, 0, 0],
  ['ingot-stack', 9.8, SAND, 35.2, 60],
  // The hem of his mattress, and the way in under it (`insides/caveInsides.ts`): it looks out to sea.
  ['spring-door', -22.7, SAND, 21, -45],
  ['chin-bristle', -5, SAND, 34, 0, 2],
  ['chin-bristle', -10.4, SAND, 33, 40, 0],
  ['chin-bristle', -15.4, SAND, 30.8, 90, 1],
  ['chin-bristle', -20.4, SAND, 27.4, 10, 2],
  ['chin-bristle', 5.4, SAND, 33.8, 70, 1],
  ['chin-bristle', 11, SAND, 32.4, 20, 2],
  ['chin-bristle', 16, SAND, 30.2, 150, 0],
  ['chin-bristle', 21, SAND, 26.6, 0, 1],
  ['chin-bristle', -25.8, SAND, 21.6, 30, 0],
  ['chin-bristle', 25.6, SAND, 21.4, 60, 2],
  ['slag-stones', -28.4, SAND, 29, 0, 0],
  ['slag-stones', 27.6, SAND, 27.6, 60, 1],
  ['slag-stones', -31.4, SAND, 17.4, 90, 2],
  ['slag-stones', 29.6, SAND, 15.6, 200, 0],
  ['steam-vent', -24.4, SAND, 27.6, 0, 0],
  ['steam-vent', 21.4, SAND, 33.4, 40, 1],
  // What is left of what he once held (`calderaQuests.ts`).
  ['blue-thread', -15.1, SAND, 37.7, 0],
  ['gull', -19.4, SAND + 2.3, 37.6, 120],
  ['gull', 12, SAND + 2.3, 39, -40],
];

/** The pole behind his brow with a hoop over that eye, and where the middle of the hoop is from its foot. */
export const CRADLE = { x: 12.6, z: -34, hoop: { y: 4.6, z: 3.6, reach: 1 } } as const;

const ON_THE_FACE: readonly Row[] = [
  ['eye-socket', -12.6, FACE, -26.6, 0, 0],
  ['eye-socket', 12.6, FACE, -26.6, 0, 1],
  ['giant-brow', -12.8, FACE, -32.6, 0, 0],
  ['giant-brow', 12.8, FACE, -32.6, 0, 1],
  ['bench', 0, NOSE - 0.12, -15.2, 0],
  // The cheeks, where the ash is good for flowers.
  ['ash-bloom', -20.6, FACE, -18.4, 0, 0],
  ['ash-bloom', -18.6, FACE, -20, 40, 1],
  ['ash-bloom', -21.8, FACE, -21.2, 80, 2],
  ['ash-bloom', -17.6, FACE, -17.2, 10, 2],
  ['ash-bloom', 19.4, FACE, -18.2, 0, 1],
  ['ash-bloom', 21.4, FACE, -20.4, 90, 0],
  ['ash-bloom', 17.4, FACE, -20.2, 30, 2],
  ['bench', -19.4, FACE, -15.4, 180],
  ['bench', 19.4, FACE, -15.4, 180],
  ['steam-vent', -9.8, FACE, -15.2, 0, 0],
  ['steam-vent', 10.2, FACE, -14.8, 40, 1],
  ['steam-vent', 23.4, FACE, -30, 0, 0],
  ['steam-vent', -23.8, FACE, -30.4, 90, 1],
  ['coal-heap', -23.6, FACE, -17.6, 0, 0],
  ['washing-pole', 23.6, FACE, -16.8, 0],
  ['wish-hammers', -5.8, FACE, -37, 20],
  ['wish-hammers', 5.8, FACE, -37, -20],
  // One nostril is clear, and somebody has put a cork in the other.
  ['nose-ladder', -1.95, FACE, -12, 0],
  ['nose-cork', 1.95, FACE + 0.32, -12.5, 0],
  ['eye-sand', 6.1, FACE, -24.6, 10],
  // The way into his ear, and what his dreams are hung from (`insides/emberInsides.ts`, `dreams.ts`).
  ['ear-plank', 31.9, FACE, -24.6, 84],
  ['cradle-frame', CRADLE.x, FACE, CRADLE.z, 0],
  // His hair, swept back over the sea.
  ['basalt-curl', -26, FACE - 0.9, -36.2, 40, 0],
  ['basalt-curl', -20.6, FACE - 0.9, -40.6, 25, 1],
  ['basalt-curl', -14.2, FACE - 0.9, -43.2, 14, 2],
  ['basalt-curl', -7.4, FACE - 0.9, -44.6, 6, 0],
  ['basalt-curl', 0, FACE - 0.9, -45, 0, 1],
  ['basalt-curl', 7.4, FACE - 0.9, -44.6, -6, 2],
  ['basalt-curl', 14.2, FACE - 0.9, -43.2, -14, 0],
  ['basalt-curl', 20.6, FACE - 0.9, -40.6, -25, 1],
  ['basalt-curl', 26, FACE - 0.9, -36.2, -40, 2],
];

/** Rocks and buoys that boats go round. */
const AFLOAT: readonly Row[] = [
  // His ears stand out over the water.
  ['giant-ear', -35.2, FACE - 4.6, -22.6, -14, 0],
  ['giant-ear', 35.2, FACE - 4.6, -22.6, 14, 1],
  ['buoy', 4, 0, 52],
  ['buoy', -18, 0, 52],
  ['slag-stones', 47, -0.3, 6, 0, 1, 1.6],
  ['slag-stones', 40, -0.3, 26, 60, 0, 1.7],
  ['slag-stones', 38, -0.3, -38, 90, 2, 1.8],
  ['slag-stones', -39, -0.3, -38, 0, 0, 1.8],
];

const placed = placements([
  ...WALKWAYS,
  ...LAMPS,
  ...TEETH,
  ...TOWN,
  ...ON_THE_LIP,
  ...BEACH,
  ...ON_THE_FACE,
]);

/** Ways that are kept clear of small things, as boxes. */
const lane = (ax: number, az: number, bx: number, bz: number): Outline => [
  [ax, az],
  [bx, az],
  [bx, bz],
  [ax, bz],
];
const LANES: readonly Outline[] = [
  lane(-8, 32, 4, 42),
  lane(-3, 19, 3, 36),
  lane(-27.4, -14, -23, 1),
  lane(23, -14, 27.4, 1),
  lane(-24, -17.4, 24, -11),
  lane(-3, -34, 3, -25),
];

/** Small things strewn about a level, clear of its ways and of the level above. */
const strewn = (
  area: Outline,
  above: readonly Outline[],
  y: number,
  count: number,
  seed: number,
  models: readonly (readonly [string, number])[],
): Placement[] =>
  scatter(
    { models, area, avoid: [...above, ...LANES], y, count, gap: 0.4, sizes: [0.7, 1.1], seed },
    placed,
    footprintsData as unknown as Parameters<typeof scatter>[2],
  );

const STREWN = [
  ...strewn(outlines.shore, [outlines.jaw], SAND, 26, 41, [
    ['cinders', 3],
    ['slag-stones', 3],
  ]),
  ...strewn(outlines.jaw, [shape.mouth as unknown as Outline, outlines.face], LIP, 18, 42, [
    ['cinders', 3],
    ['ash-bloom', 3],
  ]),
  ...strewn(outlines.face, [outlines.nose], FACE, 44, 43, [
    ['cinders', 3],
    ['ash-bloom', 3],
    ['slag-stones', 3],
  ]),
];

/** Emberjaw Caldera, round its own middle and turned. `islets.ts` moves it to its place in the sea. */
export const EMBERJAW_CALDERA = {
  id: 'emberjaw-caldera' as const,
  shore: [
    ['isle-emberjaw-shore', 0, 0, 0, TURN],
    ['isle-emberjaw-skin', 0, SAND, 0, TURN],
  ] as readonly Row[],
  cliffs: [
    ['isle-emberjaw-jaw', 0, 0, 0, TURN],
    ['isle-emberjaw-face', 0, 0, 0, TURN],
  ] as readonly Row[],
  lawn: [] as readonly Row[],
  walkways: turnedSpots(placements(WALKWAYS)),
  lamps: turnedSpots(placements(LAMPS)),
  things: turnedSpots([
    ...placements([...TEETH, ...TOWN, ...ON_THE_LIP, ...BEACH, ...ON_THE_FACE]),
    ...STREWN,
  ]),
  afloat: turnedSpots(placements(AFLOAT)),
  land: Object.fromEntries(
    Object.entries(outlines).map(([name, outline]) => [name, turnedLine(outline)]),
  ),
  walls: walls.map(turnedLine),
  waters: [{ habitat: 'warm-shore', outline: turnedLine(shape.water as unknown as Outline) }],
  terraces: (['nose', 'face', 'jaw'] as const).map((name) => ({
    y: JAW[name],
    outline: turnedLine(outlines[name]),
  })),
  /** The lava: the throat under the upper teeth, and the slow ring of it round the tongue. */
  pools: Object.entries(shape.lava).map(([habitat, outline]) => ({
    habitat,
    area: 'emberjaw-caldera' as const,
    y: LAVA,
    outline: turnedLine(outline as unknown as Outline),
    warm: false,
  })),
};

/** Models only the Caldera has that stand in a player's way. */
export const EMBERJAW_BLOCKING: Readonly<Record<string, number>> = {
  'lower-tooth': 0.85,
  'tooth-home': 0.92,
  'maw-forge': 0.95,
  'lullaby-anvil': 0.8,
  'rod-front': 0.95,
  'quench-trough': 0.9,
  'coal-heap': 0.7,
  'ingot-stack': 0.85,
  'ladle-crane': 0.4,
  'smoke-stall': 0.95,
  'ember-lamp': 0.7,
  'tooth-ladder': 0.8,
  'brush-rack': 0.9,
  'washing-pole': 0.9,
  'chin-bristle': 0.35,
  'slag-stones': 0.65,
  'slag-hut': 0.92,
  'giant-fingers': 0.92,
  'eye-socket': 0.92,
  'giant-brow': 0.85,
  'giant-ear': 0.95,
  'basalt-curl': 0.85,
  'sleep-shrine': 0.9,
  'wish-hammers': 0.9,
  'very-small-door': 0.9,
  'spring-door': 1,
  'eye-sand': 0.8,
  'cradle-frame': 0.05,
};
