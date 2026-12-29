import { emberjaw } from './caldera.ts';
import { placeNamed } from './districts.ts';
import { onSpire } from './places/choir/at.ts';
import { onBoot } from './places/frostspireReach/at.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { SEA } from './sea.ts';
import type { ShrineRules } from './types.ts';

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
const at = (x: number, z: number) => ({ x: fen.x + x, z: fen.z + z });
const WEATHER = 5_000;
const RARE = 40_000;

/**
 * The shrine of the Quiet Mound in Mistmere Fen. Prices are set against what
 * a player of its levels earns: about 13 minutes for a weather, and two hours
 * for a rare one. A day of the game is 24 minutes.
 */
export const SHRINE: ShrineRules = {
  altar: { area: 'lanternquay', ...at(5.9, 1.1), reach: 1.6 },
  // Between the brows of the giant of Emberjaw Caldera.
  elsewhere: [
    { area: 'lanternquay', ...emberjaw(0, -32.4), reach: 1.7 },
    // The hand of ice on the shelf below the Boot of Frostspire.
    { area: 'lanternquay', ...onBoot(-10.4, 42.2), reach: 1.7 },
    // The candle under glass in Lee Harbour, that has never gone out.
    { area: 'lanternquay', ...onCrown(-13, 135.2), reach: 1.7 },
    // The niche at the foot of the Spire, with a pillow in it.
    { area: 'lanternquay', ...onSpire(8.4, -0.6), reach: 1.7 },
    // The stool with a plumb line over it on the quarterdeck of Soundings.
    { area: 'lanternquay', ...onSoundings(9.6, -14.6), reach: 1.7 },
  ],
  wishes: [
    { id: 'clear', name: 'A clear sky', by: 'weather', weather: 'clear', price: WEATHER },
    { id: 'rain', name: 'Rain', by: 'weather', weather: 'rain', price: WEATHER },
    { id: 'fog', name: 'Fog', by: 'weather', weather: 'fog', price: WEATHER },
    { id: 'wind', name: 'Wind', by: 'weather', weather: 'wind', price: WEATHER },
    { id: 'storm', name: 'A storm', by: 'weather', weather: 'storm', price: WEATHER },
    { id: 'dawn', name: 'Dawn', by: 'hour', part: 'dawn', price: WEATHER },
    { id: 'dusk', name: 'Dusk', by: 'hour', part: 'dusk', price: WEATHER },
    { id: 'rainbow', name: 'A rainbow', by: 'rare', weather: 'rainbow', part: 'dawn', price: RARE },
    {
      id: 'eclipse',
      name: 'An eclipse',
      by: 'rare',
      weather: 'eclipse',
      part: 'dawn',
      price: RARE,
    },
    { id: 'stars', name: 'Falling stars', by: 'rare', weather: 'stars', part: 'dusk', price: RARE },
    {
      id: 'aurora',
      name: 'Northern lights',
      by: 'rare',
      weather: 'aurora',
      part: 'dusk',
      price: RARE,
    },
  ],
  rests: 1_440,
  leastHold: 360,
  fishWorth: 2,
  // As much as 10 of the 200 catches that wake Ithmere.
  stir: { price: 1_000, share: 0.05 },
  wakes: [at(-1.4, 3.4), at(-2.1, 4.1), at(-2.8, 4.8), at(3.5, -1.6), at(3.4, -2.8), at(-3.4, 2.6)],
  // At the Elder's Foot, on Kiln Bank and by the outer walk, where the old boards stop short.
  lights: [
    { area: 'lanternquay', ...at(3, 25.3), reach: 1, from: 20, to: 23, light: at(4.1, 24.1) },
    { area: 'lanternquay', ...at(18.5, -14.3), reach: 1, from: 23, to: 2, light: at(17.4, -15.4) },
    { area: 'lanternquay', ...at(-1.9, 48.1), reach: 1, from: 2, to: 5, light: at(-3.1, 49.4) },
  ],
};
