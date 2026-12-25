import { GODSDEEP, SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How the sea round Soundings looks: a warm raft of old wood on water that is nearly ink,
 * since there is nothing under it for a very long way. The raft keeps the light of the sky,
 * so that a phone in daylight shows it as well as a dark room does.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  houses: 0.2,
  bell: 0,
  light: 0.96,
  ambient: 0.94,
  saturation: 1.05,
  tint: [1.03, 1, 0.99],
  sun: hex(0xffe8c4),
  sunShare: 0.5,
  sky: hex(0x8ca4e0),
  skyShare: 0.55,
  shafts: 0.2,
  mist: 0,
  mistTop: 1,
  mistColor: hex(0x8090c8),
  glow: hex(0x8c9cd8),
  glowShare: 0.6,
  lanterns: 0.2,
};
const DUSK: PlaceLook = {
  ...DAY,
  light: 1.08,
  ambient: 1.12,
  tint: [1.06, 0.98, 1.02],
  sun: hex(0xffb478),
  sky: hex(0x7470c4),
  glow: hex(0xd890a0),
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  houses: 1,
  light: 1.5,
  ambient: 1.85,
  tint: [1, 0.99, 1.07],
  sun: hex(0xa8b8f0),
  sky: hex(0x3c4ca0),
  mistColor: hex(0x283470),
  glow: hex(0x34448c),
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

const AT = SEA.places.find(({ id }) => id === GODSDEEP.place) ?? { x: 0, z: 0, radius: 120 };
const FROM = AT.radius + 40;
const WHOLE = AT.radius - 10;

/** How much of the light of Soundings there is at a spot of the sea, 0 to 1. */
export function deepShare(x: number, z: number): number {
  const t = (FROM - Math.hypot(x - AT.x, z - AT.z)) / (FROM - WHOLE);
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
}

export function deepPlace(
  hour: number,
  x: number,
  z: number,
): { look: PlaceLook; share: number } | undefined {
  const share = deepShare(x, z);
  if (share <= 0) return undefined;
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  return { look: blend(from.look, to.look, t), share };
}

/** There is no floor to see: blue at the edge of a wave, and ink a hand's breadth below it. */
export const DEEP_WATER: PlaceWater = {
  shallow: 0x5c78d0,
  mid: 0x3448a4,
  deep: 0x222e80,
  abyss: 0x181e5c,
  foam: 0xe4e8ff,
  limits: [0.4, 1, 2.2],
  lively: 0.55,
};
