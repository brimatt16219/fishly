/**
 * Mistmere Fen: what stands in it, and how it is walked about (task 3.2). A
 * leaning bell tower stands in a round black pool in the middle of a drowned
 * village. The living walk a crooked ring of pale boards between paper lamps;
 * the old streets are straight, and lie under the water until the bell rings.
 *
 * The plan behind it is `docs/research/mistmere-fen-plan.md`. The outlines of
 * the banks, the waters and the bed are in `mistmereFen.json`, which Blender
 * also reads (tools/models/mistmere_fen.py).
 *
 * Everything is written round the island's own middle. The first camera looks
 * towards (-x, -z), so what faces a player on arrival is turned 45 degrees.
 */

import type { Corner, Placement, Way, WayKey } from '../types.ts';
import footprintsData from './footprints.json' with { type: 'json' };
import { HIGH_MOSS, HIGH_MOSS_BLOCKING } from './highMoss.ts';
import { innThings } from './innThings.ts';
import shape from './mistmereFen.json' with { type: 'json' };
import { postThings } from './postThings.ts';
import { insideOutline, placements, type Row, seeded } from './rows.ts';

type Outline = readonly Corner[];
const land = shape.land as unknown as Record<
  'quay' | 'reedbank' | 'elder' | 'mound' | 'kiln' | 'farbank',
  Outline
>;

/** The tops of the five low banks and of the Quiet Mound, in metres above the water. */
export const BANK = 0.6;
export const MOUND = 1.2;

/** The tower's middle, and the bell's lip over the water. */
export const TOWER = { x: 14.14, z: 14.14, bell: 2.9 } as const;

const WALKWAYS: readonly Row[] = [
  // The pier, which points at the tower.
  ['fen-walk', 33.24, 0.7, 28.36, 38],
  ['fen-walk', 37.38, 0.7, 32.7, 53, 1],
  ['fen-walk-half', 34.64, 0.7, 30.13, 38],
  ['fen-walk-half', 39.19, 0.7, 34.04, 53, 1],
  ['fen-knee', 35.64, 0.74, 31.4, 46],
  ['fen-pierhead', 41.44, 0.7, 36.06, 135],
  // The jetty, and the stage where the bell is rung.
  ['fen-walk', 26.94, 0.7, 15.51, -122],
  ['fen-walk', 21.83, 0.7, 12.66, -114, 2],
  ['fen-walk-half', 25.03, 0.7, 14.32, -122],
  ['fen-walk-half', 19.77, 0.7, 11.75, -114],
  ['fen-knee', 23.62, 0.74, 13.44, -118, 1],
  ['fen-stage', 17.96, 0.7, 10.47, 45],
  // Crook Bridge, with a roofed crossing at its bend.
  ['fen-walk', 26.15, 0.7, 22.1, -66],
  ['fen-walk', 23.41, 0.7, 23.32, -66, 1],
  ['fen-walk', 20.82, 0.7, 26.15, -24],
  ['fen-walk', 18.58, 0.7, 29.43, -56],
  ['fen-walk', 14.84, 0.7, 33.49, -16],
  ['fen-knee', 21.78, 0.74, 24.04, -45],
  ['fen-knee', 15.41, 0.74, 31.54, -36],
  ['fen-walk-half', 19.89, 0.7, 28.2, -24],
  ['fen-walk-half', 16.7, 0.7, 30.68, -56, 1],
  ['fen-walk-half', 14.22, 0.7, 35.65, -16],
  ['fen-kiosk-floor', 19.66, 0.78, 28.71, 45],
  // The reed walk.
  ['fen-walk', 8.4, 0.7, 35.89, -123, 1],
  ['fen-walk', 3.57, 0.7, 34.04, -87],
  ['fen-walk', -0.72, 0.7, 32.6, -148, 2],
  ['fen-walk-half', 6.51, 0.7, 34.67, -123],
  ['fen-walk-half', 1.33, 0.7, 34.16, -87],
  ['fen-walk-half', -1.9, 0.7, 30.68, -148, 1],
  ['fen-knee', 5.37, 0.74, 33.94, -105],
  ['fen-knee', 0.28, 0.74, 34.22, -118, 1],
  // One great root with boards let into it.
  ['fen-root-bridge', -3.18, 0, 13.79, 170],
  // Along the old flood wall.
  ['fen-wall-path', 9.08, 0.9, -3.49, 128],
  ['fen-wall-path', 11.45, 0.9, -5.34, 128, 1],
  ['fen-wall-path', 13.81, 0.9, -7.18, 128],
  ['fen-wall-path', 16.18, 0.9, -9.03, 128],
  ['fen-wall-path-half', 17.95, 0.9, -10.41, 128],
  // Up one side of the Long Roof, along its ridge and down the other.
  ['fen-ramp', 33.83, 0.6, 10.93, -162],
  ['fen-ramp', 23.72, 0.6, -1.59, 13],
  ['fen-ridge-walk', 32.42, 1.75, 8.38, -135],
  ['fen-ridge-walk', 30.3, 1.75, 6.26, -135, 1],
  ['fen-ridge-walk', 28.17, 1.75, 4.13, -135],
  ['fen-ridge-walk', 26.05, 1.75, 2.01, -135],
  ['fen-ridge-walk-half', 24.46, 1.75, 0.42, -135],
  ['fen-knee', 23.33, 0.74, -3.25, 175],
  ['fen-walk', 23.52, 0.7, -5.3, 175],
  // The far way.
  ['fen-walk', 39.12, 0.7, 12.88, 149, 1],
  ['fen-walk', 40.69, 0.7, 10.32, 149],
  ['fen-walk', 42.77, 0.7, 6.49, 154],
  ['fen-walk', 44.08, 0.7, 3.79, 154],
  ['fen-knee', 41.72, 0.74, 8.63, 151],
  // From chimney to chimney.
  ['fen-walk', 42.07, 0.7, -2.78, -116, 1],
  ['fen-walk', 37.69, 0.7, -6.29, -147],
  ['fen-walk', 34.34, 0.7, -8.91, -106, 2],
  ['fen-walk', 31.46, 0.7, -9.74, -106],
  ['fen-walk-half', 40.04, 0.7, -3.75, -116],
  ['fen-knee', 39.03, 0.74, -4.24, -131],
  ['fen-knee', 36.35, 0.74, -8.34, -126, 1],
  // The outer reed walk.
  ['fen-walk', 11.07, 0.7, 48.67, -70, 1],
  ['fen-walk', 8.25, 0.7, 49.7, -70],
  ['fen-walk', 3.79, 0.7, 49.52, -113],
  ['fen-walk', 1.02, 0.7, 48.35, -113],
  ['fen-walk', -2.31, 0.7, 45.9, -145, 1],
  ['fen-walk', -4.04, 0.7, 43.44, -145],
  ['fen-walk', -6.11, 0.7, 38.48, -176, 2],
  ['fen-walk', -6.33, 0.7, 35.49, -176],
  ['fen-walk', -6.56, 0.7, 32.5, -176, 1],
  ['fen-knee', 6.08, 0.74, 50.49, -91],
  ['fen-knee', -1.27, 0.74, 47.38, -129],
  ['fen-knee', -5.94, 0.74, 40.73, -160],
  ['fen-walk-half', -5.33, 0.7, 41.6, -145],
  // Behind the gate.
  ['lair-causeway', -1.06, 1.2, -1.06, 45],
  ['lair-causeway', -4.6, 1.2, -4.6, 45, 1],
  ['lair-causeway', -8.13, 1.2, -8.13, 45],
  ['lair-causeway', -11.67, 1.2, -11.67, 45],
  ['lair-ring', -24.04, 1.2, -12.04],
  ['lair-ring', -15.55, 1.2, -15.55, 45, 1],
  ['lair-ring', -12.04, 1.2, -24.04, 90],
  ['lair-ring', -15.55, 1.2, -32.53, 135],
  ['lair-ring', -24.04, 1.2, -36.04, -180],
  ['lair-ring', -32.53, 1.2, -32.53, -135, 1],
  ['lair-ring', -36.04, 1.2, -24.04, -90],
  ['lair-ring', -32.53, 1.2, -15.55, -45],
  // The bell-wright's yard, with no way to it but the old street.
  ['fen-yard', 11.17, 0.55, -21.64, 45],
  // The supper loft, inside the torn roof. The same.
  ['fen-loft', 24.68, 0.55, 3.61, 135],
];

