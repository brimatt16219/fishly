import { WORLD_RULES } from '@fishly/content';

/**
 * What the light looks like at each hour of the game day.
 *
 * This file is plain numbers with no drawing code, so the server can later
 * own the clock and every player sees the same sky.
 */

/** One game day in real seconds, from the game data. The game room keeps the same clock. */
export const DAY_LENGTH_SECONDS = WORLD_RULES.dayLengthSeconds;
export const HOURS_PER_DAY = 24;
/** The sun lights the world from sunrise to sunset; the moon takes over at night. */
export const SUNRISE = 6;
export const SUNSET = 20;
/** The lowest the sun or moon ever stands, in degrees above the horizon. */
export const MIN_LIGHT_HEIGHT = 34;

/** Red, green and blue from 0 to 1, as written in a colour picker. */
export type Rgb = readonly [number, number, number];
export type Direction = readonly [number, number, number];

export interface SkyState {
  /** Colour of the sun or moon. */
  lightColor: Rgb;
  /** How bright the sun or moon is. Zero at the moment one hands over to the other. */
  lightStrength: number;
  /** Points from the ground toward the sun or moon. */
  lightDirection: Direction;
  isMoon: boolean;
  /** Soft light from above and from below that fills in the shadows. */
  skyColor: Rgb;
  groundColor: Rgb;
  ambientStrength: number;
  /** Colour wash over the finished picture. */
  tint: Rgb;
  /** 1 leaves colours alone, lower is greyer, higher is richer. */
  saturation: number;
  /** How thick the low mist is, 0 to 1. */
  mist: number;
  mistColor: Rgb;
  /** How brightly lanterns shine, 0 to 1. */
  lanterns: number;
  /** The colour of the sky overhead, as the sea mirrors it. */
  waterGlow: Rgb;
}

interface Key {
  hour: number;
  light: number;
  lightStrength: number;
  sky: number;
  ground: number;
  ambientStrength: number;
  tint: number;
  saturation: number;
  mist: number;
  mistColor: number;
  lanterns: number;
  water: number;
}

const NIGHT = {
  light: 0x9db8ff,
  lightStrength: 0.85,
  sky: 0x4a5fa8,
  ground: 0x1e2848,
  ambientStrength: 1.0,
  tint: 0xe6edff,
  saturation: 0.85,
  mist: 0.14,
  mistColor: 0x5a6a9a,
  lanterns: 1,
  water: 0x2c3c78,
} as const;

const DAY = {
  sky: 0xcfe8ff,
  ground: 0x6a7a5a,
  ambientStrength: 1.5,
  tint: 0xffffff,
  saturation: 1.05,
  mistColor: 0xe8f0f4,
  lanterns: 0,
  water: 0xe6f4ff,
} as const;

/** The look at chosen hours. Hours in between are blended. */
const KEYS: readonly Key[] = [
  { hour: 0, ...NIGHT },
  { hour: 4.75, ...NIGHT },
  {
    hour: 5.6,
    light: 0x9db8ff,
    lightStrength: 0.25,
    sky: 0x6a6aa0,
    ground: 0x2a3050,
    ambientStrength: 1.05,
    tint: 0xf0eeff,
    saturation: 0.9,
    mist: 0.16,
    mistColor: 0x8088b0,
    lanterns: 1,
    water: 0x5a5a90,
  },
  {
    hour: SUNRISE,
    light: 0xff9a6a,
    lightStrength: 0,
    sky: 0x9a80a8,
    ground: 0x3a3a58,
    ambientStrength: 1.1,
    tint: 0xfff0ee,
    saturation: 0.95,
    mist: 0.22,
    mistColor: 0xc8b8cc,
    lanterns: 0.8,
    water: 0x9078b8,
  },
  {
    hour: 6.75,
    light: 0xffb070,
    lightStrength: 1.7,
    sky: 0xe8c0b8,
    ground: 0x6a5a58,
    ambientStrength: 1.25,
    tint: 0xfff4ea,
    saturation: 1.05,
    mist: 0.3,
    mistColor: 0xf6e2da,
    lanterns: 0.2,
    water: 0xf0b8c8,
  },
  { hour: 8.5, ...DAY, light: 0xffe6c0, lightStrength: 2.7, mist: 0.12 },
  { hour: 12, ...DAY, light: 0xfff0d8, lightStrength: 3.0, mist: 0 },
  { hour: 16.5, ...DAY, light: 0xffe8c0, lightStrength: 2.9, mist: 0 },
  {
    hour: 18.75,
    light: 0xffb868,
    lightStrength: 2.3,
    sky: 0xf0c8a8,
    ground: 0x6a5a50,
    ambientStrength: 1.35,
    tint: 0xfff2e4,
    saturation: 1.1,
    mist: 0.04,
    mistColor: 0xf4d8c0,
    lanterns: 0.15,
    water: 0xf4c8c0,
  },
  {
    hour: 19.6,
    light: 0xff9c68,
    lightStrength: 1.2,
    sky: 0xc898b0,
    ground: 0x4a4058,
    ambientStrength: 1.2,
    tint: 0xffeee8,
    saturation: 1.05,
    mist: 0.08,
    mistColor: 0xd0a8b8,
    lanterns: 0.7,
    water: 0xd888c8,
  },
  {
    hour: SUNSET,
    light: 0xff9c68,
    lightStrength: 0,
    sky: 0x8a78b0,
    ground: 0x303458,
    ambientStrength: 1.1,
    tint: 0xf4ecff,
    saturation: 0.95,
    mist: 0.1,
    mistColor: 0x8a80aa,
    lanterns: 1,
    water: 0x8068b8,
  },
  { hour: 20.9, ...NIGHT },
];

