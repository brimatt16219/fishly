import type { PoolStrength, TowWay } from '@fishly/content';
import type { Pose } from '../sail.ts';
import type { TowEnd, TowHandView, TowLine, TowMark, TowStretch } from './towFight.ts';
import type { PoolStretch } from './whirl.ts';

/** What a page may start with its clock's `tow` or `whirlpool`, in development only. */
export interface TowChoice {
  tow?: true | TowWay | false;
  whirlpool?: PoolStrength | false;
  /** Rides along on a boat that steers itself, instead of steering one. */
  guest?: true;
  /** How many boats at the tow, from 1 to 3 with the player's own. */
  boats?: number;
  /** Any boat of the game, by its id, lent for the test. */
  boat?: string;
  /** With a diving suit on, for the whirlpool. */
  suit?: true;
}

/** Page to room. Every `t` is the page's guess at the room's clock, in seconds. */
export type PlaytestRequest =
  /** The hand on the line, the wheel pushed back, and seconds since anybody touched anything. */
  | { type: 'hand'; t: number; held: boolean; backs: number; idle: number }
  | { type: 'throw' }
  | { type: 'letGo' }
  /** A guest leaves before a whirlpool takes the boat. */
  | { type: 'jump' };

/** Room to page. Every one says what the room's clock is as it is sent. */
export type PlaytestMessage = { now: number } & (
  | {
      type: 'tow';
      way: TowWay;
      boat: string;
      stretches: readonly TowStretch[];
      marks: readonly TowMark[];
    }
  | { type: 'way'; stretches: readonly TowStretch[] }
  | { type: 'marks'; marks: readonly TowMark[] }
  | { type: 'lines'; at: number; strength: number; lines: TowLine[]; hands: TowHandView[] }
  | { type: 'told'; what: 'hooked' | 'parted' | 'off' | 'struck'; boat: string; hand?: string }
  | { type: 'ended'; how: TowEnd; seconds: number }
  | {
      type: 'pool';
      strength: PoolStrength;
      boat: string;
      suit: boolean;
      stretches: readonly PoolStretch[];
    }
  | { type: 'drifts'; stretches: readonly PoolStretch[] }
  /** The boats it does not take hold of. */
  | { type: 'free'; boats: readonly string[] }
  /**
   * A boat is past the black ring: it goes down from here, as `from` says from
   * the middle, and what comes of it is settled.
   */
  | { type: 'taken'; boat: string; at: number; from: Pose }
  /** They are out again, at anchor where they began. */
  | { type: 'out' }
  | { type: 'over' }
);

/** A request from a page, or nothing if it is not one. */
export function readPlaytestRequest(value: unknown): PlaytestRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, t, held, backs, idle } = value as Record<string, unknown>;
  if (type === 'throw' || type === 'letGo' || type === 'jump') return { type };
  if (type !== 'hand' || typeof held !== 'boolean') return undefined;
  if (![t, backs, idle].every((n) => typeof n === 'number' && Number.isFinite(n))) return undefined;
  return { type, t: t as number, held, backs: backs as number, idle: idle as number };
}

/**
 * The room's clock as a page knows it: the least of what every message has
 * taken to come. A little behind the room's own by as long as word takes at
 * its quickest, which is why the room judges late.
 */
export class RoomClock {
  private off: number | undefined;

  hear(now: number, page: number): void {
    const off = page - now;
    // Two clocks drift apart by a hair; a slower minute is let in slowly.
    this.off = this.off === undefined ? off : Math.min(this.off + 0.0002, off);
  }

  at(page: number): number {
    return page - (this.off ?? 0);
  }

  get isSet(): boolean {
    return this.off !== undefined;
  }
}

/** Something the page works out ahead of the room, and puts right as the room's word on it comes. */
export class Foreseen {
  value = 0;
  private log: { t: number; value: number }[] = [];

  reset(value: number): void {
    this.value = value;
    this.log = [];
  }

  keep(t: number): void {
    this.log.push({ t, value: this.value });
    if (this.log.length > 120) this.log.shift();
  }

  /** What it was thought to be at a moment. */
  valueAt(t: number): number | undefined {
    return this.log.find((entry) => entry.t >= t)?.value;
  }

  /** The room has it at `value` at `t`. */
  put(t: number, value: number): void {
    const then = this.log.find((entry) => entry.t >= t);
    if (!then) {
      this.value = value;
      return;
    }
    const off = value - then.value;
    // A great difference is news, a small one only the two clocks.
    const share = Math.abs(off) > 0.5 ? 1 : 0.4;
    this.value += off * share;
    for (const entry of this.log) entry.value += off * share;
  }
}
