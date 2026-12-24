import { SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How Lashings looks at each hour: tarred wood in a low, warm light by day, as
 * if it were always a little after four; after dark the lamps of the town are
 * orange over a teal night, and what shines most lies under water. It is only
 * a look. The clock is the same as everywhere.
 */
const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  light: 0.96,
  ambient: 0.98,
  saturation: 1.06,
  tint: [1.02, 1, 0.97],
  sun: hex(0xffe2b0),
  sunShare: 0.5,
  sky: hex(0xb4ccc4),
  skyShare: 0.4,
  shafts: 0.9,
  mist: 0.05,
  mistTop: 1.4,
  mistColor: hex(0xd8d2b8),
  glow: hex(0xb8d4c4),
  glowShare: 0.45,
  lanterns: 0.15,
  houses: 0,
  bell: 0,
};
const DUSK: PlaceLook = {
  ...DAY,
  light: 0.94,
  ambient: 1.06,
  saturation: 0.98,
  tint: [0.99, 0.98, 1.03],
  sun: hex(0xffa878),
  sunShare: 0.42,
  sky: hex(0x7f7ca8),
  skyShare: 0.55,
  mist: 0.12,
  mistColor: hex(0xc89a90),
  glow: hex(0xd08c6a),
  glowShare: 0.4,
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  light: 0.86,
  ambient: 1.14,
  saturation: 1.12,
  tint: [0.97, 1.02, 1.03],
  sun: hex(0x8fb8d8),
  sunShare: 0.6,
  sky: hex(0x2f6470),
  skyShare: 0.6,
  shafts: 0.4,
  mist: 0.12,
  mistColor: hex(0x3f6f78),
  glow: hex(0x2c5f62),
  glowShare: 0.7,
  lanterns: 1,
};

const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 5, look: NIGHT },
  { hour: 6.4, look: DUSK },
  { hour: 8, look: DAY },
  { hour: 16.6, look: DAY },
  { hour: 18.4, look: DUSK },
  { hour: 19.8, look: DUSK },
  { hour: 21.2, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function lashingsLookAt(hour: number): PlaceLook {
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const out: Record<string, number | Rgb> = {};
  for (const [key, a] of Object.entries(from.look) as [keyof PlaceLook, number | Rgb][]) {
    const b = to.look[key];
    out[key] =
      typeof a === 'number' || typeof b === 'number'
        ? mix(a as number, b as number, t)
        : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  return out as unknown as PlaceLook;
}

const TOWN = SEA.places.find(({ id }) => id === 'lashings') ?? { x: 0, z: 0 };
/** Its middle in the sea. */
export const LASHINGS_AT = { x: TOWN.x, z: TOWN.z } as const;
/** The look comes in between these distances from the middle, as a boat passes the first masts. */
const FROM = 150;
const WHOLE = 96;

/** How much of the town's light there is at a spot, 0 to 1. */
export function lashingsShare(x: number, z: number): number {
  const far = Math.hypot(x - LASHINGS_AT.x, z - LASHINGS_AT.z);
  const t = Math.min(1, Math.max(0, (FROM - far) / (FROM - WHOLE)));
  return t * t * (3 - 2 * t);
}

export function lashingsPlace(
  hour: number,
  x: number,
  z: number,
): { look: PlaceLook; share: number } | undefined {
  const share = lashingsShare(x, z);
  return share > 0 ? { look: lashingsLookAt(hour), share } : undefined;
}

/** Its water: grey-green over the mud of the Dregs, and bottle green to black in the Drop. */
export const LASHINGS_WATER: PlaceWater = {
  shallow: 0x84b09a,
  mid: 0x5f9485,
  deep: 0x35696a,
  abyss: 0x1f4c58,
  foam: 0xe4eddc,
  limits: [0.5, 1.3, 2.9],
  // The wrecks keep the swell out: no lines of foam run in over the mud.
  lively: 0.42,
  black: 0x12302e,
  pools: [{ ...LASHINGS_AT, radius: 14.6 }],
};