function rgb(hex: number): Rgb {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

function blend(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function blendRgb(a: number, b: number, t: number): Rgb {
  const from = rgb(a);
  const to = rgb(b);
  return [blend(from[0], to[0], t), blend(from[1], to[1], t), blend(from[2], to[2], t)];
}

/** Brings any hour into the range 0 up to 24. */
export function wrapHour(hour: number): number {
  return ((hour % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;
}

function degrees(value: number): number {
  return (value * Math.PI) / 180;
}

/**
 * Where the sun or moon stands. Both stay more than 30 degrees above the
 * horizon, for two reasons. A light skimming the ground would stretch shadows
 * across the whole island. And lighting is stepped: below 30 degrees, flat
 * ground drops to a darker band, so the whole scene would dim in one jump.
 */
export function lightDirectionAt(hour: number): Direction {
  const h = wrapHour(hour);
  const isSun = h >= SUNRISE && h < SUNSET;
  const progress = isSun
    ? (h - SUNRISE) / (SUNSET - SUNRISE)
    : wrapHour(h - SUNSET) / (HOURS_PER_DAY - SUNSET + SUNRISE);
  const arc = Math.sin(Math.PI * progress);
  const around = isSun ? degrees(blend(15, 165, progress)) : degrees(blend(150, 30, progress));
  const up = isSun ? degrees(MIN_LIGHT_HEIGHT + 30 * arc) : degrees(MIN_LIGHT_HEIGHT + 20 * arc);
  return [Math.cos(around) * Math.cos(up), Math.sin(up), Math.sin(around) * Math.cos(up)];
}

/** The whole look of the sky at an hour of the day. */
export function skyAt(hour: number): SkyState {
  const h = wrapHour(hour);
  let index = KEYS.length - 1;
  for (let i = 0; i < KEYS.length; i++) {
    const key = KEYS[i];
    if (key && key.hour <= h) index = i;
  }
  const from = KEYS[index];
  const to = KEYS[(index + 1) % KEYS.length];
  if (!from || !to) throw new Error('The day cycle has no keys');
  const end = to.hour > from.hour ? to.hour : to.hour + HOURS_PER_DAY;
  const t = (h - from.hour) / (end - from.hour);

  return {
    lightColor: blendRgb(from.light, to.light, t),
    lightStrength: blend(from.lightStrength, to.lightStrength, t),
    lightDirection: lightDirectionAt(h),
    isMoon: !(h >= SUNRISE && h < SUNSET),
    skyColor: blendRgb(from.sky, to.sky, t),
    groundColor: blendRgb(from.ground, to.ground, t),
    ambientStrength: blend(from.ambientStrength, to.ambientStrength, t),
    tint: blendRgb(from.tint, to.tint, t),
    saturation: blend(from.saturation, to.saturation, t),
    mist: blend(from.mist, to.mist, t),
    mistColor: blendRgb(from.mistColor, to.mistColor, t),
    lanterns: blend(from.lanterns, to.lanterns, t),
    waterGlow: blendRgb(from.water, to.water, t),
  };
}

/** Writes an hour as a clock time, such as 14:30. */
export function formatHour(hour: number): string {
  const totalMinutes = Math.floor(wrapHour(hour) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
