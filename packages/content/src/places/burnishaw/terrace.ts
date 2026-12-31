import type { Row } from '../../maps/rows.ts';
import { LEVEL } from './at.ts';
import { SHAPE } from './shape.ts';

/**
 * The wall under the terrace of Burnishaw and the railing on it: the same few pieces many times
 * over, so that a wall of lit arches costs little to draw (`tools/models/place_burnishaw.py`).
 */
const BAY = 4;
/** The edges that the camera sees from the front: only they have arches. The first corner of each. */
const SHOWN: readonly number[] = [0, 1, 2, 6, 7];
/** Where nothing goes: the heads of the two stairs, and the stop of the railway. */
const HEADS = [
  { x: -72, z: -12, halfX: 3.7, halfZ: 1 },
  { x: 44, z: -78.2, halfX: 1, halfZ: 1.8 },
  { x: 14, z: -56, halfX: 4.8, halfZ: 1 },
] as const;
/** What stands before the wall: the two stairs along it. */
const BEFORE = [
  { x: -72, z: -12, halfX: 5, halfZ: 1 },
  { x: 44, z: -69, halfX: 1, halfZ: 11 },
] as const;
const KINDS = [0, 1, 0, 2, 0] as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
const lies = (
  boxes: readonly { x: number; z: number; halfX: number; halfZ: number }[],
  x: number,
  z: number,
): boolean =>
  boxes.some((box) => Math.abs(x - box.x) < box.halfX && Math.abs(z - box.z) < box.halfZ);

const corners = SHAPE.terrace as unknown as readonly (readonly [number, number])[];
const rows: Row[] = corners.flatMap(([ax, az], n): Row[] => {
  const [bx, bz] = corners[(n + 1) % corners.length] ?? [ax, az];
  const long = Math.hypot(bx - ax, bz - az);
  // The slot of the great lift has the frame of that before it.
  if (long < 3.4) return [];
  const [ux, uz] = [(bx - ax) / long, (bz - az) / long];
  // The outline goes round with its outside on the left.
  const [ox, oz] = [-uz, ux];
  const turn = (Math.atan2(ox, oz) * 180) / Math.PI;
  const along = (every: number, draw: (x: number, z: number, i: number) => Row | undefined) => {
    const count = Math.max(1, Math.round(long / every));
    return Array.from({ length: count }, (_, i) => {
      const u = (long * (i + 0.5)) / count;
      return draw(ax + ux * u, az + uz * u, i);
    }).filter((row) => row !== undefined);
  };
  const bays = SHOWN.includes(n)
    ? along(BAY, (x, z, i) =>
        lies(BEFORE, x, z)
          ? undefined
          : ['burn-bay', round(x), LEVEL.quay, round(z), turn, KINDS[(i * 2 + n) % KINDS.length]],
      )
    : [];
  // Two metres at a time where there is a gap in it, and four elsewhere.
  const parted = HEADS.some(
    (head) =>
      Math.abs((head.x - ax) * ox + (head.z - az) * oz) < 1.5 &&
      (head.x - ax) * ux + (head.z - az) * uz > 0 &&
      (head.x - ax) * ux + (head.z - az) * uz < long,
  );
  const rail = along(parted ? BAY / 2 : BAY, (x, z) =>
    lies(HEADS, x, z)
      ? undefined
      : ['burn-railing', round(x + ox * 0.1), LEVEL.up, round(z + oz * 0.1), turn, parted ? 1 : 0],
  );
  return [...bays, ...rail];
});
export const TERRACE_ROWS: readonly Row[] = rows;
