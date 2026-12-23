import type { AreaId, BreathRules } from '@fishly/content';
import { breathWater, ledgesHold, type WalkMap } from '@fishly/shared';

/** The room holds the ledges this much longer than the page does, in hours: a second or so. */
const HELD_ON = 0.02;

/**
 * The Bellows in one room, by the clock of the room and nothing else
 * (`packages/shared/src/bellows.ts`), so there is nothing to keep and nothing to send.
 */
export class Bellows {
  private readonly rules: BreathRules;
  /** The map with the ledges on it. */
  private readonly dry: WalkMap;

  constructor(rules: BreathRules, walk: WalkMap) {
    this.rules = rules;
    this.dry = walk.with([rules.way]);
  }

  /** Whether the ledges can still be stood on. */
  holds(hour: number): boolean {
    return ledgesHold(this.rules, hour, HELD_ON);
  }

  /** What water a cast finds by how high the lava stands, or nothing where it would land on a dry ledge. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    { x, z }: { x: number; z: number },
    hour: number,
  ): W | undefined {
    const isHis = water.area === this.rules.area;
    if (isHis && ledgesHold(this.rules, hour) && this.dry.onWalkway(x, z)) return undefined;
    return breathWater(this.rules, water, hour);
  }
}
