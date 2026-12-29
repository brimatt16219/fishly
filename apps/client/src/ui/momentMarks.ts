import { fallOn, lampsLit, type ReelSetup, type ReelState, readyOf, waveOn } from '@fishly/shared';
import { BLUE, CREAM, DARK, GOLD, GREEN, LIFT, ORANGE, SHADE } from './palette';
import { blank, fill, overlay, type Sprite, stamp } from './pixelArt';

/*
 * What a rod does at the reel that one can see (`packages/shared/src/moments.ts`), drawn on the
 * track. Each has a shape of its own and a dark edge, so that it reads without colour and on
 * every bar. Places are shares of the track, as in `ReelState`.
 */

export interface MomentPicture {
  /** A front that crosses, and which way it runs. */
  wave?: { at: number; way: 1 | -1 };
  /** What falls: how high it still is, 1 to 0, and whether it is about to go. */
  fall?: { at: number; high: number; isGoing: boolean };
  /** Lamps along the track, and how many burn. */
  lamps?: { lit: number; of: number };
  /** How near a charge, a lid or a hand is, in steps of a share, and what it is. */
  ready?: { kind: 'charge' | 'slam' | 'hand'; share: number };
  /** The fish smoulders: which of two pictures of it. */
  burns?: 0 | 1;
  /** Just struck: how far the ring round the fish has gone, 0 to 1. */
  burst?: { share: number; by: 'charge' | 'lamps' | 'slam' | 'hand' };
}

/** Seconds that a burst is seen. */
const BURST = 0.45;
/** Steps in which a share is shown, so that the picture is not drawn anew each frame. */
const FINE = 20;

export function momentPicture(state: ReelState, setup: ReelSetup): MomentPicture | undefined {
  const { moments, stepsPerSecond } = setup;
  const kept = state.moments;
  if (!moments || !kept) return undefined;
  const { step } = state;
  const picture: MomentPicture = {};
  moments.forEach((moment, i) => {
    const own = kept.each[i];
    if (!own) return;
    const since = (step - own.at) / (BURST * stepsPerSecond);
    if (moment.kind === 'wave') {
      const front = waveOn(moment, step);
      if (front) picture.wave = { at: front.at, way: front.way };
      return;
    }
    if (moment.kind === 'falls') {
      const thing = fallOn(moment, own, step);
      if (thing) {
        const high = Math.ceil(thing.high * FINE) / FINE;
        picture.fall = { at: thing.at, high, isGoing: thing.left < 0.35 };
      }
      return;
    }
    if (since >= 0 && since < 1) {
      picture.burst = { share: Math.floor(since * 8) / 8, by: moment.kind };
    }
    if (moment.kind === 'lamps') {
      // All of them burn for as long as the burst is seen.
      const lit = picture.burst ? moment.count : lampsLit(moment, own);
      picture.lamps = { lit, of: moment.count };
    } else {
      const share = Math.floor(readyOf(moment, own) * FINE) / FINE;
      picture.ready = { kind: moment.kind, share };
    }
  });
  if (step < kept.burnsUntil) {
    picture.burns = Math.floor((step / stepsPerSecond) * 6) % 2 === 0 ? 0 : 1;
  }
  return picture;
}

