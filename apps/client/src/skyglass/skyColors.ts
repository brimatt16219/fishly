import { HOURS_PER_DAY, type Rgb, wrapHour } from '../sky/dayCycle';

/**
 * The sky as Skyglass Flats shows it at each hour. The camera only ever looks
 * down, so this water is the one place in the game where a player sees the sky.
 * Plain numbers with no drawing code, like the day itself (`sky/dayCycle.ts`).
 */
export interface MirroredSky {
  /** Low in the sky, which lies far out on the water, and high overhead, near the player's feet. */
  low: Rgb;
  middle: Rgb;
  high: Rgb;
  /** A cloud's lit side, its middle and its shade. */
  lit: Rgb;
  cloud: Rgb;
  shade: Rgb;
  /** The sun's or the moon's disc, and how far it is there. */
  disc: Rgb;
  discThere: number;
  stars: number;
}

const hex = (value: number): Rgb => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
];

const look = (
  [low, middle, high]: readonly [number, number, number],
  [lit, cloud, shade]: readonly [number, number, number],
  disc: number,
  discThere: number,
  stars: number,
): MirroredSky => ({
  low: hex(low),
  middle: hex(middle),
  high: hex(high),
  lit: hex(lit),
  cloud: hex(cloud),
  shade: hex(shade),
  disc: hex(disc),
  discThere,
  stars,
});

const NIGHT = look([0x2e3f78, 0x1d2a5c, 0x121a42], [0x5a6aa4, 0x3f4e88, 0x2f3c72], 0xf4f0d8, 1, 1);
const DAY = look([0xc4e6f4, 0x8cc8ec, 0x5ca8e0], [0xffffff, 0xeef6fb, 0xc4dbea], 0xfff6cc, 1, 0);
const DAWN = look([0xffd9b0, 0xf6aeb4, 0x9c96d4], [0xfff0dc, 0xffcfc0, 0xd4a0c0], 0xfff0b8, 1, 0);
const DUSK = look([0xffc07a, 0xf2866e, 0x8a5fa6], [0xffe6b4, 0xffae88, 0xb8709c], 0xffe49a, 1, 0);

/** The sky at chosen hours. Hours between are blended. The disc is gone while sun and moon change places. */
const KEYS: readonly { hour: number; sky: MirroredSky }[] = [
  { hour: 0, sky: NIGHT },
  { hour: 4.6, sky: NIGHT },
  {
    hour: 5.4,
    sky: {
      ...look([0xc890a8, 0x7a6ab0, 0x3a3f84], [0xf0b8b8, 0xb088b8, 0x6a5a9c], 0xfff0d8, 0, 0.35),
      discThere: 0,
    },
  },
  { hour: 6.3, sky: DAWN },
  { hour: 8.2, sky: DAY },
  { hour: 16.6, sky: DAY },
  { hour: 18.4, sky: DUSK },
  {
    hour: 19.6,
    sky: { ...DUSK, low: hex(0xf08a78), middle: hex(0xb4609a), high: hex(0x54428e), stars: 0.15 },
  },
  {
    hour: 20.2,
    sky: {
      ...look([0x9a6aa4, 0x5a4a92, 0x2a2c68], [0xb888b4, 0x7a66a4, 0x4a4684], 0xf4f0d8, 0, 0.6),
      discThere: 0,
    },
  },
  { hour: 21.2, sky: NIGHT },
  { hour: HOURS_PER_DAY, sky: NIGHT },
];

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

export function mirroredSkyAt(hour: number): MirroredSky {
  const now = wrapHour(hour);
  const next = KEYS.findIndex((key) => key.hour > now);
  const to = KEYS[next] ?? (KEYS.at(-1) as (typeof KEYS)[number]);
  const from = KEYS[next - 1] ?? to;
  const t = to.hour === from.hour ? 0 : (now - from.hour) / (to.hour - from.hour);
  const [a, b] = [from.sky, to.sky];
  return {
    low: mixRgb(a.low, b.low, t),
    middle: mixRgb(a.middle, b.middle, t),
    high: mixRgb(a.high, b.high, t),
    lit: mixRgb(a.lit, b.lit, t),
    cloud: mixRgb(a.cloud, b.cloud, t),
    shade: mixRgb(a.shade, b.shade, t),
    disc: mixRgb(a.disc, b.disc, t),
    discThere: mix(a.discThere, b.discThere, t),
    stars: mix(a.stars, b.stars, t),
  };
}

/** How far across the sky the sun or the moon has got, from 0 as it rises to 1 as it sets. */
export function acrossTheSky(hour: number): number {
  const now = wrapHour(hour);
  if (now >= 5.8 && now < 20) return (now - 5.8) / 14.2;
  return ((now - 20 + HOURS_PER_DAY) % HOURS_PER_DAY) / 9.8;
}
