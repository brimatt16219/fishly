import { type Corner, SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How Frostspire Reach looks at each hour. The higher one climbs, the later it
 * seems to be: the Boot lies in clear winter light, the lake in blue shade, the
 * arm in violet, and over the hand it is always an hour or two after sunset.
 * It is only a look; the clock is the same as everywhere.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const PLAIN = { houses: 0, bell: 0 } as const;

/** By day. Snow gives back most of what falls on it, so there is less light than elsewhere, and none of it yellow. */
const DAY: PlaceLook = {
  ...PLAIN,
  light: 0.8,
  ambient: 0.98,
  saturation: 1.1,
  tint: [0.985, 1, 1.03],
  sun: hex(0xfff2dc),
  sunShare: 0.5,
  sky: hex(0xa8c4e6),
  skyShare: 0.55,
  shafts: 0.6,
  mist: 0.05,
  mistTop: 1.2,
  mistColor: hex(0xdfe9f4),
  glow: hex(0xc4dcec),
  glowShare: 0.5,
  lanterns: 0.25,
};
const DUSK: PlaceLook = {
  ...DAY,
  light: 0.86,
  ambient: 1.12,
  saturation: 1.06,
  tint: [1.02, 0.98, 1.05],
  sun: hex(0xffb48a),
  sunShare: 0.5,
  sky: hex(0x9a94c8),
  skyShare: 0.55,
  mist: 0.1,
  mistColor: hex(0xd9b8c8),
  glow: hex(0xc79ab4),
  glowShare: 0.6,
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  light: 1.02,
  ambient: 1.3,
  saturation: 1.06,
  tint: [0.98, 1.01, 1.08],
  sun: hex(0xb4ccff),
  sunShare: 0.6,
  sky: hex(0x5a74b0),
  skyShare: 0.6,
  shafts: 0.4,
  mist: 0.1,
  mistColor: hex(0x5f74a8),
  glow: hex(0x4d6a9c),
  glowShare: 0.6,
  lanterns: 1,
};

/** What each part changes of that, by day; and at night only so much of it, for night is dark enough. */
interface Zone {
  /** Its middle, or the line it lies along, round the middle of the place. */
  along: readonly Corner[];
  /** All of it within this many metres of the line, and none past the second. */
  within: number;
  past: number;
  by: Partial<PlaceLook>;
  night: number;
}
const ZONES: readonly Zone[] = [
  // The Shin Road: pale, with the green of the water coming up from below.
  {
    along: [
      [54, 28],
      [4, 28],
    ],
    within: 12,
    past: 34,
    by: { tint: [0.96, 1.02, 0.99], sky: hex(0x9fd0c4), skyShare: 0.6, saturation: 1.04 },
    night: 0.5,
  },
  // The lake, in the shadow of the ribs.
  {
    along: [[-64, 38]],
    within: 22,
    past: 46,
    by: {
      light: 0.68,
      ambient: 0.98,
      tint: [0.9, 0.99, 1.09],
      sky: hex(0x7fb0e6),
      skyShare: 0.7,
      lanterns: 0.4,
      mist: 0.12,
      mistColor: hex(0xa8c6e6),
    },
    night: 0.35,
  },
  // The arm.
  {
    along: [
      [-60, -26],
      [-60, -90],
    ],
    within: 22,
    past: 44,
    by: {
      light: 0.72,
      ambient: 1.02,
      tint: [1, 0.96, 1.09],
      sky: hex(0xa79ae0),
      skyShare: 0.65,
      lanterns: 0.45,
      sun: hex(0xffe0ec),
    },
    night: 0.4,
  },
  // The hand: dusk, whatever the hour.
  {
    along: [[-131, -58]],
    within: 22,
    past: 40,
    by: {
      light: 0.72,
      ambient: 1.34,
      tint: [0.96, 0.96, 1.12],
      saturation: 1.12,
      sun: hex(0xffd0a0),
      sunShare: 0.8,
      sky: hex(0x8492ee),
      skyShare: 0.85,
      glow: hex(0x6a78c8),
      glowShare: 0.9,
      shafts: 0,
      lanterns: 1,
      mist: 0.14,
      mistColor: hex(0x8a92dc),
    },
    night: 0.85,
  },
];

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

const smooth = (t: number): number => t * t * (3 - 2 * t);
const clamp = (value: number): number => Math.min(1, Math.max(0, value));

function toLine(along: readonly Corner[], x: number, z: number): number {
  const [[ax, az] = [0, 0], [bx, bz] = [ax, az]] = along;
  const [dx, dz] = [bx - ax, bz - az];
  const long = dx * dx + dz * dz;
  const t = long === 0 ? 0 : clamp(((x - ax) * dx + (z - az) * dz) / long);
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}

const REACH = SEA.places.find(({ id }) => id === 'frostspire-reach') ?? { x: 0, z: 0 };
/** Its middle in the sea. */
export const REACH_AT = { x: REACH.x, z: REACH.z } as const;
const HALF = [160, 100] as const;
/** The look comes in between these distances from the box round all of it, as a boat comes near. */
const FROM = 66;
const WHOLE = 14;

/** How much of the Reach's light there is at a spot, 0 to 1. */
export function reachShare(x: number, z: number): number {
  const far = Math.hypot(
    Math.max(0, Math.abs(x - REACH.x) - HALF[0]),
    Math.max(0, Math.abs(z - REACH.z) - HALF[1]),
  );
  return smooth(clamp((FROM - far) / (FROM - WHOLE)));
}

/**
 * The look of it at a spot and an hour. `white` is how thick a whiteout is,
 * and `lit` how much of the lantern's light there is, both from 0 to 1.
 */
export function reachLookAt(hour: number, x: number, z: number, white = 0, lit = 0): PlaceLook {
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  let look = blend(from.look, to.look, t);
  const night = now < 5.5 || now > 20.5 ? 1 : now > 18 || now < 7.5 ? 0.6 : 0;
  for (const zone of ZONES) {
    const away = toLine(zone.along, x - REACH.x, z - REACH.z);
    const share = smooth(clamp((zone.past - away) / (zone.past - zone.within)));
    look = blend(look, zone.by, share * mix(1, zone.night, night));
  }
  // Snow in the air takes the colour out, and never so much light that one cannot read by it.
  look = blend(look, WHITE, white * 0.75);
  return blend(look, LIT, lit * 0.7);
}

const WHITE: Partial<PlaceLook> = {
  light: 0.62,
  ambient: 1.12,
  saturation: 0.72,
  sky: hex(0xb9c6d8),
  skyShare: 0.75,
  shafts: 0,
  mist: 0.3,
  mistTop: 3,
  mistColor: hex(0xd4deea),
  lanterns: 0.7,
};
/** Under the lights that the lantern sends up. */
const LIT: Partial<PlaceLook> = {
  sky: hex(0x5fd8b0),
  skyShare: 0.7,
  ambient: 1.25,
  saturation: 1.2,
  tint: [0.94, 1.05, 1.04],
  glow: hex(0x4ec8a4),
  glowShare: 0.8,
  lanterns: 1,
};

export function reachPlace(
  hour: number,
  x: number,
  z: number,
  white = 0,
  lit = 0,
): { look: PlaceLook; share: number } | undefined {
  const share = reachShare(x, z);
  return share > 0 ? { look: reachLookAt(hour, x, z, white, lit), share } : undefined;
}

/** The sea round it: pale over the foot of the ice, and very still. */
export const REACH_WATER: PlaceWater = {
  shallow: 0xb4e0e8,
  mid: 0x6cb4cc,
  deep: 0x356f96,
  abyss: 0x1f4a70,
  foam: 0xf4fafd,
  limits: [0.6, 1.5, 3.2],
  lively: 0.45,
};
