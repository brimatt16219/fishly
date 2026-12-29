import { at } from './maps/quayPlaces.ts';

/**
 * The draughts board on the green of the quiet quarter, before the inn (task 5.49). Two players, or one and a
 * townsperson who does not need to see it. Nothing is staked and nothing is won: to have
 * played one game to its end is one of the Firsts, once. The rules are in
 * `packages/shared/src/draughts.ts`, and the room keeps every board.
 */
export interface DraughtsRules {
  x: number;
  z: number;
  reach: number;
  /** Whoever waits for somebody to play with is let go once they are so far from it. */
  leaves: number;
  /** Seconds for a move against a player, and against the townsperson, who has all day. */
  seconds: { player: number; house: number };
  /** The game is a draw after so many moves by both together without a capture or a man moved. */
  quiet: number;
  /** Who plays when nobody else is there, how long they think, and how many moves ahead. */
  house: { person: string; thinks: number; looks: number };
  /** What they say when a game with them is over, by how it went for the player. */
  says: { won: readonly string[]; lost: readonly string[]; drawn: readonly string[] };
}

export const DRAUGHTS: DraughtsRules = {
  ...at.green(-1.5, -0.5),
  reach: 2,
  leaves: 9,
  seconds: { player: 45, house: 300 },
  quiet: 80,
  house: { person: 'bascombe', thinks: 1.4, looks: 4 },
  says: {
    won: [
      'You had me there. I heard it coming, and could not get my feet out of the way.',
      'Well played. I shall say that the sun was in my eyes. I was not even looking.',
    ],
    lost: [
      'That is the game. I play it from the pier, you know. I have not seen that board since spring.',
      'Mine. Do not mind it. I have had sixty years, and very few bites.',
    ],
    drawn: ['Nobody, then. That is how most of them ought to end.'],
  },
};
