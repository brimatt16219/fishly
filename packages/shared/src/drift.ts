import type { AreaId, Corner, DriftRules } from '@fishly/content';
import { deckHeight, type Pose, toBoat } from './sail.ts';

/**
 * The Lantern Drift, a raft that goes over the sea by night with a crowd of lights: where it is at
 * an hour of a night, and what water a bobber beside it lies in. Page and room work it out by
 * these from the seconds it has been under way. Which lights are dim, and which were set down
 * tonight, the room keeps, and tells whoever is near.
 *
 * A light has one number: first those that swim there by themselves, then those that players set down.
 */

/** Metres ahead and behind that the way it faces is taken from, so that it turns slowly at a corner. */
const LOOKS = 16;

/** The hours that a night of it lasts. */
export const driftHours = ({ comes, goes }: Pick<DriftRules, 'comes' | 'goes'>): number =>
  goes + 24 - comes;

/** How much of its night has gone at an hour, from 0 to 1, or nothing by day. */
export function driftShare(
  rules: Pick<DriftRules, 'comes' | 'goes'>,
  hour: number,
): number | undefined {
  const { comes, goes } = rules;
  if (hour < comes && hour >= goes) return undefined;
  return ((hour >= comes ? hour : hour + 24) - comes) / driftHours(rules);
}

/** Its way over the sea, measured, and how long it goes along it. */
export class DriftWay {
  readonly length: number;
  /** Seconds of one night, and of all that it takes from end to end. */
  readonly night: number;
  readonly seconds: number;
  private readonly nights: number;
  private readonly corners: readonly { at: Corner; along: number }[];

  constructor(rules: Pick<DriftRules, 'way' | 'nights' | 'comes' | 'goes'>, daySeconds: number) {
    let along = 0;
    let last: Corner | undefined;
    this.corners = rules.way.map((at) => {
      if (last) along += Math.hypot(at[0] - last[0], at[1] - last[1]);
      last = at;
      return { at, along };
    });
    if (this.corners.length < 2) throw new Error('The Lantern Drift has no way');
    this.length = along;
    this.nights = rules.nights;
    this.night = (driftHours(rules) / 24) * daySeconds;
    this.seconds = this.night * rules.nights;
  }

  /** Seconds along its way, on the night of this number, with so much of that gone. A little before its end at most. */
  secondsAt(night: number, share: number): number {
    const which = ((night % this.nights) + this.nights) % this.nights;
    return (which + Math.min(0.9999, Math.max(0, share))) * this.night;
  }

  /** Seconds until the night ends that these are part of. */
  left(seconds: number): number {
    return this.night - (seconds % this.night);
  }

  at(seconds: number): Pose {
    const metres = (seconds / this.seconds) * this.length;
    const [x, z] = this.spot(metres);
    const [backX, backZ] = this.spot(metres - LOOKS);
    const [onX, onZ] = this.spot(metres + LOOKS);
    return { x, z, facing: Math.atan2(onX - backX, onZ - backZ) };
  }

  private spot(metres: number): Corner {
    const far = Math.min(this.length, Math.max(0, metres));
    const next = Math.max(
      1,
      this.corners.findIndex(({ along }) => along >= far),
    );
    const from = this.corners[next - 1];
    const to = this.corners[next];
    if (!from || !to) throw new Error('The Lantern Drift has lost its way');
    const share = (far - from.along) / Math.max(0.001, to.along - from.along);
    return [
      from.at[0] + (to.at[0] - from.at[0]) * share,
      from.at[1] + (to.at[1] - from.at[1]) * share,
    ];
  }
}

/** Where the light of a number lies about the raft. */
export const lightSpot = (
  { jellies, slots }: Pick<DriftRules, 'jellies' | 'slots'>,
  light: number,
): Corner | undefined => jellies[light] ?? slots[light - jellies.length];

/** The number that a light has which was set down in a slot, and whether a number is one of those. */
export const slotLight = ({ jellies }: Pick<DriftRules, 'jellies'>, slot: number): number =>
  jellies.length + slot;
export const isSlot = ({ jellies }: Pick<DriftRules, 'jellies'>, light: number): boolean =>
  light >= jellies.length;

/** The light that a spot about the raft lies on, the nearest of those that burn. */
export function lightUnder(
  rules: Pick<DriftRules, 'jellies' | 'slots' | 'under'>,
  { x, z }: { x: number; z: number },
  burns: (light: number) => boolean,
): number | undefined {
  let best: number | undefined;
  let least = rules.under;
  const count = rules.jellies.length + rules.slots.length;
  for (let light = 0; light < count; light++) {
    const [lx, lz] = lightSpot(rules, light) ?? [0, 0];
    const away = Math.hypot(x - lx, z - lz);
    if (away > least || !burns(light)) continue;
    best = light;
    least = away;
  }
  return best;
}

/** Whose water a spot in the sea is: none under its boards, and nothing at all for one well away from it. */
export function driftWater(
  rules: DriftRules,
  at: Pose,
  spot: { x: number; z: number },
  burns: (light: number) => boolean,
): { area: AreaId; habitat: string } | null | undefined {
  if (Math.hypot(spot.x - at.x, spot.z - at.z) > rules.waters) return undefined;
  const on = toBoat(at, spot.x, spot.z);
  if (deckHeight(rules.body, on.x, on.z) !== undefined) return null;
  const light = lightUnder(rules, on, burns);
  if (light === undefined) return { area: rules.area, habitat: rules.dark };
  return { area: rules.area, habitat: isSlot(rules, light) ? rules.set : rules.lights };
}

/** What the room tells whoever is near: the slots with a light in them, whether the player has set theirs, and which are dim for how many seconds. */
export interface DriftLights {
  set: number[];
  mine: boolean;
  dim: [light: number, seconds: number][];
}
