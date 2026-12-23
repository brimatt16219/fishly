import type { AreaId, CarrierRules } from '@fishly/content';
import { gapBeside, type Pose, toBoat } from '@fishly/shared';
import type { Afloat } from './Fleet.ts';

/** How much farther than the page the room lets a player climb over from, in metres. */
const CLIMB_SLACK = 0.7;

/**
 * A place that is not always in one spot, as the room has it: the Dawdler and
 * Raftmarket. Where it is follows from the time, the same on every server, so
 * there is nothing to keep. Players on it are aboard it as they are aboard a
 * boat, by its id in place of an owner's, and go where it goes.
 */
export abstract class Carrier<Rules extends CarrierRules = CarrierRules> {
  readonly rules: Rules;

  constructor(rules: Rules) {
    this.rules = rules;
  }

  get id(): string {
    return this.rules.id;
  }

  abstract get at(): Pose;

  /**
   * The water at a spot where it changes that: its own, or none under it.
   * Nothing at all for a spot well away from it. `isOn` is for a cast by
   * somebody on it.
   */
  abstract waterAt(
    x: number,
    z: number,
    isOn: boolean,
  ): { area: AreaId; habitat: string } | null | undefined;

  /** Whether it is in the way over a spot, where no bobber or trap can lie. */
  abstract covers(x: number, z: number): boolean;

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

  /** Whether somebody on a boat's deck is near enough to climb over. */
  canClimb({ boat, at }: Pick<Afloat, 'boat' | 'at'>): boolean {
    return gapBeside(this.rules, this.at, boat, at) <= this.rules.climb + CLIMB_SLACK;
  }

  /** Whether a player on it stands at its bell. */
  atBell(on: { x: number; z: number }): boolean {
    const { bell } = this.rules;
    return Math.hypot(on.x - bell.x, on.z - bell.z) <= bell.reach;
  }

  /** How far a spot on the sea is from its side, in metres: 0 under it. */
  fromSide(x: number, z: number): number {
    const spot = this.toDeck(x, z);
    const gaps = this.rules.girths.map(
      ([gx, gz, radius]) => Math.hypot(spot.x - gx, spot.z - gz) - radius,
    );
    return Math.max(0, Math.min(...gaps));
  }

  /** A spot in the sea as a spot on it, for what is carried along with it. */
  toDeck(x: number, z: number): { x: number; z: number } {
    return toBoat(this.at, x, z);
  }
}
