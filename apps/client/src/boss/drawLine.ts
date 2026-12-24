import { handsShut, type LineAttack, TRACK } from '@fishly/shared';
import {
  BLUE,
  CREAM,
  DARK,
  GOLD,
  GREEN,
  LIFT,
  MUTED,
  NAVY,
  ORANGE,
  SHADE,
  VIOLET,
} from '../ui/palette';
import { blank, fill, overlay, type Sprite, stamp } from '../ui/pixelArt';
import { type BarDress, dressed, inksOf } from '../ui/reelDress';
import type { LinePicture } from './BossLine';

/*
 * The pictures over a fight with a great boss, in their own pixels: the reel
 * bar with what attacks it, the flames, the masks and the shared strength,
 * and the meter that wakes it.
 */

const GRIP_HEIGHT = 5;
const TRACK_HEIGHT = 17;
const GAP = 2;

/** What everybody pulls against: a small mask, its eyes shut. */
const MARK = [
  '.#####.',
  '#######',
  '#######',
  '#..#..#',
  '#######',
  '#######',
  '.#####.',
  '..###..',
] as const;

/** Four fingers and a thumb reaching in from the left. */
const HAND = [
  '####..',
  '#####.',
  '##....',
  '######',
  '##....',
  '######',
  '##....',
  '#####.',
  '##....',
  '####..',
  '###...',
] as const;

const shape = (rows: readonly string[], colour: number, flip = false): Sprite =>
  stamp(blank(Math.max(...rows.map((row) => row.length)), rows.length), rows, colour, flip);

/** A box with a dark rim and a pale edge inside it. */
function frame(width: number, height: number, inside: number, edge = CREAM): Sprite {
  const sprite = blank(width, height);
  fill(sprite, 0, 0, width, height, DARK);
  fill(sprite, 1, 1, width - 2, height - 2, edge);
  fill(sprite, 2, 2, width - 4, height - 4, inside);
  return sprite;
}

/**
 * The bar in a fight, with what the player's rod puts round it. Its colours stay the
 * fight's own, so that whirlpools, beams and hands read the same with every rod.
 */
export function drawDressedLine(
  dress: BarDress | undefined,
  seconds: number,
  ...line: Parameters<typeof drawLine>
): Sprite {
  const bar = dress?.bar;
  if (!dress || !bar) return drawLine(...line);
  const [width, picture, dark, pulled] = line;
  const core = drawLine(width, picture, dark, pulled, inksOf(bar).rim);
  return dressed(core, bar, dress.picture(seconds));
}

/** The bar in a fight: the grip over the track, with whatever attacks it drawn into the track. */
export function drawLine(
  width: number,
  picture: LinePicture,
  dark: boolean,
  /** What everybody pulls against. */
  pulled: readonly string[] = MARK,
  /** The edge of its frame. */
  rim = CREAM,
): Sprite {
  const sprite = blank(width, GRIP_HEIGHT + GAP + TRACK_HEIGHT);
  const room = width - 4;
  overlay(sprite, frame(width, GRIP_HEIGHT, NAVY, rim), 0, 0);
  const low = picture.grip < 0.34;
  const filled = Math.round(Math.min(1, Math.max(0, picture.grip)) * room);
  fill(sprite, 2, 2, filled, GRIP_HEIGHT - 4, low ? ORANGE : picture.inside ? GREEN : GOLD);

  const top = GRIP_HEIGHT + GAP;
  const tall = TRACK_HEIGHT - 4;
  overlay(sprite, frame(width, TRACK_HEIGHT, dark ? DARK : NAVY, rim), 0, top);
  const wide = Math.max(3, Math.round(picture.width * room));
  const left = Math.min(
    Math.max(2 + Math.round((picture.bar - picture.width / 2) * room), 2),
    2 + room - wide,
  );
  // In the dark only the light round the bar shows the track.
  if (dark) {
    const from = Math.max(2, left - 9);
    fill(sprite, from, top + 2, Math.min(2 + room, left + wide + 9) - from, tall, NAVY);
  }
  for (const attack of picture.attacks) {
    if (attack.kind !== 'hands') drawStretch(sprite, attack, picture.step, top + 2, room, tall);
  }
  const barColour = picture.held ? VIOLET : picture.inside ? GREEN : LIFT;
  // The bar leaves what is under it to be seen above and below it.
  fill(sprite, left, top + 5, wide, tall - 6, barColour);
  fill(sprite, left, top + 2, 1, tall, CREAM);
  fill(sprite, left + wide - 1, top + 2, 1, tall, CREAM);
  for (const attack of picture.attacks) {
    if (attack.kind === 'hands') drawHands(sprite, attack, picture.step, top + 2, room, tall);
  }

  const mark = shape(pulled, picture.inside ? DARK : GOLD);
  const centre = 2 + Math.round(Math.min(1, Math.max(0, picture.mark)) * (room - 1));
  const at = Math.min(Math.max(centre - 3, 2), 2 + room - mark.width);
  overlay(sprite, mark, at, top + Math.floor((TRACK_HEIGHT - mark.height) / 2));
  return sprite;
}

