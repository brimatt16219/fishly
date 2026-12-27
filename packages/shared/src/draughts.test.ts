import { describe, expect, it } from 'vitest';
import {
  afterMove,
  colOf,
  type DraughtsGame,
  type DraughtsSide,
  draughtsMoves,
  FRESH_BOARD,
  houseMove,
  newGame,
  piecesOf,
  playMove,
  readDraughtsRequest,
  rowOf,
} from './draughts.ts';
import { stream } from './random.ts';

const QUIET = 80;

/** A board with these pieces on these squares. */
const board = (pieces: Record<number, string>): string =>
  Array.from({ length: 32 }, (_, i) => pieces[i] ?? '.').join('');
const game = (pieces: Record<number, string>, turn: DraughtsSide): DraughtsGame => ({
  board: board(pieces),
  turn,
  quiet: 0,
  seen: new Map(),
});

describe('draughts', () => {
  it('has every piece on a dark square, and seven moves to begin with', () => {
    for (let i = 0; i < 32; i++) expect((rowOf(i) + colOf(i)) % 2).toBe(1);
    expect(draughtsMoves(FRESH_BOARD, 0)).toHaveLength(7);
    expect(draughtsMoves(FRESH_BOARD, 1)).toHaveLength(7);
  });

  it('counts as many games as there are known to be', () => {
    const count = (now: string, side: DraughtsSide, depth: number): number =>
      depth === 0
        ? 1
        : draughtsMoves(now, side).reduce(
            (sum, move) => sum + count(afterMove(now, move), side === 0 ? 1 : 0, depth - 1),
            0,
          );
    // The known numbers of English draughts, which hold captures, chains and crowning.
    expect([1, 2, 3, 4, 5, 6, 7].map((depth) => count(FRESH_BOARD, 0, depth))).toEqual([
      7, 49, 302, 1469, 7361, 36768, 179740,
    ]);
  });

  it('lets nobody pass a capture by, or stop in the middle of a chain', () => {
    // 5 is in row 1, 9 in row 2 beside it; behind it 14, then 18 and 23.
    const now = game({ 5: 'o', 9: 'x', 18: 'x', 0: 'o', 31: 'x' }, 0);
    const moves = draughtsMoves(now.board, 0);
    expect(moves).toEqual([[5, 14, 23]]);
    expect(playMove(now, [0, 4], QUIET)).toBeUndefined();
    expect(playMove(now, [5, 14], QUIET)).toBeUndefined();
    const after = playMove(now, [5, 14, 23], QUIET);
    expect(after?.board).toBe(board({ 0: 'o', 23: 'o', 31: 'x' }));
    expect(after?.turn).toBe(1);
  });

  it('crowns a man on the far row, which ends its turn, and lets a king go back', () => {
    // It lands on 29 by a capture. As a king it could take 26 on its way back, but not in this turn.
    const now = game({ 22: 'o', 25: 'x', 26: 'x', 0: 'o' }, 0);
    const crowned = playMove(now, [22, 29], QUIET);
    expect(crowned?.board).toBe(board({ 0: 'o', 26: 'x', 29: 'O' }));
    expect(draughtsMoves(board({ 14: 'o' }), 0)).toHaveLength(2);
    expect(draughtsMoves(board({ 14: 'O' }), 0)).toHaveLength(4);
  });

  it('lets a king take in a ring and end where it began', () => {
    const ring = board({ 5: 'O', 8: 'x', 9: 'x', 16: 'x', 17: 'x' });
    const moves = draughtsMoves(ring, 0);
    expect(moves.some((path) => path.length === 5 && path[4] === 5)).toBe(true);
    const path = moves.find((one) => one.length === 5) as number[];
    expect(piecesOf(afterMove(ring, path), 1)).toBe(0);
    expect(piecesOf(afterMove(ring, path), 0)).toBe(1);
  });

  it('is won when the other side cannot move, and drawn when nothing comes of it', () => {
    expect(playMove(game({ 5: 'o', 9: 'x' }, 0), [5, 14], QUIET)?.won).toBe(0);
    // Two kings in far corners, back and forth.
    let now: DraughtsGame | undefined = game({ 0: 'O', 31: 'X' }, 0);
    const back = [
      [0, 4],
      [31, 27],
      [4, 0],
      [27, 31],
    ] as const;
    let moves = 0;
    while (now && now.won === undefined && moves < 40) {
      now = playMove(now, back[moves % 4] as readonly number[], QUIET);
      moves++;
    }
    expect(now?.won).toBe('nobody');
    expect(moves).toBeLessThan(14);
    // And by the count of quiet moves.
    const long = { ...game({ 0: 'O', 31: 'X' }, 0), quiet: QUIET - 1 };
    expect(playMove(long, [0, 5], QUIET)?.won).toBe('nobody');
    expect(playMove({ ...long, won: 'nobody' }, [0, 5], QUIET)).toBeUndefined();
  });

  it('has the townsperson play by the rules to an end, and beat whoever does not look', () => {
    let wins = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const draw = stream(seed, 'draughts test');
      let now = newGame();
      for (let i = 0; i < 400 && now.won === undefined; i++) {
        const moves = draughtsMoves(now.board, now.turn);
        const path =
          now.turn === 1
            ? houseMove(now.board, 1, 3, draw)
            : moves[Math.floor(draw() * moves.length)];
        const next = playMove(now, path ?? [], QUIET);
        if (!next) throw new Error('A move that may not be made');
        now = next;
      }
      expect(now.won).toBeDefined();
      if (now.won === 1) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(5);
  });

  it('reads only requests that are ones', () => {
    expect(readDraughtsRequest({ type: 'move', path: [8, 12] })).toEqual({
      type: 'move',
      path: [8, 12],
    });
    for (const bad of [
      null,
      { type: 'win' },
      { type: 'move' },
      { type: 'move', path: [1] },
      { type: 'move', path: [1, 32] },
      { type: 'move', path: [1, 2.5] },
      { type: 'move', path: Array(40).fill(1) },
    ]) {
      expect(readDraughtsRequest(bad)).toBeUndefined();
    }
  });
});