/** Everything that gives light: the paper lamps, and the few others there are. */
const LAMPS: readonly Row[] = [
  ['lamp-chimney', 42.57, 0, 49.36, 45],
  ['lamp-chimney', 52.89, 0, 39.03, 135],
  ['umbrella-lamp', 34.79, 0.6, 15.56, 45],
  ['landing-lamp', 35, 0.6, 25.24, 45],
  ['fen-lamp', 27.79, 0.6, 23.12, 45],
  ['fen-lamp', 41.58, 0.7, 39.32, 45, 1],
  ['fen-lamp', 36.88, 0.7, 30.16, 45, 2],
  ['fen-lamp', 22.06, 0.7, 9.9, 45],
  ['fen-kiosk', 19.66, 0.78, 28.71, 45],
  ['withy-hall', 9.26, 0.6, 43.49, 45],
  ['fen-lamp', 15.49, 0.6, 36.7, 45, 1],
  ['punt', -9.62, -0.1, 36.77, -176, 1],
  ['fen-lamp', 5.66, 0.7, 32.1, 45, 2],
  ['fen-lamp', 6.43, 0.7, 52.54, 45],
  ['fen-lamp', -7.42, 0.7, 41.65, 45, 1],
  ['fen-lamp', -1.91, 0.6, 27.22, 45, 2],
  ['fen-lamp', -2.69, 0.6, 19.52, 45],
  ['offering-shrine', 7.07, 1.2, 0, -45],
  ['moon-lamp', 0.14, 1.2, 7.5, 45],
  ['moon-lamp', 1.13, 1.2, -4.53, 45],
  ['fen-lamp', 14.28, 0.9, -5.8, 45, 1],
  ['bottle-kiln', 27.44, 0.6, -14.42, -45],
  ['fen-lamp', 21.99, 0.7, -2.19, 45, 2],
  ['fen-lamp', 29.7, 1.75, 3.68, 45],
  ['fen-lamp', 40.38, 0.7, -5.16, 45, 1],
  ['fen-lamp', 46.1, 0.6, -0.57, 45, 2],
  ['fen-lamp', 43.13, 0.7, 9.48, 45],
  // Four pairs along the way in, and the punt moored outside the mist.
  ['lamp-pillar', 106.5, 0, 70.3, 45, 1],
  ['lamp-pillar', 94.3, 0, 81, 45, 1],
  ['lamp-pillar', 94.6, 0, 55.3, 45, 1],
  ['lamp-pillar', 81.2, 0, 67.3, 45, 1],
  ['lamp-pillar', 82, 0, 47.5, 45, 1],
  ['lamp-pillar', 66.6, 0, 61.2, 45, 1],
  ['lamp-pillar', 61.8, 0, 41.4, 45, 1],
  ['lamp-pillar', 53.9, 0, 58.7, 45, 1],
  ['punt', 111.4, -0.1, 71, 20, 2],
];

