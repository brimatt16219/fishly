import { CHOIR, SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How the sea round the Spire looks at each hour: clear, deep and blue, with a pale gold
 * over it that comes from below. At night the city is lit, and the water shows it.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  houses: 0,
  bell: 0,
  light: 1.12,
  ambient: 1.12,
  saturation: 1.08,
  tint: [1.02, 1.02, 1],
  sun: hex(0xfff2d0),
  sunShare: 0.5,
  sky: hex(0x9cc4f0),
  skyShare: 0.5,
  shafts: 0.5,
  mist: 0,
  mistTop: 1,
  mistColor: hex(0xc4d8f0),
  glow: hex(0xb4d0f0),
  glowShare: 0.6,
  lanterns: 0.1,
};
const DUSK: PlaceLook = {
  ...DAY,
  light: 1.15,
  ambient: 1.25,
  tint: [1.05, 0.99, 1.02],
  sun: hex(0xffc488),
  sky: hex(0x8c94dc),
  glow: hex(0xe8b0a4),
  lanterns: 0.9,
};
const NIGHT: PlaceLook = {
  ...DAY,
  light: 1.5,
  ambient: 1.8,
  tint: [0.98, 1, 1.08],
  sun: hex(0xb0c8f4),
  sky: hex(0x4464b0),
  mistColor: hex(0x34508c),
  glow: hex(0x3c5ca4),
  lanterns: 1,
};
const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 5, look: NIGHT },
  { hour: 6.5, look: DUSK },
  { hour: 8.25, look: DAY },
  { hour: 16.5, look: DAY },
  { hour: 18.5, look: DUSK },
  { hour: 21, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

function blend(from: PlaceLook, to: PlaceLook, t: number): PlaceLook {
  const out: Record<string, number | Rgb> = {};
  for (const [key, b] of Object.entries(to) as [keyof PlaceLook, number | Rgb][]) {
    const a = from[key];
    out[key] =
      typeof a === 'number' || typeof b === 'number'
        ? mix(a as number, b as number, t)
        : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  return out as unknown as PlaceLook;
}

const AT = SEA.places.find(({ id }) => id === CHOIR.place) ?? { x: 0, z: 0, radius: 230 };
const FROM = AT.radius + 40;
const WHOLE = AT.radius - 10;

/** How much of the light of the Choir there is at a spot of the sea, 0 to 1. */
export function choirShare(x: number, z: number): number {
  const t = (FROM - Math.hypot(x - AT.x, z - AT.z)) / (FROM - WHOLE);
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
}

export function choirPlace(
  hour: number,
  x: number,
  z: number,
): { look: PlaceLook; share: number } | undefined {
  const share = choirShare(x, z);
  if (share <= 0) return undefined;
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  return { look: blend(from.look, to.look, t), share };
}

/** So clear that one sees how far down it goes. */
export const CHOIR_WATER: PlaceWater = {
  shallow: 0x9ce4ec,
  mid: 0x4ca8dc,
  deep: 0x2c70bc,
  abyss: 0x1c4a98,
  foam: 0xffffff,
  limits: [0.7, 1.9, 4],
  lively: 0.8,
};
