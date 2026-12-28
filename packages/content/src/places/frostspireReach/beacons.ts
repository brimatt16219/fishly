import type { Row } from '../../maps/rows.ts';

/**
 * A warm light at the head of each screen of the way up: whoever has just come
 * round a corner sees the next one over the snow. Round the middle of the place.
 */
const at = (y: number, ...spots: readonly (readonly [number, number])[]): Row[] =>
  spots.map(([x, z]) => ['reach-beacon', x, y, z, 45]);

export const BEACONS = {
  boot: [...at(0.5, [151, 50.4], [85.4, 60]), ...at(3.8, [98.4, 41.7])],
  shin: at(5.7, [37.8, 28.6], [-0.3, 22.4]),
  ribs: at(5.7, [-40.3, 52.2], [-52.6, 8]),
  arm: [
    ...at(5.7, [-58.7, -19.4]),
    ...at(7.5, [-85.2, -39.2]),
    ...at(9.3, [-55.2, -59.4]),
    ...at(11.1, [-82.6, -73]),
  ],
  hand: at(11.1, [-103.9, -68.2]),
} as const satisfies Readonly<Record<string, readonly Row[]>>;
