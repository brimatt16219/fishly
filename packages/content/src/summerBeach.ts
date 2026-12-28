import type { Row } from './maps/rows.ts';

/**
 * One beach in two seasons (tasks 5.123.4 and 5.124.2). Out of season it is what the wrong
 * turn of the Half-Pint comes up on: shutters down, deck-chairs stacked, and one that nobody
 * has put away. In June the same huts, stall and chairs are to be laid over Lanternquay, open.
 * Every model has a variant for each (`tools/models/summer_beach.py`), so that a piece is
 * placed once, round the middle of the beach with the sea to the front (z upwards).
 */
export const BEACH_SEASONS = ['shut', 'june'] as const;
export type BeachSeason = (typeof BEACH_SEASONS)[number];

interface Piece {
  model: string;
  x: number;
  z: number;
  turn?: number;
  /** Its variant in each season. Left out of one, it is not there then. */
  shut?: number;
  june?: number;
}

/** The huts are numbered 1, 2 and 2, as they always were. */
export const BEACH_PIECES: readonly Piece[] = [
  { model: 'beach-hut', x: -11.2, z: -6.2, shut: 0, june: 3 },
  { model: 'beach-hut', x: -8.9, z: -6.3, shut: 1, june: 4 },
  { model: 'beach-hut', x: -6.6, z: -6.2, shut: 2, june: 5 },
  { model: 'beach-stall', x: 2.6, z: -5.8, shut: 0, june: 1 },
  { model: 'beach-chairs', x: 7.6, z: -5.6, turn: -10, shut: 0 },
  { model: 'beach-chairs', x: 9.6, z: -5.2, turn: 14, shut: 1 },
  { model: 'beach-parasols', x: 5.8, z: -6.2, turn: 20, shut: 0 },
  { model: 'beach-chair', x: -8.6, z: 0.8, turn: 8, shut: 0, june: 0 },
  { model: 'beach-chair', x: -5.4, z: 1, turn: -6, june: 1 },
  { model: 'beach-chair', x: 6, z: 0.6, turn: 4, june: 2 },
  { model: 'beach-parasol', x: -7.2, z: 0.2, june: 0 },
  { model: 'beach-parasol', x: 7.4, z: 0, june: 1 },
  { model: 'beach-boats', x: 11.6, z: -1.6, turn: -70, shut: 0, june: 1 },
  { model: 'beach-notice', x: -3.6, z: -3.4, turn: 6, shut: 0 },
  { model: 'beach-notice', x: 10.8, z: 1.6, turn: -24, shut: 1 },
  { model: 'beach-notice', x: -12, z: 1.4, turn: 26, shut: 2 },
  { model: 'beach-gull', x: 3.4, z: 1.7, turn: 150, shut: 0 },
];

/** What stands on it in one season, so high, as rows of a room or an island. */
export const beachIn = (season: BeachSeason, y: number): Row[] =>
  BEACH_PIECES.flatMap(({ model, x, z, turn = 0, ...of }): Row[] => {
    const variant = of[season];
    return variant === undefined ? [] : [[model, x, y, z, turn, variant]];
  });

/** How much of its box each of them blocks. */
export const BEACH_BLOCKING: Readonly<Record<string, number>> = {
  'beach-hut': 0.9,
  'beach-stall': 0.92,
  'beach-chairs': 0.8,
  'beach-parasols': 0.7,
  'beach-chair': 0.5,
  'beach-parasol': 0.3,
  'beach-boats': 0.75,
  'beach-notice': 0.5,
  'beach-gull': 0.4,
};
