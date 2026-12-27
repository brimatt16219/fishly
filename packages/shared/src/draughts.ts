/**
 * Draughts, by the English rules (`packages/content/src/draughts.ts`): whoever can capture
 * must, and to the end of the chain; a man that reaches the far row is crowned, and there its
 * turn ends; a king goes one step either way. Whoever cannot move has lost. The room holds
 * every board and decides by this; the page asks the same to show what may be moved.
 *
 * A board is 32 letters, one for each dark square, from the top left in rows of four: `o` and
 * `O` for the men and kings of side 0, who begins at the top and moves first, `x` and `X` for
 * those of side 1, and `.` for nobody.
 */
export type DraughtsSide = 0 | 1;

export const FRESH_BOARD = `${'o'.repeat(12)}${'.'.repeat(8)}${'x'.repeat(12)}`;

const SQUARES = 32;
const ROWS = 8;
const MEN = ['o', 'x'] as const;
const KINGS = ['O', 'X'] as const;

export const rowOf = (square: number): number => square >> 2;
/** The column, of eight: the first dark square of the top row is the second one across. */
export const colOf = (square: number): number =>
  (square % 4) * 2 + (rowOf(square) % 2 === 0 ? 1 : 0);

function squareAt(row: number, col: number): number | undefined {
  if (row < 0 || row >= ROWS || col < 0 || col >= ROWS || (row + col) % 2 === 0) return undefined;
  return row * 4 + (col >> 1);
}

export const ownerOf = (piece: string | undefined): DraughtsSide | undefined =>
  piece === 'o' || piece === 'O' ? 0 : piece === 'x' || piece === 'X' ? 1 : undefined;
export const isKing = (piece: string | undefined): boolean => piece === 'O' || piece === 'X';
const other = (side: DraughtsSide): DraughtsSide => (side === 0 ? 1 : 0);
const lastRow = (side: DraughtsSide): number => (side === 0 ? ROWS - 1 : 0);

const WAYS = [
  [1, -1],
  [1, 1],
  [-1, -1],
  [-1, 1],
] as const;

/** For each square, its neighbours and what lies behind them, each way: down for the first two. */
const NEXT = Array.from({ length: SQUARES }, (_, square) =>
  WAYS.map(([down, right]) => ({
    down,
    near: squareAt(rowOf(square) + down, colOf(square) + right),
    far: squareAt(rowOf(square) + down * 2, colOf(square) + right * 2),
  })),
);

const goes = (piece: string, down: number): boolean =>
  isKing(piece) || down === (ownerOf(piece) === 0 ? 1 : -1);

/** Every whole chain of captures of a piece that has come to `at`, on a board it has been lifted from. */
function chains(board: string[], piece: string, at: number, path: number[], out: number[][]): void {
  const side = ownerOf(piece) as DraughtsSide;
  let isOver = true;
  for (const { down, near, far } of NEXT[at] ?? []) {
    if (near === undefined || far === undefined || !goes(piece, down)) continue;
    const taken = board[near] ?? '.';
    if (ownerOf(taken) !== other(side) || board[far] !== '.') continue;
    isOver = false;
    const on = [...path, far];
    if (!isKing(piece) && rowOf(far) === lastRow(side)) {
      out.push(on);
      continue;
    }
    board[near] = '.';
    chains(board, piece, far, on, out);
    board[near] = taken;
  }
  if (isOver && path.length > 1) out.push(path);
}

/** Every move a side may make: the squares a piece goes over, from the one it stands on. */
export function draughtsMoves(board: string, side: DraughtsSide): number[][] {
  const captures: number[][] = [];
  const steps: number[][] = [];
  const cells = [...board];
  for (let from = 0; from < SQUARES; from++) {
    const piece = cells[from] ?? '.';
    if (ownerOf(piece) !== side) continue;
    cells[from] = '.';
    chains(cells, piece, from, [from], captures);
    cells[from] = piece;
    if (captures.length > 0) continue;
    for (const { down, near } of NEXT[from] ?? []) {
      if (near !== undefined && goes(piece, down) && cells[near] === '.') steps.push([from, near]);
    }
  }
  return captures.length > 0 ? captures : steps;
}

