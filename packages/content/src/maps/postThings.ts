import type { TownId } from '../postTypes.ts';
import { TOWN_IDS } from '../postTypes.ts';
import type { Row } from './rows.ts';

/**
 * Where the mailbox and the board of jobs stand in each large town, written as
 * that town's own file writes its things: round its own middle, and turned as it
 * is. `towns.ts` says the same in the sea. The two stand near each other and
 * near the landing, and away from the notice board of Lanternquay, so that
 * nobody takes the one for the other.
 */

type Spot = readonly [x: number, y: number, z: number, turn: number];
interface Pair {
  mailbox: Spot;
  board: Spot;
}

export const POST_SPOTS: Readonly<Record<TownId, Pair>> = {
  // On both sides of the door of the post office, by the lane.
  lanternquay: { mailbox: [18.4, 0.95, -14.1, 80], board: [17.9, 0.95, -19.8, 90] },
  // Between Corin's stall and the townhouse.
  'coral-steps': { mailbox: [-0.4, 2.2, 7.2, 10], board: [2.2, 2.2, 7, 0] },
  // On the quay of Mistmere, on both sides of the way up from the pier.
  'mistmere-fen': { mailbox: [30.8, 0.6, 27.4, 45], board: [29.6, 0.6, 22, 45] },
  // On the giant's chin, on both sides of the stair.
  'emberjaw-caldera': { mailbox: [4.9, 0.5, 37.9, 10], board: [-6.2, 0.5, 36.2, 10] },
  // On the shelf below the Boot.
  'frostspire-reach': { mailbox: [129.4, 0.5, 83.4, 45], board: [132, 0.5, 81.4, 45] },
  // On the right of the quay, round the corner from each other.
  lashings: { mailbox: [6.8, 0.8, 44.7, 0], board: [7, 0.8, 39.6, -45] },
  // Where the way comes in under the leaf.
  swelter: { mailbox: [-5.6, 1.05, 108.4, 10], board: [-3.4, 1.05, 104.8, -8] },
  // At the top of the stairs from the landing.
  'stormcrown-isles': { mailbox: [17.4, 1.8, 143.2, 0], board: [18.8, 1.8, 137.4, -20] },
  // On the quay of the Spire, before the wall of its step.
  'sunken-choir': { mailbox: [-9.8, 0.75, 7.2, 10], board: [0.4, 0.75, 7.2, 0] },
  // On both sides of the way in from the dock of Soundings.
  godsdeep: { mailbox: [-1.4, 0.75, 16, 10], board: [9.4, 0.75, 15, -15] },
  // On both sides of the way up from the landing, before the first tent.
  'old-daylight': { mailbox: [-3, 1, 76.2, 10], board: [4.2, 1, 77.4, -15] },
  // Down on the float, on both sides of the way up from the boats.
  'the-dangles': { mailbox: [-5.4, 1, 6.6, 20], board: [6.4, 1, 3.4, -40] },
};

/** The two things of a town as rows of its list. Each is made for it: the version is its place among the towns. */
export function postThings(town: TownId): Row[] {
  const { mailbox, board } = POST_SPOTS[town];
  const version = TOWN_IDS.indexOf(town);
  const row = (model: string, [x, y, z, turn]: Spot): Row => [model, x, y, z, turn, version];
  return [row('post-box', mailbox), row('job-board', board)];
}

/** Both stand in the way, all of them. */
export const POST_BLOCKING: Readonly<Record<string, number>> = { 'post-box': 1, 'job-board': 1 };