const THINGS: readonly Row[] = [
  ...postThings('mistmere-fen'),
  ...innThings('mistmere-fen'),
  // The tower in its black pool.
  ['belfry', 14.14, 0, 14.14, 45],
  // The head of a stair that goes down under it.
  ['bell-stairhead', 17.35, 0, 17.35, 45],
  // Roofs with no house to be seen under them, and the marks people knew them by.
  ['sunk-roof', 10.18, 0, 28, 153],
  ['sunk-roof', 35.64, 0, 0.28, 61],
  ['sunk-roof', 34.37, 0, 51.34, 21],
  ['sunk-roof', 51.34, 0, 23.05, 23],
  ['sunk-roof', 3.54, 0, 16.26, 21, 1],
  ['sunk-roof', 27.58, 0, 43.13, 65, 1],
  ['sunk-roof', 16.4, 0, 2.26, 107, 2],
  ['rowboat', 10.47, 1.42, 27.44, 57, 1],
  ['roof-mark', 4.17, 1.3, 17.89, 21],
  ['roof-mark', 36.7, 1.3, 0.92, 61, 1],
  ['roof-mark', 27.93, 1.4, 43.35, 65, 2],
  ['roof-mark', 34.6, 1.3, 51.9, 21, 3],
  ['roof-mark', 51.6, 1.3, 23.7, 23, 4],
  // Dryfoot Quay.
  ['fen-stall', 32.31, 0.6, 20.15, 45],
  ['signpost', 29.13, 0.6, 25.46, 65],
  ['net-rack', 38.61, 0.6, 19.66, 115],
  ['barrel', 39.6, 0.6, 16.69, 45],
  ['crate', 38.25, 0.6, 16.76, 65],
  ['fish-crate', 32.24, 0.6, 17.54, 55],
  ['bench', 31.18, 0.6, 14.5, -135],
  ['rope-coil', 28.92, 0.6, 18.74, 45],
  ['washing-line', 37.97, 0.6, 13.51, 140],
  ['rowboat', 41.58, -0.1, 23.33, 59, 1],
  ['eel-trap', 38.47, 0.6, 22.63, 85],
  ['doormat', 34.86, 0.6, 20.15, 45],
  ['garden-wall', 22.63, 0, 20.08, 45],
  // The reed bank.
  ['reed-bundle', 12.16, 0.6, 36.77, 45],
  ['reed-bundle', 18.38, 0.6, 40.16, 85, 1],
  ['rod-rack', 13.22, 0.6, 41.37, 45],
  ['punt', 16.26, -0.1, 51.05, 95],
  ['cutting-horse', 17.68, 0.6, 43.7, 75],
  // The Elder's Foot.
  ['elder-roots', -6.08, 0.6, 26.16, 45],
  ['elder-crown', -6.08, 0.6, 26.16, 45],
  // The Quiet Mound.
  ['drowned-steps', 5.16, 1.2, 9.97, 45],
  // Kiln Bank.
  ['mask-rack', 23.05, 0.6, -13.72, 45],
  ['mender-bench', 25.6, 0.6, -9.19, 45],
  ['moss-vault', 24.47, 0.6, -17.11, -135],
  ['log-pile', 28.14, 0.6, -9.48, 65],
  // The bell-wright's yard.
  ['bell-mould', 11.24, 0.55, -23.69, 45],
  ['cracked-bell', 10.75, 0.55, -19.23, 75],
  ['clapper-block', 11.03, 0.55, -21.5, 45],
  // The Long Roof.
  ['long-roof', 28.71, 0, 4.67, 45],
  // The far bank.
  ['laid-table', 50.35, 0.6, -1.13, 125],
  ['humming-well', 52.75, 0.6, -2.69, 45],
  ['chimney-stack', 39.03, 0, -4.24, 45],
  ['chimney-stack', 36.35, 0, -8.34, 45],
  // Where an old way stops short.
  ['way-end', 3.11, 0.6, 25.17, 135],
  ['way-end', 5.66, 0.6, 10.47, 45],
  ['way-end', 18.46, 0.6, -14.35, -135],
  ['way-end', 23.48, 0.55, 4.81, -45],
  ['way-end', -2.33, 0.7, 48.44, -45],
  // The gate, and the ring behind it.
  ['mask-gate', -6.36, 1.2, -6.36, 45],
  // Its roots and faces are the page's to move (apps/client/src/boss/Lair.ts).
  ['lair-well', -24.04, 1.2, -12.04],
  ['lair-well', -15.55, 1.2, -15.55],
  ['lair-well', -12.04, 1.2, -24.04],
  ['lair-well', -15.55, 1.2, -32.53],
  ['lair-well', -24.04, 1.2, -36.04],
  ['lair-well', -32.53, 1.2, -32.53],
  ['lair-well', -36.04, 1.2, -24.04],
  ['lair-well', -32.53, 1.2, -15.55],
  ['moon-mirror', -24.04, 1.2, -9.64],
  ['moon-mirror', -9.64, 1.2, -24.04, 90],
  ['moon-mirror', -13.86, 1.2, -34.22, 135],
  ['moon-mirror', -24.04, 1.2, -38.44, -180],
  ['moon-mirror', -34.22, 1.2, -34.22, -135],
  ['moon-mirror', -38.44, 1.2, -24.04, -90],
  ['moon-mirror', -34.22, 1.2, -13.86, -45],
  // Lamps gone out, and little ones that only show themselves.
  ['lamp-chimney', 44.69, 0, 22.34, 65, 1],
  ['pillar-shrine', 1.13, 0.6, 25.46, 45],
  ['pillar-shrine', -7.5, 0.6, 21.35, -115, 1],
  ['dark-shrine', -10.47, 0.6, 25.46, -135],
  ['pillar-shrine', 1.77, 1.2, 10.54, 45],
  ['pillar-shrine', -4.81, 1.2, 1.98, 45],
  ['pillar-shrine', 9.33, 1.2, 3.11, 45, 1],
  ['pillar-shrine', -3.96, 1.2, 6.22, 45, 1],
  ['pillar-shrine', 6.22, 1.2, -3.96, 45, 2],
  ['mannerly-house', 47.38, 0.6, -4.67, 45],
  ['lamp-chimney', 49.21, -0.2, 3.11, 45, 2],
  ['lair-lamp', -17.94, 1.2, -9.34, 45],
  ['lair-lamp', -9.33, 1.2, -17.96, 45],
  ['lair-lamp', -9.34, 1.2, -30.14, 45],
  ['lair-lamp', -17.96, 1.2, -38.75, 45],
  ['lair-lamp', -30.14, 1.2, -38.74, 45],
  ['lair-lamp', -38.75, 1.2, -30.12, 45],
  ['lair-lamp', -38.74, 1.2, -17.94, 45],
  ['lair-lamp', -30.12, 1.2, -9.33, 45],
];

