import { SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How Old Daylight looks: a late gold afternoon by day, a dusk in which the light
 * goes down, and a night that is lit from the middle. Outside the line all of it is
 * cooler and barer; the grey itself is the pipeline's (`PixelPipeline.daylight`).
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  houses: 0,
  bell: 0,
  light: 1,
  ambient: 1,
  saturation: 1.02,
  tint: [1.02, 1, 0.98],
  sun: hex(0xfff0d2),
  sunShare: 0.5,
  sky: hex(0xc4ccc4),
  skyShare: 0.35,
  shafts: 0.7,
  mist: 0.08,
  mistTop: 1.7,
  mistColor: hex(0xf0e2bc),
  glow: hex(0xf0d8a0),
  glowShare: 0.4,
  lanterns: 0.25,
};
/** The light has sunk: nothing but its edge, and the dark coming in from all sides. */
const SUNK: PlaceLook = {
  ...DAY,
  light: 0.72,
  ambient: 1.05,
  saturation: 0.86,
  tint: [0.94, 0.96, 1.08],
  sun: hex(0xb89c9c),
  sky: hex(0x5a6484),
  skyShare: 0.6,
  shafts: 0,
  mist: 0.3,
  mistTop: 2,
  mistColor: hex(0x8a8494),
  glow: hex(0x806a68),
  glowShare: 0.6,
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  light: 1.65,
  ambient: 2.05,
  saturation: 1,
  tint: [1.1, 1, 0.86],
  sun: hex(0xf0c890),
  sunShare: 0.7,
  sky: hex(0x8a7850),
  skyShare: 0.6,
  shafts: 0,
  mist: 0.12,
  mistColor: hex(0x9a8458),
  glow: hex(0x8a6c38),
  glowShare: 0.7,
  lanterns: 1,
};

const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 5.4, look: NIGHT },
  { hour: 7, look: DAY },
  { hour: 17.8, look: DAY },
  { hour: 18.7, look: SUNK },
  { hour: 20.3, look: SUNK },
  { hour: 21, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];
/** Past the line. */
const OUTSIDE: Partial<PlaceLook> = {
  saturation: 0.86,
  tint: [0.95, 0.98, 1.05],
  sky: hex(0x9aa4b4),
  skyShare: 0.5,
  shafts: 0,
  mist: 0.14,
  mistColor: hex(0xb8bcc4),
};

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (t: number): number => t * t * (3 - 2 * t);

function blend(from: PlaceLook, to: Partial<PlaceLook>, t: number): PlaceLook {
  if (t <= 0) return from;
  const out: Record<string, number | Rgb> = { ...from } as unknown as Record<string, number | Rgb>;
  for (const [key, b] of Object.entries(to) as [keyof PlaceLook, number | Rgb][]) {
    const a = from[key];
    out[key] =
      typeof a === 'number' || typeof b === 'number'
        ? mix(a as number, b as number, t)
        : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  return out as unknown as PlaceLook;
}

const AT = SEA.places.find(({ id }) => id === 'old-daylight') ?? { x: 0, z: 0, radius: 130 };
const FROM = 175;
const WHOLE = 122;

/** How much of the light of Old Daylight there is at a spot, 0 to 1. */
export const daylightShare = (x: number, z: number): number =>
  smooth(clamp((FROM - Math.hypot(x - AT.x, z - AT.z)) / (FROM - WHOLE)));

/** Its look at a spot and an hour. `out` is how many metres past the line the spot lies, or below 0 within it. */
export function daylightPlace(
  hour: number,
  x: number,
  z: number,
  out: number,
): { look: PlaceLook; share: number } | undefined {
  const share = daylightShare(x, z);
  if (share <= 0) return undefined;
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  return {
    look: blend(blend(from.look, to.look, smooth(t)), OUTSIDE, smooth(clamp((out + 4) / 12))),
    share,
  };
}

/** The sea round it: cold, grey and shallow, over ash. */
export const DAYLIGHT_WATER: PlaceWater = {
  shallow: 0x9aa8a8,
  mid: 0x6c8490,
  deep: 0x486478,
  abyss: 0x2c4660,
  foam: 0xf0ede4,
  limits: [0.7, 1.7, 3.6],
  lively: 0.55,
};
