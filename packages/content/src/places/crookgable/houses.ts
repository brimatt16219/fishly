import type { Row } from '../../maps/rows.ts';
import { LEVEL } from './at.ts';
import { boxOf, type PartId } from './shape.ts';

/**
 * The houses of Crookgable that stand by themselves. No two stand in one line or face one way:
 * they were set down along the lanes by a small program, each as near to the lanes and to the
 * house before it as it went, and then written down here. A lane is three to four metres wide.
 * Each row: x, z, the turn in degrees, and which of the five houses, or of the three slim ones.
 */
type Lot = readonly [x: number, z: number, turn: number, which: number];
type Quarter = Readonly<{ houses: readonly Lot[]; slim: readonly Lot[] }>;

const QUARTERS: Readonly<Record<'lawn' | 'upper' | 'slates' | 'crown', Quarter>> = {
  lawn: {
    houses: [
      [-48.5, 13.1, 0, 2],
      [-50.4, 25.8, 4, 2],
      [-23.2, 29.6, 17, 4],
      [-22.6, 36.2, 6, 4],
      [-17.8, 41.8, -12, 0],
      [-27.3, 41.7, 3, 1],
      [-23.1, 22, -7, 2],
      [10.4, 14.3, 2, 4],
      [9.1, 19.8, 4, 2],
      [-4.1, 14.5, 11, 3],
      [-10.7, 19.6, 8, 2],
      [-22.5, 16.1, -16, 1],
      [38.8, 30.4, -1, 2],
      [35.4, 36.8, 9, 1],
      [22, 34.5, -19, 1],
      [30.2, 42.2, 21, 1],
      [18.3, 39.7, -3, 4],
      [11.4, 34.3, -2, 3],
      [3.3, 32.4, 13, 2],
      [-4.5, 32.7, 15, 1],
      [-4.8, 38.5, 1, 4],
      [9.6, 40.6, 12, 0],
      [2.9, 44.3, -4, 3],
      [15.3, 45.3, -2, 1],
      [52.9, 4.8, 0, 1],
      [59.1, 4.3, 1, 3],
      [74, -23, 18, 2],
      [78.1, -16.6, 7, 3],
      [69.5, -28.4, 7, 4],
      [53.5, -13.8, 8, 0],
      [56.8, -19.5, -22, 1],
      [57, -25.8, -1, 1],
      [57.1, -32, 11, 3],
      [57.6, 19.1, -21, 3],
      [55.2, 26.5, 3, 0],
      [57.1, 32.5, 13, 3],
      [74.2, -0.3, -12, 2],
      [81.5, -5.5, 0, 0],
      [74.3, -6.8, -3, 1],
      [70.8, 13.7, 8, 2],
      [77.9, 12, 4, 3],
      [-68, 18.4, 12, 2],
      [-66.8, 12.2, 1, 0],
      [-74.2, 9.8, 4, 4],
      [-80.4, -37.2, -7, 0],
      [-73, -39.9, -14, 1],
      [-68.8, -45, 6, 4],
      [-37, 72.9, -9, 1],
      [-42.9, 70, -14, 3],
      [-46.6, 64, 9, 1],
      [80.3, -34.9, -23, 4],
      [76.8, -41.3, -2, 0],
    ],
    slim: [
      [-47.6, 18.8, 19, 2],
      [-52.6, 19, 1, 1],
      [-4.8, 22.4, -12, 0],
      [16.3, 18.2, 26, 1],
      [-10.4, 33.5, -2, 2],
      [41.7, 25.2, 8, 0],
      [42.1, 37.7, -21, 1],
      [-12.4, 46, -6, 2],
      [17, 32, -17, 0],
      [9.3, 46.4, -5, 2],
      [35.9, 14.6, -12, 2],
      [67.9, -3.2, 15, 0],
      [69.2, 8.2, 1, 0],
      [-75, 16.9, 17, 0],
      [-59.9, 2.5, 18, 2],
      [-67.2, -39.9, -10, 0],
      [-63.6, -49.1, 2, 2],
      [-41.4, 64.3, 8, 2],
      [-36.4, 66.9, 12, 0],
    ],
  },
  upper: {
    houses: [
      [38.4, -14.9, 8, 2],
      [34.8, -9.2, -3, 1],
      [14.2, -11.6, 2, 2],
      [-44.3, -15.5, 19, 1],
      [-44.3, -7.6, -15, 4],
      [-15.9, -6.4, 3, 1],
      [-30.9, -9, 4, 4],
      [-8.9, 3.5, -13, 0],
      [-22.5, 5.3, 8, 3],
      [-31.5, 4.8, 18, 0],
      [32.7, 3.7, 22, 0],
      [22.2, 4.7, 2, 4],
    ],
    slim: [
      [-2.8, 3.6, 2, 1],
      [28.9, -13.5, -1, 2],
      [41, -50.2, 8, 1],
      [11.9, 7.3, -17, 2],
      [-21.3, -6.8, 2, 2],
      [5.7, -6.4, 11, 1],
      [-16.1, -12, 7, 2],
      [40, -8.2, -7, 2],
      [40.7, -44.2, -11, 0],
    ],
  },
  slates: {
    houses: [
      [-23.8, -29.4, 12, 1],
      [-5.3, -29.5, 5, 0],
      [-26, -34.1, 17, 4],
      [-12.5, -34, -20, 4],
      [-0.5, -20.5, -7, 2],
      [-25.9, -39.7, 5, 1],
      [-8.9, -38.5, -21, 1],
    ],
    slim: [
      [3.7, -34.8, 11, 2],
      [-33.1, -19.5, -2, 1],
      [29.5, -44.2, 4, 1],
      [28.6, -39, 14, 2],
      [25.1, -31.3, -2, 0],
      [4.1, -39.5, 12, 0],
      [29.5, -20.9, -13, 2],
    ],
  },
  crown: {
    houses: [
      [-25.1, -64.1, -13, 0],
      [-30.2, -59.7, -7, 1],
      [-25.6, -71.3, 21, 2],
      [13.8, -74.1, -22, 3],
      [18.3, -67.5, -7, 1],
      [18.9, -61.3, 15, 4],
    ],
    slim: [
      [-20.5, -74.7, 12, 2],
      [21.9, -57.1, 19, 2],
    ],
  },
};

/** Those of one part, at the height of their street. */
export const housesIn = (part: PartId): Row[] => {
  const [minX, minZ, maxX, maxZ] = boxOf(part);
  return (Object.keys(QUARTERS) as (keyof typeof QUARTERS)[]).flatMap((street) =>
    (['houses', 'slim'] as const).flatMap((kind) =>
      QUARTERS[street][kind]
        .filter(([x, z]) => x >= minX && x < maxX && z >= minZ && z < maxZ)
        .map(([x, z, turn, which]): Row => {
          const model = kind === 'slim' ? 'gable-slim' : 'gable-house';
          return [model, x, LEVEL[street], z, turn, which];
        }),
    ),
  );
};

/** Of some rows, those that no house stands on: a chimney in a street makes way for one. */
export const clearOf = (rows: readonly Row[], part: PartId): Row[] => {
  const houses = housesIn(part);
  return rows.filter(([, x, y, z]) =>
    houses.every(([, hx, hy, hz]) => hy !== y || Math.hypot(x - hx, z - hz) > 4.6),
  );
};
