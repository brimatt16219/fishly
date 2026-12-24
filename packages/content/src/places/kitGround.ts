import { COLOURINGS, type Dye } from '../maps/dyes.ts';
import { edgeWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { HULL_DECK, kitDoor, kitShip } from '../maps/kits.ts';
import { type Row, scatter } from '../maps/rows.ts';
import type { Corner, Footprints, Placement } from '../types.ts';
import shape from './kitGround.json' with { type: 'json' };
import type { LargePlaceData, PlacePart } from './types.ts';

/**
 * The kit ground (tasks 5.65.1 and 5.65.2): one example of each climate of
 * plants and a street of wrecks, each about 30 m wide, to look at the kits on in
 * the game. Like the proving ground it is no place of the game, and only
 * `FISHLY_PROVING=1` puts it in the sea.
 */

const { ground: GROUND, raised: RAISED, sand: SAND } = shape;
type IsleId = keyof typeof shape.isles;
type Outline = readonly Corner[];

/** Rows written round the middle of an isle, moved to where it lies. */
const moved = (rows: readonly Row[], by: number): Row[] =>
  rows.map(([model, x, ...rest]): Row => [model, Math.round((x + by) * 100) / 100, ...rest]);
const line = (corners: Outline, by: number): Corner[] => corners.map(([x, z]) => [x + by, z]);
const box = (x: number, z: number, halfX: number, halfZ: number): Corner[] => [
  [x - halfX, z - halfZ],
  [x + halfX, z - halfZ],
  [x + halfX, z + halfZ],
  [x - halfX, z + halfZ],
];

const rowOf = ({ model, x, y, z, turn = 0, variant = 0, scale = 1, dye }: Placement): Row => [
  model,
  Math.round(x * 100) / 100,
  y,
  Math.round(z * 100) / 100,
  Math.round((turn * 180) / Math.PI),
  variant,
  Math.round(scale * 100) / 100,
  0,
  dye,
];

const standing = (rows: readonly Row[]): Placement[] =>
  rows.map(([model, x, y, z, , variant = 0, scale = 1]) => ({ model, x, y, z, variant, scale }));

/** The way from isle to isle is kept open. */
const WAY = box(0, 0, 17, 1.9);

/** Small growth between the things of a list: what most of the ground of a place is covered with. */
function cover(
  id: IsleId,
  models: readonly (readonly [string, number])[],
  count: number,
  things: readonly Row[],
  seed: number,
  avoid: readonly Outline[] = [],
): Row[] {
  const area = shape.isles[id].top as unknown as Outline;
  return scatter(
    { models, area, avoid: [WAY, ...avoid], y: GROUND, count, gap: 0.55, sizes: [0.8, 1.15], seed },
    standing(things),
    footprintsData as unknown as Footprints,
  ).map(rowOf);
}

// --- Steam: the way in under the leaves, and a temple gone to moss. ----------------

const RUST = 'rust';
const steamThings: Row[] = [
  ...kitDoor(-2, RAISED, -13, { worn: 1, dye: RUST }),
  ['ruin-wall', -6, RAISED, -13, 0, 1, 1, 0, RUST],
  ['ruin-wall-end', 1.6 + 1.5, RAISED, -13, 0, 1, 1, 0, RUST],
  ['ruin-pillar', -6.4, RAISED, -6.6, 0, 2, 1, 0, RUST],
  ['ruin-pillar', 2.4, RAISED, -6.6, 40, 1, 1, 0, RUST],
  ['ruin-pillar-broken', 2.4, RAISED, -10, 0, 1, 1, 0, RUST],
  ['ruin-pillar', -6.4, RAISED, -10, 0, 0, 1, 0, RUST],
  ['ruin-face', 6.6, RAISED, -8.6, 24, 1, 1, 0, RUST],
  ['ruin-post', -11.6, GROUND, 3.2, 20, 1, 1, 0, RUST],
  ['ruin-post', -11.6, GROUND, -2.9, 10, 2, 1, 0, RUST],
  ['ruin-basin', 2.6, GROUND, 4.2, 0, 1, 1, 0, RUST],
  ['ruin-long-block', 5.4, GROUND, 11, 24, 1, 1, 0, RUST],
  ['ruin-rubble', 9.8, GROUND, -4, 0, 1, 1, 0, RUST],
  // Over everything, at the back.
  ['steam-tree', -10.4, RAISED, -10.6, 0, 2],
  ['steam-tree', 7.2, RAISED, -11.6, 130, 2, 0.9],
  ['steam-tree', -13.2, GROUND, 7.6, 70, 1],
  ['steam-paddle', -10, RAISED, -6.8, 0, 1],
  ['steam-paddle', 11.2, GROUND, -7, 50, 2],
  ['steam-fan', 12.6, GROUND, 3.6, 0, 1],
  ['steam-fan', -9.6, GROUND, 11, 20, 2],
  // Leaves to stand under, by the way.
  ['steam-leaf', 6.4, GROUND, 6.6, 160, 2],
  ['steam-leaf', -4.6, GROUND, 4, 40, 1],
  ['steam-leaf', 9.8, GROUND, 9.4, 80, 1],
  // Its walls.
  ['steam-hedge', -8.6, GROUND, 4.2, 4, 0],
  ['steam-hedge', -5.6, GROUND, 9.6, -30, 1],
  ['steam-roots', -9.6, GROUND, -3.6, 0, 1],
  ['steam-vine', -11.6, GROUND - 0.7, 0.2, 90, 1],
  // Jugs down a slope that is not there yet.
  ['steam-jug', 9.4, GROUND, -2.8, 0, 2],
  ['steam-jug', 12, GROUND, -1.8, 60, 1],
  ['steam-jug', 7.2, GROUND, -3.2, 200, 1],
  ['steam-jug', 11.2, GROUND, 6.8, 20, 0],
  ['steam-fern', -7.6, GROUND, 13, 0, 2],
  ['steam-fern', 2, GROUND, 11.6, 50, 2],
  ['steam-fern', 13, GROUND, 10, 20, 2, 0.8],
  ['steam-bloom', -2, GROUND, 9, 0, 2, 1, 0, 'navy'],
  ['steam-bloom', 5.2, GROUND, 2.4, 0, 1, 1, 0, 'navy'],
  ['steam-bloom', -6.8, GROUND, 2.3, 0, 0, 1.2, 0, 'navy'],
  ['steam-bloom', -10.6, GROUND, -5.6, 0, 1, 1, 0, 'navy'],
];
const steamAfloat: Row[] = [
  ['steam-pad', -9, 0, 17.6, 0, 2],
  ['steam-pad', -5.4, 0, 18.6, 70, 1],
  ['steam-pad', 5, 0, 18, 200, 2, 0.8],
  ['steam-pad', 8.4, 0, 18.8, 90, 0],
];
const steamWalk: Row[] = [
  ['ruin-steps-wide', -2, GROUND, -4.32, 0, 1, 1, 0, RUST],
  ['ruin-paving', -2, RAISED, -8, 0, 0, 1, 0, RUST],
  ['ruin-sign', -2, RAISED + 0.1, -8, 0, 0, 1, 0, RUST],
  ['ruin-slab', -2, RAISED, -11.2, 0, 2, 1, 0, RUST],
];

// --- Dawn: half in the light and half in ash. ---------------------------------------

const ash = (rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, turn = 0, version = 0, size = 1]): Row => [
      model,
      x,
      y,
      z,
      turn,
      version,
      size,
      0,
      'stone',
    ],
  );
