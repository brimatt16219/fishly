import type { Boat } from '@fishly/content';
import { type Pose, toSea } from '@fishly/shared';
import { waveHeight } from '../water/waves';

/** How a boat lies on the waves: how high, and how far it tips, in metres and radians. */
export interface Swell {
  lift: number;
  /** Bow down is above 0. */
  pitch: number;
  /** Its +x side up is above 0. */
  roll: number;
}

/** How far out from a boat's middle the sea is felt, as a share of its length and beam. */
const FELT = 0.38;
/** The share of the slope of the sea a boat follows, so it rocks without lurching. */
const FOLLOWS = 0.7;

/**
 * How a boat rides the drawn waves: the sea is felt under its bow, stern and
 * both sides, so a long hull lies steadier than a short one. Only a picture:
 * the rules of sailing know nothing of waves.
 */
export function rideSwell(boat: Boat, at: Pose, seconds: number): Swell {
  const long = boat.length * FELT;
  const wide = boat.beam * FELT;
  const height = (x: number, z: number): number => {
    const spot = toSea(at, x, z);
    return waveHeight(spot.x, spot.z, seconds);
  };
  const bow = height(0, long);
  const stern = height(0, -long);
  const left = height(wide, 0);
  const right = height(-wide, 0);
  return {
    lift: (bow + stern + left + right) / 4,
    pitch: -Math.atan2(bow - stern, long * 2) * FOLLOWS,
    roll: Math.atan2(left - right, wide * 2) * FOLLOWS,
  };
}
