import type { BedBoss } from '@fishly/content';
import type { Spot } from './marks.ts';

/**
 * The Bedside with the One Still on the Line in its pool: what of it belongs to the fight,
 * how he breathes, how near he is to waking, and how deep the fish lies. Page and room
 * reckon with the same; the room says only when something changes (`BedFloor`).
 */

/** His breath, which is the clock of all that is done there: in from `at` on, then out, and again. */
export interface BedBreath {
  at: number;
  in: number;
  out: number;
}

/** How everything stands. All moments are on the room's clock, and `now` is as this is sent. */
export interface BedFloor {
  now: number;
  breath: BedBreath;
  /** Pulls on the great line in this turn, how many it takes, and who has pulled in this breath. */
  pulls: number;
  needs: number;
  pulled: string[];
  /** How near he is to waking, from 0 to 1, at a moment: it goes down by itself. */
  noise: { level: number; at: number };
  /** The mark that it hangs at, by its place on the gauge. */
  mark: number;
  /** It lies beside the bed: who has a hand on the hook, and how many it takes. */
  hook?: { by: string[]; needs: number };
}

/** What only a boss at the Bedside has to say. */
export type BedEvent =
  | ({ type: 'bed' } & BedFloor)
  /** Somebody pulled in time or out of it, let a line down to where it is not, or has a hand on the hook. */
  | { type: 'pull'; by: string; what: 'pulled' | 'loud' | 'empty' | 'holds' }
  /** Everybody has pulled in one breath; or he has half woken, and it has gone down again a little. */
  | { type: 'all'; what: 'together' | 'woke' };

/** What a player there asks to do, by the button. */
export type BedWork = 'haul' | 'hook';

/** Somebody this far past an edge still counts as there, in metres. */
const SLACK = 0.4;

/** A spot of the Bedside in the sea, from its own middle. */
export const atBed = ({ arena }: BedBoss, [x, z]: readonly [number, number]): Spot => ({
  x: arena.x + x,
  z: arena.z + z,
});

/** Whether a spot belongs to the fight. Whoever stands by his chin goes on fishing. */
export function onBed({ arena }: BedBoss, { x, z }: Spot): boolean {
  const along = z - arena.z;
  return (
    Math.abs(x - arena.x) <= arena.wide + SLACK &&
    along >= arena.from - SLACK &&
    along <= arena.to + SLACK
  );
}

/** Which breath it is, how far into it he is in seconds, and whether it goes in. The first is 0. */
export function bedBreathAt(
  { at, in: draws, out }: BedBreath,
  now: number,
): { number: number; into: number; isIn: boolean } {
  const long = draws + out;
  const number = Math.floor((now - at) / long);
  const into = now - at - number * long;
  return { number, into, isIn: number >= 0 && into < draws };
}

/** How near he is to waking now. */
export const noiseAt = (
  { quiet }: BedBoss,
  { level, at }: BedFloor['noise'],
  now: number,
): number => Math.max(0, level - quiet.calms * Math.max(0, now - at));

const share = (out: number): number => (Number.isFinite(out) ? Math.min(1, Math.max(0, out)) : 0);

/** The mark that a line stops at with this share of the gauge out: each has the same share of it. */
export function bedMark({ depths }: BedBoss, out: number): number {
  const many = depths.marks.length;
  return Math.min(many - 1, Math.floor(share(out) * many));
}

/** The share of the gauge that has run down after holding for so long. */
export const bedOut = ({ depths }: BedBoss, seconds: number): number =>
  share(seconds / (depths.runs * depths.marks.length));

/** Metres of line that are out, for the gauge alone. */
export function bedMetres({ depths }: BedBoss, out: number): number {
  const { marks } = depths;
  const into = share(out) * marks.length;
  const index = Math.min(marks.length - 1, Math.floor(into));
  const from = marks[index - 1]?.metres ?? 0;
  return Math.round(from + ((marks[index]?.metres ?? 0) - from) * (into - index));
}

/** The hold on the great line that somebody stands at, or nothing. */
export function gripAt(boss: BedBoss, spot: Spot, slack = 0): number | undefined {
  const { grips, reach } = boss.haul;
  let best: number | undefined;
  let least = reach + slack;
  grips.forEach((grip, i) => {
    const { x, z } = atBed(boss, grip);
    const away = Math.hypot(x - spot.x, z - spot.z);
    if (away <= least) [best, least] = [i, away];
  });
  return best;
}

/** Whether somebody stands where a hand gets to the hook. */
export function byHook(boss: BedBoss, spot: Spot, slack = 0): boolean {
  const { x, z } = atBed(boss, boss.hook.at);
  return Math.hypot(x - spot.x, z - spot.z) <= boss.hook.reach + slack;
}