const dawnThings: Row[] = [
  ['dawn-treefern', -9.4, GROUND, -7.6, 0, 2],
  ['dawn-treefern', -3.6, GROUND, -10.4, 40, 1],
  ['dawn-treefern', -11.6, GROUND, 6, 80, 1],
  ['dawn-scale', -5.6, GROUND, -6, 0, 2],
  ['dawn-scale', -12.4, GROUND, -3.4, 60, 1],
  ['dawn-rush', -1.6, GROUND, -5.6, 0, 2],
  ['dawn-rush', -13, GROUND, 2.8, 30, 1],
  ['dawn-cycad', -5, GROUND, 5, 0, 2],
  ['dawn-cycad', -9.4, GROUND, 11.2, 40, 1],
  ['dawn-curl', -8.6, GROUND, 4, 200, 2],
  ['dawn-curl', -1, GROUND, 3.2, 120, 1],
  ['dawn-log', -2.6, GROUND, 9.6, 70, 1],
  ['dawn-fern', -6.6, GROUND, 9.4, 0, 2],
  ['dawn-fern', -9.8, GROUND, -3.2, 0, 1],
  ['dawn-cushion', -2.4, GROUND, 5.8, 0, 2],
  ['dawn-cushion', -5.8, GROUND, -2.8, 0, 1],
  ...ash([
    ['dawn-treefern', 7, GROUND, -9, 20, 2],
    ['dawn-treefern', 12, GROUND, -4.6, 70, 1],
    ['dawn-scale', 4.6, GROUND, -5, 100, 1],
    ['dawn-scale', 11.4, GROUND, 8.6, 10, 1],
    ['dawn-cycad', 7.4, GROUND, 4.6, 0, 1],
    ['dawn-curl', 9.4, GROUND, -3.4, 30, 2],
    ['dawn-curl', 6.2, GROUND, 9.2, 160, 1],
    ['dawn-log', 9.6, GROUND, 11.4, 80, 1],
    ['dawn-fern', 12.8, GROUND, 3.6, 0, 2],
    ['dawn-fern', 5, GROUND, 6.4, 30, 1],
    ['dawn-rush', 9.6, GROUND, -7, 0, 1],
    ['dawn-cushion', 8.6, GROUND, 7.4, 0, 1],
  ]),
];

