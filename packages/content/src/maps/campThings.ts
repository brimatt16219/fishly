import type { Row } from './rows.ts';

/**
 * The camps on the way up Frostspire Reach (task 5.115.3). Each of the three
 * huts and the last camp had a fire already. Now each has a bunk that one may
 * wake in and a small store with what the next stretch wants. The huts are
 * written as `shin.ts` writes them, and the last camp as `hand.ts` does.
 */

export type CampId = 'camp-one' | 'camp-two' | 'camp-three' | 'camp-last';

export interface CampSpots {
  bunk: readonly [x: number, y: number, z: number, turn: number];
  /** On the ground before the bunk. */
  wakes: readonly [x: number, z: number];
  stores: readonly [x: number, y: number, z: number, turn: number];
  /** On the ground before the stores. */
  buys: readonly [x: number, z: number];
}

export const CAMP_SPOTS: Readonly<Record<CampId, CampSpots>> = {
  // On the near side of the first crevasse, before the cold begins.
  'camp-one': {
    bunk: [59.7, 5.7, 17.2, 70],
    wakes: [61.4, 17.6],
    stores: [68.2, 5.7, 13, -30],
    buys: [67.4, 14.5],
  },
  // On its pillar, with a crevasse on each side.
  'camp-two': {
    bunk: [26.8, 5.7, 17, 0],
    wakes: [26.8, 18.7],
    stores: [31.2, 5.7, 21.8, 0],
    buys: [31.2, 23.3],
  },
  'camp-three': {
    bunk: [-10.6, 5.7, 16.8, 30],
    wakes: [-9.7, 18.4],
    stores: [0.4, 5.7, 13.8, 0],
    buys: [0.4, 15.3],
  },
  // On his wrist, out of the wind.
  'camp-last': {
    bunk: [9.6, 11.1, 17, 0],
    wakes: [9.6, 18.6],
    stores: [17.6, 11.1, 16, 0],
    buys: [17.6, 17.5],
  },
};

const IDS = Object.keys(CAMP_SPOTS) as CampId[];

/** The bunk and the stores of a camp as rows of a list. The version is its place among the camps. */
export function campThings(id: CampId): Row[] {
  const { bunk, stores } = CAMP_SPOTS[id];
  const version = IDS.indexOf(id);
  return [
    ['camp-bunk', ...bunk, version],
    ['camp-stores', ...stores, version],
  ];
}

/** They stand in the way, all of them. */
export const CAMP_BLOCKING: Readonly<Record<string, number>> = { 'camp-bunk': 1, 'camp-stores': 1 };
