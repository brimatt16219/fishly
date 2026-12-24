import type { RodStats } from '@fishly/content';
import {
  type FightTrace,
  isFlagged,
  nothingYet,
  type Sign,
  type Standing,
  sawBite,
  sawCast,
  sawFight,
  sawStrike,
  signsOf,
  standingAfter,
  type WatchNumbers,
} from './signs.ts';

/** Fights kept of a flagged player for the person who judges them, and the days one is kept. */
export const FIGHTS_KEPT = 10;
export const FIGHT_DAYS = 30;
const DAY = 24 * 60 * 60_000;
const HOUR = 60 * 60_000;

/** One reel fight, with all it takes to play it again. */
export interface KeptFight {
  /** Milliseconds since 1970. */
  at: number;
  fishId: string;
  /** The seed and the rod its path is made from again. */
  seed: number;
  rod: RodStats;
  /** Steps at which the input changed. */
  toggles: number[];
  /** Milliseconds from the bite to the press that hooked it. */
  strike: number;
  landed: boolean;
}

/** What is saved of the watch over one player. */
export interface WatchRecord {
  numbers: WatchNumbers | undefined;
  standing: Standing;
  /** The signs of the last flag, and the numbers as they stood then. */
  signs: Sign[];
  found: WatchNumbers | undefined;
  fights: KeptFight[];
}

/** What a player's fishing tells the watch. The fishing itself never asks it anything. */
export interface WatchSight {
  /** `pause`: milliseconds since the last line came in. */
  cast(power: number, pause?: number): void;
  /** Milliseconds from the bite sent to the press received. */
  strike(after: number): void;
  /** A bite, whether it told of a rare fish, and whether the player took it. */
  bite(rare: boolean, taken: boolean): void;
  fight(trace: FightTrace, kept: Omit<KeptFight, 'at'>): void;
}

/**
 * The watch over one seat (task 3.19): it adds up how the player fishes and
 * now and then takes stock. It never tells the player anything, never stops
 * them fishing, and bans nobody.
 */
export class Watch implements WatchSight {
  private readonly now: () => number;
  private numbers: WatchNumbers;
  private signs: Sign[];
  private found: WatchNumbers | undefined;
  private fights: KeptFight[];
  private stockAt: number;
  standing: Standing;

  constructor(saved?: WatchRecord, now: () => number = Date.now) {
    this.now = now;
    this.numbers = saved?.numbers ?? nothingYet(now());
    this.standing = saved?.standing ?? { state: 'none', since: now() };
    this.signs = saved?.signs ?? [];
    this.found = saved?.found;
    this.fights = saved?.fights ?? [];
    this.stockAt = now();
  }

  cast(power: number, pause?: number): void {
    this.numbers = sawCast(this.numbers, this.now(), power, pause);
  }

  strike(after: number): void {
    this.numbers = sawStrike(this.numbers, this.now(), after);
  }

  bite(rare: boolean, taken: boolean): void {
    this.numbers = sawBite(this.numbers, rare, taken);
  }

  fight(trace: FightTrace, kept: Omit<KeptFight, 'at'>): void {
    this.numbers = sawFight(this.numbers, this.now(), trace);
    this.fights = [...this.fights, { ...kept, at: this.now() }].slice(-FIGHTS_KEPT);
  }

  /** Trading and the boards are paused. Only a switch the owner turns on makes that matter. */
  get limited(): boolean {
    const { state, until } = this.standing;
    return state === 'limited' && (until === undefined || this.now() < until);
  }

  /** Whether an hour has passed since stock was last taken. */
  get due(): boolean {
    return this.now() - this.stockAt >= HOUR;
  }

  /** Asked when the seat closes, and once an hour: where the player stands now, for the database. */
  takeStock(): WatchRecord {
    const now = this.now();
    this.stockAt = now;
    const signs = signsOf(this.numbers, now);
    const flagged = isFlagged(signs);
    const next = standingAfter(this.standing, flagged, now);
    // Nothing before and nothing now: it is the same nothing.
    if (next.state !== 'none' || this.standing.state !== 'none') this.standing = next;
    const { state } = this.standing;
    if (flagged) {
      // After a person's word the watch is silent, but it begins again all the same.
      if (state !== 'cleared') {
        this.signs = signs;
        this.found = this.numbers;
      }
      this.numbers = nothingYet(now);
    }
    if (state === 'none' || state === 'cleared') {
      this.signs = [];
      this.found = undefined;
    }
    return {
      numbers: this.numbers,
      standing: this.standing,
      signs: this.signs,
      found: this.found,
      fights: state === 'watched' || state === 'limited' ? recentFights(this.fights, now) : [],
    };
  }

  /** A person has decided, or another server knows better: that stands. */
  told(standing: Standing): void {
    this.standing = standing;
    if (standing.state !== 'none' && standing.state !== 'cleared') return;
    this.signs = [];
    this.found = undefined;
    this.fights = [];
    this.numbers = nothingYet(this.now());
  }
}

const recentFights = (fights: readonly KeptFight[], now: number): KeptFight[] =>
  fights.filter(({ at }) => now - at < FIGHT_DAYS * DAY);
