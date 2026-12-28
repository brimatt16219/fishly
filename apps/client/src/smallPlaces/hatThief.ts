import type { WickedRules } from '@fishly/content';

/** Somewhere on the ground, in metres. */
interface Spot {
  x: number;
  z: number;
}

export interface HatThiefSees {
  /** Seconds on a clock that only goes forward. */
  now: number;
  player: Spot;
  /** Whether the player wears a hat that can be taken. */
  wearsHat: boolean;
}

/** What has just happened, and what is said of it. */
export type HatEvent = 'pinched' | 'fled' | 'caught' | 'mine' | 'dropped';

/** Seconds that he runs from one tree to another, and that he stands there before he runs again. */
export const RUNS = 1.3;
const RESTS = 0.6;

/**
 * The small one who takes hats on a wicked night of the Overnight Wood, for one player and on
 * their page alone. He has the hat of Hollis Tally at first, and runs from it to another tree
 * when somebody comes near, until he is out of breath: then it can be taken off him. A while
 * after that he takes the player's own, once in a night, or has the old one again.
 */
export class HatThief {
  /** Behind which tree he is, or runs to; the one he ran from, and since when. */
  tree: number;
  private from: number;
  private since = Number.NEGATIVE_INFINITY;
  private fled = 0;
  /** Whose hat he has. */
  has: 'theirs' | 'mine' | undefined = 'theirs';
  private lost = 0;
  private hasPinched = false;

  constructor(
    private readonly rules: WickedRules['thief'],
    private readonly trees: readonly Spot[],
    player: Spot,
  ) {
    this.tree = this.farFrom(player, -1);
    this.from = this.tree;
  }

  /** Where he is. */
  at(now: number): Spot {
    const to = this.trees[this.tree] ?? { x: 0, z: 0 };
    const from = this.trees[this.from] ?? to;
    const share = this.ran(now);
    return { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
  }

  /** How much of his way to the tree he has run, from 0 to 1. */
  ran(now: number): number {
    return Math.min(1, Math.max(0, (now - this.since) / RUNS));
  }

  /** Whether the hat can be taken off him from here. */
  canTake(now: number, player: Spot): boolean {
    return (
      this.has !== undefined &&
      this.fled >= this.rules.flees &&
      this.ran(now) === 1 &&
      this.away(player, now) <= this.rules.reach
    );
  }

  /** Takes it off him. */
  take(now: number): HatEvent {
    const was = this.has;
    this.has = undefined;
    this.lost = now;
    return was === 'mine' ? 'mine' : 'caught';
  }

  update({ now, player, wearsHat }: HatThiefSees): HatEvent | undefined {
    if (this.has === undefined) {
      if (now - this.lost < this.rules.every) return undefined;
      const takes = wearsHat && !this.hasPinched;
      this.has = takes ? 'mine' : 'theirs';
      this.fled = 0;
      this.run(player, now);
      if (!takes) return undefined;
      this.hasPinched = true;
      return 'pinched';
    }
    const isStill = now - this.since > RUNS + RESTS;
    if (!isStill || this.fled >= this.rules.flees) return undefined;
    if (this.away(player, now) > this.rules.reach) return undefined;
    this.fled++;
    this.run(player, now);
    return 'fled';
  }

  /** The night is over, or the player has gone: their own hat comes back to them. */
  ends(): HatEvent | undefined {
    const wasMine = this.has === 'mine';
    this.has = undefined;
    return wasMine ? 'dropped' : undefined;
  }

  private away(player: Spot, now: number): number {
    const { x, z } = this.at(now);
    return Math.hypot(player.x - x, player.z - z);
  }

  private run(player: Spot, now: number): void {
    this.from = this.tree;
    this.tree = this.farFrom(player, this.tree);
    this.since = now;
  }

  /** The tree farthest from the player, but not the one he is at. */
  private farFrom(player: Spot, but: number): number {
    let best = 0;
    let most = -1;
    this.trees.forEach(({ x, z }, i) => {
      const away = Math.hypot(player.x - x, player.z - z);
      if (i === but || away <= most) return;
      most = away;
      best = i;
    });
    return best;
  }
}