/** Small things that show somebody was here a moment ago. Nobody explains them. */
const ODDMENTS: readonly Row[] = [
  // A window that nobody can account for (task 5.116.1).
  ['lally-wall', 29.4, 0.6, -16.2, 45],
  ['fen-oddment', 43.7, 0.7, 36.6, 45, 0],
  ['fen-oddment', 19.5, 0.12, 24.6, 20, 1],
  ['fen-oddment', 20.7, 0.78, 29.9, 30, 2],
  ['fen-oddment', 29.6, 0.62, 8.1, 140, 3],
  ['fen-oddment', -6.2, 1.02, 30, 100, 4],
  ['fen-oddment', 48.2, BANK, -0.7, 70, 5],
  ['fen-oddment', 6.1, MOUND, 1.3, 0, 6],
  ['fen-oddment', 25.3, -1.05, 7.8, 60, 7],
  ['fen-oddment', 23.8, -1.05, 30.6, 130, 8],
  ['kiln-cat', 29.9, BANK, -12.4, 20],
  ['heron', 46.2, -0.2, 22.3, -60, 1],
  ['tussock', -15.4, 0, 19.4, 0, 0],
  ['tussock', -14.8, 0, 36.9, 40, 1],
  ['tussock', 42.4, 0, -16.4, 80, 2],
  ['tussock', 58.6, 0, 11.2, 0, 0],
  ['tussock', 26.4, 0, 60.4, 30, 1],
  ['tussock', 3.4, 0, -20.2, 0, 2],
  ['root-knee', -26.4, 0, 6.6, 0, 0],
  ['root-knee', -28.8, 0, 57.4, 60, 1],
  ['root-knee', 36.6, 0, -24.6, 0, 2],
  ['root-knee', 39.4, 0, -21.4, 90, 0],
  ['root-knee', 62.2, 0, 5.4, 0, 1],
  ['root-knee', 14.2, 0, 57.6, 0, 2],
  ['root-knee', -20.4, 0, 47.2, 40, 0],
];

