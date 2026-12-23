import { LONG_LEGS_AT, LONG_LEGS_DECKS, WINCH_SPOTS } from './places/long-legs.ts';
import type { AreaId } from './types.ts';

/**
 * The winches of Long Legs. Each has one rope with three hooks, and a trap
 * hung on a hook hangs that deep: the first in the water a line reaches, the
 * others where only a trap ever goes, among creatures of their own (the page
 * of Pot Luck). A trap on a hook is one of the player's own traps in every
 * other way: it takes one of their places, fills by the clock and keeps.
 */
export interface WinchHook {
  name: string;
  /** What is said of it as it is chosen. */
  words: string;
  area: AreaId;
  habitat: string;
}

export interface Winch {
  id: string;
  /** Its foot at the edge of a deck, and which way its arm points, in degrees. */
  x: number;
  y: number;
  z: number;
  turn: number;
  /** Where its rope goes into the water. */
  rope: { x: number; z: number };
}

export interface WinchRules {
  place: string;
  /** How near its foot a player works it from, in metres. */
  reach: number;
  hooks: readonly WinchHook[];
  winches: readonly Winch[];
}

/** How far out over the water a winch's arm holds its rope. */
const ARM = 2.4;
const round = (metres: number): number => Math.round(metres * 100) / 100;

export const WINCHES: WinchRules = {
  place: 'long-legs',
  reach: 2.2,
  hooks: [
    {
      name: 'Top hook',
      words: 'In the shade of the village, where a line reaches too.',
      area: 'midway-isles',
      habitat: 'under-the-legs',
    },
    {
      name: 'Half rope',
      words: 'Past the last of the daylight. No line gets here.',
      area: 'pot-luck',
      habitat: 'half-rope',
    },
    {
      name: 'Long rope',
      words: 'All the way down. What lives there has never heard of us.',
      area: 'pot-luck',
      habitat: 'long-rope',
    },
  ],
  winches: WINCH_SPOTS.map(({ id, x, z, turn, level }) => {
    const way = (turn * Math.PI) / 180;
    return {
      id,
      x: round(LONG_LEGS_AT.x + x),
      y: LONG_LEGS_DECKS[level],
      z: round(LONG_LEGS_AT.z + z),
      turn,
      rope: {
        x: round(LONG_LEGS_AT.x + x + Math.sin(way) * ARM),
        z: round(LONG_LEGS_AT.z + z + Math.cos(way) * ARM),
      },
    };
  }),
};
