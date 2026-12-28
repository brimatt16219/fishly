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
import type { BossArt } from './BossHud';
import type { LinePicture } from './BossLine';
import { drawSong } from './drawSong';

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
  const [width, picture, dark, pulled] = line;
  const { song } = picture;
  if (!dress || !bar) return song ? drawSong(width, song) : drawLine(...line);
  const { rim } = inksOf(bar);
  const core = song ? drawSong(width, song, rim) : drawLine(width, picture, dark, pulled, rim);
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
    if (attack.kind === 'rime') drawRime(sprite, attack, picture.step, top + 2, room, tall);
    else if (attack.kind === 'whirl' || attack.kind === 'beam' || attack.kind === 'charge') {
      drawStretch(sprite, attack, picture.step, top + 2, room, tall);
    }
  }
  for (const attack of picture.attacks) {
    if (attack.kind === 'gust') drawGust(sprite, attack, picture.step, top + 2, room, tall);
    if (attack.kind === 'hush') drawHush(sprite, attack, picture.step, top + 2, room, tall);
    if (attack.kind === 'echo') drawEcho(sprite, attack, picture, top + 2, room, tall);
  }
  const barColour = picture.held ? VIOLET : picture.inside ? GREEN : LIFT;
  // The bar leaves what is under it to be seen above and below it.
  fill(sprite, left, top + 5, wide, tall - 6, barColour);
  fill(sprite, left, top + 2, 1, tall, CREAM);
  fill(sprite, left + wide - 1, top + 2, 1, tall, CREAM);
  for (const attack of picture.attacks) {
    if (attack.kind === 'hands') drawHands(sprite, attack, picture.step, top + 2, room, tall);
    if (attack.kind === 'tine' && picture.broken !== attack.from) {
      drawTine(sprite, attack, picture, top, room);
    }
    if (attack.kind === 'beat') drawBeat(sprite, attack, picture.step, top, width);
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

/**
 * An echo: bows of sound along the edges of the track, far apart as it comes. While it
 * lasts they run the way it pushes: right for a hand that was down, and left for one that was up.
 */
function drawEcho(
  sprite: Sprite,
  attack: LineAttack,
  { step, echoes }: LinePicture,
  top: number,
  room: number,
  tall: number,
): void {
  const blows = step >= attack.from;
  const way = echoes ? 1 : -1;
  const run = blows ? Math.floor(step / 3) * way : 0;
  const middle = (tall - 1) / 2;
  for (let x = 0; x < room; x++) {
    for (let y = 0; y < tall; y++) {
      const bow = Math.round((Math.abs(y - middle) / middle) ** 2 * 3) * way;
      const on = (((x + bow - run) % 12) + 12) % 12;
      if (on > (blows ? 1 : 0)) continue;
      fill(sprite, 2 + x, top + y, 1, 1, blows ? (echoes ? GOLD : CREAM) : MUTED);
    }
  }
}

/**
 * A hush: the track is a lid that opens, row by row from the middle, and through it one eye
 * looks along it. While it does, the bar goes slowly, and every press is heard.
 */
function drawHush(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  room: number,
  tall: number,
): void {
  const looks = step >= attack.from;
  const share = Math.min(1, (step - attack.shown) / Math.max(1, attack.from - attack.shown));
  const open = Math.round((share * (tall - 3)) / 2);
  const middle = Math.floor(tall / 2);
  fill(sprite, 2, top, room, tall, SHADE);
  fill(sprite, 2, top + middle - open, room, open * 2 + 1, looks ? CREAM : MUTED);
  // The lashes, along the edge of the lid.
  for (let x = 3; x < room; x += 6) fill(sprite, 2 + x, top + middle - open - 1, 1, 2, DARK);
  if (!looks) return;
  // It looks one way, and then the other.
  const at = 2 + Math.round(room * (0.5 + 0.34 * Math.sin((step - attack.from) / 26)));
  fill(sprite, at - 5, top + 1, 11, tall - 2, ORANGE);
  fill(sprite, at - 2, top + 2, 5, tall - 4, DARK);
  fill(sprite, at + 1, top + 3, 2, 2, CREAM);
}

/** A gust: arrowheads along the whole track, the way it blows; far apart as it comes, and close while it does. */
function drawGust(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  room: number,
  tall: number,
): void {
  const way = attack.high > attack.low ? 1 : -1;
  const blows = step >= attack.from;
  const apart = blows ? 9 : 18;
  const run = Math.floor(step / (blows ? 2 : 5)) * way;
  const middle = Math.floor(tall / 2);
  for (let x = 0; x < room; x++) {
    for (let y = 0; y < tall; y++) {
      const tip = x + Math.abs(y - middle) * way - run;
      const on = ((tip % apart) + apart) % apart;
      if (on < 2) fill(sprite, 2 + x, top + y, 1, 1, blows ? CREAM : BLUE);
    }
  }
}

/** Rime: crystals that grow in from below, and then lie over the whole stretch. */
function drawRime(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  room: number,
  tall: number,
): void {
  const from = 2 + Math.round((attack.low / TRACK) * room);
  const to = 2 + Math.round((attack.high / TRACK) * room);
  const share = Math.min(1, (step - attack.shown) / Math.max(1, attack.from - attack.shown));
  for (let x = from; x < to; x++) {
    // Needles of five heights, side by side.
    const needle = Math.round((tall * share * (5 + ((x * 7) % 5))) / 9);
    for (let y = 0; y < Math.min(tall, needle); y++) {
      const colour = (x + y) % 4 === 0 ? CREAM : (x * 3 + y) % 3 ? LIFT : BLUE;
      fill(sprite, x, top + tall - 1 - y, 1, 1, colour);
    }
  }
  if (step >= attack.from) {
    fill(sprite, from, top, to - from, 1, CREAM);
    fill(sprite, from, top + tall - 1, to - from, 1, CREAM);
  }
}

/** A tine: buds first, and then a point across the whole track, with cracks in it as the bar leans on it. */
function drawTine(
  sprite: Sprite,
  attack: LineAttack,
  { step, leans = 0 }: LinePicture,
  top: number,
  room: number,
): void {
  const x = 2 + Math.round((attack.low / TRACK) * room);
  const height = TRACK_HEIGHT;
  if (step < attack.from) {
    const share = (step - attack.shown) / Math.max(1, attack.from - attack.shown);
    const grown = Math.max(2, Math.round((share * (height - 4)) / 2));
    fill(sprite, x - 1, top + height - 2 - grown, 3, grown, GOLD);
    fill(sprite, x, top + 2, 1, height - 4, step % 16 < 8 ? GOLD : 0);
    return;
  }
  fill(sprite, x - 2, top, 5, height, DARK);
  fill(sprite, x - 1, top, 3, height, CREAM);
  fill(sprite, x + 1, top, 1, height, BLUE);
  for (const [dx, y] of [
    [-3, 3],
    [3, 7],
    [-3, 11],
  ] as const) {
    fill(sprite, x + dx, top + y, 1, 2, CREAM);
  }
  const cracks = Math.round(leans * 6);
  for (let i = 0; i < cracks; i++) fill(sprite, x - 1 + (i % 3), top + 2 + i * 2, 1, 2, DARK);
}

/**
 * A beat of its heart: two lights run in along the frame from both ends, and
 * where they meet the whole of it lights up. That is when to let go.
 */
function drawBeat(
  sprite: Sprite,
  attack: LineAttack,
  step: number,
  top: number,
  width: number,
): void {
  const height = TRACK_HEIGHT;
  if (step >= attack.from) {
    for (const [x, y, w, h] of [
      [0, 0, width, 3],
      [0, height - 3, width, 3],
      [0, 0, 3, height],
      [width - 3, 0, 3, height],
    ] as const) {
      fill(sprite, x, top + y, w, h, GOLD);
    }
    return;
  }
  const share = (step - attack.shown) / Math.max(1, attack.from - attack.shown);
  const reach = Math.round((share * width) / 2);
  for (const y of [top, top + height - 2]) {
    fill(sprite, 0, y, reach, 2, ORANGE);
    fill(sprite, width - reach, y, reach, 2, ORANGE);
    fill(sprite, Math.max(0, reach - 3), y, 3, 2, CREAM);
    fill(sprite, width - reach, y, 3, 2, CREAM);
  }
  // Two ticks where they will meet.
  const middle = Math.floor(width / 2);
  fill(sprite, middle - 1, top, 2, 3, CREAM);
  fill(sprite, middle - 1, top + height - 3, 2, 3, CREAM);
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

/** How the phases of a boss are drawn beside its strength. */
export interface PhaseArt {
  /** Nine pixels square each. */
  icons: readonly (readonly string[])[];
  /** What stands in the place of one that is over. */
  done: readonly string[];
  /** The bar's colour in each. */
  colours: readonly number[];
  /** One that is still to come. */
  shows: number;
}

/** The phases of a boss in a row, and what is left of the one in front. */
export function drawPhases(
  width: number,
  phase: number,
  strength: number,
  tired: number,
  { icons, done, colours, shows }: PhaseArt,
): Sprite {
  const [each, face] = [13, 9];
  const faces = icons.length * each + 1;
  const bar = width - faces - 1;
  const sprite = blank(width, face + 4);
  icons.forEach((rows, i) => {
    const broken = i < phase;
    const front = i === phase;
    fill(sprite, i * each, 0, each + 1, face + 4, DARK);
    fill(sprite, i * each + 1, 1, each - 1, face + 2, front ? LIFT : NAVY);
    const colour = front ? CREAM : broken ? MUTED : shows;
    overlay(sprite, shape(broken ? done : rows, broken ? MUTED : colour), i * each + 2, 2);
    if (front) fill(sprite, i * each + 1, face + 2, each - 1, 1, GOLD);
  });
  overlay(sprite, frame(bar, face + 4, NAVY), faces + 1, 0);
  const room = bar - 4;
  const left = faces + 3;
  const filled = Math.round(Math.min(1, Math.max(0, strength)) * room);
  // What everybody has just pulled off it is left to be seen for a moment.
  const was = Math.round(Math.min(1, Math.max(0, tired)) * room);
  fill(sprite, left, 2, was, face, ORANGE);
  fill(sprite, left, 2, filled, face, colours[phase] ?? VIOLET);
  fill(sprite, left, 2, filled, 1, CREAM);
  // Half way it breaks loose.
  fill(sprite, left + Math.round(room / 2), 2, 1, face, DARK);
  return sprite;
}

/** Ithmere's four faces, and what is left of the one in front. */
export const drawStrength = (
  width: number,
  phase: number,
  strength: number,
  tired: number,
): Sprite =>
  drawPhases(width, phase, strength, tired, {
    icons: FACES,
    done: BROKEN,
    colours: [VIOLET, VIOLET, VIOLET, BLUE],
    shows: SHADE,
  });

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

/** Ithmere's: a mask on the bar, four faces in a row, and six eyes. */
export const MASK_ART: BossArt = { pulled: MARK, strength: drawStrength, stir: drawStir };
