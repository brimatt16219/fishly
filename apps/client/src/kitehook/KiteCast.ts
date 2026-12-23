import { KITE, type Weather } from '@fishly/content';
import { bandAt, fliesFrom, hangsAt, kiteSpot, stringOut, type WalkMap } from '@fishly/shared';

/** Tried to either side of the way a player faces, in degrees, until a kite would hang over the cloud. */
const TRIED = [0, 15, 30, 45, 60, 80, 100, 120, 140, 160, 180];

/** Looked at so near, in metres, and so far to either side, in radians, to tell whether a way goes straight out. */
const NEAR = 3;
const SIDE = 0.45;

/**
 * A cast that goes up on a kite, as the page plays it: whether one goes from
 * here, which way, and how high it is after so long. The room says the same by
 * the same rules (`packages/shared/src/kite.ts`).
 */
export class KiteCast {
  constructor(
    private readonly walk: WalkMap,
    private readonly weather: () => Weather,
  ) {}

  /** Whether a line from here goes up on a kite and is not thrown. */
  fliesFrom(x: number, z: number): boolean {
    return fliesFrom(KITE, x, z);
  }

  spot(x: number, z: number, facing: number): { x: number; z: number } {
    return kiteSpot(KITE, x, z, facing);
  }

  /** Whether the bait would hang over the cloud. */
  isOver(x: number, z: number, facing: number): boolean {
    const spot = this.spot(x, z, facing);
    return (
      this.walk.waterAt(spot.x, spot.z)?.habitat === KITE.habitat &&
      this.walk.castReaches(x, z, spot.x, spot.z)
    );
  }

  /**
   * The way to face for it, nearest to the way the player faces now: on a
   * phone nobody should have to turn first. Straight out from the brink if
   * there is such a way, so that the kite is seen against the cloud and not
   * the cliff. Nothing if they stand too far in.
   */
  way(x: number, z: number, facing: number): number | undefined {
    const isStraight = (way: number): boolean =>
      this.isOver(x, z, way) &&
      [-SIDE, SIDE].every((off) => {
        const near = way + off;
        const spot = { x: x + Math.sin(near) * NEAR, z: z + Math.cos(near) * NEAR };
        return this.walk.waterAt(spot.x, spot.z)?.habitat === KITE.habitat;
      });
    return this.first(facing, isStraight) ?? this.first(facing, (way) => this.isOver(x, z, way));
  }

  private first(facing: number, isGood: (way: number) => boolean): number | undefined {
    for (const degrees of TRIED) {
      for (const side of degrees === 0 || degrees === 180 ? [1] : [1, -1]) {
        const way = facing + (degrees * side * Math.PI) / 180;
        if (isGood(way)) return way;
      }
    }
    return undefined;
  }

  /** The share of the string that is out after holding for so long. */
  out(seconds: number): number {
    return stringOut(KITE, seconds, this.weather());
  }

  /** Metres over the cloud. */
  over(out: number): number {
    return hangsAt(KITE, out);
  }

  band(out: number): number {
    return bandAt(KITE, out);
  }
}
