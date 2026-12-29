import type { Content } from '@fishly/content/secret';
import { stream } from './random.ts';
import type { WalkMap } from './walk.ts';

/**
 * Shoals: patches of the open sea where fish bite sooner. The room keeps one
 * for each entry of `ShoalRules.waters`, the same for everyone in it, and each
 * drifts in a straight line until it breaks up. Server only.
 */
export interface Shoal {
  /** Where it began. */
  x: number;
  z: number;
  /** How it drifts, in metres a second. */
  dx: number;
  dz: number;
  /** Seconds it lasts. */
  lasts: number;
}

/** Where a shoal has got to so many seconds after it began. */
export function shoalAt(shoal: Shoal, seconds: number): { x: number; z: number } {
  return { x: shoal.x + shoal.dx * seconds, z: shoal.z + shoal.dz * seconds };
}

/** Many, since the big islands leave the channels little room. */
const TRIES = 2000;
/** So many points of its way are looked at, beside the first: small waters lie close together. */
const LOOKS = 20;

/**
 * A new shoal in one habitat of the sea, or nothing if no spot was found. All
 * the way along it keeps to that water, off the places players land and clear
 * of the edge and of `others`.
 */
export function rollShoal(
  content: Content,
  walk: WalkMap,
  habitat: string,
  others: readonly { x: number; z: number }[],
  seed: number,
): Shoal | undefined {
  const { shoals: rules, sea } = content;
  const random = stream(seed, 'shoal');
  const within = (span: { least: number; most: number }): number =>
    span.least + (span.most - span.least) * random();
  const most = sea.reach - rules.fromEdge;
  const suits = ({ x, z }: { x: number; z: number }): boolean =>
    Math.hypot(x, z) <= most &&
    walk.waterAt(x, z)?.habitat === habitat &&
    [...sea.places, ...sea.keptClear].every(
      (place) => Math.hypot(x - place.x, z - place.z) >= place.radius + rules.fromPlaces,
    );
  for (let i = 0; i < TRIES; i++) {
    const turn = random() * Math.PI * 2;
    const speed = within(rules.drift);
    const shoal: Shoal = {
      x: (random() * 2 - 1) * most,
      z: (random() * 2 - 1) * most,
      dx: Math.sin(turn) * speed,
      dz: Math.cos(turn) * speed,
      lasts: within(rules.lasts),
    };
    const clear = others.every(
      (other) => Math.hypot(shoal.x - other.x, shoal.z - other.z) >= rules.radius * 8,
    );
    if (!clear || !suits(shoal)) continue;
    const way = Array.from({ length: LOOKS }, (_, k) => (shoal.lasts * (k + 1)) / LOOKS);
    if (way.every((seconds) => suits(shoalAt(shoal, seconds)))) return shoal;
  }
  return undefined;
}
