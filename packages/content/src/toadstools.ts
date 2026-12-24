import { CAP_REST, TOAD_CAPS, TOADSTOOLS_AT } from './places/toadstools.ts';
import type { AreaId } from './types.ts';

/** A cap that sinks under whoever keeps still on it, in the sea. */
export interface SinkingCap {
  id: string;
  x: number;
  z: number;
  /** Half its width. */
  radius: number;
}

/**
 * Toadstools' one rule: a cap goes down by a hand's breadth every few seconds
 * while anybody on it keeps still, and up again while nobody does. How far it
 * is down says what a line thrown from it finds. The room keeps the caps, the
 * same for everybody (`packages/shared/src/caps.ts`).
 */
export interface CapRules {
  place: string;
  caps: readonly SinkingCap[];
  /** How high they lie at rest over the bog, how far one step is, in metres, and how many there are. */
  rest: number;
  step: number;
  most: number;
  /** Seconds to a step on the way down, and on the way up. */
  down: number;
  up: number;
  /** Seconds somebody has to keep still before it counts, and how little a move may be to be none, in metres. */
  settles: number;
  slack: number;
  /** Its water as the walk map has it, and what it is from so many steps down, the deepest last. */
  area: AreaId;
  habitat: string;
  waters: readonly {
    from: number;
    habitat: string /** Said as one gets there. */;
    words: string;
  }[];
}

export const CAPS: CapRules = {
  place: 'toadstools',
  caps: TOAD_CAPS.filter(({ sinks }) => sinks).map(({ id, x, z, r }) => ({
    id,
    x: TOADSTOOLS_AT.x + x,
    z: TOADSTOOLS_AT.z + z,
    radius: r,
  })),
  rest: CAP_REST,
  step: 0.1,
  most: 14,
  down: 4,
  up: 0.8,
  settles: 1.5,
  slack: 0.12,
  area: 'midway-isles',
  habitat: 'cap-shade',
  waters: [
    { from: 0, habitat: 'cap-shade', words: 'Up on top again, in the shade of the caps.' },
    { from: 5, habitat: 'half-light', words: 'Halfway down. Other fish go by in the half-light.' },
    { from: 12, habitat: 'toad-light', words: 'Down by the light, where the great ones are.' },
  ],
};
