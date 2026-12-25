import type { SeaBoss } from './bossTypes.ts';
import { onCrown, outlineOnCrown } from './places/stormcrown/at.ts';
import { STORM_FORKS, WAVE_BELL } from './places/stormcrown/harbour.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import type { Corner } from './types.ts';

/**
 * The Weatherback, the great boss of the Stormcrown Isles: a ray so old that
 * the storm lives on its back. It swims an oval off the harbour wall and tows
 * every boat that has a line on it. Whoever has no boat fights from the wall.
 * The rules are in `packages/shared/src/boss/seaGround.ts`, how it fights in
 * `secret/bosses.ts`. Its name is a placeholder; its numbers are tried with
 * stand-in players by `pnpm boss weatherback`.
 */

const spot = (x: number, z: number): Corner => {
  const at = onCrown(x, z);
  return [at.x, at.z];
};
const middle = onCrown(8, 266);
const bell = onCrown(WAVE_BELL.x, WAVE_BELL.z);

export const WEATHERBACK: SeaBoss = {
  id: 'weatherback',
  ground: 'sea',
  name: 'The Weatherback',
  title: "The Weatherback, the Storm's Own Beast",
  area: 'stormcrown-isles',
  book: {
    unmet:
      'A storm has to live somewhere. This one goes out now and then, and it goes on something.',
    met: [
      'It is a ray, and has lain still so often that the weather took it for ground.',
      'It does not mind the storm on its back. It minds being alone when the storm is out.',
    ],
  },
  news: {
    called: 'The storm has stopped. The Weatherback is coming to the Stormcrown Isles!',
    way: 'It swims off the outer wall of Lee Harbour. Come by boat, or go up on the wall.',
    sank: 'The Weatherback has found better weather elsewhere. The storm is back.',
    beaten: 'It rained upwards at the Stormcrown Isles. The Weatherback has flown home.',
  },
  coat: 'overcast',
  shard: { id: 'weather-scale', names: 'Weather Scales' },
  rod: { id: 'weatherback-rod', shards: 12 },
  phases: [
    {
      id: 'calm',
      name: 'The Calm',
      says: 'It tows you. Lean to one side, clear of what comes up ahead.',
    },
    {
      id: 'front',
      name: 'The Front',
      says: 'Its weather has woken. Leave what crackles before it goes off.',
    },
    {
      id: 'rises',
      name: 'The Rain Upwards',
      says: 'It has taken off! Only your lines hold it down.',
    },
  ],
  arena: {
    ...middle,
    y: 0,
    wide: 80,
    deep: 50,
    round: 40,
    calm: 23,
    // The part of the wall that looks out over its way.
    wall: outlineOnCrown([
      [-37, 173],
      [-29, 178.4],
      [-18, 181.6],
      [-6, 183],
      [8, 182.8],
      [20, 180.6],
      [21.6, 185.6],
      [8.6, 188],
      [-6, 188.2],
      [-19.4, 186.6],
      [-31.4, 183],
      [-41, 177],
    ]),
    wallY: LEVEL.town,
    wakes: [spot(-46.5, 161), spot(-46.5, 157), spot(-46.5, 153)],
    told: 210,
  },
  flames: 3,
  seconds: {
    called: 240,
    ready: 12,
    entrance: 13,
    stays: 600,
    alone: 45,
    down: 5,
    shatter: 7,
    end: 16,
  },
  marks: {
    circle: { size: 1.8, warning: 1.9 },
    bolt: { size: 3.4, warning: 3.6 },
    point: { size: 4, warning: 3.2 },
    foam: { size: 1.6, warning: 5 },
  },
  tow: {
    reach: 38,
    parts: 17,
    hooks: [
      { x: 3.4, z: -8.6 },
      { x: -3.4, z: -8.6 },
      { x: 8.4, z: -6.4 },
      { x: -8.4, z: -6.4 },
      { x: 13, z: -3 },
      { x: -13, z: -3 },
    ],
    swing: { line: 14, lean: 1.05, leans: 2.4 },
    speeds: { comes: 15, waits: 2.6, tows: 7, loose: 2 },
    points: 6.5,
  },
  foam: { speed: 12, span: 60, within: 0.9, rung: 1.4 },
  forks: { at: STORM_FORKS.map(([x, z]) => spot(x, z)), reach: 1.9, each: 4 },
  bell: { ...bell, reach: 2.6, before: 3.5 },
  line: {
    stepsPerSecond: 60,
    bar: {
      width: 0.25,
      perControl: 0.003,
      widest: 0.5,
      push: 3,
      drift: 3,
      topSpeed: 1.2,
      bounce: 0.25,
    },
    grip: { start: 0.6, fillSeconds: 7, drainSeconds: 4.5, graceSeconds: 1.2 },
    whirl: { least: 0.6, shrinkSeconds: 1.1, growSeconds: 1.6 },
    beam: { cost: 0.34 },
    hands: { heldSeconds: 0.5, restSeconds: 0.8 },
    gust: { push: 1.2 },
    charge: { cost: 0.3 },
    beat: { cost: 0.26 },
    recastSeconds: 2.5,
  },
  // Catches in the Isles wind the storm down. It wants no gifts.
  stir: { lost: 1 / 3, gifts: 0, giftRestSeconds: 0 },
  prizes: {
    won: { coins: 1_800, xp: 9_000, shards: 2, coated: 1 },
    lost: { coins: 360, xp: 1_800, shards: 0, coated: 0 },
    unhurt: 1,
    trophy: 'title',
  },
};
