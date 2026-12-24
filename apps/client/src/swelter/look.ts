import { SEA } from '@fishly/content';
import type { PlaceLook } from '../fen/look';
import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';
import type { PlaceWater } from '../water/Water';

/**
 * How Swelter looks at each hour. A wet green warmth lies over all of it, and
 * each part has a light of its own: lamps in the shade of the leaf, shafts
 * between the trees, lime on the shelves, steam over the court; the garden that
 * is violet and only gives light once it is dark; and the yard, which is as dry
 * and pale as the rest is not. It is only a look.
 */

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const DAY: PlaceLook = {
  houses: 0,
  bell: 0,
  light: 0.98,
  ambient: 1.02,
  saturation: 1.02,
  tint: [1.02, 1.02, 0.96],
  sun: hex(0xfff0c0),
  sunShare: 0.55,
  sky: hex(0x9ad8b8),
  skyShare: 0.45,
  shafts: 1.25,
  mist: 0.1,
  mistTop: 1.8,
  mistColor: hex(0xd8ecd0),
  glow: hex(0xb8dcb4),
  glowShare: 0.5,
  lanterns: 0.2,
};
const DUSK: PlaceLook = {
  ...DAY,
  // The paths and the old stone are red enough by themselves.
  saturation: 0.86,
  light: 0.92,
  ambient: 1.1,
  tint: [1.02, 0.98, 1],
  sun: hex(0xffcaa0),
  sky: hex(0x8aa0a8),
  skyShare: 0.5,
  mist: 0.16,
  mistColor: hex(0xd8b89c),
  glow: hex(0xb48a78),
  glowShare: 0.6,
  lanterns: 1,
};
const NIGHT: PlaceLook = {
  ...DAY,
  // Under so many leaves a night like any other would hide the way.
  light: 1.6,
  ambient: 2,
  saturation: 1.06,
  tint: [0.94, 1.03, 1.04],
  sun: hex(0xa8d0e0),
  sunShare: 0.6,
  sky: hex(0x5a9490),
  skyShare: 0.55,
  shafts: 0.7,
  mist: 0.16,
  mistColor: hex(0x4a7078),
  glow: hex(0x34605c),
  glowShare: 0.7,
  lanterns: 1,
};

/** What a part changes of that by day, and at night only so much of it. */
interface Zone {
  x: number;
  z: number;
  /** All of it within so many metres of its middle along x and z, and none a third farther out. */
  halfX: number;
  halfZ: number;
  by: Partial<PlaceLook>;
  night: number;
}
const ZONES: readonly Zone[] = [
  // Under the leaf: late, whatever the hour, and every lamp lit.
  {
    x: -8,
    z: 80,
    halfX: 22,
    halfZ: 18,
    by: {
      light: 0.86,
      ambient: 1.02,
      tint: [0.98, 1.02, 0.96],
      sky: hex(0x5aa078),
      skyShare: 0.6,
      shafts: 0.9,
      lanterns: 0.85,
      mist: 0,
    },
    night: 0.4,
  },
  // The Pitchers: the light comes through lime.
  {
    x: 0,
    z: -30,
    halfX: 40,
    halfZ: 18,
    by: { tint: [1.03, 1.04, 0.9], sky: hex(0xc8e080), skyShare: 0.4, saturation: 1.04, shafts: 1 },
    night: 0.3,
  },
  // The Asking: bright stone and steam.
  {
    x: 2,
    z: -84,
    halfX: 40,
    halfZ: 24,
    by: {
      tint: [1.04, 1, 0.97],
      sky: hex(0x9fd8d0),
      skyShare: 0.5,
      mist: 0.2,
      mistTop: 11.6,
      mistColor: hex(0xe8e4d8),
      shafts: 1.1,
    },
    night: 0.5,
  },
  // The Night Bed: in the shade of its own hedges.
  {
    x: -69,
    z: 16,
    halfX: 15,
    halfZ: 15,
    by: {
      light: 0.76,
      ambient: 1,
      tint: [0.98, 0.95, 1.12],
      sky: hex(0x8a80d8),
      skyShare: 0.6,
      saturation: 1.06,
      shafts: 0.4,
      lanterns: 0.4,
    },
    night: 1,
  },
  // The Huff: what has been breathed out there hangs between the trees, and shines a little.
  {
    x: -68,
    z: -40,
    halfX: 18,
    halfZ: 20,
    by: {
      light: 1.5,
      ambient: 1.85,
      tint: [1.16, 0.94, 1.1],
      sun: hex(0xf0c8f0),
      sky: hex(0xb080d0),
      skyShare: 0.5,
      saturation: 0.9,
      shafts: 0.5,
      mist: 0.24,
      mistTop: 3.2,
      mistColor: hex(0x9a68b8),
      lanterns: 0.7,
    },
    night: 1,
  },
  // The Dry Yard: nothing in the air at all.
  {
    x: 84,
    z: 8,
    halfX: 11,
    halfZ: 11,
    by: {
      light: 0.96,
      ambient: 1,
      tint: [1, 1, 1],
      sun: hex(0xfffaf0),
      sunShare: 0.8,
      sky: hex(0xe8ecf0),
      skyShare: 0.6,
      saturation: 0.86,
      shafts: 0,
      mist: 0,
    },
    night: 0.4,
  },
];
/** While it rains, outside the two places where it does not. */
const WET: Partial<PlaceLook> = {
  light: 0.88,
  ambient: 1.08,
  tint: [0.96, 1.02, 1.03],
  sky: hex(0x5f9c98),
  skyShare: 0.6,
  shafts: 0,
  lanterns: 0.8,
  mist: 0.22,
  mistColor: hex(0xa8ccc4),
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

const AT = SEA.places.find(({ id }) => id === 'swelter') ?? { x: 0, z: 0, radius: 130 };
/** The look comes in between these distances from its middle, as a boat comes near. */
const FROM = 185;
const WHOLE = 128;

/** How much of Swelter's own light there is at a spot, 0 to 1. */
export function swelterShare(x: number, z: number): number {
  return smooth(clamp((FROM - Math.hypot(x - AT.x, z - AT.z)) / (FROM - WHOLE)));
}

/** Its look at a spot and an hour, `wet` being how hard its own rain falls there, from 0 to 1. */
export function swelterPlace(
  hour: number,
  x: number,
  z: number,
  wet: number,
): { look: PlaceLook; share: number } | undefined {
  const share = swelterShare(x, z);
  if (share <= 0) return undefined;
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? { hour: HOURS_PER_DAY, look: NIGHT };
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const night = now < 5.5 || now > 20.5 ? 1 : now > 18 || now < 7.5 ? 0.6 : 0;
  // By night it is dark enough without it.
  let look = blend(blend(from.look, to.look, t), WET, wet * mix(0.85, 0.12, night));
  for (const zone of ZONES) {
    const out = Math.hypot((x - AT.x - zone.x) / zone.halfX, (z - AT.z - zone.z) / zone.halfZ);
    const here = smooth(clamp((1.34 - out) / 0.34));
    look = blend(look, zone.by, here * mix(1, zone.night, night));
  }
  return { look, share };
}

/** The sea round it: warm, brown and still. */
export const SWELTER_WATER: PlaceWater = {
  shallow: 0xb09a58,
  mid: 0x7f8250,
  deep: 0x4c6c58,
  abyss: 0x2c5058,
  foam: 0xf4ecd0,
  limits: [0.7, 1.7, 3.6],
  lively: 0.4,
};
