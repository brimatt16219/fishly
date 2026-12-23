import type { Corner } from '../types.ts';
import { placements, type Row } from './rows.ts';

/**
 * The Room Below: a ring of stone round a pool with stairs in it, and dark
 * rock on every side. Round its own middle. `tools/models/room_below.py`
 * builds it with the same numbers.
 */
const FLOOR = 0.5;
/** The pool's edge, the wall behind the ring, and how far the rock goes on. */
const [POOL, WALL, ROCK_TO] = [8.4, 12.8, 58];
/** Lamps stand this far out, ten of them, with a gap at the stairs. */
const LAMPS_AT = 12;

/** A half of a ring, as an outline: the one to +x or the one to -x, a little past the middle line. */
function half(side: 1 | -1, inner: number, outer: number): Corner[] {
  const steps = 16;
  const reach = Math.PI / 2 + 0.03;
  const arc = (radius: number, from: number, to: number): Corner[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = from + ((to - from) * i) / steps;
      const [x, z] = [side * Math.cos(angle) * radius, Math.sin(angle) * radius];
      return [Math.round(x * 100) / 100, Math.round(z * 100) / 100] as const;
    });
  return [...arc(outer, -reach, reach), ...arc(inner, reach, -reach)];
}

const lamps: Row[] = Array.from({ length: 10 }, (_, i) => {
  // From one side of the stairs round to the other. The stairs are at +z.
  const angle = 0.42 + ((Math.PI * 2 - 0.84) * i) / 9;
  return [
    'below-lamp',
    Math.round(Math.sin(angle) * LAMPS_AT * 100) / 100,
    FLOOR,
    Math.round(Math.cos(angle) * LAMPS_AT * 100) / 100,
    (angle * 180) / Math.PI + 180,
  ];
});

const pool = Array.from({ length: 24 }, (_, i): Corner => {
  const angle = (i / 24) * Math.PI * 2;
  return [
    Math.round(Math.sin(angle) * POOL * 100) / 100,
    Math.round(Math.cos(angle) * POOL * 100) / 100,
  ];
});

export const ROOM_BELOW_ISLAND = {
  id: 'room-below' as const,
  shore: [['isle-room-below', 0, 0, 0]] as readonly Row[],
  cliffs: [] as readonly Row[],
  lawn: [] as readonly Row[],
  walkways: [],
  lamps: placements(lamps),
  things: placements([['below-stairs', 0, FLOOR, 12.4]]),
  afloat: [],
  land: {
    'step-east': half(1, POOL, WALL),
    'step-west': half(-1, POOL, WALL),
    'rock-east': half(1, WALL, ROCK_TO),
    'rock-west': half(-1, WALL, ROCK_TO),
  },
  walls: [half(1, WALL - 0.2, WALL + 0.4), half(-1, WALL - 0.2, WALL + 0.4)],
  waters: [{ habitat: 'still-water', outline: pool }],
};

export const ROOM_BELOW_BLOCKING: Readonly<Record<string, number>> = {
  'below-lamp': 0.8,
  'below-stairs': 0.9,
};
