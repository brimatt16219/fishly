import { insideOutline, type Row, seeded } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { type CaveShape, caveHeight } from './caves.ts';

/**
 * What grows in a cavern under Glowering beside its showpieces: crystals along the walls and the
 * water, rock that stands in low walls, and moss. All of it keeps clear of the ways as they are
 * drawn, so that these stay as wide as they are however much grows.
 */

/** The order of the shared crystals in their model: `ORDER` of `inside_glowering.py`. */
export const LIGHTS = [
  'violet',
  'magenta',
  'ice',
  'teal',
  'lime',
  'rose',
  'coral',
  'amber',
  'ink',
  'dawn',
] as const;
export type Light = (typeof LIGHTS)[number];
/** The rock of a cave: `TONES` of `cave_kit.py`, in its order. */
export const TONES = ['slate', 'deep', 'warm', 'fern', 'frost'] as const;
export type Tone = (typeof TONES)[number];

export interface Growth {
  seed: number;
  tone: Tone;
  /** Its colours, the commonest first. */
  lights: readonly Light[];
  /** How many of each there are at most. */
  tall?: number;
  low?: number;
  small?: number;
  moss?: number;
  spikes?: number;
  ridges?: number;
  /** Kept free besides: a spot and how far round it. */
  keep?: readonly (readonly [x: number, z: number, reach: number])[];
}

const toLine = (a: Corner, b: Corner, x: number, z: number): number => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const long = dx * dx + dz * dz;
  const t = long === 0 ? 0 : Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / long));
  return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
};
const toLines = (line: readonly Corner[], closed: boolean, x: number, z: number): number => {
  let least = Number.POSITIVE_INFINITY;
  for (let i = closed ? 0 : 1; i < line.length; i++) {
    const a = line[(i || line.length) - 1];
    const b = line[i];
    if (a && b) least = Math.min(least, toLine(a, b, x, z));
  }
  return least;
};

/** Half a way of three metres, and what a thing without a body may take of it. */
const HALF_WAY = 1.5;
const HALF_RAILS = 1.4;

export function growth(shape: CaveShape, rule: Growth): Row[] {
  const random = seeded(rule.seed);
  const raised = Object.values(shape.raised ?? {}).map(({ outline }) => outline);
  const waters = Object.values(shape.pools ?? {}).map(({ outline }) => outline);
  const holes = Object.values(shape.holes);
  const rails = [...Object.values(shape.rails ?? {}), ...(shape.raft ? [shape.raft] : [])];
  const flights: Corner[][] = [
    ...shape.stairs.map(({ x, z, turn, long }): Corner[] => {
      const a = (turn * Math.PI) / 180;
      const at = (far: number): Corner => [x + Math.sin(a) * far, z + Math.cos(a) * far];
      return [at(-2.5), at(long + 2.5)];
    }),
    ...shape.bridges.map(({ from, to }): Corner[] => [
      [from[0] ?? 0, from[1] ?? 0],
      [to[0] ?? 0, to[1] ?? 0],
    ]),
  ];
  const stands: [number, number, number][] = (rule.keep ?? []).map(([x, z, r]) => [x, z, r]);
  const lies = (x: number, z: number) => insideOutline(shape.shell, x, z);

  /** Whether something so large around a spot is in nobody's way. `soft` is what one walks over. */
  const isFree = (x: number, z: number, r: number, soft: boolean): boolean => {
    if (!lies(x, z) || toLines(shape.shell, true, x, z) < r * 0.7) return false;
    if (stands.some(([sx, sz, sr]) => Math.hypot(sx - x, sz - z) < sr + r + 0.2)) return false;
    if ([...waters, ...holes].some((one) => insideOutline(one, x, z))) return false;
    if ([...waters, ...holes, ...raised].some((one) => toLines(one, true, x, z) < r + 0.25))
      return false;
    if (rails.some((one) => toLines(one, false, x, z) < HALF_RAILS + r)) return false;
    if (soft) return true;
    if (flights.some((one) => toLines(one, false, x, z) < 1.9 + r)) return false;
    return shape.ways.every((one) => toLines(one, false, x, z) >= HALF_WAY + r);
  };
  const isBack = (x: number, z: number) => !lies(x - 5, z) || !lies(x, z - 5);
  const isFront = (x: number, z: number) => !lies(x + 4, z) || !lies(x, z + 4);
  const byEdge = (x: number, z: number) =>
    toLines(shape.shell, true, x, z) < 4 ||
    [...waters, ...holes].some((one) => toLines(one, true, x, z) < 2.4);

  const xs = shape.shell.map(([x]) => x);
  const zs = shape.shell.map(([, z]) => z);
  const [x0, z0] = [Math.min(...xs), Math.min(...zs)];
  const [wide, deep] = [Math.max(...xs) - x0, Math.max(...zs) - z0];
  const light = () => rule.lights[Math.floor(random() ** 1.7 * rule.lights.length)] ?? 'violet';
  const rows: Row[] = [];
  const grow = (
    most: number,
    r: number,
    fits: (x: number, z: number) => boolean,
    row: (x: number, y: number, z: number, turn: number) => Row,
    soft = false,
  ) => {
    for (let tries = most * 24, n = 0; tries > 0 && n < most; tries--) {
      const x = Math.round((x0 + random() * wide) * 10) / 10;
      const z = Math.round((z0 + random() * deep) * 10) / 10;
      if (!fits(x, z) || !isFree(x, z, r, soft)) continue;
      stands.push([x, z, r]);
      rows.push(row(x, caveHeight(shape, x, z), z, Math.floor(random() * 360)));
      n++;
    }
  };
  const cluster =
    (size: number) =>
    (x: number, y: number, z: number, turn: number): Row => [
      'glow-cluster',
      x,
      y,
      z,
      turn,
      LIGHTS.indexOf(light()) * 3 + size,
      Math.round((0.8 + random() * 0.45) * 100) / 100,
    ];
  const tone = TONES.indexOf(rule.tone);
  grow(
    rule.ridges ?? 0,
    2.6,
    (x, z) => !isFront(x, z),
    // Along or across, a little off either.
    (x, y, z, turn) => [
      'cave-ridge',
      x,
      y,
      z,
      (turn % 2) * 90 + (turn % 31) - 15,
      tone * 3 + (turn % 2),
    ],
  );
  grow(rule.tall ?? 0, 1.3, (x, z) => isBack(x, z) && !isFront(x, z), cluster(1));
  grow(
    rule.spikes ?? 0,
    1,
    (x, z) => !isFront(x, z),
    (x, y, z, turn) => ['cave-spike', x, y, z, turn, tone * 3 + (turn % 3)],
  );
  grow(rule.low ?? 0, 1.1, byEdge, cluster(2));
  grow(rule.small ?? 0, 0.6, byEdge, cluster(0));
  grow(
    rule.moss ?? 0,
    0.4,
    () => true,
    (x, y, z, turn) => ['glow-tuft', x, y, z, turn, LIGHTS.indexOf(light()) * 2 + (turn % 2)],
    true,
  );
  return rows;
}
