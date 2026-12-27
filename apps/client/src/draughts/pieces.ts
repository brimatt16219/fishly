import { drawnWith, GEAR_COLORS } from '../ui/gearIcons';
import { blank, overlay, type Sprite } from '../ui/pixelArt';

/*
 * The pieces of the draughts board, in the letters of `ui/gearIcons.ts`. The two sides are told
 * apart by their shape as well as by their colour: one is round with a ring in it, the other
 * has corners and a cross. A king of either wears a crown.
 */

/** Pixels across a square of the board, and so across every picture on it. */
export const SQUARE = 14;

const ROUND = [
  '..............',
  '..............',
  '....wwwwww....',
  '...wwwwwwww...',
  '..wwwttttwww..',
  '..wwtwwwwtww..',
  '..wwtwwwwtww..',
  '..wwtwwwwtww..',
  '..wwtwwwwtww..',
  '..wwwttttwww..',
  '..twwwwwwwwt..',
  '...tttttttt...',
  '....tttttt....',
  '..............',
];
const CORNERED = [
  '..............',
  '......rr......',
  '.....rrrr.....',
  '....rrrrrr....',
  '...rrprrprr...',
  '..rrrrpprrrr..',
  '.rrrrrpprrrrr.',
  '.errrprrprrre.',
  '..errrrrrrre..',
  '...errrrrre...',
  '....errrre....',
  '.....erre.....',
  '......ee......',
  '..............',
];
const CROWN = ['y..yy..y', 'yy.yy.yy', 'yyyyyyyy', 'yyyyyyyy', '.oooooo.'];
/** Where a piece may go, and round one that may be moved. */
const SPOT = [
  '..............',
  '..............',
  '..............',
  '..............',
  '......ll......',
  '.....llll.....',
  '....llllll....',
  '....llllll....',
  '.....llll.....',
  '......ll......',
  '..............',
  '..............',
  '..............',
  '..............',
];
const CORNERS = [
  'yyyy......yyyy',
  'y............y',
  'y............y',
  'y............y',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  'y............y',
  'y............y',
  'y............y',
  'yyyy......yyyy',
];
/** One that may be moved, and is not yet taken up: only its corners. */
const HINT = [
  'll..........ll',
  'l............l',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  'l............l',
  'll..........ll',
];

const crown = drawnWith(CROWN, 'k');

/** As it is drawn, without the margin that its dark line may take. */
const cut = (rows: readonly string[], line: string): Sprite => {
  const drawn = drawnWith(rows, line);
  const square = blank(SQUARE, SQUARE);
  for (let y = 0; y < SQUARE; y++) {
    for (let x = 0; x < SQUARE; x++) {
      square.cells[y * SQUARE + x] = drawn.cells[(y + 1) * drawn.width + x + 1] ?? 0;
    }
  }
  return square;
};
const drawn = (rows: readonly string[]): Sprite => cut(rows, 'k');
/** Without a dark line round it. */
const plain = (rows: readonly string[]): Sprite => cut(rows, '.');

const kingOf = (rows: readonly string[]): Sprite => {
  const sprite = drawn(rows);
  overlay(
    sprite,
    crown,
    Math.floor((SQUARE - crown.width) / 2),
    Math.floor((SQUARE - crown.height) / 2),
  );
  return sprite;
};

/** By the letters of a board (`packages/shared/src/draughts.ts`). */
export const PIECES: Readonly<Record<string, Sprite>> = {
  o: drawn(ROUND),
  O: kingOf(ROUND),
  x: drawn(CORNERED),
  X: kingOf(CORNERED),
};
export const MARKS = { spot: drawn(SPOT), taken: plain(CORNERS), may: plain(HINT) };
export const PIECE_COLORS = GEAR_COLORS;
