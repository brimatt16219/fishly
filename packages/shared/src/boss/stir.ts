import type { Boss } from '@fishly/content';
import type { BossSecret } from '@fishly/content/secret';

/** The fullest that a meter is handed on: the next catch or two wakes it, with somebody there to see. */
export const NEARLY = 0.98;

/**
 * The meter that wakes a great boss, one for the whole server and seen by all.
 * Every catch in its waters fills it by a part of what is needed just then, by
 * how many players have lately landed a fish there. So what is filled already
 * never falls when somebody arrives. Gifts at the shrine fill a third at most.
 */
export class Stir {
  /** From 0 to 1. At 1 it wakes. */
  share = 0;
  private gifted = 0;
  private restsUntil = Number.NEGATIVE_INFINITY;
  /** When each player last landed a fish in its waters. */
  private readonly fished = new Map<string, number>();

  private readonly boss: Boss;
  private readonly secret: BossSecret;

  constructor(boss: Boss, secret: BossSecret) {
    this.boss = boss;
    this.secret = secret;
  }

  /** Somebody landed a fish in its waters. `times` is what their gear multiplies it by. */
  caught(playerId: string, now: number, times = 1): void {
    this.fished.set(playerId, now);
    const { catches, eachMore, countedSeconds } = this.secret.stir;
    let others = 0;
    for (const [id, at] of this.fished) {
      if (now - at > countedSeconds) this.fished.delete(id);
      else if (id !== playerId) others++;
    }
    this.fill(times / (catches + eachMore * others));
  }

  /** How much of the meter gifts may still fill now, from 0 to 1. */
  mayGive(now: number): number {
    if (now < this.restsUntil) return 0;
    return Math.max(0, Math.min(this.boss.stir.gifts - this.gifted, 1 - this.share));
  }

  /** How much of the meter was given, for a sea that has to remember it. */
  get given(): number {
    return this.gifted;
  }

  /** What the sea before this one had filled is added, but it never wakes by that alone. */
  add(share: number, gifted: number): void {
    this.gifted = Math.min(this.boss.stir.gifts, this.gifted + gifted);
    this.share = Math.max(this.share, Math.min(NEARLY, this.share + share));
  }

  /** Seconds until it takes gifts again, after a fight. */
  rests(now: number): number {
    return Math.max(0, this.restsUntil - now);
  }

  /** A gift at the shrine worth a share of the meter. Gives how much of it was taken. */
  give(share: number, now: number): number {
    const taken = Math.min(Math.max(0, share), this.mayGive(now));
    this.gifted += taken;
    this.fill(taken);
    return taken;
  }

  /** Starts it afresh after a fight: empty, or part full if the boss got away. */
  reset(won: boolean, now: number): void {
    this.share = won ? 0 : this.boss.stir.lost;
    this.gifted = 0;
    this.restsUntil = now + this.boss.stir.giftRestSeconds;
  }

  private fill(by: number): void {
    // A hair short of full from adding many small parts is full.
    this.share = this.share + by > 1 - 1e-6 ? 1 : this.share + by;
  }
}
