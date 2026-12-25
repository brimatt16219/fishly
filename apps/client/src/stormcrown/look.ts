import { SEA, STORM } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How the Stormcrown Isles look at each hour. A cloud goes round over all of them:
 * slate under it, foam, wet copper, and every lamp lit at noon. In its middle, over
 * the Eye, there is none, and it is a fine day or a fine night. It is only a look.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  houses: 0,
  bell: 0,
  // The weather itself takes a good third of it away again.
  light: 1.8,
  ambient: 2.15,
  saturation: 1.05,
  tint: [1.03, 1.01, 0.98],
  sun: hex(0xe4ecf4),
  sunShare: 0.7,
  sky: hex(0x8a9eb4),
  skyShare: 0.6,
  shafts: 0,
  mist: 0.06,
  mistTop: 1.4,
  mistColor: hex(0xb4c4d0),
  glow: hex(0x8296a8),
  glowShare: 0.7,
  lanterns: 0.75,
};
const DUSK: PlaceLook = {
  ...DAY,
  light: 1.8,
  ambient: 2.2,
  tint: [1.02, 0.99, 1.04],
  sun: hex(0xf0ccb4),
  sky: hex(0x74809c),
  mistColor: hex(0x9c98ac),
  glow: hex(0x74789a),
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  light: 2.5,
  ambient: 3.3,
  saturation: 1.05,
  tint: [0.95, 1, 1.08],
  sun: hex(0xa4bcdc),
  sky: hex(0x4c6488),
  mistColor: hex(0x4c6078),
  glow: hex(0x34486a),
  lanterns: 1,
};
/** Under the hole in the cloud. */
const EYE_DAY: Partial<PlaceLook> = {
  light: 1.12,
  ambient: 1.08,
  saturation: 1.1,
  tint: [1.05, 1.03, 0.96],
  sun: hex(0xfff0c4),
  sunShare: 0.6,
  sky: hex(0x9cd4ec),
  skyShare: 0.5,
  shafts: 0.9,
  mist: 0,
  glow: hex(0xa4dcec),
  lanterns: 0,
};
const EYE_NIGHT: Partial<PlaceLook> = {
  light: 1.6,
  ambient: 1.8,
  tint: [0.98, 1.02, 1.06],
  mist: 0,
};

const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 5, look: NIGHT },
  { hour: 6.5, look: DUSK },
  { hour: 8.25, look: DAY },
  { hour: 16.5, look: DAY },
  { hour: 18.5, look: DUSK },
  { hour: 20, look: DUSK },
  { hour: 21.5, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];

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

const AT = SEA.places.find(({ id }) => id === STORM.place) ?? { x: 0, z: 0, radius: 200 };
/** The cloud begins with an edge, between these distances from its middle. */
const FROM = AT.radius + 34;
const WHOLE = AT.radius + 6;
/** And so it ends round the Eye, in metres inside and outside its rim. */
const RIM = 7;

/** How much of the isles' own light there is at a spot, 0 to 1. */
export function crownShare(x: number, z: number): number {
  return smooth(clamp((FROM - Math.hypot(x - AT.x, z - AT.z)) / (FROM - WHOLE)));
}

/** How much of it is the Eye's. */
export function eyeShare(x: number, z: number): number {
  const { eye } = STORM;
  const out = Math.hypot(x - eye.x, z - eye.z) - eye.radius;
  return smooth(clamp((RIM - out) / (2 * RIM)));
}

export function crownPlace(
  hour: number,
  x: number,
  z: number,
  /** How far the storm has died down over all of them, 0 to 1. */
  still = 0,
): { look: PlaceLook; share: number; water: PlaceWater } | undefined {
  const share = crownShare(x, z);
  if (share <= 0) return undefined;
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const calm = Math.max(eyeShare(x, z), still * 0.85);
  const isNight = now < 6 || now > 19.5;
  const look = blend(blend(from.look, to.look, t), isNight ? EYE_NIGHT : EYE_DAY, calm);
  return { look, share, water: calm > 0.5 ? EYE_WATER : CROWN_WATER };
}

/** The sea under the cloud: slate, and never still. */
export const CROWN_WATER: PlaceWater = {
  shallow: 0x7ba6a8,
  mid: 0x4a7480,
  deep: 0x365468,
  abyss: 0x26394e,
  foam: 0xe6f1f0,
  limits: [0.7, 1.9, 4],
  lively: 1.5,
};
/** And in the Eye: as clear as glass. */
export const EYE_WATER: PlaceWater = {
  shallow: 0x8fe0cc,
  mid: 0x4cc0c0,
  deep: 0x2e90ac,
  abyss: 0x206c94,
  foam: 0xfffdf2,
  limits: [0.7, 1.9, 4],
  lively: 0.3,
};