/** The square between two that a capture goes over, or nothing for a step. */
export function takenBetween(from: number, to: number): number | undefined {
  if (Math.abs(rowOf(from) - rowOf(to)) !== 2) return undefined;
  return squareAt((rowOf(from) + rowOf(to)) / 2, (colOf(from) + colOf(to)) / 2);
}

/** The board after a move that may be made. */
export function afterMove(board: string, path: readonly number[]): string {
  const cells = [...board];
  const from = path[0] ?? 0;
  const to = path[path.length - 1] ?? from;
  const piece = cells[from] ?? '.';
  cells[from] = '.';
  for (let i = 1; i < path.length; i++) {
    const over = takenBetween(path[i - 1] ?? 0, path[i] ?? 0);
    if (over !== undefined) cells[over] = '.';
  }
  const side = ownerOf(piece);
  cells[to] = side !== undefined && rowOf(to) === lastRow(side) ? KINGS[side] : piece;
  return cells.join('');
}

export const samePath = (a: readonly number[], b: readonly number[]): boolean =>
  a.length === b.length && a.every((square, i) => square === b[i]);

/** A game between two, as far as the rules go. */
export interface DraughtsGame {
  board: string;
  turn: DraughtsSide;
  /** Moves by both together since the last capture, or man moved. */
  quiet: number;
  /** How often each board with the same side to move has stood. */
  seen: Map<string, number>;
  /** Who has won, or that nobody has, once it is over. */
  won?: DraughtsSide | 'nobody';
}

export const newGame = (): DraughtsGame => ({
  board: FRESH_BOARD,
  turn: 0,
  quiet: 0,
  seen: new Map([[`${FRESH_BOARD}0`, 1]]),
});

/** A board that has stood so often with the same side to move is a draw. */
const REPEATS = 3;

/** Makes a move for the side whose turn it is, if it may be made. `most` is how many quiet moves are a draw. */
export function playMove(
  game: DraughtsGame,
  path: readonly number[],
  most: number,
): DraughtsGame | undefined {
  if (game.won !== undefined) return undefined;
  const { board, turn } = game;
  if (!draughtsMoves(board, turn).some((one) => samePath(one, path))) return undefined;
  const after = afterMove(board, path);
  const next = other(turn);
  const [from = 0, to = 0] = path;
  const isQuiet = isKing(board[from]) && takenBetween(from, to) === undefined;
  const quiet = isQuiet ? game.quiet + 1 : 0;
  const key = `${after}${next}`;
  // What stood before a capture or a man's step can never stand again.
  const seen = new Map(isQuiet ? game.seen : []);
  const times = (seen.get(key) ?? 0) + 1;
  seen.set(key, times);
  const won =
    draughtsMoves(after, next).length === 0
      ? turn
      : quiet >= most || times >= REPEATS
        ? 'nobody'
        : undefined;
  return { board: after, turn: next, quiet, seen, ...(won !== undefined && { won }) };
}

// ---------------------------------------------------------------- the townsperson

const MAN_WORTH = 100;
const KING_WORTH = 165;
const LOST = 100_000;
/** A chain of captures is followed so much farther than they look ahead, so that none is left half counted. */
const FARTHER = 6;

function worthTo(board: string, side: DraughtsSide): number {
  let sum = 0;
  for (let i = 0; i < SQUARES; i++) {
    const piece = board[i];
    const own = ownerOf(piece);
    if (own === undefined) continue;
    const row = rowOf(i);
    const gone = own === 0 ? row : ROWS - 1 - row;
    const col = colOf(i);
    const middle = col >= 2 && col <= 5 ? 3 : 0;
    // The back row keeps kings from being made.
    const worth = isKing(piece)
      ? KING_WORTH + middle
      : MAN_WORTH + gone * 2 + middle + (gone === 0 ? 8 : 0);
    sum += own === side ? worth : -worth;
  }
  return sum;
}

