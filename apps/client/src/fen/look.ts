import { SEA } from '@fishly/content';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';

/**
 * How Mistmere Fen looks at each hour (the design bible, section 5): its own
 * light over the hour's, violet mist lying on the water at dusk, and how
 * clearly the water shows the village that is no longer there. It is only a
 * look. The clock, and what bites at which hour, are the same as everywhere.
 *
 * Plain numbers with no drawing code, like the day itself (`sky/dayCycle.ts`).
 */

export interface PlaceLook {
  /** Times the sun's or moon's light, the soft light and the colour of the hour. */
  light: number;
  ambient: number;
  saturation: number;
  tint: Rgb;
  /** The colour of the sun or moon here and how far theirs turns to it, and the same for the sky's soft light. */
  sun: Rgb;
  sunShare: number;
  sky: Rgb;
  skyShare: number;
  /** Times the strength of light shafts. */
  shafts: number;
  /** The mist lying on the water: how thick, how high, and its colour. */
  mist: number;
  mistTop: number;
  mistColor: Rgb;
  /** What the water mirrors of the sky, and how much of the hour's own that replaces. */
  glow: Rgb;
  glowShare: number;
  /** Lamps burn at least this brightly, 0 to 1. */
  lanterns: number;
  /** How clearly the old houses and the second bell lie in the water, 0 to 1. */
  houses: number;
  bell: number;
}

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const NIGHT: PlaceLook = {
  light: 1,
  ambient: 1.15,
  saturation: 1.1,
  tint: [0.98, 1.04, 1],
  sun: hex(0x9fc8e8),
  sunShare: 0.6,
  sky: hex(0x3f7088),
  skyShare: 0.55,
  shafts: 0.7,
  mist: 0.3,
  mistTop: 1.6,
  mistColor: hex(0x5d5a92),
  glow: hex(0x2f6f7c),
  glowShare: 0.8,
  lanterns: 1,
  houses: 0.62,
  bell: 0.8,
};
const DAWN: PlaceLook = {
  light: 0.8,
  ambient: 1.1,
  saturation: 0.95,
  tint: [1.02, 0.98, 0.99],
  sun: hex(0xf0d0d8),
  sunShare: 0.5,
  sky: hex(0xb8b4bc),
  skyShare: 0.5,
  shafts: 0.6,
  mist: 0.45,
  mistTop: 2,
  mistColor: hex(0xd8c9cf),
  glow: hex(0x9fb9b4),
  glowShare: 0.6,
  lanterns: 0.5,
  houses: 0.3,
  bell: 0.6,
};
const DAY: PlaceLook = {
  light: 0.72,
  ambient: 1,
  saturation: 0.86,
  tint: [0.93, 1, 0.985],
  sun: hex(0xe4efe6),
  sunShare: 0.5,
  sky: hex(0xbcdcd8),
  skyShare: 0.5,
  shafts: 0.6,
  mist: 0.2,
  mistTop: 1.5,
  mistColor: hex(0xc9d6d4),
  glow: hex(0xd6ebe2),
  glowShare: 0.5,
  lanterns: 0,
  houses: 0.2,
  bell: 0.55,
};
const DUSK: PlaceLook = {
  light: 0.7,
  ambient: 1.4,
  saturation: 1,
  tint: [0.96, 0.99, 1.05],
  sun: hex(0xd0b4dc),
  sunShare: 0.68,
  sky: hex(0x7fa8bc),
  skyShare: 0.62,
  shafts: 0.45,
  mist: 0.33,
  mistTop: 1.7,
  mistColor: hex(0xa58fc4),
  glow: hex(0x6fc4c4),
  glowShare: 0.8,
  lanterns: 0.9,
  houses: 0.55,
  bell: 0.75,
};

/** The look at chosen hours. Hours between are blended. */
const KEYS: readonly { hour: number; look: PlaceLook }[] = [
  { hour: 0, look: NIGHT },
  { hour: 4.5, look: NIGHT },
  { hour: 5.5, look: DAWN },
  { hour: 6.75, look: DAWN },
  { hour: 8.5, look: DAY },
  { hour: 16.25, look: DAY },
  { hour: 17.5, look: DUSK },
  { hour: 20.5, look: DUSK },
  { hour: 21.5, look: NIGHT },
  { hour: HOURS_PER_DAY, look: NIGHT },
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

export function fenLookAt(hour: number): PlaceLook {
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? (KEYS.at(-1) as (typeof KEYS)[number]);
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const [a, b] = [from.look, to.look];
  return {
    light: mix(a.light, b.light, t),
    ambient: mix(a.ambient, b.ambient, t),
    saturation: mix(a.saturation, b.saturation, t),
    tint: mixRgb(a.tint, b.tint, t),
    sun: mixRgb(a.sun, b.sun, t),
    sunShare: mix(a.sunShare, b.sunShare, t),
    sky: mixRgb(a.sky, b.sky, t),
    skyShare: mix(a.skyShare, b.skyShare, t),
    shafts: mix(a.shafts, b.shafts, t),
    mist: mix(a.mist, b.mist, t),
    mistTop: mix(a.mistTop, b.mistTop, t),
    mistColor: mixRgb(a.mistColor, b.mistColor, t),
    glow: mixRgb(a.glow, b.glow, t),
    glowShare: mix(a.glowShare, b.glowShare, t),
    lanterns: mix(a.lanterns, b.lanterns, t),
    houses: mix(a.houses, b.houses, t),
    bell: mix(a.bell, b.bell, t),
  };
}

const FEN = SEA.places.find(({ id }) => id === 'mistmere-fen') ?? { x: 0, z: 0 };
/** The island's middle in the sea. */
export const FEN_AT = { x: FEN.x, z: FEN.z } as const;
/** The look comes in between these distances from the middle, as a boat passes the mist. */
const FROM = 122;
const WHOLE = 78;

/** How much of the Fen's look there is at a spot, 0 to 1. */
export function fenShare(x: number, z: number): number {
  const far = Math.hypot(x - FEN_AT.x, z - FEN_AT.z);
  const t = Math.min(1, Math.max(0, (FROM - far) / (FROM - WHOLE)));
  return t * t * (3 - 2 * t);
}

/** The Fen's water: a dark mirror, pale over the old streets and black in the two bowls. */
export const FEN_WATER = {
  shallow: 0x6fb5a2,
  mid: 0x4c9d90,
  deep: 0x23726f,
  abyss: 0x0f3845,
  foam: 0xa9cfc4,
  black: 0x0a1c26,
  /** Metres deep at which each colour gives way to the next. */
  limits: [0.5, 1.1, 2.4],
  /** The share of foam, travelling shore lines and glints there is. */
  lively: 0.12,
  /** Circles of black water, in the sea: middle and radius. */
  pools: [
    { x: FEN_AT.x + 14.14, z: FEN_AT.z + 14.14, radius: 9.4 },
    { x: FEN_AT.x - 24, z: FEN_AT.z - 24, radius: 24 },
  ],
} as const;
