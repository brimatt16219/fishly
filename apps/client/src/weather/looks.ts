import type { Season, Weather } from '@fishly/content';
import type { Rgb } from '../sky/dayCycle';

/**
 * What each weather and season does to the picture, as plain numbers with no
 * drawing code. The hour of the day sets the light; a weather multiplies it.
 * What a weather does to fishing is game data and is not here.
 */
export interface WeatherLook {
  /** Share of the ground under passing cloud, 0 to 1. */
  cover: number;
  /** Times the strength of the sun or moon, and of the soft light of the sky. */
  light: number;
  ambient: number;
  /** Times the colour wash and the richness of colour. */
  tint: Rgb;
  saturation: number;
  /** How thick the fog round the player's view is, 0 to 1. */
  fog: number;
  /** 0 is still air, 1 a strong wind. Leans the plants and ruffles the sea. */
  wind: number;
  /** How hard it rains, 0 to 1. */
  rain: number;
  /** The least the lanterns shine, 0 to 1, for a dark day. */
  lanterns: number;
  /** How much of the season's petals, leaves or snow is in the air: 1 is the usual. */
  drift: number;
  /** How far each sight is there, 0 to 1. */
  rainbow: number;
  eclipse: number;
  aurora: number;
}

const PLAIN: WeatherLook = {
  cover: 0.4,
  light: 1,
  ambient: 1,
  tint: [1, 1, 1],
  saturation: 1,
  fog: 0,
  wind: 0.45,
  rain: 0,
  lanterns: 0,
  drift: 1,
  rainbow: 0,
  eclipse: 0,
  aurora: 0,
};

export const WEATHER_LOOKS: Readonly<Record<Weather, WeatherLook>> = {
  clear: PLAIN,
  rain: {
    ...PLAIN,
    cover: 0.95,
    light: 0.6,
    ambient: 0.95,
    tint: [0.92, 0.97, 1],
    saturation: 0.88,
    rain: 0.55,
    drift: 0.35,
  },
  fog: {
    ...PLAIN,
    cover: 0.8,
    light: 0.6,
    ambient: 1.05,
    saturation: 0.8,
    fog: 1,
    wind: 0.12,
    lanterns: 0.4,
    drift: 0.5,
  },
  wind: { ...PLAIN, cover: 0.5, wind: 1, drift: 2.4 },
  storm: {
    ...PLAIN,
    cover: 1,
    light: 0.4,
    ambient: 0.82,
    tint: [0.86, 0.91, 1],
    saturation: 0.8,
    wind: 1,
    rain: 1,
    lanterns: 0.7,
    drift: 0.5,
  },
  rainbow: {
    ...PLAIN,
    cover: 0.3,
    ambient: 1.05,
    saturation: 1.12,
    wind: 0.3,
    rainbow: 1,
  },
  eclipse: {
    ...PLAIN,
    cover: 0,
    light: 0.75,
    ambient: 0.62,
    tint: [0.94, 0.86, 1],
    saturation: 0.9,
    wind: 0.12,
    lanterns: 1,
    drift: 0.5,
    eclipse: 1,
  },
  stars: { ...PLAIN, cover: 0, ambient: 1.05, saturation: 1.12, wind: 0.2 },
  aurora: {
    ...PLAIN,
    cover: 0,
    ambient: 1.08,
    tint: [0.92, 1.05, 1],
    saturation: 1.12,
    wind: 0.15,
    aurora: 1,
  },
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A look part of the way from one to another, while the weather turns. */
export function blendLooks(from: WeatherLook, to: WeatherLook, t: number): WeatherLook {
  const share = Math.max(0, Math.min(1, t));
  const mixed = { ...to };
  for (const key of Object.keys(to) as (keyof WeatherLook)[]) {
    if (key === 'tint') continue;
    mixed[key] = lerp(from[key], to[key], share);
  }
  mixed.tint = [
    lerp(from.tint[0], to.tint[0], share),
    lerp(from.tint[1], to.tint[1], share),
    lerp(from.tint[2], to.tint[2], share),
  ];
  return mixed;
}

/**
 * A light touch of the season: what drifts in the air, and a tint. The island
 * itself keeps its look, so that each area to come has its own, and dressing
 * up is left for the events of the real year. The owner chose so.
 */
export interface SeasonLook {
  tint: Rgb;
  saturation: number;
  drift: {
    colors: readonly [number, number, number];
    /** The most in the air at once over a screen of 400 square metres. */
    count: number;
    /** Size in whole game pixels. */
    size: readonly [number, number];
    /** Metres a second it falls, and how far the wind carries it. */
    fall: number;
    carried: number;
    /** Metres it swings from side to side as it comes down. */
    sway: number;
    /** Whether it turns over as it falls, and so shows thin and wide by turns. */
    turns: boolean;
  };
}

export const SEASON_LOOKS: Readonly<Record<Season, SeasonLook>> = {
  spring: {
    tint: [1, 0.99, 0.985],
    saturation: 1.03,
    drift: {
      colors: [0xfff0f4, 0xffc4d4, 0xf49ab4],
      count: 34,
      size: [2, 2],
      fall: 0.7,
      carried: 1.5,
      sway: 0.5,
      turns: true,
    },
  },
  // Seeds on the air: summer is the plainest, so that it feels like rest.
  summer: {
    tint: [1.015, 1, 0.975],
    saturation: 1.05,
    drift: {
      colors: [0xfffbe8, 0xfff0c0, 0xf4e6b0],
      count: 14,
      size: [2, 2],
      fall: 0.18,
      carried: 0.9,
      sway: 0.7,
      turns: false,
    },
  },
  autumn: {
    tint: [1.02, 0.975, 0.93],
    saturation: 1,
    drift: {
      colors: [0xe8a13a, 0xd0602a, 0xa8402a],
      count: 34,
      size: [3, 2],
      fall: 1,
      carried: 1.9,
      sway: 0.6,
      turns: true,
    },
  },
  winter: {
    tint: [0.955, 0.985, 1.03],
    saturation: 0.92,
    drift: {
      colors: [0xffffff, 0xf0f8ff, 0xdcecf8],
      count: 130,
      size: [2, 2],
      fall: 1.1,
      carried: 0.8,
      sway: 0.35,
      turns: false,
    },
  },
};
