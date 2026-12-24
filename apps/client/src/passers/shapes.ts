import type { OutlineId } from '@fishly/content';
import * as THREE from 'three/webgpu';

/**
 * The outlines of fish from above, as flat shapes of a few triangles, in lengths of the
 * fish: across, and along from -0.5 at the tail to 0.5 at the nose. They are drawn at 16
 * pixels to a metre with hard edges, so what counts is the outline at that size: a fork
 * for a tail, a fin that sticks out, a wing. A corner also says how it moves.
 */

/** Half as wide as this at this place along, from nose to tail. */
type Station = readonly [along: number, half: number];
type Spot = readonly [across: number, along: number];

interface Drawing {
  body: readonly Station[];
  /** Triangles beside the body, drawn on both sides of it. */
  sides: readonly (readonly [Spot, Spot, Spot])[];
  /** How far its tail end swings, how many waves lie along it, and where along it begins to. */
  sway: { far: number; waves: number; from: number };
  /** How much its widest part draws in as it beats, for one that flies along on wings. */
  beats?: number;
  /** The part of its flank that flashes as it turns: from where to where along. */
  flank?: readonly [from: number, to: number];
  /** The two lines of its wake, pale, on either side of it: corners of triangles, as `sides`. */
  wake?: readonly (readonly [Spot, Spot, Spot])[];
  /** A darker heart to it, this share of its width: a deep body, and so a big one. */
  heart?: number;
}

const DRAWINGS: Readonly<Record<OutlineId, Drawing>> = {
  fry: {
    body: [
      [0.5, 0.05],
      [0.36, 0.17],
      [0.16, 0.22],
      [-0.04, 0.18],
      [-0.2, 0.1],
      [-0.27, 0.08],
    ],
    sides: [
      [
        [0.08, -0.26],
        [0.25, -0.5],
        [0, -0.42],
      ],
      [
        [0.08, -0.26],
        [0, -0.42],
        [0, -0.26],
      ],
    ],
    sway: { far: 0.13, waves: 0.6, from: 0.3 },
    flank: [0.34, -0.16],
  },
  fish: {
    body: [
      [0.5, 0.05],
      [0.41, 0.14],
      [0.25, 0.21],
      [0.06, 0.21],
      [-0.12, 0.14],
      [-0.24, 0.075],
      [-0.3, 0.065],
    ],
    sides: [
      [
        [0.065, -0.29],
        [0.25, -0.52],
        [0, -0.42],
      ],
      [
        [0.065, -0.29],
        [0, -0.42],
        [0, -0.29],
      ],
      [
        [0.205, 0.2],
        [0.31, 0],
        [0.205, 0.05],
      ],
    ],
    sway: { far: 0.13, waves: 0.6, from: 0.25 },
    flank: [0.34, -0.14],
  },
  ribbon: {
    body: [
      [0.5, 0.03],
      [0.45, 0.062],
      [0.36, 0.066],
      [0.24, 0.07],
      [0.12, 0.07],
      [0, 0.07],
      [-0.12, 0.068],
      [-0.24, 0.062],
      [-0.36, 0.055],
      [-0.46, 0.045],
      [-0.52, 0.02],
    ],
    sides: [],
    sway: { far: 0.12, waves: 1.5, from: 0.55 },
    flank: [0.26, 0],
  },
  round: {
    body: [
      [0.46, 0.08],
      [0.38, 0.2],
      [0.24, 0.4],
      [0.08, 0.56],
      [-0.04, 0.52],
      [-0.16, 0.28],
      [-0.25, 0.09],
      [-0.34, 0.045],
      [-0.58, 0.03],
    ],
    sides: [],
    sway: { far: 0.1, waves: 0.8, from: -0.1 },
    beats: 0.3,
    heart: 0.5,
  },
  great: {
    body: [
      [0.5, 0.035],
      [0.45, 0.085],
      [0.35, 0.125],
      [0.18, 0.145],
      [0, 0.13],
      [-0.16, 0.085],
      [-0.28, 0.048],
      [-0.37, 0.034],
    ],
    sides: [
      [
        [0.034, -0.36],
        [0.22, -0.51],
        [0, -0.44],
      ],
      [
        [0.034, -0.36],
        [0, -0.44],
        [0, -0.36],
      ],
      [
        [0.143, 0.2],
        [0.34, -0.04],
        [0.137, 0.06],
      ],
      [
        [0.1, -0.08],
        [0.18, -0.21],
        [0.075, -0.18],
      ],
    ],
    sway: { far: 0.1, waves: 0.6, from: 0.15 },
    flank: [0.2, -0.05],
    heart: 0.52,
  },
  // Slim, and its back out of the water: what one sees first is the wake.
  skim: {
    body: [
      [0.5, 0.02],
      [0.36, 0.085],
      [0.16, 0.12],
      [-0.06, 0.1],
      [-0.24, 0.05],
      [-0.32, 0.04],
    ],
    sides: [
      [
        [0.04, -0.3],
        [0.19, -0.5],
        [0, -0.4],
      ],
    ],
    sway: { far: 0.1, waves: 0.7, from: 0.2 },
    wake: [
      [
        [0.13, 0.24],
        [0.22, 0.12],
        [0.52, -0.88],
      ],
      [
        [0.13, 0.24],
        [0.52, -0.88],
        [0.42, -0.9],
      ],
    ],
  },
};

