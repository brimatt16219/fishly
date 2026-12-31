/**
 * Turnturtle (task 5.117.3): a smooth brown hill on a bank of sand, which
 * everybody takes for a turtle asleep. It is a rowing boat, bottom up. Whoever
 * has had all five of her pieces out of the caves under the old islands can
 * turn her over, for everybody and for ten minutes (`caves.ts`).
 *
 * She lies along x with her bow to -x. Her outlines are in `turnturtle.json`,
 * which Blender reads too (tools/models/place_turnturtle.py). The page draws
 * her, as the ground she makes is another one either way up
 * (`apps/client/src/caves/TurtleShow.ts`). To the walk map she is land, with
 * walls that are there only while she is up: her sides, and the rim of the well.
 */

import { edgeWalls, type Opening, sideWalls } from '../maps/edges.ts';
import { DECK, insideOutline, type Row, SAND } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './gracefall/at.ts';
import shape from './turnturtle.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const TURNTURTLE_AT = OLD_AT.turtle;
const line = (corners: readonly (readonly number[])[]): readonly Corner[] =>
  corners as unknown as readonly Corner[];

/** Her keel: where it runs, how tall she is over her edge, what she turns about, and how high her floor is once she is up. */
export const KEEL = shape.keel;
/** How high the water stands in her well. */
export const WELL_LEVEL = 1.05;
export const HULL = line(shape.hull);
export const HULL_INSIDE = line(shape.inside);
export const WELL = line(shape.well);
/** Where each of her eight oars sticks out of the sand while she lies. */
export const OARS = shape.oars.map(([x = 0, z = 0]) => ({ x, z }));
/** Her benches, from the bow. Seven are worn. */
export const BENCHES = shape.benches;
/** Half her width at a spot along her. */
export function halfBeam(x: number): number {
  const beam = line(shape.beam);
  const next = beam.findIndex(([at]) => at >= x);
  const [bx, b] = beam[next < 0 ? beam.length - 1 : next] ?? [0, 0];
  const [ax, a] = beam[Math.max(0, next - 1)] ?? [0, 0];
  return bx === ax ? b : a + ((b - a) * (x - ax)) / (bx - ax);
}
/** Where one climbs into her while she is up, through the notch in her side towards the sand. */
export const GANGWAY = {
  ...shape.gangway,
  /** From its foot in the sand to its foot on her floor. */
  from: Math.round((KEEL.z + halfBeam(shape.gangway.x) + 2.4) * 100) / 100,
  to: Math.round((KEEL.z + halfBeam(shape.gangway.x) * 0.62) * 100) / 100,
} as const;

const notch: Opening = {
  x: GANGWAY.x,
  z: KEEL.z + halfBeam(GANGWAY.x),
  width: GANGWAY.width,
  depth: 8,
};
const side: Opening = {
  x: GANGWAY.x,
  z: (GANGWAY.from + GANGWAY.to) / 2 - 0.3,
  width: GANGWAY.width,
  depth: GANGWAY.from - GANGWAY.to - 1.2,
};
/** What stops a player only while she is right way up. */
const SIDES: readonly (readonly Corner[])[] = [
  ...edgeWalls(line(shape.rail), [notch]),
  ...edgeWalls(HULL_INSIDE, [notch]),
  ...sideWalls(side, 'z'),
  ...edgeWalls(WELL, []),
];
/** Her stern is as steep as a wall either way up. */
const [near, far] = [KEEL.z + halfBeam(KEEL.half), KEEL.z - halfBeam(KEEL.half)];
const STERN: readonly Corner[] = [
  [KEEL.half - 0.3, near + 0.2],
  [KEEL.half - 0.3, far - 0.2],
];

const LAMPS: readonly Row[] = [
  ['lantern-post', 0.9, DECK, 24.4],
  ['hush-hut', 13.4, SAND, 11.6, 20],
];
const THINGS: readonly Row[] = [
  ['hush-bell', 4.4, SAND, 15.6, -20],
  ['hush-sign', -2.2, SAND, 14.8, 25, 0],
  ['hush-sign', -15.2, SAND, 9.8, 10, 1],
  ['slipper-rack', 7.4, SAND, 13.4, -10],
  ['turtle-root', -21.6, SAND, 6.4, 0],
  ['driftwood', -9.4, SAND, 15.4, 60, 1],
  ['bench', 17.4, SAND, 9.2, 200],
  ['rope-coil', 3.6, SAND, 12.6],
  ['shore-grass', -12.2, SAND, 12.8, 0, 0],
  ['shore-grass', -18.6, SAND, 9.4, 80, 2],
  ['shore-grass', 10.4, SAND, 14.8, 40, 0],
  ['shore-grass', 21.6, SAND, 9.4, 140, 2],
  ['gull', 19.8, SAND, 3.6, -40],
];

export const TURNTURTLE: PlaceData = {
  sea: {
    id: 'turnturtle',
    name: 'Turnturtle',
    note: 'A hill that breathes. Everybody says not to stamp on it.',
    ...TURNTURTLE_AT,
    radius: 34,
  },
  area: 'one-root',
  shore: [['isle-turnturtle', 0, 0, 0]],
  walkways: [
    ['dock-straight', 2, 0, 19.6],
    ['dock-end', 2, 0, 22.9],
  ],
  lamps: LAMPS,
  things: THINGS,
  afloat: [
    // What people take for its head, and for its feet.
    ['turtle-head', -30, 0, -3, 0],
    ['turtle-foot', -16.4, 0, -14.6, 200],
    ['turtle-foot', 17.6, 0, -15.4, 160],
    ['buoy', 11.4, 0, 22.4],
  ],
  land: { sand: line(shape.sand), hull: HULL },
  walls: [STERN],
  ways: [
    { id: 'turtle-lies', walkways: [], walls: SIDES, open: [{ by: 'turtle', up: false }] },
    { id: 'turtle-up', walkways: [], open: [{ by: 'turtle', up: true }] },
  ],
  waters: [
    {
      habitat: 'turtle-lee',
      outline: Array.from({ length: 24 }, (_, i): Corner => {
        const a = (i / 24) * Math.PI * 2;
        return [Math.round(33.5 * Math.cos(a) * 10) / 10, Math.round(33.5 * Math.sin(a) * 10) / 10];
      }),
    },
  ],
  pools: [{ habitat: 'fish-well', y: WELL_LEVEL, outline: WELL, comesAndGoes: true }],
  blocking: {
    'hush-hut': 0.85,
    'hush-bell': 0.7,
    'hush-sign': 0.5,
    'slipper-rack': 0.85,
    'turtle-root': 0.6,
  },
  dock: {
    x: 3.4,
    z: 17.2,
    reach: 2.4,
    name: 'Turnturtle',
    sells: false,
    ferry: true,
    moorings: [
      { x: -2.8, z: 21.4, turn: 0, length: 6.3, beam: 2.4 },
      { x: 2, z: 27.9, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};

/** Whether a spot, round the middle of the place, is on her or in her. */
export const onHull = (x: number, z: number): boolean => insideOutline(HULL, x, z);