type Tie = readonly [x: number, y: number, z: number];
/** The old bell cords, from each lamp to the next one nearer the tower, and the last to the bell. */
const CORDS: readonly (readonly [Tie, Tie])[] = [
  [
    [41.6, 3.3, 39.3],
    [36.9, 3.3, 30.2],
  ],
  [
    [36.9, 3.3, 30.2],
    [35, 3.1, 25.2],
  ],
  [
    [27.8, 3.2, 23.1],
    [22.1, 3.3, 9.9],
  ],
  [
    [22.1, 3.3, 9.9],
    [16.6, 3.4, 14.1],
  ],
  [
    [15.5, 3.2, 36.7],
    [19.7, 3.5, 28.7],
  ],
  [
    [5.7, 3.3, 32.1],
    [15.5, 3.2, 36.7],
  ],
  [
    [-1.9, 3.2, 27.2],
    [5.7, 3.3, 32.1],
  ],
  [
    [-2.7, 3.2, 19.5],
    [-1.9, 3.2, 27.2],
  ],
  [
    [14.3, 3.5, -5.8],
    [22, 3.3, -2.2],
  ],
  [
    [22, 3.3, -2.2],
    [29.7, 4.35, 3.7],
  ],
  [
    [29.7, 4.35, 3.7],
    [34.8, 3.6, 15.6],
  ],
  [
    [40.4, 3.3, -5.2],
    [46.1, 3.2, -0.6],
  ],
  [
    [43.1, 3.3, 9.5],
    [34.8, 3.6, 15.6],
  ],
  [
    [46.1, 3.2, -0.6],
    [43.1, 3.3, 9.5],
  ],
  [
    [6.4, 3.3, 52.5],
    [13.9, 3, 44.4],
  ],
  [
    [-7.4, 3.3, 41.7],
    [-1.9, 3.2, 27.2],
  ],
  [
    [35, 3.1, 25.2],
    [27.8, 3.2, 23.1],
  ],
  [
    [34.8, 3.6, 15.6],
    [22.1, 3.3, 9.9],
  ],
  [
    [13.9, 3, 44.4],
    [15.5, 3.2, 36.7],
  ],
  [
    [19.7, 3.5, 28.7],
    [14.2, 3.4, 16.5],
  ],
];

/** Posts and mats of reed along the way in, and the dark trees and roots all round. */
const EDGES: readonly Row[] = [
  // A drowned church, whose steeple is seen from everywhere round the fen.
  ['fen-steeple', 14, 0, -27, 45],
  ['dock-post', 46.7, -0.2, 53, 0],
  ['dock-post', 52.8, -0.2, 56.4, 37],
  ['dock-post', 60.3, -0.2, 58.8, 74],
  ['dock-post', 73.8, -0.2, 62, 21],
  ['dock-post', 79.1, -0.2, 65, 58],
  ['dock-post', 83.7, -0.2, 68.5, 5],
  ['dock-post', 87.8, -0.2, 74.2, 42],
  ['dock-post', 56.9, -0.2, 41.2, 79],
  ['dock-post', 63.6, -0.2, 43, 26],
  ['dock-post', 70.4, -0.2, 44.6, 63],
  ['dock-post', 77.4, -0.2, 46.7, 10],
  ['dock-post', 84.5, -0.2, 49.6, 47],
  ['dock-post', 90.4, -0.2, 53.3, 84],
  ['dock-post', 96, -0.2, 59, 31],
  ['dock-post', 100.2, -0.2, 64.6, 68],
  ['reed-mat', 56.5, 0, 60, 78],
  ['reed-mat', 69.8, 0, 63.1, 75],
  ['reed-mat', 81, 0, 68.6, 58],
  ['reed-mat', 60.9, 0, 40.1, 75],
  ['reed-mat', 74.7, 0, 43.6, 72],
  ['reed-mat', 88.6, 0, 49.7, 57],
  ['reed-mat', 99.8, 0, 60.5, 36],
  ['bleached-tree', -39.6, -0.6, -50.91, 101, 0, 1.8],
  ['bleached-tree', 12.02, -0.6, -33.23, -91],
  ['bleached-tree', -22.4, -0.6, 9.2, -165, 0, 1.2],
  ['bleached-tree', 59.11, -0.6, 20.08, -122],
  ['great-tree', -52.3, 0, 18.4, -63],
  ['great-tree', 42.43, 0, -28.28, -165],
  ['great-tree', 63.64, 0, 11.31, 156],
  ['great-tree', -25.5, 0, 62.2, -117, 1],
  ['great-tree', 19.8, 0, -45.25, -177, 1],
  ['great-tree', 16.26, 0, 62.93, -54, 1],
  ['root-arch', -3.54, -0.6, -44.55, 45, 0, 1.2],
  ['root-arch', -44.55, -0.6, -3.54, -135, 0, 1.2],
  ['root-arch', -26.16, -0.6, -50.2, 90, 0, 1.1],
  ['root-arch', -50.91, -0.6, -22.63, -180, 0, 1.1],
  ['root-arch', 4.95, -0.6, -30.41, 15],
  ['root-arch', -24.75, -0.6, 3.54, -105],
];

/** Stands of reeds: the middle of each, and how far it reaches. */
type Stand = readonly [x: number, z: number, reach: number];
/** One stem in six of these is lit. */
const CANDLEREEDS: readonly Stand[] = [
  [0.9, 41.6, 3.4],
  [-2.4, 38, 2.6],
  [3.1, 46.4, 2.2],
  [-9.6, 36.8, 2.4],
  [3.3, 37.2, 2.2],
  [3.1, 31.1, 1.4],
  [9.8, 51.6, 2.2],
  [9.1, 33.4, 0.8],
  [-6.8, 46.4, 3],
  [-11, 40.2, 2.8],
  [0.7, 52.2, 3],
  [-12.4, 31.7, 2.6],
  [12.7, 52.9, 2.2],
];
/** And one in twenty of these. */
const DARK_REEDS: readonly Stand[] = [
  [23.5, 40.5, 0.9],
  [-7.2, 14.3, 1.4],
  [29.3, -4.9, 1.6],
  [38, 5.8, 1.5],
  [43.6, 13, 1.8],
  [44, 17.7, 1.6],
  [29.7, -21.2, 2.4],
  [59.5, 23.3, 2.6],
  [10, -10, 1.9],
  [25.5, 55.2, 3],
  [20.9, -27.1, 2.4],
  [46.2, -11.7, 2],
  [55.7, 2, 1.9],
  [-7.6, 11.3, 1.9],
  [17, -3.7, 1.2],
];

