import type { Opens } from './insideTypes.ts';

/**
 * Talking somebody round (a step `persuade` of a quest), and a case: something that
 * happened, a few who might have done it, and what there is to see and to hear of it.
 * Who it was is drawn for each player, and only the room knows. How to write one is in
 * `packages/content/README.md`, "Somebody to talk round, and a case".
 */

/** Something a player may say to somebody who has to be talked round. */
export interface PersuadeAnswer {
  /** A short word, unique in its round. Saved with the player until the talk is over. */
  id: string;
  /** On the button. */
  say: string;
  /** What is said to it. In a case only the first round has one: what is asked next. */
  answer: string;
  /** It can be said only by somebody who has done or found something; `hint` stands there until then. */
  opens?: Opens;
  hint?: string;
}

export interface PersuadeRound {
  /** What they say, before an answer is given. */
  says: readonly string[];
  answers: readonly PersuadeAnswer[];
}

/**
 * Which answers get anywhere, by the id of the quest: a list for each round. In a case
 * nobody is told before the last round, and what is right follows from who it was.
 */
export type Persuasion =
  { by: 'rounds'; goes: readonly (readonly string[])[] } | { by: 'case'; case: string };

/** One of those who might have done it. */
export interface Suspect {
  /** Their id among the townsfolk, and that of their name in the accusation. */
  person: string;
  /** What they do as not all of the others do, by the spot it shows at. */
  marks: Readonly<Record<string, string>>;
  /** The spot where one can hear whether they told the truth about where they were. */
  alibi: string;
  /** Why they did it. */
  truth: readonly string[];
  /** What they own up to when they are accused of it for nothing. */
  thanks: string;
}

/** Something to see or to hear, which is another thing by who it was. */
export interface Clue {
  /** The spot of the quest it is at, by its id. */
  spot: string;
  /** What it is called among a player's notes. */
  name: string;
  /** What is read there: by a mark of whoever it was, or by whether an alibi holds. */
  reads: Readonly<Record<string, readonly string[]>>;
  /** What stands there, by the same words, where it can be seen. */
  models?: Readonly<Record<string, string>>;
}

export interface CaseRules {
  /** The quest it is, and its id. */
  id: string;
  suspects: readonly Suspect[];
  clues: readonly Clue[];
  /** What comes of accusing one who is no suspect at all, by their id. */
  others: Readonly<Record<string, string>>;
}

/** The words of a clue at the spot of an alibi, and the one of a clue that is the same whoever it was. */
export type AlibiWord = 'holds' | 'fails';
export type SameWord = 'same';
