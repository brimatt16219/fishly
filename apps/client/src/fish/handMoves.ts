import { HANDS, type HandAct, type HandMove, type HandSound } from '@fishly/content';
import { rampOf } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';

/**
 * How a fish moves in the hand when it does what it does (`handActs.ts`), and what flies off
 * it. Nothing here decides anything.
 */

/** Where a move has a fish: turns in radians, a step up in metres, and how many times its size it is each way. */
export interface Moved {
  /** Round the line that goes up, along its own length, and nose down. */
  turn: number;
  roll: number;
  tilt: number;
  up: number;
  /** Across and up; its length stays as it is, or a puffer would become a whale. */
  swell: number;
}

const STILL: Moved = { turn: 0, roll: 0, tilt: 0, up: 0, swell: 1 };
const wave = (share: number, times: number): number => Math.sin(share * times * Math.PI * 2);
/** From 0 up to 1 and back to 0, quickly there and slowly back, and held in between. */
const held = (share: number): number => Math.max(0, Math.min(1, share / 0.12, (1 - share) / 0.3));

const MOVES: Readonly<Record<HandMove, (share: number) => Partial<Moved>>> = {
  puff: (share) => ({ swell: 1 + held(share) * (0.75 + 0.05 * wave(share, 6)) }),
  jet: (share) => ({ swell: 1 - 0.3 * held(share), tilt: -0.25 * held(share) }),
  sag: (share) => ({ tilt: 0.3 * held(share), swell: 1 + 0.12 * wave(share, 2) * held(share) }),
  sway: (share) => ({ tilt: 0.3 * wave(share, 3) * held(share), up: 0.06 * held(share) }),
  still: () => ({}),
  hop: (share) => ({ up: 0.28 * Math.abs(wave(share, 1.5)) * held(share) }),
  spin: (share) => ({ turn: Math.PI * 2 * 4 * share * (2 - share) }),
  bow: (share) => ({ tilt: 0.7 * Math.max(0, wave(Math.min(1, share * 1.3), 1)) }),
  shake: (share) => ({ turn: 0.3 * wave(share, 9) * held(share) }),
  roll: (share) => ({ roll: Math.PI * held(share) }),
};

/** Where a fish is so far into a move, both in seconds. */
export function movedBy(move: HandMove, age: number, lasts: number = HANDS.seconds): Moved {
  if (age <= 0 || age >= lasts) return STILL;
  return { ...STILL, ...MOVES[move](age / lasts) };
}

export interface ActOutOptions {
  /** A bubble over somebody's head. */
  say: (words: string) => void;
  sparks: Sparks;
  sound: (name: HandSound) => void;
  /** The way to the right of the screen, along the ground: a jet goes there. */
  right: { x: number; z: number };
}

/** How high over somebody's feet the fish in their hands is. */
const HELD = 2.6;

/** The words, the sound and the sparks of an act over somebody whose feet are at a spot. */
export function actOut(
  { words, sound, sparks: thrown }: HandAct,
  { x, y, z }: { x: number; y: number; z: number },
  { say, sparks, sound: play, right }: ActOutOptions,
): void {
  say(words);
  play(sound);
  const { way, colors } = thrown;
  const ramp = rampOf(colors);
  const many = sparks.howMany(thrown.many);
  for (let i = 0; i < many; i++) {
    const turn = i * 2.4;
    const [across, along] = [Math.sin(turn), Math.cos(turn)];
    const share = i / many;
    const base = { x: x + across * 0.3, y: y + HELD, z: z + along * 0.3, ramp };
    if (way === 'jet') {
      const wide = 2.6 + share * 0.8;
      sparks.add({
        ...base,
        x: x + right.x * 0.5,
        z: z + right.z * 0.5,
        // A held fish faces right on the screen, and what it squirts goes where it looks.
        vx: right.x * wide + across * 0.15,
        vy: 1.1,
        vz: right.z * wide + along * 0.15,
        gravity: 5,
        life: 0.8,
        delay: 0.3 + share * 0.7,
        shapes: ['dot'],
      });
    } else if (way === 'round') {
      sparks.add({
        ...base,
        vx: across * 1.3,
        vy: 0.4,
        vz: along * 1.3,
        drag: 0.8,
        life: 0.9,
        delay: Math.floor(share * 3) * 0.4,
        shapes: ['plus', 'dot'],
      });
    } else {
      sparks.add({
        ...base,
        vx: across * 0.35,
        vy: way === 'up' ? 0.8 : 0.3,
        vz: along * 0.35,
        gravity: way === 'up' ? -0.2 : 3,
        life: way === 'up' ? 1.5 : 1,
        delay: share * 2.2,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
