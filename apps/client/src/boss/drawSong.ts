import type { SongFate, SongNote } from '@fishly/shared';
import { CREAM, DARK, GOLD, GREEN, LIFT, MUTED, NAVY, ORANGE } from '../ui/palette';
import { blank, fill, type Sprite } from '../ui/pixelArt';

/*
 * A song in place of the reel bar, in its own pixels: the grip as ever, and under it a
 * stave on which notes come from the right to a gate. The gate is as wide as the time in
 * which a press counts. What a note wants is told by its shape and never by its colour
 * alone: full, press; with a tail, hold to its end; hollow, let it pass.
 */

/** How a song stands, for the picture. */
export interface SongPicture {
  step: number;
  grip: number;
  inTune: boolean;
  /** The button is down. */
  down: boolean;
  /** Steps on either side of a note in which a press counts. */
  window: number;
  /** The end of the note that is held now, or 0. */
  holds: number;
  notes: readonly SongNote[];
  fates: readonly { at: number; how: SongFate }[];
}

const GRIP_HEIGHT = 5;
const GAP = 2;
const HIGHS = 7;
/** Pixels from one height to the next, and to the middle of the lowest from the foot of the stave. */
const [RISE, FOOT] = [3, 6];
export const STAVE_HEIGHT = HIGHS * RISE + 10;
/** Where the middle of the gate is, and how far a note goes in one step. */
const GATE = 25;
const PACE = 0.7;

const HEAD = ['..###..', '.#####.', '#######', '.#####.', '..###..'] as const;
const RING = ['..###..', '.#...#.', '#.....#', '.#...#.', '..###..'] as const;
const STAR = ['#..#..#', '..###..', '.#####.', '..###..', '#..#..#'] as const;
const CROSS = ['.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.'] as const;
const STRAY = ['.#.', '.#.', '.#.', '...', '.#.'] as const;

/** Steps that a stave of this width shows ahead of the gate. */
export const stepsAhead = (width: number): number => Math.ceil((width - 2 - GATE) / PACE);

export function drawSong(width: number, song: SongPicture, rim = CREAM): Sprite {
  const { step, grip, inTune, down, window, notes, fates, holds } = song;
  const sprite = blank(width, GRIP_HEIGHT + GAP + STAVE_HEIGHT);
  const room = width - 4;
  const frame = (top: number, height: number): void => {
    fill(sprite, 0, top, width, height, DARK);
    fill(sprite, 1, top + 1, width - 2, height - 2, rim);
    fill(sprite, 2, top + 2, room, height - 4, NAVY);
  };
  frame(0, GRIP_HEIGHT);
  const filled = Math.round(Math.min(1, Math.max(0, grip)) * room);
  fill(sprite, 2, 2, filled, GRIP_HEIGHT - 4, grip < 0.34 ? ORANGE : inTune ? GREEN : GOLD);

  const top = GRIP_HEIGHT + GAP;
  frame(top, STAVE_HEIGHT);
  const tall = STAVE_HEIGHT - 4;
  const middleOf = (high: number): number => top + STAVE_HEIGHT - 1 - FOOT - high * RISE;
  for (const high of [0, 2, 4, 6]) fill(sprite, 2, middleOf(high), room, 1, LIFT);

  // The gate, under the notes: its posts are what a note has to be between.
  const half = Math.round(window * PACE);
  fill(sprite, GATE - half, top + 2, half * 2 + 1, tall, inTune ? GREEN : LIFT);
  for (const high of [0, 2, 4, 6])
    fill(sprite, GATE - half, middleOf(high), half * 2 + 1, 1, inTune ? NAVY : MUTED);
  const post = down ? 2 : 1;
  fill(sprite, GATE - half - post, top + 2, post, tall, CREAM);
  fill(sprite, GATE + half + 1, top + 2, post, tall, CREAM);

  const across = (at: number): number => GATE + Math.round((at - step) * PACE);
  /** Only what is inside the frame, so that notes slide out from under it. */
  const put = (rows: readonly string[], x: number, y: number, colour: number): void => {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        if (row[dx] === '#') dot(x + dx, y + dy, colour);
      }
    });
  };
  const dot = (x: number, y: number, colour: number): void => {
    if (x >= 2 && x < 2 + room && y >= top + 2 && y < top + 2 + tall) {
      fill(sprite, x, y, 1, 1, colour);
    }
  };
  for (const note of notes) {
    const x = across(note.at);
    const end = across(note.until);
    if (end < -4 || x > width + 4) continue;
    const y = middleOf(note.high);
    const how = fates.filter(({ at }) => at === note.at).at(-1)?.how;
    const isLong = note.until > note.at;
    if (isLong) {
      const isHeld = holds === note.until;
      const lost = how === 'missed' || how === 'dropped';
      // While it is held its tail is drawn in at the gate.
      const from = isHeld ? Math.max(x, GATE) : x;
      for (let dx = from; dx <= end; dx++) {
        for (const dy of [-1, 0, 1]) {
          if (lost && (dx + dy) % 2) continue;
          dot(dx, y + dy, lost ? MUTED : isHeld ? CREAM : GOLD);
        }
      }
      // It ends in a bar across, which says when to let go.
      for (let dy = -3; dy <= 3; dy++) dot(end, y + dy, lost ? MUTED : CREAM);
    }
    const left = x - 3;
    if (note.echo) {
      put(RING, left, y - 2, how === 'echo' ? ORANGE : CREAM);
      if (how === 'echo') put(CROSS, left, y - 2, ORANGE);
    } else if (how === 'hit') put(STAR, left, y - 2, CREAM);
    else if (how === 'missed') put(CROSS, left, y - 2, MUTED);
    else {
      put(HEAD, left, y - 2, GOLD);
      dot(x, y, DARK);
    }
  }
  for (const { at, how } of fates) {
    if (how === 'stray') put(STRAY, across(at) - 1, top + 3, ORANGE);
  }
  return sprite;
}
