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
};
