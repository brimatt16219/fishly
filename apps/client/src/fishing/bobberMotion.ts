import type { Behaviour } from '@fishly/content';

/**
 * How the bobber moves while a fish worries it. Only a picture: these read
 * what the server said and decide nothing.
 */

export interface BobberPull {
  /** Metres pulled under the surface. Below zero is out of the water. */
  sink: number;
  /** Metres dragged sideways, across the line. Above zero is to the player's right. */
  side: number;
}

/** A nibble lasts this long. */
export const NIBBLE_SECONDS = 0.35;
/** How far a hooked fish drags the bobber to either side during the fight, in metres. */
export const FIGHT_SWING = 1.6;

const TURN = Math.PI * 2;

/** A twitch with no fish: one small dip. `seconds` counts from its start. */
export function nibblePull(seconds: number): BobberPull {
  if (seconds < 0 || seconds >= NIBBLE_SECONDS) return { sink: 0, side: 0 };
  return { sink: 0.06 * Math.sin((seconds / NIBBLE_SECONDS) * Math.PI), side: 0 };
}

/**
 * The bite. The bobber always goes under; how it moves there is the fish's
 * first way of fighting, so a player who has met the fish can know it again.
 */
export function bitePull(motion: Behaviour, seconds: number): BobberPull {
  const t = Math.max(0, seconds);
  // Every bite starts with the same quick plunge.
  const plunge = Math.min(1, t / 0.12);
  switch (motion) {
    case 'drifter':
      // A slow, lazy sway.
      return {
        sink: plunge * (0.11 + 0.03 * Math.sin(t * TURN * 0.9)),
        side: 0.16 * Math.sin(t * TURN * 0.6),
      };
    case 'darter': {
      // Sharp jumps from side to side, with a stop between.
      const beat = Math.floor(t / 0.22);
      const side = beat % 2 === 0 ? 1 : -1;
      const into = Math.min(1, (t - beat * 0.22) / 0.05);
      return { sink: plunge * 0.1, side: 0.2 * (side * into - side * (1 - into)) };
    }
    case 'diver':
      // Straight down, and it keeps going.
      return { sink: Math.min(0.34, 0.12 * plunge + 0.5 * t), side: 0 };
    case 'sulker':
      // One hard yank, then it sits.
      return { sink: t < 0.22 ? plunge * 0.3 : 0.12, side: 0 };
    case 'feinter': {
      // A nudge one way, then a hard pull the other, over and over.
      const beat = t % 0.7;
      return { sink: plunge * 0.12, side: beat < 0.25 ? -0.08 : 0.24 };
    }
    case 'circler': {
      // Side to side in a rhythm that quickens.
      const quicker = 0.8 + Math.min(1.4, t);
      return { sink: plunge * 0.11, side: 0.2 * Math.sin(t * TURN * quicker) };
    }
    case 'leaper': {
      // Down, then tossed clear of the water, then down again.
      const beat = t % 0.8;
      return { sink: beat < 0.45 ? plunge * 0.2 : -0.14, side: 0 };
    }
    default:
      return laterPull(motion, plunge, t);
    case 'thrasher':
      // A quick tremble that never lets up.
      return {
        sink: plunge * (0.12 + 0.02 * Math.sin(t * TURN * 5)),
        side: 0.09 * Math.sign(Math.sin(t * TURN * 6)),
      };
  }
}

type Later = Exclude<
  Behaviour,
  'drifter' | 'darter' | 'diver' | 'sulker' | 'feinter' | 'circler' | 'leaper' | 'thrasher'
>;

/** For the ways of late waters: how deep it goes under, and how far and how often to the side. */
const LATER: Record<Later, { sink: number; side: number; turns: number; stops?: true }> = {
  skater: { sink: 0.12, side: 0.3, turns: 0.45 },
  froster: { sink: 0.12, side: 0.04, turns: 0.5 },
  burrower: { sink: 0.3, side: 0.05, turns: 4 },
  bolter: { sink: 0.12, side: 0.28, turns: 1, stops: true },
  rider: { sink: 0.12, side: 0.26, turns: 0.8 },
  pair: { sink: 0.14, side: 0.1, turns: 2.6 },
  swaller: { sink: 0.24, side: 0.06, turns: 0.6 },
  shoulderer: { sink: 0.2, side: 0.14, turns: 1.4, stops: true },
  doubler: { sink: 0.12, side: 0.18, turns: 1.8, stops: true },
  listener: { sink: 0.13, side: 0.02, turns: 0.4 },
  singer: { sink: 0.12, side: 0.16, turns: 1.6, stops: true },
  bower: { sink: 0.22, side: 0, turns: 0.7 },
  shier: { sink: 0.12, side: 0.1, turns: 1.2 },
  slipper: { sink: 0.12, side: 0.2, turns: 1.1 },
};

function laterPull(motion: Later, plunge: number, t: number): BobberPull {
  const { sink, side, turns, stops } = LATER[motion];
  const swing = Math.sin(t * TURN * turns);
  return {
    sink: plunge * sink * (1 + 0.2 * Math.sin(t * TURN * turns * 2)),
    side: side * (stops ? Math.sign(swing) : swing),
  };
}

/** How high a leaping fish pulls the bobber clear of the water, in metres. */
const LEAP_HEIGHT = 0.5;

/**
 * During the fight the bobber stays under and follows the fish marker across
 * the track. A fish that leaps takes it into the air, toward where it lands.
 */
export function fightPull(fish: number, inTheAir = false): BobberPull {
  return { sink: inTheAir ? -LEAP_HEIGHT : 0.14, side: (fish - 0.5) * 2 * FIGHT_SWING };
}

/** How many droplets a bite throws and how hard, for the server's splash size of 1 to 3. */
export function biteSplash(splash: 1 | 2 | 3): { droplets: number; power: number; rings: number } {
  if (splash === 1) return { droplets: 7, power: 0.8, rings: 1 };
  if (splash === 2) return { droplets: 14, power: 1.3, rings: 2 };
  return { droplets: 26, power: 1.9, rings: 3 };
}
