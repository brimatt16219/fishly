import type { DawdlerRules } from '@fishly/content';
import {
  DawdlerRound,
  dawdlerSeconds,
  dawdlerWater,
  gapBeside,
  type Pose,
  toBoat,
  type Walking,
} from '@fishly/shared';
import type { Afloat } from './Fleet.ts';

/** How much farther than the page the room lets a player climb over from, in metres. */
const CLIMB_SLACK = 0.7;

/** One round for each set of rules: it takes a moment to measure, and never changes. */
const rounds = new WeakMap<DawdlerRules, DawdlerRound>();
function roundOf(rules: DawdlerRules): DawdlerRound {
  const round = rounds.get(rules) ?? new DawdlerRound(rules);
  rounds.set(rules, round);
  return round;
}

/**
 * The Dawdler, as the room has it. It is where the time says it is, the same
 * on every server, so there is nothing to keep. Players on it are aboard it as
 * they are aboard a boat, by its id in place of an owner's.
 */
export class Dawdler {
  readonly rules: DawdlerRules;
  private readonly round: DawdlerRound;
  private readonly now: () => number;
  /** Development tools: seconds it has been moved on by. */
  private shift = 0;

  /** `now` gives milliseconds since 1970. */
  constructor(rules: DawdlerRules, now: () => number = () => Date.now()) {
    this.rules = rules;
    this.round = roundOf(rules);
    this.now = now;
  }

  get id(): string {
    return this.rules.id;
  }

  /** Seconds into its round, which the pages are told now and then. */
  get seconds(): number {
    return (dawdlerSeconds(this.rules, this.now()) + this.shift) % this.round.seconds;
  }

  get at(): Walking {
    return this.round.at(this.seconds);
  }

  /** It as a boat that nobody sails, for whatever asks after a boat. */
  get afloat(): Afloat {
    return {
      boat: this.rules.body,
      at: this.at,
      saved: 0,
      heardAt: 0,
      movedAt: Number.NEGATIVE_INFINITY,
      letIn: false,
      emptySince: Number.POSITIVE_INFINITY,
    };
  }

  /** Development tools: walks it on to where its round comes nearest a spot. */
  bring(spot: { x: number; z: number }): void {
    const { seconds } = this.round;
    this.shift = (this.shift + this.round.nearest(spot) - this.seconds + seconds * 2) % seconds;
  }

  /** Whether somebody on a boat's deck is near enough to climb over. */
  canClimb({ boat, at }: Pick<Afloat, 'boat' | 'at'>): boolean {
    return gapBeside(this.rules, this.at, boat, at) <= this.rules.climb + CLIMB_SLACK;
  }

  /** Whether a player on it stands at its bell. */
  atBell(on: { x: number; z: number }): boolean {
    const { bell } = this.rules;
    return Math.hypot(on.x - bell.x, on.z - bell.z) <= bell.reach;
  }

  /**
   * The water at a spot where it changes that: its own two, or none on its
   * back. Its pond is out of reach of everybody who is not on it. Nothing at
   * all for a spot well away from it.
   */
  waterAt(
    x: number,
    z: number,
    isOn: boolean,
  ): { area: DawdlerRules['area']; habitat: string } | null | undefined {
    const { rules } = this;
    const lies = dawdlerWater(rules, this.at, { x, z });
    if (lies === undefined) return undefined;
    if (lies === 'back' || (lies === 'pond' && !isOn)) return null;
    return { area: rules.area, habitat: lies === 'pond' ? rules.pondWater : rules.stirredWater };
  }

  /** How far a spot on the sea is from its side, in metres: 0 under it. */
  fromSide(x: number, z: number): number {
    const spot = toBoat(this.at, x, z);
    const gaps = this.rules.girths.map(
      ([gx, gz, radius]) => Math.hypot(spot.x - gx, spot.z - gz) - radius,
    );
    return Math.max(0, Math.min(...gaps));
  }

  /** Whether a spot is on its back, where no bobber or trap can lie. */
  covers(x: number, z: number): boolean {
    return dawdlerWater(this.rules, this.at, { x, z }) === 'back';
  }

  /** A spot in the sea as a spot on it, for what is carried along with it. */
  toShell(x: number, z: number): { x: number; z: number } {
    return toBoat(this.at as Pose, x, z);
  }
}
