/**
 * Toadstools (task 5.73.2): a round bog that glows, with a ring of caps in it
 * as wide as roofs, and a bank of peat about it where a wood of them stands.
 * Its outlines are in `toadstools.json`, which Blender reads too
 * (tools/models/place_toadstools.py).
 *
 * Six of the caps sink under whoever keeps still on them (`src/toadstools.ts`),
 * so none of the caps is part of the ground that is drawn: the page draws them
 * where they are (`apps/client/src/smallPlaces/ToadShow.ts`). To the walk map
 * they are land with a rim, open where one touches the next, whatever their height.
 */

import footprintsData from '../maps/footprints.json' with { type: 'json' };
import {
  DECK,
  insideOutline,
  LAWN,
  pathStones,
  placements,
  type Row,
  scatter,
} from '../maps/rows.ts';
import type { Corner, Footprints, Placement } from '../types.ts';
import shape from './toadstools.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const TOADSTOOLS_AT = { x: 392, z: 10 } as const;
/** How high a cap lies when nobody has kept still on it, over the bog. */
export const CAP_REST = shape.rest;
/** The caps, round the place's own middle. The two that do not sink are the way on and off. */
export const TOAD_CAPS = shape.caps as unknown as readonly {
  id: string;
  x: number;
  z: number;
  r: number;
  sinks: boolean;
  outline: readonly Corner[];
}[];
/** The cap that Widow Croke has kept still on for so long that it lies on the light, and nobody else gets on it. */
export const WIDOW_AT = { x: 1.4, z: -3.2, y: 0.3 } as const;
/** The trunk with a door in it, low down, which only shows from the broad cap at its lowest. */
export const STEM_AT = { x: -15.1, z: -1 } as const;
export const STEM_DOOR = { x: -12.9, z: -0.9 } as const;

const bank = shape.bank as unknown as Readonly<Record<string, readonly Corner[]>>;
const inner = shape.inner as unknown as readonly Corner[];
const land: Record<string, readonly Corner[]> = {
  ...bank,
  ...Object.fromEntries(TOAD_CAPS.map(({ id, outline }) => [`cap-${id}`, outline])),
};

/** How finely a rim is looked along, in metres. */
const PIECE = 0.08;
/** The rim of an outline, as lines, left open wherever other ground lies under it. */
function rim(outline: readonly Corner[], others: readonly (readonly Corner[])[]): Corner[][] {
  const walls: Corner[][] = [];
  let line: Corner[] = [];
  outline.forEach((from, index) => {
    const to = outline[(index + 1) % outline.length] ?? from;
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / PIECE));
    for (let k = 0; k < count; k++) {
      const at = (t: number): Corner => [
        from[0] + ((to[0] - from[0]) * t) / count,
        from[1] + ((to[1] - from[1]) * t) / count,
      ];
      const [x, z] = at(k + 0.5);
      if (others.some((other) => insideOutline(other, x, z))) {
        if (line.length > 1) walls.push(line);
        line = [];
        continue;
      }
      if (line.length === 0) line.push(at(k));
      // Only its ends and its corners are kept.
      if (k === count - 1) line.push(to);
      else if (others.some((other) => insideOutline(other, ...at(k + 1.5)))) line.push(at(k + 1));
    }
  });
  if (line.length > 1) walls.push(line);
  return walls;
}
const outlines = Object.entries(land);
const RIMS = [
  ...TOAD_CAPS.flatMap(({ id, outline }) =>
    rim(
      outline,
      outlines.filter(([name]) => name !== `cap-${id}`).map(([, other]) => other),
    ),
  ),
  // The bank drops off into the bog.
  ...rim(
    inner,
    TOAD_CAPS.map(({ outline }) => outline),
  ),
];

const LAMPS: readonly Row[] = [
  ['lantern-post', 1.2, DECK, 27.4],
  ['toad-burrow', -7.6, LAWN, 16.6, 55],
  ['toad-lodge', 13.0, LAWN, 11.8, 20],
  ['bit-lamp-jar', -4.2, LAWN, 16.4, 0],
];

