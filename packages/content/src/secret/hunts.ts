import type { HuntSecret } from '../huntTypes.ts';

/**
 * How each hunt's great fish fights, and what one of its fish gives in XP, by
 * the hunt's id. Server only. `pnpm hunt` plays them all with stand-in players
 * and prints what they bring beside what an hour of fishing there does.
 */
export const HUNT_SECRETS: Readonly<Record<string, HuntSecret>> = {
  'long-lantern': {
    bites: { least: 700, most: 1500 },
    baseXp: 72,
    works: 0,
  },
  yawnshell: {
    baseXp: 140,
    works: 3,
    pull: {
      tempo: 0.42,
      behaviours: ['drifter', 'sulker'],
      attacks: ['hands'],
      gap: { least: 2.4, most: 3.6 },
      seconds: 84,
      alone: 0.8,
      eachMore: 0.8,
      lands: 9,
    },
  },
  'hum-below': {
    baseXp: 170,
    works: 4,
    pull: {
      tempo: 0.5,
      behaviours: ['drifter', 'circler', 'diver'],
      attacks: ['whirl'],
      gap: { least: 2.6, most: 4 },
      seconds: 34,
      alone: 0.8,
      eachMore: 0.8,
      lands: 12,
    },
  },
  bailiff: {
    baseXp: 230,
    works: 1,
    pull: {
      tempo: 0.46,
      behaviours: ['sulker', 'drifter'],
      attacks: ['hands', 'whirl'],
      gap: { least: 2.8, most: 4.2 },
      seconds: 140,
      alone: 0.8,
      eachMore: 0.8,
      lands: 14,
    },
  },
  'house-that-left': {
    bites: { least: 700, most: 1500 },
    baseXp: 235,
    works: 3,
  },
  slowburn: {
    baseXp: 420,
    works: 2,
    pull: {
      tempo: 0.56,
      behaviours: ['darter', 'circler'],
      attacks: ['beam', 'whirl'],
      gap: { least: 2.4, most: 3.6 },
      seconds: 112,
      alone: 0.8,
      eachMore: 0.8,
      lands: 9,
    },
  },
  'long-drink': {
    baseXp: 560,
    works: 2,
    pull: {
      tempo: 0.58,
      behaviours: ['diver', 'circler', 'sulker'],
      attacks: ['whirl', 'hands'],
      gap: { least: 2.4, most: 3.6 },
      seconds: 104,
      alone: 0.8,
      eachMore: 0.8,
      lands: 9,
    },
  },
  'stray-point': {
    baseXp: 320,
    works: 3,
    pull: {
      tempo: 0.56,
      behaviours: ['darter', 'drifter', 'sulker'],
      attacks: ['gust', 'charge'],
      gap: { least: 2.6, most: 4 },
      seconds: 128,
      alone: 0.8,
      eachMore: 0.8,
      lands: 9,
    },
  },
  'empty-robes': {
    bites: { least: 700, most: 1500 },
    baseXp: 340,
    works: 8,
  },
  'old-douse': {
    baseXp: 160,
    works: 2,
    pull: {
      tempo: 0.4,
      behaviours: ['drifter', 'sulker'],
      attacks: ['hands'],
      gap: { least: 3, most: 4.4 },
      seconds: 62,
      alone: 0.8,
      eachMore: 0.8,
      lands: 8,
    },
  },
  'odd-guest': {
    bites: { least: 700, most: 1500 },
    baseXp: 130,
    works: 0,
  },
  stairgoer: {
    baseXp: 140,
    works: 3,
    pull: {
      tempo: 0.44,
      behaviours: ['drifter', 'circler'],
      attacks: ['hands', 'whirl'],
      gap: { least: 2.8, most: 4 },
      // For each of the four pools.
      seconds: 26,
      alone: 0.8,
      eachMore: 0.8,
      lands: 11,
    },
  },
  'nobodys-ship': {
    baseXp: 175,
    works: 3,
    pull: {
      tempo: 0.5,
      behaviours: ['drifter', 'diver', 'sulker'],
      attacks: ['whirl', 'hands'],
      gap: { least: 2.6, most: 4 },
      seconds: 100,
      alone: 0.8,
      eachMore: 0.8,
      lands: 11,
    },
  },
  'ash-flight': {
    bites: { least: 500, most: 1200 },
    baseXp: 205,
    works: 0,
  },
  'the-quarrel': {
    baseXp: 330,
    works: 3,
    pull: {
      tempo: 0.54,
      behaviours: ['darter', 'circler', 'sulker'],
      attacks: ['whirl', 'charge'],
      gap: { least: 2.6, most: 3.8 },
      seconds: 124,
      alone: 0.72,
      eachMore: 0.8,
      lands: 10,
    },
  },
  bergback: {
    baseXp: 560,
    works: 3,
    pull: {
      tempo: 0.56,
      behaviours: ['sulker', 'drifter', 'diver'],
      attacks: ['hands', 'gust'],
      gap: { least: 2.5, most: 3.8 },
      seconds: 124,
      alone: 0.8,
      eachMore: 0.8,
      lands: 9,
    },
  },
  'walking-light': {
    bites: { least: 500, most: 1100 },
    baseXp: 490,
    works: 0,
  },
};
