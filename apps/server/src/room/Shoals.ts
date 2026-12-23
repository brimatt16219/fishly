import type { Content } from '@fishly/content/secret';
import { rollShoal, type Shoal, shoalAt, stream, type WalkMap } from '@fishly/shared';

/** A shoal as it is now. */
export interface ShoalNow {
  /** New for every shoal, so that a page tells one from the next. */
  id: string;
  x: number;
  z: number;
}

interface Water {
  habitat: string;
  /** The shoal in it, and when it came; or when the next one comes. */
  shoal?: { id: string; is: Shoal; since: number };
  next: number;
}

/**
 * The shoals of one room, the same for everyone in it: one for each entry of
 * `ShoalRules.waters`. Each drifts until it breaks up, and after a rest
 * another comes somewhere else in that water. Times are in seconds.
 */
export class Shoals {
  private readonly content: Content;
  private readonly walk: WalkMap;
  private readonly seed: () => number;
  private readonly waters: Water[];
  private count = 0;

  constructor(content: Content, walk: WalkMap, seed: () => number) {
    this.content = content;
    this.walk = walk;
    this.seed = seed;
    this.waters = content.shoals.waters.map((habitat) => ({ habitat, next: 0 }));
  }

  /** Every shoal about at this time, after those due have gone and come. */
  at(now: number): ShoalNow[] {
    for (const water of this.waters) {
      const { shoal } = water;
      if (shoal && now - shoal.since >= shoal.is.lasts) {
        delete water.shoal;
        const { least, most } = this.content.shoals.rest;
        water.next = now + least + (most - least) * stream(this.seed(), 'rest')();
      }
      if (water.shoal || now < water.next) continue;
      const others = this.waters.flatMap(({ shoal: other }) =>
        other ? [shoalAt(other.is, now - other.since)] : [],
      );
      const is = rollShoal(this.content, this.walk, water.habitat, others, this.seed());
      if (is) this.put(water, is, now);
    }
    return this.waters.flatMap(({ shoal }) =>
      shoal ? [{ id: shoal.id, ...shoalAt(shoal.is, now - shoal.since) }] : [],
    );
  }

  /** The shoal a place lies in, by its id. */
  idAt(x: number, z: number, now: number): string | undefined {
    const { radius } = this.content.shoals;
    return this.waters.find(({ shoal }) => {
      if (!shoal) return false;
      const at = shoalAt(shoal.is, now - shoal.since);
      return Math.hypot(at.x - x, at.z - z) <= radius;
    })?.shoal?.id;
  }

  /** Whether a bobber here is in a shoal. */
  covers(x: number, z: number, now: number): boolean {
    return this.idAt(x, z, now) !== undefined;
  }

  /** A development tool: a shoal here, in place of the first. */
  bring(x: number, z: number, now: number): void {
    const [water] = this.waters;
    if (water) this.put(water, { x, z, dx: 0.05, dz: 0, lasts: 300 }, now);
  }

  private put(water: Water, is: Shoal, since: number): void {
    this.count++;
    water.shoal = { id: String(this.count), is, since };
  }
}