interface Track {
  left: number;
  top: number;
  room: number;
  tall: number;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A crest that leans the way it runs, foam before it. */
const WAVE = [
  '..###...',
  '.#####..',
  '####.##.',
  '###...#.',
  '###.....',
  '####....',
  '#####...',
  '######..',
  '########',
];
const FOAM = [
  '..###...',
  '.....#..',
  '......#.',
  '......#.',
  '........',
  '........',
  '........',
  '......#.',
  '.....###',
];
const DUMPLING = ['...#...', '..#.#..', '.#####.', '#######', '#######', '.#####.'];
const PLEATS = ['.......', '...#...', '..#.#..', '.#.#.#.', '.......', '.......'];
const FLAMES = [
  ['..#...#..', '.##..##..', '.##.###.#'],
  ['...#...#.', '#..##..#.', '#.###.##.'],
] as const;
const LID = ['.....#.....', '....###....', '..#######..', '.#########.', '###########'];

function put(
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: readonly [number, number],
  flip = false,
): void {
  const picture = stamp(blank(rows[0]?.length ?? 0, rows.length), rows, colour, flip);
  overlay(sprite, picture, left, top);
}

/** The same with a dark line round it. */
function edged(
  sprite: Sprite,
  rows: readonly string[],
  colour: number,
  [left, top]: readonly [number, number],
  flip = false,
): void {
  for (const [x, y] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    put(sprite, rows, DARK, [left + x, top + y], flip);
  }
  put(sprite, rows, colour, [left, top], flip);
}

/** Over the bar and under the fish. */
export function drawMomentsUnder(
  sprite: Sprite,
  { wave, lamps }: MomentPicture,
  { left, top, room, tall }: Track,
): void {
  if (lamps) {
    // Nine little lanterns that hang from the upper edge of the track.
    const step = room / lamps.of;
    for (let i = 0; i < lamps.of; i++) {
      const x = left + Math.round((i + 0.5) * step) - 1;
      const isLit = i < lamps.lit;
      fill(sprite, x - 1, top, 5, 5, DARK);
      fill(sprite, x, top + 1, 3, 3, isLit ? GOLD : LIFT);
      if (isLit) fill(sprite, x + 1, top + 1, 1, 3, CREAM);
      else fill(sprite, x + 1, top + 2, 1, 1, DARK);
    }
  }
  if (wave) {
    const x = left + Math.round(wave.at * room) - 4;
    const y = top + tall - WAVE.length;
    edged(sprite, WAVE, BLUE, [x, y], wave.way < 0);
    put(sprite, FOAM, CREAM, [x, y], wave.way < 0);
  }
}

/** Over the fish. `lies` is where the track is, `fish` where its marker. */
export function drawMomentsOver(
  sprite: Sprite,
  { fall, ready, burns, burst }: MomentPicture,
  lies: Track,
  fish: Box,
): void {
  const { left, top, room, tall } = lies;
  const middle = fish.left + Math.floor(fish.width / 2);
  if (burns !== undefined) {
    const rows = FLAMES[burns];
    put(sprite, rows, ORANGE, [middle - 4, Math.max(top, fish.top - 2)]);
    fill(sprite, middle - 2 + burns * 3, fish.top + fish.height, 2, 1, ORANGE);
  }
  if (ready?.kind === 'hand') drawFingers(sprite, ready.share, lies, fish);
  if (ready?.kind === 'slam' && ready.share > 0) {
    // It hangs over the meter, and comes nearer to the track the longer the fish is held.
    const y = Math.round(ready.share * (top - LID.length));
    if (ready.share >= 0.4) edged(sprite, LID, ORANGE, [middle - 5, y]);
    drawGauge(sprite, ready.share, lies);
  }
  if (ready?.kind === 'charge') drawGauge(sprite, ready.share, lies);
  if (burst) drawBurst(sprite, burst, lies, fish);
  if (fall) {
    const x = Math.min(left + room - 7, Math.max(left, left + Math.round(fall.at * room) - 3));
    const rests = top + tall - DUMPLING.length;
    const y = Math.round(rests * (1 - fall.high));
    if (fall.high > 0) {
      // Where it will lie.
      fill(sprite, x, top + tall - 2, 7, 2, DARK);
      fill(sprite, x + 1, top + tall - 1, 5, 1, CREAM);
    }
    edged(sprite, DUMPLING, fall.isGoing ? SHADE : CREAM, [x, y]);
    put(sprite, PLEATS, fall.isGoing ? CREAM : ORANGE, [x, y]);
  }
}

/** Along the lower edge of the track: it fills from both ends and is whole, and bright, when it meets. */
function drawGauge(sprite: Sprite, share: number, { left, top, room, tall }: Track): void {
  const isFull = share >= 1;
  const half = Math.round((share * room) / 2);
  fill(sprite, left, top + tall - 2, room, 2, DARK);
  for (const x of [left, left + room - half]) {
    fill(sprite, x, top + tall - 1, half, 1, isFull ? CREAM : ORANGE);
  }
  if (!isFull) return;
  fill(sprite, left, top, room, 1, GOLD);
  fill(sprite, left, top + tall - 2, room, 1, GOLD);
}

/** Three fingers to each side of the fish, which close as the hand makes ready. */
function drawFingers(sprite: Sprite, share: number, { left, room, top, tall }: Track, fish: Box) {
  if (share < 0.15) return;
  const apart = Math.round((1 - share) * 12);
  for (const side of [-1, 1]) {
    const x = side < 0 ? fish.left - 3 - apart : fish.left + fish.width + 2 + apart;
    if (x < left + 1 || x > left + room - 2) continue;
    for (const [i, y] of [top, top + Math.floor(tall / 2) - 1, top + tall - 3].entries()) {
      const long = i === 1 ? 5 : 4;
      const from = side < 0 ? x - long + 1 : x;
      fill(sprite, from - 1, y, long + 2, 3, DARK);
      fill(sprite, from, y + 1, long, 1, GREEN);
      fill(sprite, x, y + 1, 1, 1, CREAM);
    }
  }
}

function drawBurst(
  sprite: Sprite,
  { share, by }: NonNullable<MomentPicture['burst']>,
  { left, top, room, tall }: Track,
  fish: Box,
): void {
  const colour = by === 'hand' ? GREEN : by === 'charge' ? ORANGE : GOLD;
  // The whole track rings.
  if (share < 0.5) {
    for (const y of [top, top + tall - 1]) fill(sprite, left, y, room, 1, colour);
  }
  const reach = Math.round(3 + share * (by === 'slam' ? 34 : 24));
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const away = reach - i * 4;
      if (away < 2) continue;
      const x = side < 0 ? fish.left - away : fish.left + fish.width - 1 + away;
      if (x < left || x >= left + room) continue;
      const short = i + (share > 0.5 ? 2 : 0);
      if (tall - short * 2 < 1) continue;
      fill(sprite, x, top + short, 1, tall - short * 2, i === 0 ? CREAM : colour);
    }
  }
  // The lid is down on it.
  if (by === 'slam')
    edged(sprite, LID, ORANGE, [fish.left + Math.floor(fish.width / 2) - 5, top - 3]);
}
