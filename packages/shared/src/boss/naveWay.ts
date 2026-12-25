import type { NaveBoss, Song } from '@fishly/content';
import type { HeldWater } from '../choir.ts';
import type { Mark, Spot } from './marks.ts';

/**
 * The hall of the Nave that Clamorne has taken: where it is, how high the water stands in
 * it, and what sound does not reach. Page and room reckon with the same; the room says
 * only when something changes (`NaveFloor`).
 */

/** The side of the Nave it is on: 1 is the east, and -1 the west. */
export type NaveSide = 1 | -1;

/** The water of its hall, on its way from one height to another: 0 is dry, and 1 full. */
export interface NaveWater {
  from: number;
  to: number;
  at: number;
  takes: number;
}

/** It goes from one spot to another, from this moment on. */
export interface NaveWalk {
  from: Spot;
  to: Spot;
  at: number;
  speed: number;
}

export interface NaveRope {
  /** Who has hold of it, or the pier that it is tied to. With neither it drags. */
  by?: string;
  pier?: number;
}

/** How everything stands. All moments are on the room's clock, and `now` is as this is sent. */
export interface NaveFloor {
  now: number;
  side: NaveSide;
  /** Since when it has the water of the Nave in its hand, and when it let go of it. */
  holds: { at: number; ends?: number };
  water: NaveWater;
  walk: NaveWalk;
  ropes: NaveRope[];
  /** How many ropes have to be tied. */
  needs: number;
  /** The voices that sound under the bell, from 0 for the one of one stroke, and until when. */
  voices?: { called: number[]; answered: number[]; until: number };
  /** It has nothing on: who holds the new bell low for it, and whether it is under it. */
  bare?: { by?: string; under?: true };
}

/** What only a boss in the Nave has to say. */
export type NaveEvent =
  | ({ type: 'nave' } & NaveFloor)
  /** Somebody has tied a rope, answered a voice rightly or not, or put the new bell over it. */
  | { type: 'did'; by: string; what: 'tied' | 'answered' | 'wrong' | 'housed' };

/** What a player there asks to do, by the button: a rope or the bell's rope, or an answer. */
export type NaveWork = 'rope' | 'answer' | 'hold';

/** Seconds until it has all of the water in its hand, and until the song has it back. */
const TAKES_HOLD = 7;
const LETS_GO = 14;

/** What it does to the water of the Nave now. Without a fight nothing, and the song has it. */
export function naveHeld(
  { arena }: NaveBoss,
  { side, holds, water }: Pick<NaveFloor, 'side' | 'holds' | 'water'>,
  now: number,
): HeldWater | undefined {
  const { at, ends } = holds;
  const weight =
    Math.min(1, Math.max(0, (now - at) / TAKES_HOLD)) *
    (ends === undefined ? 1 : Math.max(0, 1 - (now - ends) / LETS_GO));
  if (weight <= 0) return undefined;
  // The voices of the high song have the east.
  return { room: arena.room, full: side === 1 ? 'low' : 'high', deep: depthOf(water, now), weight };
}

/** The side that lies dry, by the song that is sung: that is the one it takes. */
export const drySide = (song: Song): NaveSide => (song === 'low' ? 1 : -1);

export function depthOf({ from, to, at, takes }: NaveWater, now: number): number {
  const t = takes > 0 ? Math.min(1, Math.max(0, (now - at) / takes)) : 1;
  return from + (to - from) * t;
}