// --- Glim: a bog by its own light. ---------------------------------------------------

const EMBER = 'ember';
const glimThings: Row[] = [
  ['glim-cap', -8.6, GROUND, -7.4, 0, 2],
  ['glim-cap', 1.6, GROUND, -9.2, 80, 2, 1, 0, EMBER],
  ['glim-cap', -2.8, GROUND, -5.6, 30, 1],
  ['glim-cap', 12.2, GROUND, -5, 200, 1],
  ['glim-cap', -12, GROUND, 6.8, 120, 1, 1, 0, EMBER],
  ['glim-cap', -4.6, GROUND, 8.4, 200, 2, 0.8],
  ['glim-bells', 2.6, GROUND, 10.6, 100, 2],
  ['glim-bells', -7.6, GROUND, 3.6, 10, 1],
  ['glim-bells', 7.4, GROUND, -3.6, 60, 1],
  ['glim-shelves', 6.4, GROUND, -9.2, 0, 2],
  ['glim-shelves', -13, GROUND, -3.6, 40, 1],
  ['glim-shelves', -9.6, GROUND, 10.8, 200, 1],
  ['glim-comb', -5.6, GROUND, -11.6, 0, 2],
  ['glim-comb', 12.4, GROUND, 8.6, 0, 1],
  ['glim-comb', 10, GROUND, -8, 0, 1, 1, 0, EMBER],
  ['glim-puffs', -1.2, GROUND, 4.6, 0, 1],
  ['glim-puffs', 9, GROUND, 11.8, 50, 1],
  ['glim-wands', 11.8, GROUND, 5, 0, 2],
  ['glim-wands', 4, GROUND, 8.8, 60, 1],
  ['glim-wands', 7.6, GROUND, 2.2, 90, 1],
  ['bit-lamp-jar', -10.4, GROUND, -2.6, 0, 0, 1.4],
];

// --- Shore: one palm more than anybody needs, and somebody who is not here. ----------

const shoreThings: Row[] = [
  ['shore-palm', -5, GROUND, -6.4, 0, 2],
  ['shore-palm', -9.4, GROUND, -9, 25, 1],
  ['shore-palm', 4.4, GROUND, 10, -20, 1],
  ['shore-palm', -13, GROUND, 5, 10, 0],
  ['shore-stilts', 9.6, GROUND, -7.4, 0, 2],
  ['shore-stilts', -10.4, GROUND, 9.4, 50, 1],
  ['shore-snag', 2, GROUND, -10.6, 0, 2],
  ['shore-snag', 12.6, GROUND, 6.4, 20, 1],
  ['shore-agave', -8, GROUND, 4.4, 0, 2],
  ['shore-agave', 6, GROUND, -4.4, 30, 1],
  ['shore-agave', 10.4, GROUND, 10, 0, 1],
  ['shore-grape', -2, GROUND, -4.6, 0, 1],
  ['shore-grape', 12, GROUND, -3.6, -10, 1],
  ['shore-grape', -4.6, GROUND, 10.6, 8, 2],
  // A camp for one, with everything but the one.
  ['stall-umbrella', 2.6, GROUND, 4.6, 0, 0, 1, 0, 'brine'],
  ['bit-chair', 1, GROUND, 5.4, 110, 1, 1, 0, 'brine'],
  ['bit-teapot', 2.9, GROUND + 0.91, 4.9, 30],
  ['bit-chess', 2.2, GROUND + 0.91, 4.4, 10],
  ['bit-signpost', -1.6, GROUND, 2.6, 0, 0, 1, 0, 'mustard'],
  ['bit-case', 4.6, GROUND, 3.4, 40, 0, 1, 0, 'plum'],
  ['bit-flag', 8.4, GROUND, 3.8, 0, 1],
  ['bit-lamp-candles', 2.4, GROUND + 0.91, 5, 0],
  ['bit-lifebelt', 5.6, GROUND, 6.4, 0, 1],
  ['bit-duck', 0.4, GROUND, 3.2, -30, 0, 1, 0, 'mustard'],
  ['rig-pile', 16.4, 0, 9, 0, 1],
];

