import { SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How Emberjaw Caldera looks at each hour: clear and dry by day, with the dust
 * of him in the light, and after dark lit from below by what is in his throat.
 * It is only a look; the clock is the same as everywhere.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const PLAIN = { houses: 0, bell: 0 } as const;

const DAY: PlaceLook = {
  ...PLAIN,
  light: 0.96,
  ambient: 1,
  saturation: 1.04,
  tint: [1.03, 0.995, 0.96],
  sun: hex(0xffe0b4),
  sunShare: 0.35,
  sky: hex(0xdcc0a8),
  skyShare: 0.32,
  shafts: 0.8,
  mist: 0.05,
  mistTop: 1.4,
  mistColor: hex(0xd0ab93),
  glow: hex(0xc8b09a),
  glowShare: 0.35,
  lanterns: 0.2,
};
const DUSK: PlaceLook = {
  ...PLAIN,
  light: 0.82,
  ambient: 1.22,
  saturation: 0.96,
  tint: [1.02, 0.99, 0.98],
  sun: hex(0xffae78),
  sunShare: 0.25,
  sky: hex(0xb8786c),
  skyShare: 0.5,
  shafts: 0.7,
  mist: 0.12,
  mistTop: 1.6,
  mistColor: hex(0xb87860),
  glow: hex(0xb06a58),
  glowShare: 0.6,
  lanterns: 0.9,
};
const NIGHT: PlaceLook = {
  ...PLAIN,
  light: 0.85,
  ambient: 1.3,
  saturation: 1.08,
  tint: [1.06, 0.98, 0.97],
  sun: hex(0xa79ad0),
  sunShare: 0.45,
  sky: hex(0x8c5058),
  skyShare: 0.55,
  shafts: 0.5,
  mist: 0.14,
  mistTop: 1.5,
  mistColor: hex(0x7c4448),
  glow: hex(0x74403f),
  glowShare: 0.6,
  lanterns: 1,
};

/** The look at chosen hours. Hours between are blended. */
const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 4.75, look: NIGHT },
  { hour: 6, look: DUSK },
  { hour: 7.75, look: DAY },
  { hour: 17, look: DAY },
  { hour: 18.75, look: DUSK },
  { hour: 20.25, look: DUSK },
  { hour: 21.5, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function calderaLookAt(hour: number): PlaceLook {
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const out: Record<string, number | Rgb> = {};
  for (const key of Object.keys(from.look) as (keyof PlaceLook)[]) {
    const [a, b] = [from.look[key], to.look[key]];
    out[key] =
      typeof a === 'number' || typeof b === 'number'
        ? mix(a as number, b as number, t)
        : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  return out as unknown as PlaceLook;
}

const CALDERA = SEA.places.find(({ id }) => id === 'emberjaw-caldera') ?? { x: 0, z: 0 };
/** The island's middle in the sea. */
export const CALDERA_AT = { x: CALDERA.x, z: CALDERA.z } as const;
/** The look comes in between these distances from the middle, as a boat comes near. */
const FROM = 104;
const WHOLE = 62;

/** How much of the Caldera's look there is at a spot, 0 to 1. */
export function calderaShare(x: number, z: number): number {
  const far = Math.hypot(x - CALDERA_AT.x, z - CALDERA_AT.z);
  const t = Math.min(1, Math.max(0, (FROM - far) / (FROM - WHOLE)));
  return t * t * (3 - 2 * t);
}

/** The look of the place at a spot and an hour, or nothing away from it. */
export function calderaPlace(
  hour: number,
  x: number,
  z: number,
): { look: PlaceLook; share: number } | undefined {
  const share = calderaShare(x, z);
  return share > 0 ? { look: calderaLookAt(hour), share } : undefined;
}

/** The sea round him: warm and green over the black sand, and dark at once past it. */
export const CALDERA_WATER: PlaceWater = {
  shallow: 0x7fc4ae,
  mid: 0x4a9c98,
  deep: 0x2c6a78,
  abyss: 0x1b3f56,
  foam: 0xf0e6d4,
  limits: [0.45, 1.1, 2.6],
  lively: 0.8,
};
