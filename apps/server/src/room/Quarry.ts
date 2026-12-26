import { type AreaId, QUARRY, type QuarryRules } from '@fishly/content';
import { carriedTo, dawnPassed, dryLedges, isFilling, quarryWater } from '@fishly/shared';

/**
 * The Lowering in one room, the same for everybody in it: how many fish have been landed
 * there since dawn. All else follows from that and the hour (`packages/shared/src/lowering.ts`).
 */
export class Quarry {
  private readonly rules: QuarryRules;
  private hour: number | undefined;
  /** Never more than there are fingers in it. */
  landed = 0;

  constructor(rules: QuarryRules = QUARRY) {
    this.rules = rules;
  }

  /** Looks at the clock. Says whether it is full again, which every page has to hear. */
  tick(hour: number): boolean {
    const before = this.hour ?? hour;
    this.hour = hour;
    if (!dawnPassed(this.rules, before, hour) || this.landed === 0) return false;
    this.landed = 0;
    return true;
  }

  /** So many fish came out of a water. Says whether the quarry's has gone down for it. */
  took(water: { area: AreaId; habitat: string }, count: number, hour: number): boolean {
    const { area, waters, fingers } = this.rules;
    const isIts = water.area === area && waters.some(({ habitat }) => habitat === water.habitat);
    // What it has to give back before dawn is settled once it has begun to.
    if (!isIts || isFilling(this.rules, hour) || this.landed >= fingers) return false;
    this.landed = Math.min(fingers, this.landed + count);
    return true;
  }

  /** For looking at it: so many since dawn. */
  force(landed: number): void {
    this.landed = Math.max(0, Math.min(this.rules.fingers, Math.floor(landed)));
  }

  /** The ledges that can be walked on. */
  dry(hour: number): string[] {
    return dryLedges(this.rules, this.landed, hour);
  }

  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    spot: { x: number; z: number },
    hour: number,
  ): W | undefined {
    return quarryWater(this.rules, water, spot, this.landed, hour);
  }

  /** Where somebody has to be set down whom the water has reached. */
  carries(spot: { x: number; z: number }, hour: number): { x: number; z: number } | undefined {
    return carriedTo(this.rules, spot, this.landed, hour);
  }
}