function search(
  board: string,
  side: DraughtsSide,
  depth: number,
  low: number,
  high: number,
): number {
  const moves = draughtsMoves(board, side);
  const [first] = moves;
  if (!first) return -LOST - depth;
  const isCapture = takenBetween(first[0] ?? 0, first[1] ?? 0) !== undefined;
  if (depth <= 0 && (!isCapture || depth <= -FARTHER)) return worthTo(board, side);
  let best = Number.NEGATIVE_INFINITY;
  let from = low;
  for (const move of moves) {
    const worth = -search(afterMove(board, move), other(side), depth - 1, -high, -from);
    best = Math.max(best, worth);
    from = Math.max(from, worth);
    if (from >= high) break;
  }
  return best;
}

/** Moves worth no less than this below the best are as good to them, so that no two games are alike. */
const AS_GOOD = 12;
/** Now and then they do not look at all. */
const NODS_OFF = 0.1;

/** What the townsperson moves. `draw` gives numbers from 0 to 1. */
export function houseMove(
  board: string,
  side: DraughtsSide,
  looks: number,
  draw: () => number,
): number[] | undefined {
  const moves = draughtsMoves(board, side);
  if (moves.length < 2) return moves[0];
  const pick = (from: readonly number[][]): number[] | undefined =>
    from[Math.min(from.length - 1, Math.floor(draw() * from.length))];
  if (draw() < NODS_OFF) return pick(moves);
  const rated = moves.map((move) => ({
    move,
    worth: -search(
      afterMove(board, move),
      other(side),
      looks - 1,
      Number.NEGATIVE_INFINITY,
      Number.POSITIVE_INFINITY,
    ),
  }));
  const best = Math.max(...rated.map(({ worth }) => worth));
  return pick(rated.filter(({ worth }) => worth >= best - AS_GOOD).map(({ move }) => move));
}

/** How many a side has left, kings with them. */
export const piecesOf = (board: string, side: DraughtsSide): number =>
  [...board].filter((piece) => piece === MEN[side] || piece === KINGS[side]).length;

// ---------------------------------------------------------------- what is said

export type DraughtsRequest =
  /** Waits for somebody, plays with whoever has waited longest, or stops waiting. */
  | { type: 'wait' }
  | { type: 'stop' }
  /** Plays the townsperson. */
  | { type: 'house' }
  | { type: 'move'; path: number[] }
  /** Gives the game up. */
  | { type: 'giveUp' };

/** How a game ended: on the board, by the clock, or because somebody gave up. */
export type DraughtsEnd = 'board' | 'clock' | 'gaveUp';

export interface DraughtsView {
  side: DraughtsSide;
  /** Who sits across, or nothing for the townsperson. */
  against?: string;
  board: string;
  turn: DraughtsSide;
  /** The last move made. */
  last?: number[];
  /** Seconds left for this move. */
  left: number;
  over?: { won?: boolean; how: DraughtsEnd };
}

export type DraughtsProblem = 'away' | 'busy' | 'move';

export type DraughtsMessage =
  /** Who waits at the board for somebody to play with, and whether that is this player. */
  | { type: 'table'; waits?: string; mine?: true }
  | { type: 'game'; game: DraughtsView }
  | { type: 'refused'; problem: DraughtsProblem };

/** The longest chain there can be goes over fewer squares than this. */
const LONGEST = 13;

export function readDraughtsRequest(value: unknown): DraughtsRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, path } = value as Record<string, unknown>;
  if (type === 'wait' || type === 'stop' || type === 'house' || type === 'giveUp') return { type };
  if (type !== 'move' || !Array.isArray(path) || path.length < 2 || path.length > LONGEST)
    return undefined;
  const isSquare = (one: unknown): one is number =>
    Number.isInteger(one) && (one as number) >= 0 && (one as number) < SQUARES;
  return path.every(isSquare) ? { type, path: [...path] } : undefined;
}