// --- A street of wrecks: four ships side by side, and gangways through their waists. --

const SHIPS = [
  kitShip({
    x: 66.6,
    z: -0.5,
    thirds: [
      ['hull-stern', 0],
      ['hull-mid', 1],
      ['hull-bow', 0],
    ],
  }),
  kitShip({
    x: 75.6,
    z: 0.5,
    turn: 180,
    thirds: [
      ['hull-cutaway', 0],
      ['hull-mid', 1],
      ['hull-bow', 1],
    ],
    dye: 'brine',
  }),
  kitShip({
    x: 84.6,
    z: -0.5,
    thirds: [
      ['hull-stern', 1],
      ['hull-mid', 1],
      ['hull-bow', 0],
    ],
    dye: 'mustard',
  }),
  kitShip({
    x: 93.6,
    z: 0.5,
    turn: 180,
    thirds: [
      ['hull-cutaway', 1],
      ['hull-mid', 1],
      ['hull-bow', 0],
    ],
    dye: 'plum',
  }),
] as const;
const D = HULL_DECK;
const wreckWalk: Row[] = [
  ...SHIPS.flatMap(({ walkways }) => walkways),
  ...[71.1, 80.1, 89.1].map((x): Row => ['rig-gangway', x, D + 0.02, 0, 0, 0]),
  // Up from the last isle.
  ['rig-planks', 58.2, 0.84, 0, 0, 1],
  ['rig-ramp', 63.4, 0.8, 0, -90, 0],
];
const [first, second, third, fourth] = SHIPS;
const wreckThings: Row[] = [
  ...first.aboard([
    ['rig-mast', 0, D, 3.4, 0, 0],
    ['rig-yard', 0, D + 2.7, 3.9, 0, 0],
    ['rig-bowsprit', 0, D + 1, 11.4, 0, 0],
    ['rig-figurehead', 0, 1.0, 12.1, 0, 0],
    ['stall-awning', 1.6, D, 6.6, 0, 0],
    ['bit-bottles', 1.0, D + 0.92, 6.7, 0, 1],
    ['bit-cheese', 2.1, D + 0.92, 6.6, 0, 0, 0.9],
    ['rig-cannon', -2.1, D, 3.4, -90, 0],
    ['rig-wheel', 0, 4.2, -9.6, 180],
    ['bit-crate', -2.4, D, -5.8, 10, 1, 1, 0, 'navy'],
    ['bit-keg', -2.5, D, -4.6, 0, 0],
    ['bit-coil', 2.4, D, -3.4, 0],
    ['bit-pot-plant', -1.8, 4.2, -8.4, 0, 0, 1, 0, 'brine'],
    ['bit-lamp-tall', 1.8, 4.2, -11, 0, 0],
    ['rig-weed', 3.62, 0.1, 5.6, 90, 1],
  ]),
  ...second.aboard([
    ['rig-mast', 0, D, 3.0, 0, 1],
    ['rig-yard', 0, D + 1.6, 3.5, 0, 2, 1, 0, 'brine'],
    ['stall-shelves', -1.4, D, -6.2, 180, 0, 1, 0, 'brine'],
    ['bit-books', -1.8, D + 0.92, -6.1, 180, 0, 1, 0, 'mustard'],
    ['bit-globe', -0.9, D + 0.92, -6.1, 180],
    ['bit-clock', 2.6, D, 6.2, 180, 0, 1, 0, 'plum'],
    ['bit-chest', 1.2, D, 7.6, 160, 1],
    ['bit-rug', 0.4, D, 5.8, 180, 0, 1, 0, 'plum'],
    ['bit-sack', -2.3, D, 4.4, 180, 1],
    ['rig-net', -0.2, D, 9.6, 180, 0, 0.8],
  ]),
  ...third.aboard([
    ['rig-mast', 0, D, 3.4, 0, 2],
    ['rig-crane', 1.6, D, 7.2, 60, 1, 1, 0, 'mustard'],
    ['rig-bowsprit', 0, D + 1, 11.4, 0, 1],
    ['rig-figurehead', 0, 1.0, 12.1, 0, 1, 1, 0, 'mustard'],
    ['stall-kiosk', -1.9, D, -5.6, 14, 0, 1, 0, 'mustard'],
    ['bit-board', 0.4, D, -4.2, 20, 0, 1, 0, 'mustard'],
    ['bit-horn', -1.4, 4.2, -9.8, 20, 0, 1.2],
    ['bit-chair', 0.4, 4.2, -9.4, -30, 0],
    ['rig-capstan', -1.2, D, 7.6, 0],
    ['bit-lobster-pot', -2.3, D, 4.6, 80, 1, 1, 0, 'plum'],
    ['bit-cannonballs', 2.4, D, 3.0, 0],
  ]),
  ...fourth.aboard([
    ['rig-mast', 0, D, 3.0, 0, 0],
    ['rig-yard', 0, D + 2.7, 3.5, 0, 1, 1, 0, 'plum'],
    ['hull-upturned', -0.6, D, -5.6, 90, 0, 0.72, 0, 'plum'],
    ['bit-table', -0.6, D, -5.6, 180, 1, 1, 0, 'plum'],
    ['bit-stool', 0.6, D, -5.0, 0, 0, 1, 0, 'plum'],
    ['bit-cake', -0.7, D + 0.81, -5.6, 180],
    ['bit-tub', -1.8, D, 5.6, 80, 0, 1, 0, 'navy'],
    ['rig-bell', 1.6, D, 7.4, 180, 0, 1, 0, 'plum'],
    ['bit-perch', 2.2, D, 4.2, 180],
  ]),
  ['rig-flags', 71.1, 7.2, -3.3, 0, 1, 1, 0, 'mustard'],
  ['rig-flags', 89.1, 7.4, -3.3, 0, 1],
  ['rig-lights', 80.1, 6.2, 1.8, 0, 1, 1, 0, 'brine'],
  ['rig-lights', 71.1, 5.4, 2.4, 0, 1, 1, 0, 'mustard'],
  ['rig-lights', 89.1, 5.4, 2.4, 0, 1, 1, 0, 'plum'],
  ['bit-washing', 80.1, 5.6, 9.8, 0, 0, 1, 0, 'brine'],
  ['bit-washing', 71.1, 5.2, 9.4, 0, 1, 1, 0, 'navy'],
];
const wreckAfloat: Row[] = [
  ['rig-hawser', 71.1, 0, 14.6, 0, 1],
  ['rig-hawser', 89.1, 0, -13.6, 0, 0],
  ['hull-scrap', 98.6, 0, 8, 70, 1, 0.8, 0, 'drowned'],
  ['rig-pile', 61.4, 0, 5.4, 0, 2],
  ['rig-pile', 61.6, 0, -6, 0, 0],
];