/** A whirlpool or a beam: how it looks before it does harm, and as it does. */
function drawStretch(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  room: number,
  tall: number,
): void {
  const from = 2 + Math.round((attack.low / TRACK) * room);
  const to = 2 + Math.round((attack.high / TRACK) * room);
  const harms = step >= attack.from;
  if (attack.kind === 'whirl') {
    // Slanted streaks that run round: a few at first, and then all of them.
    const run = Math.floor(step / 4);
    for (let x = from; x < to; x++) {
      for (let y = 0; y < tall; y++) {
        const middle = Math.abs(y - (tall - 1) / 2);
        const on = (((x - from + Math.round(middle) - run) % 6) + 6) % 6;
        const colour = on < 2 ? BLUE : harms ? LIFT : 0;
        if (colour) fill(sprite, x, top + y, 1, 1, colour);
      }
    }
    fill(sprite, from, top, 1, tall, BLUE);
    fill(sprite, to - 1, top, 1, tall, BLUE);
    return;
  }
  if (harms) {
    fill(sprite, from, top, to - from, tall, CREAM);
    return;
  }
  // The light gathers: rows of it from above and below that meet as it burns.
  const share = (step - attack.shown) / Math.max(1, attack.from - attack.shown);
  const rows = Math.min(Math.ceil(tall / 2), 1 + Math.floor((share * tall) / 2));
  for (let y = 0; y < rows; y++) {
    const colour = y === rows - 1 ? GOLD : CREAM;
    for (let x = from; x < to; x++) {
      if ((x + y) % 2 && y === rows - 1) continue;
      fill(sprite, x, top + y, 1, 1, colour);
      fill(sprite, x, top + tall - 1 - y, 1, 1, colour);
    }
  }
  fill(sprite, from, top, 1, tall, GOLD);
  fill(sprite, to - 1, top, 1, tall, GOLD);
}

/** Hands that close in from both ends. Before they come, only their fingertips show. */
function drawHands(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  room: number,
  tall: number,
): void {
  const shut = handsShut(attack, step);
  const left = Math.round((attack.low / TRACK) * shut * room);
  const right = Math.round((1 - attack.high / TRACK) * shut * room);
  fill(sprite, 2, top, left, tall, DARK);
  fill(sprite, 2 + room - right, top, right, tall, DARK);
  const peek = step < attack.from ? 2 : 0;
  const reach = HAND[0].length;
  const upper = top + Math.floor((tall - HAND.length) / 2);
  overlay(sprite, shape(HAND, SHADE), 2 + left - reach + peek, upper);
  overlay(sprite, shape(HAND, SHADE, true), 2 + room - right - peek, upper);
}

// -------------------------------------------------------------- flames

const FLAME = [
  '...#...',
  '..##...',
  '..###..',
  '.####..',
  '.#####.',
  '#######',
  '#######',
  '.#####.',
] as const;
const HEART = ['...', '.#.', '.#.', '###', '###', '.#.'] as const;
const WICK = [
  '.......',
  '.......',
  '.......',
  '.......',
  '...#...',
  '...#...',
  '..###..',
  '.#####.',
] as const;

/** The flames of a spirit lantern: lit ones pale blue with a white heart, and a dark wick for each that is out. */
export function drawFlames(lit: number, all: number): Sprite {
  const each = 10;
  const sprite = blank(all * each + 1, FLAME.length + 2);
  for (let i = 0; i < all; i++) {
    const left = 1 + i * each;
    const rows = i < lit ? FLAME : WICK;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      overlay(sprite, shape(rows, DARK), left + 1 + dx, 1 + dy);
    }
    overlay(sprite, shape(rows, i < lit ? BLUE : MUTED), left + 1, 1);
    if (i < lit) overlay(sprite, shape(HEART, CREAM), left + 3, 3);
  }
  return sprite;
}

// -------------------------------------------------------------- its strength