export function walkedTo({ from, to, at, speed }: NaveWalk, now: number): Spot {
  const far = Math.hypot(to.x - from.x, to.z - from.z);
  const share = far > 0 ? Math.min(1, Math.max(0, ((now - at) * speed) / far)) : 1;
  return { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
}

/** Whether it has got to where it was going. */
export const hasArrived = ({ from, to, at, speed }: NaveWalk, now: number): boolean =>
  (now - at) * speed >= Math.hypot(to.x - from.x, to.z - from.z);

/** A spot of its hall in the sea, from `[out, along]`. */
export const inHall = (
  { arena }: NaveBoss,
  side: NaveSide,
  [out, along]: readonly [number, number],
): Spot => ({ x: arena.x + out * side, z: arena.z + along });

/** A spot of the sea as the hall sees it: how far out from the middle of the aisle, and along. */
export const fromAisle = (
  { arena }: NaveBoss,
  side: NaveSide,
  { x, z }: Spot,
): { out: number; along: number } => ({ out: (x - arena.x) * side, along: z - arena.z });

/** Somebody this far past an edge still counts as there, in metres. */
const SLACK = 0.4;

/** Whether a spot is in the Nave at all. */
export function inNave({ arena }: NaveBoss, { x, z }: Spot): boolean {
  return Math.abs(x - arena.x) <= arena.wide + SLACK && Math.abs(z - arena.z) <= arena.deep + SLACK;
}

/**
 * Whether a spot belongs to a fight on this side: its hall, the bank beyond it and the
 * nearer half of the aisle. While it sits on the aisle itself that is all of the aisle.
 */
export function inItsHall(boss: NaveBoss, side: NaveSide, spot: Spot, onAisle = false): boolean {
  const { from, aisle, wide } = boss.arena;
  const { out } = fromAisle(boss, side, spot);
  return inNave(boss, spot) && out >= (onAisle ? -aisle - SLACK : from) && out <= wide + SLACK;
}

/** Whether a spot is on the floor of the hall, down the steps, where the water comes. */
export function onNaveFloor(boss: NaveBoss, side: NaveSide, spot: Spot): boolean {
  const { out } = fromAisle(boss, side, spot);
  return inNave(boss, spot) && out > boss.arena.aisle + 0.25 && out < boss.arena.bank - 0.25;
}

/** The nearest firm ground for somebody whom the water lifts: straight across, on either bank. */
export function bankOf(boss: NaveBoss, side: NaveSide, spot: Spot): Spot {
  const { aisle, bank, deep } = boss.arena;
  const { out, along } = fromAisle(boss, side, spot);
  // Between the edge and the singers that stand along it, clear of the lamps.
  const to = out < (aisle + bank) / 2 ? aisle - 2.6 : bank + 1.4;
  const most = deep - 3.4;
  return inHall(boss, side, [to, Math.max(-most, Math.min(most, along))]);
}

/** The pier behind which somebody stands who does not hear a ring that goes out from a spot, or nothing. */
export function quietAt(
  boss: NaveBoss,
  side: NaveSide,
  from: Spot,
  spot: Spot,
  slack = 0,
): number | undefined {
  const { wide, long } = boss.toll.quiet;
  const found = boss.arena.piers.findIndex((one) => {
    const pier = inHall(boss, side, one);
    const far = Math.hypot(pier.x - from.x, pier.z - from.z);
    if (far < 0.1) return false;
    const [ux, uz] = [(pier.x - from.x) / far, (pier.z - from.z) / far];
    const [dx, dz] = [spot.x - pier.x, spot.z - pier.z];
    const behind = dx * ux + dz * uz;
    const aside = Math.abs(dx * uz - dz * ux);
    return behind > -slack && behind <= long + slack && aside <= wide + slack;
  });
  return found < 0 ? undefined : found;
}

/** Whether a ring that has got to somebody on the floor strikes them. */
export function hearsToll(boss: NaveBoss, side: NaveSide, mark: Mark, spot: Spot): boolean {
  return (
    onNaveFloor(boss, side, spot) &&
    Math.hypot(spot.x - mark.x, spot.z - mark.z) <= mark.size &&
    quietAt(boss, side, mark, spot, 0.15) === undefined
  );
}

/** Where the end of a rope lies while it drags. */
export const ropeEnd = (boss: NaveBoss, body: Spot, rope: number): Spot => {
  const [x, z] = boss.ropes.ends[rope] ?? [0, 0];
  return { x: body.x + x, z: body.z + z };
};

/** The stand of a voice: these go by the Nave, and not by its side. */
export const staveAt = ({ arena, voices }: NaveBoss, voice: number): Spot => {
  const [x, z] = voices.staves[voice] ?? [0, 0];
  return { x: arena.x + x, z: arena.z + z };
};
