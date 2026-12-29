import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../hollowkeel.json' with { type: 'json' };
import { barrier, clear, line, type Outline, type Seed, sown } from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { SPOTS } from './at.ts';

/** How the parts of Hollowkeel are written: its outlines, and what grows on its moor and lies on its sand. */

export { barrier, clear, line, type Outline, type Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;

export const boxOf = (part: PartId): PlacePart['box'] =>
  shape.boxes[part] as unknown as PlacePart['box'];
const outlines = (part: PartId, kind: 'sand' | 'lawn'): [string, Outline][] =>
  Object.entries(shape.parts[part][kind] as Record<string, number[][]>).map(([name, corners]) => [
    `${part}-${name}`,
    line(corners),
  ]);
/** All of its land: the lawn lies on the sand, and has an outline of its own for whoever paints a map. */
export const landOf = (part: PartId): PlacePart['land'] =>
  Object.fromEntries([...outlines(part, 'sand'), ...outlines(part, 'lawn')]);

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (
  spot: keyof typeof SPOTS,
  rows: readonly Row[],
  y?: (y: number) => number,
): Row[] =>
  rows.map(
    ([model, x, at, z, ...rest]): Row => [
      model,
      Math.round((x + SPOTS[spot].x) * 100) / 100,
      y ? y(at) : at,
      Math.round((z + SPOTS[spot].z) * 100) / 100,
      ...rest,
    ],
  );

const WAYS: readonly Outline[] = Object.values(shape.ways).map(line);
const HILL = line(shape.hill);
/** The ship, both halves of her, with a step's room round her. */
const SHIP: Outline = [
  [-48, -21],
  [58, -21],
  [58, -3],
  [-48, -3],
];
const PUDDLE = line(shape.puddle);

const MOOR: readonly Seed[] = [
  { model: 'keel-thorn', variant: 0, room: 1.9, often: 2 },
  { model: 'keel-thorn', variant: 1, room: 2.3, often: 1 },
  { model: 'keel-thorn', variant: 2, room: 1.6, often: 2 },
  { model: 'keel-moor-grass', variant: 0, room: 0.6, often: 6 },
  { model: 'keel-moor-grass', variant: 1, room: 0.7, often: 6 },
  { model: 'keel-moor-grass', variant: 2, room: 0.6, often: 5 },
  { model: 'keel-moor-grass', variant: 3, room: 0.6, often: 5 },
  { model: 'rock', variant: 1, room: 0.9, often: 1 },
  { model: 'boulder', variant: 0, room: 1.7, often: 1, dye: 'stone' },
];
const SAND: readonly Seed[] = [
  { model: 'keel-bones', variant: 1, room: 0.7, often: 2 },
  { model: 'keel-bones', variant: 2, room: 0.7, often: 2 },
  { model: 'keel-bones', variant: 0, room: 2, often: 1 },
  { model: 'driftwood', variant: 0, room: 1.7, often: 2 },
  { model: 'driftwood', variant: 1, room: 1.3, often: 2 },
  { model: 'shells', variant: 0, room: 0.6, often: 3 },
  { model: 'shells', variant: 1, room: 0.6, often: 3 },
  { model: 'rock', variant: 0, room: 0.9, often: 2 },
  { model: 'rock', variant: 3, room: 0.9, often: 2 },
  { model: 'keel-moor-grass', variant: 2, room: 0.6, often: 3 },
];

/** What grows and lies about in a part, clear of its ways and of what stands there. */
export function grown(
  part: PartId,
  standing: readonly Row[],
  { moor = 0, sand = 0, seed = 5133, avoid = [] as readonly Outline[] },
): Row[] {
  const y = shape.levels;
  const lawns = outlines(part, 'lawn').map(([, corners]) => corners);
  const bare = [...avoid, SHIP, HILL, PUDDLE];
  const rows: Row[] = [];
  for (const area of lawns) {
    rows.push(
      ...sown(
        { area, y: y.lawn, count: moor, seed, seeds: MOOR, ways: WAYS, half: 1.7, avoid: bare },
        [...standing, ...rows],
      ),
    );
  }
  for (const [, area] of outlines(part, 'sand')) {
    rows.push(
      ...sown(
        {
          area,
          y: y.sand,
          count: sand,
          seed: seed + 1,
          seeds: SAND,
          ways: WAYS,
          half: 1.4,
          avoid: [...bare, ...lawns],
        },
        [...standing, ...rows],
      ),
    );
  }
  return rows;
}

/** A wall along some corners, for whatever is not to be walked through. */
export const wall = (...corners: Corner[]): Corner[][] => barrier(corners);