/** Its faces, small: tears, wide eyes, a wide smile, and a moon. */
const FACES = [
  [
    '.#######.',
    '#########',
    '#########',
    '#...#...#',
    '##.###.##',
    '#########',
    '.#######.',
    '..##.##..',
    '...###...',
  ],
  [
    '.#######.',
    '#########',
    '#..###..#',
    '#..###..#',
    '#########',
    '####.####',
    '.#######.',
    '..#####..',
    '...###...',
  ],
  [
    '..#####..',
    '.#######.',
    '#########',
    '#..###..#',
    '##.###.##',
    '#########',
    '#.......#',
    '.##.#.##.',
    '..#####..',
  ],
  [
    '..#####..',
    '.#######.',
    '###...###',
    '##.....##',
    '##.....##',
    '##.....##',
    '###...###',
    '.#######.',
    '..#####..',
  ],
] as const;
const BROKEN = [
  '.##......',
  '####..##.',
  '###..####',
  '#.......#',
  '.........',
  '##....###',
  '.##..##..',
  '..#......',
  '.........',
] as const;

/** Its faces for the book, or their shapes alone. */
export function drawFaces(met: boolean): Sprite {
  const each = 12;
  const sprite = blank(FACES.length * each + 1, 13);
  FACES.forEach((rows, i) => {
    const at = 2 + i * each;
    const whole = rows.map((row) =>
      row.replace(/(?<=#)\.+(?=#)/g, (gap) => '#'.repeat(gap.length)),
    );
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      overlay(sprite, shape(whole, DARK), at + dx, 2 + dy);
    }
    overlay(sprite, shape(whole, met ? NAVY : DARK), at, 2);
    if (met) overlay(sprite, shape(rows, i === 3 ? BLUE : CREAM), at, 2);
  });
  return sprite;
}

/** The four faces in a row, and what is left of the one in front. */
export function drawStrength(
  width: number,
  phase: number,
  strength: number,
  tired: number,
): Sprite {
  const [each, face] = [13, 9];
  const faces = FACES.length * each + 1;
  const bar = width - faces - 1;
  const sprite = blank(width, face + 4);
  FACES.forEach((rows, i) => {
    const broken = i < phase;
    const front = i === phase;
    fill(sprite, i * each, 0, each + 1, face + 4, DARK);
    fill(sprite, i * each + 1, 1, each - 1, face + 2, front ? LIFT : NAVY);
    const colour = front ? CREAM : broken ? MUTED : SHADE;
    overlay(sprite, shape(broken ? BROKEN : rows, broken ? MUTED : colour), i * each + 2, 2);
    if (front) fill(sprite, i * each + 1, face + 2, each - 1, 1, GOLD);
  });
  overlay(sprite, frame(bar, face + 4, NAVY), faces + 1, 0);
  const room = bar - 4;
  const left = faces + 3;
  const filled = Math.round(Math.min(1, Math.max(0, strength)) * room);
  // What everybody has just pulled off it is left to be seen for a moment.
  const was = Math.round(Math.min(1, Math.max(0, tired)) * room);
  fill(sprite, left, 2, was, face, ORANGE);
  fill(sprite, left, 2, filled, face, phase === 3 ? BLUE : VIOLET);
  fill(sprite, left, 2, filled, 1, CREAM);
  // Half way it breaks loose.
  fill(sprite, left + Math.round(room / 2), 2, 1, face, DARK);
  return sprite;
}

// -------------------------------------------------------------- the meter that wakes it

const SHUT = ['.......', '.......', '#.....#', '.#####.'] as const;
const HALF = ['.......', '.#####.', '#..#..#', '.#####.'] as const;
const OPEN = ['..###..', '.#...#.', '#..#..#', '.#####.'] as const;

/** Six eyes that open as it stirs, over a thin bar. */
export function drawStir(share: number): Sprite {
  const each = 9;
  const width = 6 * each + 3;
  const sprite = blank(width, 12);
  const sixths = share * 6;
  for (let i = 0; i < 6; i++) {
    const at = 2 + i * each;
    const open = sixths - i;
    const rows = open >= 1 - 1e-6 ? OPEN : open >= 0.5 ? HALF : SHUT;
    overlay(sprite, shape(rows, open >= 1 - 1e-6 ? CREAM : MUTED), at, 0);
  }
  fill(sprite, 0, 6, width, 5, DARK);
  fill(sprite, 1, 7, width - 2, 3, NAVY);
  const room = width - 2;
  fill(sprite, 1, 7, Math.round(Math.min(1, share) * room), 3, share >= 1 ? GOLD : BLUE);
  return sprite;
}