function isle(id: IsleId, things: readonly Row[], more: Partial<PlacePart> = {}): PlacePart {
  const { x, shore, top } = shape.isles[id];
  return {
    id,
    box: [x - 20, -20, x + 20, 20],
    shore: [[`isle-kit-ground-${id}`, 0, 0, 0]],
    things: moved(things, x),
    land: {
      sand: line(shore as unknown as Outline, x),
      ground: line(top as unknown as Outline, x),
    },
    waters: [],
    givesWay: true,
    ...more,
  };
}

/** The bridges from isle to isle, 7 m long over a gap of six. */
const bridge = (x: number): Row => ['rig-gangway', x, GROUND + 0.04, 0, 0, 2];

export function makeKitGround(): LargePlaceData {
  const raised = shape.isles.steam.raised as unknown as Outline;
  const pool = shape.isles.glim.pool as unknown as Outline;
  /** Everything small in all its colourings, along the shore of the last isle. */
  const row: Row[] = ([undefined, ...COLOURINGS] as readonly (Dye | undefined)[]).map((dye, i) => [
    'bit-float',
    -8 + i * 1.3,
    GROUND,
    13,
    0,
    i % 3,
    1,
    0,
    dye,
  ]);
  return {
    sea: {
      id: 'kit-ground',
      name: 'The Kit Ground',
      note: 'Where the kits are looked at. No player ever sees it.',
      // In the corner of the sea that is kept free (`m5-more-places.md`, section 6).
      x: -885,
      z: 690,
      radius: 104,
      half: [100, 20],
    },
    area: 'open-sea',
    dock: {
      x: -4,
      z: 21,
      reach: 3,
      name: 'The Kit Ground',
      sells: false,
      ferry: true,
      moorings: [{ x: -4, z: 28.4, turn: -90, length: 15, beam: 4.7 }],
    },
    parts: [
      isle(
        'glim',
        [
          ...glimThings,
          ['landing-bell', -6.4, GROUND, 13, 10],
          ...cover(
            'glim',
            [
              ['glim-cap', 1],
              ['glim-bells', 1],
              ['glim-puffs', 1],
              ['glim-wands', 2],
              ['glim-comb', 1],
              ['glim-shelves', 1],
            ],
            44,
            glimThings,
            3,
            [pool, box(-4, 14, 2.4, 6)],
          ),
        ],
        {
          walkways: [bridge(-20), ['dock-straight', -4, 0, 17.5], ['dock-end', -4, 0, 20.8]],
          walls: [[...pool, pool[0] ?? [0, 0]]],
        },
      ),
      isle(
        'steam',
        [
          ...steamThings,
          ...cover(
            'steam',
            [
              ['steam-fern', 2],
              ['steam-leaf', 1],
              ['steam-paddle', 1],
              ['steam-fan', 1],
              ['steam-bloom', 1],
              ['steam-fern', 2],
            ],
            60,
            steamThings,
            1,
            [raised, box(-2, -4, 3.6, 3)],
          ),
        ],
        {
          walkways: moved(steamWalk, -80),
          afloat: moved(steamAfloat, -80),
          walls: edgeWalls(line(raised, -80), [{ x: -82, z: -5, width: 5.6, depth: 1 }]),
          terraces: [{ y: RAISED, outline: line(raised, -80) }],
        },
      ),
      isle(
        'dawn',
        [
          ...dawnThings,
          ...cover(
            'dawn',
            [
              ['dawn-fern', 2],
              ['dawn-cushion', 2],
              ['dawn-curl', 1],
              ['dawn-rush', 1],
              ['dawn-fern', 2],
            ],
            60,
            dawnThings,
            2,
          ).map((one): Row => (one[1] > 2.4 ? (ash([one])[0] ?? one) : one)),
        ],
        { walkways: [bridge(-60)] },
      ),
      isle(
        'shore',
        [
          ...shoreThings,
          ...row,
          ...cover(
            'shore',
            [
              ['shore-grass', 3],
              ['shore-grass', 3],
              ['shore-agave', 1],
              ['shore-grape', 1],
            ],
            44,
            [...shoreThings, ...row],
            4,
            [box(2.4, 4.6, 3.6, 2.6)],
          ).map(
            // One wind for all of them.
            ([model, x, y, z, turn = 0, ...rest]): Row => [
              model,
              x,
              y,
              z,
              (turn % 50) - 25,
              ...rest,
            ],
          ),
        ],
        { walkways: [bridge(20)] },
      ),
      {
        id: 'wrecks',
        box: [60, -20, 100, 20],
        shore: [['isle-kit-ground-wrecks', 0, 0, 0]],
        walkways: wreckWalk,
        things: wreckThings,
        afloat: wreckAfloat,
        land: {},
        walls: SHIPS.flatMap(({ walls }) => walls),
        waters: [],
      },
    ],
  };
}

/** The heights an isle has, for tests. */
export const KIT_GROUND_LEVELS = { sand: SAND, ground: GROUND, raised: RAISED, deck: D } as const;
