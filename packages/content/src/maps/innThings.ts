import type { TownId } from '../postTypes.ts';
import { TOWN_IDS } from '../postTypes.ts';
import type { Row } from './rows.ts';

/**
 * Where the bed of each large town stands, who keeps it and where one wakes,
 * written as that town's own file writes its things: round its own middle, and
 * turned as it is. `inns.ts` says the same in the sea. The bed of Lanternquay is
 * indoors, in the Spare Blanket (`insides/spareBlanket.ts`), and so is that of the
 * Sunken Choir, in the Captains' Cabins (`insides/choirInsides.ts`), and that of
 * Soundings, in its after-cabin (`insides/godsdeepLater.ts`); the others are out
 * where people walk by, each under a bit of roof of its own.
 */

export interface InnSpots {
  bed: readonly [x: number, y: number, z: number, turn: number];
  keeper: readonly [x: number, y: number, z: number, turn: number];
  /** On the ground before the bed. */
  wakes: readonly [x: number, z: number];
}

/** A town whose bed is out of doors. */
export type OutdoorInn = Exclude<TownId, 'lanternquay' | 'sunken-choir' | 'godsdeep'>;

export const INN_SPOTS: Readonly<Record<OutdoorInn, InnSpots>> = {
  // On the lowest step, at the top of the stairs from the beach.
  'coral-steps': {
    bed: [-17.5, 2.2, 9.5, 0],
    keeper: [-15.1, 2.2, 10.4, -10],
    wakes: [-17.5, 11.4],
  },
  // On the western isle, over the water from the quay.
  'mistmere-fen': {
    bed: [-3.5, 0.6, 28.5, 45],
    keeper: [-1.2, 0.6, 27.7, 45],
    wakes: [-2.2, 29.8],
  },
  // On the black sand, under his chin.
  'emberjaw-caldera': {
    bed: [-7.4, 0.5, 32.2, 0],
    keeper: [-5.1, 0.5, 33.1, -15],
    wakes: [-7.4, 34.1],
  },
  // On the welt of the boot, before one of its lace holes.
  'frostspire-reach': {
    bed: [13.1, 2, 16.8, -28],
    keeper: [10.7, 2, 16.6, -5],
    wakes: [12.1, 18.7],
  },
  // On the quay, where the gangways begin.
  lashings: {
    bed: [5.7, 0.8, 33.9, 0],
    keeper: [3.8, 0.8, 34.9, 20],
    wakes: [5.7, 35.7],
  },
  // Under the middle of the leaf, by the square.
  swelter: {
    bed: [-2.5, 1.05, 83.5, 0],
    keeper: [-4.9, 1.05, 84.4, 15],
    wakes: [-2.5, 85.4],
  },
  // Between the shrine and the brink, held down at each corner.
  'stormcrown-isles': {
    bed: [-17.4, 1.8, 139.4, 0],
    keeper: [-15, 1.8, 140.5, 15],
    wakes: [-17.4, 141.7],
  },
  // Before the long tent of the survey.
  'old-daylight': {
    bed: [-6.6, 1, 57.4, 0],
    keeper: [-9.2, 1, 59.6, 25],
    wakes: [-6.6, 59.4],
  },
};

/** The bed of a town as a row of its list. The version is the town's place among the towns after Lanternquay. */
export function innThings(town: OutdoorInn): Row[] {
  const [x, y, z, turn] = INN_SPOTS[town].bed;
  return [['inn-bed', x, y, z, turn, TOWN_IDS.indexOf(town) - 1]];
}

/** It stands in the way, all of it. */
export const INN_BLOCKING: Readonly<Record<string, number>> = { 'inn-bed': 1 };
