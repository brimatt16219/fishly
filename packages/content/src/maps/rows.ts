import type { Corner, Footprints, Placement } from '../types.ts';
import type { Dye } from './dyes.ts';

/**
 * Helpers for writing where things stand on an island: rows of a list, paths
 * of paving stones, and plants and rocks scattered over an area. Everything is
 * worked out the same way every time, from a seed, so the room and every page
 * agree on where each tree stands.
 */

/** Heights of the level places on Lanternquay, in metres above the sea. */
export const SAND = 0.5;
export const LAWN = 0.95;
export const TERRACE = 1.65;
export const DECK = 0.8;
/** The top of the flat rock Pedlar's Stack is made of. */
export const ROCK = 0.6;
/** The tops of the cliffs at the two tips of the horseshoe. */
export const CLIFF = 2.35;

/** One row of a list: model, x, height, z, turn in degrees, version, size, lean in degrees, colouring. */
export type Row = readonly [
  model: string,
  x: number,
  y: number,
  z: number,
  turn?: number,
  variant?: number,
  scale?: number,
  lean?: number,
  dye?: Dye,
];

export function placements(rows: readonly Row[]): Placement[] {
  return rows.map(([model, x, y, z, turn = 0, variant = 0, scale = 1, lean = 0, dye]) => ({
    model,
    variant,
    x,
    y,
    z,
    turn: (turn * Math.PI) / 180,
    scale,
    lean: (lean * Math.PI) / 180,
    ...(dye && { dye }),
  }));
}

/** Random numbers from a seed: the same seed always gives the same numbers. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whether a spot is inside an outline. */
export function insideOutline(outline: readonly Corner[], x: number, z: number): boolean {
  let within = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i] as Corner;
    const [xj, zj] = outline[j] as Corner;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) within = !within;
  }
  return within;
}

/** Paving stones along a path, about a metre apart, each turned its own way. */
export function pathStones(path: readonly Corner[], y: number, seed: number): Placement[] {
  const random = seeded(seed);
  const rows: Row[] = [];
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1] as Corner;
    const [bx, bz] = path[i] as Corner;
    const length = Math.hypot(bx - ax, bz - az);
    const count = Math.max(1, Math.round(length / 1.05));
    for (let k = i === 1 ? 0 : 1; k <= count; k++) {
      const t = k / count;
      rows.push([
        'flagstone',
        ax + (bx - ax) * t + (random() - 0.5) * 0.3,
        y,
        az + (bz - az) * t + (random() - 0.5) * 0.3,
        Math.floor(random() * 360),
        Math.floor(random() * 3),
      ]);
    }
  }
  return placements(rows);
}

/** How to scatter one kind of thing over an area. */
export interface Scatter {
  /** Models to pick from, each with how many versions it has. */
  models: readonly (readonly [model: string, versions: number])[];
  /** Where they may stand. */
  area: readonly Corner[];
  /** Where they may not, such as cliffs or a stream. */
  avoid: readonly (readonly Corner[])[];
  /** Height they stand at. */
  y: number;
  /** How many to try to place. Fewer fit where the area is crowded. */
  count: number;
  /** Space kept clear round each, in metres, on top of its own size. */
  gap: number;
  /** Smallest and largest size, where 1 is as built. */
  sizes: readonly [number, number];
  seed: number;
}

/**
 * Scatters things over an area, keeping each clear of everything already
 * standing (`standing`), of the other scattered things and of paths.
 */
export function scatter(
  spec: Scatter,
  standing: readonly Placement[],
  footprints: Footprints,
): Placement[] {
  const random = seeded(spec.seed);
  const radiusOf = (spot: Placement): number => {
    const box = footprints[spot.model]?.[spot.variant ?? 0];
    if (!box) return 0.5;
    const [minX, minZ, maxX, maxZ] = box;
    return Math.max(-minX, maxX, -minZ, maxZ) * (spot.scale ?? 1);
  };
  const taken = standing.map((spot) => ({
    x: spot.x,
    z: spot.z,
    // Paths are walked on, so keep them open, with room to see who walks them.
    radius: spot.model === 'flagstone' ? 2 : radiusOf(spot),
  }));
  const [minX, maxX] = [
    Math.min(...spec.area.map(([x]) => x)),
    Math.max(...spec.area.map(([x]) => x)),
  ];
  const [minZ, maxZ] = [
    Math.min(...spec.area.map(([, z]) => z)),
    Math.max(...spec.area.map(([, z]) => z)),
  ];
  const out: Placement[] = [];
  // A narrow area, such as a beach, is mostly missed, so try many times.
  for (let attempt = 0; attempt < spec.count * 60 && out.length < spec.count; attempt++) {
    const x = minX + random() * (maxX - minX);
    const z = minZ + random() * (maxZ - minZ);
    const [model, versions] = spec.models[Math.floor(random() * spec.models.length)] ?? ['rock', 1];
    const [low, high] = spec.sizes;
    const spot: Placement = {
      model,
      variant: Math.floor(random() * versions),
      x,
      y: spec.y,
      z,
      turn: (Math.floor(random() * 360) * Math.PI) / 180,
      scale: low + random() * (high - low),
      lean: 0,
    };
    if (!insideOutline(spec.area, x, z)) continue;
    if (spec.avoid.some((outline) => insideOutline(outline, x, z))) continue;
    const radius = radiusOf(spot);
    const clear = taken.every(
      (other) => Math.hypot(other.x - x, other.z - z) >= other.radius + radius + spec.gap,
    );
    if (!clear) continue;
    out.push(spot);
    taken.push({ x, z, radius });
  }
  return out;
}
