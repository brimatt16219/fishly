/** How each of the travelling whales lies in the water, from the page's seconds alone. */

/** Everything of them moves by whole steps, so many in a second. */
export const STEPS = 8;
/** The drawings of a breath, one after the other. */
export const BREATHS = 3;
const FRAME_SECONDS = 0.2;
/** Seconds from one breath to the next, for the largest. */
const BREATH_EVERY = 9;
/** Metres that one is lower with all of her out of sight. */
const DEPTH = 3.4;

const stepped = (value: number, by: number): number => Math.round(value / by) * by;

export interface WhaleLie {
  /** How far under or over her floating line she is, and how far her nose is down, in radians. */
  y: number;
  pitch: number;
  flukes: number;
  /** Which drawing of her breath stands over her, if one does. */
  breath: number | undefined;
}

/**
 * How low one goes for what is over her, from 0 to 1, with so many metres between them: all
 * the way down before they meet.
 */
export const dipOf = (gap: number): number => Math.min(1, Math.max(0, (4 - gap) / 3));

/**
 * One of them at a moment. Each has her own time, and the smaller ones go quicker. On the way
 * she rolls: her head comes up, she breathes, and her back goes over after it.
 */
export function lieOf(
  seconds: number,
  which: number,
  size: number,
  moves: boolean,
  sunk: number,
): WhaleLie {
  const at = Math.floor(seconds * STEPS) / STEPS;
  const every = BREATH_EVERY * (0.5 + size / 2);
  const into = (at + which * 2.7) % every;
  const turn = (into / every) * Math.PI * 2;
  const beats = (moves ? 1.9 : 4.4) * (0.4 + size * 0.6);
  const beat = Math.sin((at / beats + which * 0.3) * Math.PI * 2);
  const roll = moves ? 1 : 0.3;
  const frame = Math.floor((into - every * 0.12) / FRAME_SECONDS);
  return {
    y: stepped((Math.sin(turn) * 0.3 * roll - 0.12) * size - sunk * DEPTH, 0.05),
    pitch: stepped(-Math.cos(turn) * 0.09 * roll + sunk * (1 - sunk) * 0.6, 0.015),
    flukes: stepped(beat * (moves ? 0.34 : 0.14), 0.04),
    breath: sunk < 0.2 && frame >= 0 && frame < BREATHS ? frame : undefined,
  };
}