const THINGS: readonly Row[] = [
  ['toad-stem', STEM_AT.x, 0, STEM_AT.z, 90],
  ['toad-desk', -4.9, LAWN, 15.8, 30],
  ['toad-sign', 2.6, LAWN, 16.6, 25],
  ['landing-bell', -2.3, LAWN, 18.6, 20, 0, 0.8],
  ['bit-chair', 10.4, LAWN, 14.8, 60, 1],
  ['bit-washing', 14.6, LAWN + 1.5, 9.4, 70, 1],
  ['log-pile', 9.4, LAWN, 17.4, 100],
  // The wood: great ones all round, most of them at the back.
  ['glim-cap', -17.4, LAWN, 6.4, 40, 2],
  ['glim-cap', -14.0, LAWN, -10.6, 160, 2],
  ['glim-cap', -8.0, LAWN, -16.4, 80, 2],
  ['glim-cap', 1.0, LAWN, -17.8, 220, 2],
  ['glim-cap', 9.6, LAWN, -15.0, 20, 2],
  ['glim-cap', 16.4, LAWN, -7.0, 130, 2],
  ['glim-cap', 17.6, LAWN, 3.4, 260, 2],
  ['glim-shelves', -17.0, LAWN, -5.6, 60, 1],
  ['glim-shelves', 5.4, LAWN, -17.2, 10, 1],
  ['glim-bells', -11.4, LAWN, -13.8, 0, 1],
  ['glim-bells', 14.4, LAWN, -11.6, 200, 1],
  ['glim-bells', 17.4, LAWN, 8.2, 90, 1],
  ['glim-puffs', -3.4, LAWN, -17.0, 0, 1],
  ['glim-puffs', -15.6, LAWN, 10.4, 80, 1],
  ['glim-comb', 13.2, LAWN, -14.2, 30, 1],
  ['glim-cap', -12.6, LAWN, 12.4, 0, 1],
  ['glim-cap', 7.0, LAWN, 15.4, 90, 1],
  ['glim-cap', 15.9, LAWN, -2.0, 90, 1],
];

const PATHS = [
  ...pathStones(
    [
      [0, 20.6],
      [0.2, 16.4],
      [0, 13.6],
    ],
    LAWN,
    71,
  ),
  ...pathStones(
    [
      [-0.6, 17.4],
      [-4.4, 17.2],
    ],
    LAWN,
    72,
  ),
  ...pathStones(
    [
      [1.6, 17.2],
      [6.4, 17.4],
      [10.6, 14.4],
    ],
    LAWN,
    73,
  ),
];

const placed: Placement[] = [...placements([...LAMPS, ...THINGS]), ...PATHS];
/** What comes up between them. Never the great ones, which would hide the bog. */
const STREWN = Object.values(bank).flatMap((area, index) =>
  scatter(
    {
      models: [
        ['glim-cap', 1],
        ['glim-puffs', 1],
        ['glim-wands', 2],
        ['glim-shelves', 1],
        ['glim-bells', 1],
        ['glim-puffs', 1],
      ],
      area,
      avoid: TOAD_CAPS.map(({ outline }) => outline),
      y: LAWN,
      count: index === 0 || index === 7 ? 7 : 11,
      gap: 0.5,
      sizes: [0.85, 1.2],
      seed: 730 + index,
    },
    placed,
    footprintsData as unknown as Footprints,
  ),
);
const asRow = ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }: Placement): Row => [
  model,
  x,
  y,
  z,
  (turn * 180) / Math.PI,
  variant,
  scale,
];

export const TOADSTOOLS: PlaceData = {
  sea: {
    id: 'toadstools',
    name: 'Toadstools',
    note: 'Keep still on a cap and it sinks towards the light, where the great ones are.',
    ...TOADSTOOLS_AT,
    radius: 30,
  },
  area: 'midway-isles',
  shore: [['isle-toadstools', 0, 0, 0]],
  lawn: [['isle-toadstools-green', 0, 0, 0]],
  givesWay: true,
  walkways: [
    ['dock-straight', 0, 0, 23.1],
    ['dock-end', 0, 0, 26.4],
  ],
  lamps: LAMPS,
  things: [...THINGS, ...PATHS.map(asRow), ...STREWN.map(asRow)],
  land,
  walls: RIMS,
  waters: [{ habitat: 'cap-shade', outline: inner }],
  blocking: {
    'toad-burrow': 0.85,
    'toad-lodge': 0.8,
    'toad-stem': 0.8,
    'toad-desk': 0.95,
    'toad-sign': 0.5,
  },
  dock: {
    x: 0,
    z: 25.9,
    reach: 2.6,
    name: 'Toadstools',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 24.9, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 31.4, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
