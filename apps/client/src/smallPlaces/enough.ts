import {
  type ActId,
  ENOUGH,
  FISH,
  type GoldCorner,
  INSIDE_ROOMS,
  type RarityId,
} from '@fishly/content';
import { type BagFish, mayLay, weighsPlain } from '@fishly/shared';

/** What the page works out about Enough, apart from drawing it (`EnoughShow.ts`). */

type Spot = { x: number; z: number };
const { haze, scales, corners, words } = ENOUGH;

/** The middle of its room, past the edge of the sea. */
export const ENOUGH_MIDDLE: Spot = INSIDE_ROOMS.find(({ room }) => room.id === ENOUGH.room)
  ?.sea ?? { x: 0, z: 0 };
export const SCALES_AT: Spot = { x: ENOUGH_MIDDLE.x + scales.x, z: ENOUGH_MIDDLE.z + scales.z };

export const isOnEnough = ({ x, z }: Spot): boolean =>
  Math.hypot(x - ENOUGH_MIDDLE.x, z - ENOUGH_MIDDLE.z) < 60;

export interface OnThePan {
  id: string;
  name: string;
  /** Gold: the pan goes up, and the fish is handed back. */
  gilt: boolean;
}

/** The commonest first, so that nobody lays down more than they need to. */
const PLAINNESS: readonly RarityId[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

/** The fish of a bag that goes on the scales: the commonest that weighs anything, or else one of gold. */
export function forTheScales(fish: readonly BagFish[]): OnThePan | undefined {
  const kinds = [...fish].reverse().flatMap((one) => {
    const kind = FISH.find(({ id }) => id === one.fishId);
    return kind && mayLay(one) ? [{ one, kind }] : [];
  });
  const plain = kinds
    .filter(({ kind }) => weighsPlain(ENOUGH, kind) > 0)
    .sort((a, b) => PLAINNESS.indexOf(a.kind.rarity) - PLAINNESS.indexOf(b.kind.rarity))[0];
  const found = plain ?? kinds.find(({ kind }) => scales.gilt.includes(kind.id));
  return found && { id: found.one.id, name: found.kind.name, gilt: !plain };
}

/** What is said as a corner is found: with the first what it is, and with the last what to do. */
export function cornerWords(corner: string, have: readonly string[]): string {
  const found = corners.find(({ id }) => id === corner)?.found ?? '';
  if (corners.every(({ id }) => have.includes(id))) return `${found} ${words.whole}`;
  return have.length <= 1
    ? `${found} ${words.first}`
    : `${found} That makes ${have.length} of ${corners.length}.`;
}

/** The corners that are missing still, in their order on the table. */
export const missingCorners = (have: readonly string[]): readonly GoldCorner[] =>
  corners.filter(({ id }) => !have.includes(id));

/** Where a quest that asks for something on the scales leads. */
export const weighSpot = (act: ActId): (Spot & { reach: number }) | undefined =>
  act === 'weigh' ? { ...SCALES_AT, reach: scales.reach } : undefined;

/**
 * Where to lead somebody whose quest goes on across the haze: into it from outside, and nowhere
 * from within, since any way out will do. Nothing to change if both are on one side of it.
 */
export function acrossHaze(
  from: Spot,
  to: Spot,
): (Spot & { reach: number }) | 'nowhere' | undefined {
  if (isOnEnough(from) === isOnEnough(to)) return undefined;
  return isOnEnough(from) ? 'nowhere' : { x: haze.x, z: haze.z, reach: haze.enters };
}

export interface Crab extends Spot {
  /** Which way it looks, in radians: across the way it goes. */
  facing: number;
  /** Which of its two pictures. */
  step: 0 | 1;
}

/** Where each gold crab goes to and fro, sideways: its middle, how far to either side, and its pace. */
const RUNS = [
  { x: 3.4, z: 8.4, wide: 1.8, pace: 0.5, turn: 0.2 },
  { x: -7.4, z: 6, wide: 1.4, pace: 0.4, turn: 0.7 },
  { x: 14.2, z: -1, wide: 1.4, pace: 0.6, turn: 1.7 },
  { x: -4.2, z: -16.2, wide: 2, pace: 0.45, turn: 0.1 },
] as const;
const PIXEL = 1 / 16;
const inPixels = (value: number): number => Math.round(value / PIXEL) * PIXEL;

/** Where the crabs are, round the middle of the island: in whole pixels, and standing still at each end. */
export function crabsAt(seconds: number): Crab[] {
  return RUNS.map(({ x, z, wide, pace, turn }, i) => {
    const round = (seconds * pace) / wide + i * 1.3;
    const along = Math.max(-1, Math.min(1, 1.5 * (Math.abs((round % 4) - 2) - 1)));
    const isMoving = Math.abs(along) < 1;
    return {
      x: inPixels(x + Math.cos(turn) * along * wide),
      z: inPixels(z - Math.sin(turn) * along * wide),
      facing: turn,
      step: isMoving && Math.floor(seconds * 5 + i) % 2 === 1 ? 1 : 0,
    };
  });
}