/** What a corner of a shape says besides where it is. */
export interface Corner {
  across: number;
  along: number;
  /** How far it swings, and how many turns of the swing it lies behind the nose. */
  sway: number;
  behind: number;
  /** How much it draws in with each beat. */
  beats: number;
  /** 1 on the flank, which shows only while it flashes, and on a wake. */
  flank: number;
}

/** The corners of an outline, three to a triangle. */
export function cornersOf(kind: OutlineId): Corner[] {
  const { body, sides, sway, beats = 0, flank, wake = [], heart } = DRAWINGS[kind];
  const widest = Math.max(...body.map(([, half]) => half));
  const corners: Corner[] = [];
  const put = ([across, along]: Spot, isFlank = false): void => {
    const share = Math.max(0, (sway.from - along) / (sway.from + 0.5));
    corners.push({
      across,
      along,
      sway: sway.far * share * share,
      behind: (0.5 - along) * sway.waves,
      beats: beats * Math.min(1, Math.abs(across) / widest),
      flank: isFlank ? 1 : 0,
    });
  };
  const strip = (stations: readonly Station[], from = -1, to = 1, isFlank = false): void => {
    for (let i = 0; i + 1 < stations.length; i++) {
      const [a, wideA] = stations[i] as Station;
      const [b, wideB] = stations[i + 1] as Station;
      const [one, two]: Spot[] = [
        [wideA * from, a],
        [wideA * to, a],
      ];
      const [three, four]: Spot[] = [
        [wideB * from, b],
        [wideB * to, b],
      ];
      for (const spot of [one, two, three, two, four, three]) if (spot) put(spot, isFlank);
    }
  };
  strip(body);
  for (const triangle of sides) {
    for (const side of [1, -1]) for (const [x, z] of triangle) put([x * side, z]);
  }
  for (const triangle of wake) {
    for (const side of [1, -1]) for (const [x, z] of triangle) put([x * side, z], true);
  }
  const within = (high: number, low: number): Station[] =>
    body.filter(([along]) => along <= high + 1e-6 && along >= low - 1e-6);
  if (heart !== undefined) strip(within(0.4, -0.2), -heart, heart);
  if (flank) {
    const [high, low] = flank;
    const half = (along: number): number => {
      const next = body.findIndex(([at]) => at <= along);
      const [a, wideA] = body[Math.max(0, next - 1)] as Station;
      const [b, wideB] = body[Math.max(0, next)] as Station;
      return a === b ? wideA : wideB + ((wideA - wideB) * (along - b)) / (a - b);
    };
    strip(
      [high, (high + low) / 2, low].map((along, i) => [along, half(along) * (i === 1 ? 1 : 0.7)]),
      0.15,
      0.95,
      true,
    );
  }
  return corners;
}

/** The same as a shape to draw. */
export function outlineShape(kind: OutlineId): THREE.BufferGeometry {
  const corners = cornersOf(kind);
  const geometry = new THREE.BufferGeometry();
  const put = (name: string, size: number, of: (corner: Corner) => readonly number[]): void => {
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(corners.flatMap(of), size));
  };
  put('position', 3, ({ across, along }) => [across, 0, along]);
  put('normal', 3, () => [0, 1, 0]);
  put('moves', 4, ({ sway, behind, beats, flank }) => [sway, behind, beats, flank]);
  return geometry;
}