/** The houses that stood here, each over what is left of its roof. */
export interface OldHouse {
  id: string;
  x: number;
  z: number;
  /** Degrees. */
  turn: number;
  variant: number;
}
export const OLD_HOUSES: readonly OldHouse[] = [
  { id: 'reedcutters', x: 10.18, z: 28, turn: 153, variant: 0 },
  { id: 'eelers', x: 35.64, z: 0.28, turn: 61, variant: 0 },
  { id: 'netmakers', x: 34.37, z: 51.34, turn: 21, variant: 0 },
  { id: 'coopers', x: 51.34, z: 23.05, turn: 23, variant: 0 },
  { id: 'grandmothers', x: 3.54, z: 16.26, turn: 21, variant: 1 },
  { id: 'ferrymens', x: 27.58, z: 43.13, turn: 65, variant: 1 },
  { id: 'water-house', x: -8.77, z: 54.87, turn: 135, variant: 1 },
  { id: 'potters', x: 16.4, z: 2.26, turn: 107, variant: 2 },
];

const BELL_KEY: WayKey = { by: 'bell' };
/** The five sunk lamps, turned to look at one another. */
const LAMPS_KEY: WayKey = { by: 'puzzle', puzzle: 'five-sunk-lamps' };
/** The Fen's main quest, finished. */
const FREED_KEY: WayKey = { by: 'quest', quest: 'the-second-bell' };

/** Pale stones laid from one spot to another, for a street or up to somebody's doorstep. */
function laid(ax: number, az: number, bx: number, bz: number): Row[] {
  const long = Math.hypot(bx - ax, bz - az);
  // Each a little under its neighbour, so that there is no gap to fall into.
  const count = Math.max(1, Math.ceil(long / 2.85));
  const turn = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
  return Array.from({ length: count }, (_, i): Row => {
    const share = (i + 0.5) / count;
    return ['ghost-bridge', ax + (bx - ax) * share, 0.75, az + (bz - az) * share, turn];
  });
}

/** Where the front door stood of the house that nobody lives under now. */
export const KETTLE_DOOR = { x: 49.4, z: 7.6 } as const;

/** The old streets. They hold whoever walks on them while the bell rings, and some for good once earned. */
const STREETS: readonly { id: string; rows: readonly Row[]; open: readonly WayKey[] }[] = [
  {
    id: 'fen-paving',
    open: [BELL_KEY, LAMPS_KEY],
    rows: [
      ['ghost-apron', 12.09, 0.75, 12.09, 135],
      ['ghost-apron', 16.19, 0.75, 16.19, 135],
      ['ghost-apron', 12.09, 0.75, 16.19, 45],
    ],
  },
  {
    id: 'fen-shrine-way',
    open: [BELL_KEY, LAMPS_KEY],
    rows: [
      ['ghost-bridge', 8.38, 0.75, 13.19, -135],
      ['ghost-bridge', 6.25, 0.75, 11.06, -135],
      ['ghost-bridge-half', 4.66, 0.75, 9.47, -135],
    ],
  },
  {
    id: 'fen-hall-street',
    open: [BELL_KEY],
    rows: [
      ['ghost-bridge', 20.54, 0.75, 7.75, 135],
      ['ghost-bridge', 22.67, 0.75, 5.62, 135],
      ['ghost-bridge-half', 24.26, 0.75, 4.03, 135],
    ],
  },
  {
    id: 'fen-elder-street',
    open: [BELL_KEY],
    rows: [
      ['ghost-bridge', 10.4, 0.75, 17.89, -45],
      ['ghost-bridge', 8.28, 0.75, 20.01, -45],
      ['ghost-bridge', 6.15, 0.75, 22.13, -45],
      ['ghost-bridge', 4.03, 0.75, 24.25, -45],
    ],
  },
  {
    id: 'fen-yard-way',
    open: [BELL_KEY, FREED_KEY],
    rows: [
      ['ghost-bridge', 18.24, 0.75, -14.57, -135],
      ['ghost-bridge', 16.12, 0.75, -16.69, -135],
      ['ghost-bridge', 14, 0.75, -18.81, -135],
    ],
  },
  {
    id: 'fen-water-way',
    open: [BELL_KEY],
    rows: [
      ['ghost-bridge', -2.19, 0.75, 48.29, -45],
      ['ghost-bridge', -4.31, 0.75, 50.42, -45],
      ['ghost-bridge', -6.44, 0.75, 52.54, -45],
      ['ghost-floor', -8.77, 0.75, 54.87, 45],
    ],
  },
  {
    // To the doors of the houses that no other street goes to (`homes.ts`).
    id: 'fen-doorsteps',
    open: [BELL_KEY],
    rows: [
      ...laid(12.1, 17.6, 12.6, 23.6),
      ...laid(43.6, 4.6, 39.6, 2.6),
      // The front step of the house under Aunt Posset's kettle (`insides/fenInsides.ts`).
      ...laid(KETTLE_DOOR.x - 0.6, 4, KETTLE_DOOR.x, KETTLE_DOOR.z),
      // The High Street, from the pier to the netmakers', and off it to the ferrymen's.
      ...laid(40.8, 37.6, 38, 55.8),
      ...laid(39.4, 45.8, 33, 45.6),
      ...laid(37.6, 32.2, 53, 28.6),
      ...laid(21.9, 5.6, 21.2, 1.4),
    ],
  },
];
/** The same ways as they stay for whoever has earned them: old stone, and new boards. */
const MENDED: Readonly<Record<string, readonly Row[]>> = {
  'fen-paving': [
    ['old-paving', 12.09, 0.75, 12.09, 135],
    ['old-paving', 16.19, 0.75, 16.19, 135],
    ['old-paving', 12.09, 0.75, 16.19, 45],
  ],
  'fen-shrine-way': [
    ['old-paving', 8.38, 0.75, 13.19, -135, 1],
    ['old-paving', 6.25, 0.75, 11.06, -135, 1],
    ['old-paving', 4.66, 0.75, 9.47, -135, 2],
  ],
  'fen-yard-way': [
    ['fen-walk', 18.24, 0.7, -14.57, -135, 2],
    ['fen-walk', 16.12, 0.7, -16.69, -135, 2],
    ['fen-walk', 14, 0.7, -18.81, -135, 2],
  ],
};
/** Couples who dance on the black pool and at its edge while the bell rings. */
const DANCERS = [
  { x: 23.3, z: 16.8, variant: 0 },
  { x: 12.5, z: 22.1, variant: 1 },
  { x: 25.6, z: 9.5, variant: 1 },
  { x: 17, z: 21.5, variant: 0 },
] as const;

