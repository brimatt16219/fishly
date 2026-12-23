import type { AreaId, CrustRules } from '@fishly/content';
import { crackAt, crustWater, isWarm } from '@fishly/shared';

/** Hours the room allows a page whose clock is a moment behind or ahead of its own: a second or so. */
const SLACK = 0.02;

/**
 * Slagwater Cut in one room. The crust and the drips go by the clock of the room
 * (`packages/shared/src/slagwater.ts`); what is kept here is only whose line lies
 * in the field, for the moment that a crack shuts on it.
 */
export class Slagwater {
  private readonly rules: CrustRules;
  /** The bobbers that wait in one of its cracks, by player. */
  private readonly lines = new Map<string, { x: number; z: number }>();

  constructor(rules: CrustRules) {
    this.rules = rules;
  }

  /** What water a cast finds. Where the crust is shut, `shut` says so in words. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    spot: { x: number; z: number },
    hour: number,
  ): W & { shut?: string } {
    const found = crustWater(this.rules, water, spot, hour, SLACK);
    return found.covered ? { ...found, shut: this.rules.covered } : found;
  }

  /** What the wait for a bite is multiplied by at a spot in the sea, where slag has just dripped in. */
  wait(x: number, z: number, hour: number): number | undefined {
    return isWarm(this.rules, x, z, hour) ? this.rules.drips.wait : undefined;
  }

  /** A line was thrown. Only those in one of the cracks matter. */
  thrown(id: string, x: number, z: number): void {
    if (crackAt(this.rules, x, z)) this.lines.set(id, { x, z });
    else this.lines.delete(id);
  }

  /** It is in again, or there is a fish on it, for which the crack stays open. */
  done(id: string): void {
    this.lines.delete(id);
  }

  /** Everybody over whose line the crust has shut since. */
  shutOver(hour: number): string[] {
    const { area, habitat } = this.rules;
    return [...this.lines]
      .filter(([, spot]) => crustWater(this.rules, { area, habitat }, spot, hour, SLACK).covered)
      .map(([id]) => id);
  }
}