const placedWays = [...placements(WALKWAYS), ...HIGH_MOSS.walkways];
const placedLamps = [...placements(LAMPS), ...HIGH_MOSS.lamps];
const placedThings = [...placements([...THINGS, ...ODDMENTS]), ...HIGH_MOSS.things];

/** Metres from a spot to the nearest edge of anything people walk on. */
function toWay(x: number, z: number): number {
  const boxes = footprintsData as unknown as Record<string, readonly (readonly number[])[]>;
  let least = Number.POSITIVE_INFINITY;
  for (const spot of placedWays) {
    const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] = boxes[spot.model]?.[spot.variant ?? 0] ?? [];
    const turn = spot.turn ?? 0;
    const dx = x - spot.x;
    const dz = z - spot.z;
    const along = dx * Math.cos(turn) - dz * Math.sin(turn);
    const across = dx * Math.sin(turn) + dz * Math.cos(turn);
    const far = Math.hypot(
      Math.max(minX - along, 0, along - maxX),
      Math.max(minZ - across, 0, across - maxZ),
    );
    least = Math.min(least, far);
  }
  return least;
}

/**
 * Reeds in the water of each stand: low beside a way, where they would hide
 * whoever walks it, and tall a few metres off.
 */
function reeds(stands: readonly Stand[], lit: number, seed: number): Placement[] {
  const random = seeded(seed);
  const out: Placement[] = [];
  for (const [cx, cz, reach] of stands) {
    // Four or five stems to a clump, and about one and a half clumps to a square metre.
    const count = Math.round(Math.PI * reach * reach * 1.6);
    for (let i = 0; i < count; i++) {
      const far = reach * Math.sqrt(random());
      const angle = random() * Math.PI * 2;
      const x = cx + far * Math.cos(angle);
      const z = cz + far * Math.sin(angle);
      const [dice, size, turn, version] = [random(), random(), random(), random()];
      if (
        [...Object.values(land), HIGH_MOSS.land.moss].some((outline) =>
          insideOutline(outline, x, z),
        )
      )
        continue;
      const way = toWay(x, z);
      if (way < 0.35) continue;
      const tall = way < 1.5 ? 0.45 : way < 3.5 ? 1.05 : 1.35;
      out.push({
        model: 'candlereed',
        // A clump has four or five stems, so one lit clump in so many is one lit stem in more.
        variant: (dice < lit ? 2 : 0) + (version < 0.5 ? 0 : 1),
        x,
        y: 0,
        z,
        turn: turn * Math.PI * 2,
        scale: tall * (0.85 + size * 0.3),
        lean: 0,
      });
    }
  }
  return out;
}

/** The middle of each group of lily pads. */
const PADS: readonly Corner[] = [
  [25, 10.9],
  [14.4, -1.7],
  [16.8, 23.9],
  [31.4, -5.9],
  [36.5, 6.2],
  [43.4, 10.9],
  [42.6, -9.2],
  [-5.1, 11.3],
  [12, -8.6],
  [25.2, 37.6],
  [13.3, 20.4],
  [28, -2.8],
  [22.1, 34.8],
  [33.9, 4.8],
];

function lilies(): Placement[] {
  const random = seeded(33);
  return PADS.flatMap(([cx, cz]) =>
    Array.from({ length: 3 }, (_, i): Placement => {
      const angle = ((i + random() * 0.6) / 3) * Math.PI * 2;
      const far = 0.5 + random() * 0.9;
      return {
        model: 'lily-pads',
        variant: Math.floor(random() * 3),
        x: cx + far * Math.cos(angle),
        y: 0,
        z: cz + far * Math.sin(angle),
        turn: random() * Math.PI * 2,
        scale: 0.9 + random() * 0.4,
        lean: 0,
      };
    }),
  );
}

/** Sedge and irises along the feet of the low banks, off the ways. */
function edges(): Placement[] {
  const random = seeded(34);
  const out: Placement[] = [];
  for (const name of ['quay', 'reedbank', 'elder', 'kiln', 'farbank'] as const) {
    const outline = land[name];
    const middle = outline.reduce(
      ([a, b], [x, z]) => [a + x / outline.length, b + z / outline.length],
      [0, 0],
    );
    outline.forEach(([ax, az], i) => {
      const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
      const count = Math.round(Math.hypot(bx - ax, bz - az) * 1.5);
      for (let k = 0; k < count; k++) {
        const t = (k + random()) / count;
        const inward = 0.04 + random() * 0.08;
        const x = ax + (bx - ax) * t;
        const z = az + (bz - az) * t;
        const spot = { x: x + (middle[0] - x) * inward, z: z + (middle[1] - z) * inward };
        const [kind, version, turn, size] = [random(), random(), random(), random()];
        if (toWay(spot.x, spot.z) < 0.5) continue;
        out.push({
          model: kind < 0.24 ? 'marsh-iris' : 'sedge',
          variant: Math.floor(version * (kind < 0.24 ? 2 : 3)),
          ...spot,
          y: BANK - 0.06,
          turn: turn * Math.PI * 2,
          scale: 0.85 + size * 0.5,
          lean: 0,
        });
      }
    });
  }
  return out;
}

const REEDS: readonly Placement[] = [
  ...reeds(CANDLEREEDS, 0.72, 31),
  ...reeds(DARK_REEDS, 0.22, 32),
];

const { mound, loft, gate } = shape.walls as unknown as Record<
  'mound' | 'loft' | 'gate',
  readonly Outline[]
>;

/** Mistmere Fen, round its own middle. `islets.ts` moves it to its place in the sea. */
export const MISTMERE_FEN = {
  id: 'mistmere-fen' as const,
  shore: [
    ['isle-mistmere-fen-bed', 0, 0, 0],
    ['isle-mistmere-fen-ground', 0, 0, 0],
  ] as readonly Row[],
  cliffs: HIGH_MOSS.ground,
  lawn: [] as readonly Row[],
  walkways: placedWays,
  lamps: placedLamps,
  things: [...placedThings, ...REEDS, ...lilies(), ...edges()],
  afloat: placements(EDGES),
  land: { ...land, ...HIGH_MOSS.land },
  walls: [...mound, ...loft, ...HIGH_MOSS.walls],
  terraces: HIGH_MOSS.terraces,
  pools: HIGH_MOSS.pools,
  cords: CORDS,
  /** What is there only while the bell rings. */
  past: {
    streets: STREETS.flatMap(({ rows }) => placements(rows)),
    dancers: DANCERS,
  },
  mended: Object.fromEntries(
    Object.entries(MENDED).map(([id, rows]): [string, Placement[]] => [id, placements(rows)]),
  ),
  /** The streets and the gate, round the island's own middle. */
  ways: [
    ...STREETS.map(({ id, rows, open }): Way => ({ id, open, walkways: placements(rows) })),
    {
      id: 'fen-gate',
      walkways: [],
      walls: gate,
      open: [{ by: 'awake', boss: 'ithmere' }, FREED_KEY],
    },
  ] satisfies Way[],
  waters: shape.waters as unknown as readonly { habitat: string; outline: Outline }[],
};

/** Models only the Fen has that stand in a player's way. */
export const MISTMERE_FEN_BLOCKING: Readonly<Record<string, number>> = {
  'fen-steeple': 1,
  ...HIGH_MOSS_BLOCKING,
  'lally-wall': 1,
  'bell-stairhead': 0.9,
  belfry: 1,
  'sunk-roof': 1,
  'lamp-chimney': 1,
  'garden-wall': 1,
  punt: 1,
  'lamp-pillar': 1,
  'reed-mat': 1,
  'great-tree': 1,
  'root-arch': 1,
  'fen-stall': 0.95,
  'withy-hall': 0.95,
  'rod-rack': 0.95,
  'bottle-kiln': 0.95,
  'mask-rack': 0.95,
  'mender-bench': 0.95,
  'humming-well': 0.95,
  'offering-shrine': 0.9,
  'bell-mould': 0.9,
  'clapper-block': 0.9,
  'mannerly-house': 0.9,
  'laid-table': 0.9,
  'moon-mirror': 0.9,
  'moss-vault': 0.85,
  'eel-trap': 0.8,
  'reed-bundle': 0.8,
  'cutting-horse': 0.8,
  'cracked-bell': 0.8,
  'fen-lamp': 0.8,
  'moon-lamp': 0.8,
  'lair-lamp': 0.8,
  'pillar-shrine': 0.6,
  'dark-shrine': 0.6,
  'landing-lamp': 0.5,
  'bleached-tree': 0.5,
  // Its roots stand like legs, and people walk between them.
  'elder-roots': 0.34,
  // Only its pole.
  'umbrella-lamp': 0.06,
};
