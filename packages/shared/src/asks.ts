import type { DaftSize } from '@fishly/content';
import { isPanes, type Panes } from './rootWindow.ts';

/**
 * What page and room say about the cards of the Lending Rocks, Nuisance, and the window on the
 * lighthouse (tasks 5.105 and 5.51). Nothing here holds an answer: the page is told the lines of
 * a card, the task it has to do now, and how many panes sat right.
 */
export type AskRequest =
  /** Opens the drawer: draws a card if there is none and one is due. */
  | { type: 'cards' }
  /** Says which fish the card is about. */
  | { type: 'name'; fish: string }
  /** Lets Nuisance have its way. */
  | { type: 'daft'; size: DaftSize }
  | { type: 'window' }
  | { type: 'shut'; panes: Panes }
  /** Picks the sky by a drop. */
  | { type: 'pick'; drop: string };

/**
 * Why not. `away`: too far off. `none`: there is nothing to do here, or not for them. `had`:
 * Nuisance has had its fun with them. `full`: enough for a day. `day`: the window listens by
 * night only. `taken`: somebody has picked for tonight. `yours`: they picked the last. `held`: the
 * sky is somebody's, or a rare one. `same`: it is that now.
 */
export type AskProblem =
  'away' | 'none' | 'had' | 'full' | 'day' | 'taken' | 'yours' | 'held' | 'same' | 'trading';

/** The drawer as it stands for one player. */
export interface CardsView {
  read: number;
  /** Cards that may still be drawn today. */
  left: number;
  /** Different fish in their book, while those are too few. */
  thin?: number;
  card?: { lines: string[]; wrong: number };
}

export interface WindowView {
  /** The drops they have, by id. */
  drops: string[];
  panes: Panes;
  /** Panes that set themselves. */
  set: number[];
  shuts: number;
  right?: number;
  solved: boolean;
  /** Who picked the sky of this night, and why it cannot be picked now, if it cannot. */
  by?: string;
  problem?: AskProblem;
}

export type AskMessage =
  | ({ type: 'cards' } & CardsView)
  /** What came of a name. `line` is the first that is not so of it, from 0. `was`: the card has gone back. */
  | { type: 'named'; right: true; fish: string; coins: number; xp: number }
  | { type: 'named'; right: false; fish: string; line: number; was?: string }
  /** Where Nuisance is, and for how many seconds yet, or for how long it is on its way. */
  | { type: 'beast'; spot?: number; left: number }
  /** What it wants now: which of how many, by its id, and within how many seconds. */
  | { type: 'wants'; task: string; at: number; of: number; left: number }
  /** It is over: it laughed to the end, or lost interest. */
  | { type: 'laughed'; coins: number; xp: number }
  | { type: 'bored' }
  | ({ type: 'window' } & WindowView)
  | { type: 'solved'; coins: number; xp: number }
  /** The root has let go of a drop: how many they have now. */
  | { type: 'drop'; drop: string; count: number }
  /** To everybody. */
  | { type: 'picked'; who: string; drop: string }
  | { type: 'refused'; about: 'cards' | 'beast' | 'window'; problem: AskProblem };

const ID = /^[a-z0-9-]{1,48}$/;
const isId = (value: unknown): value is string => typeof value === 'string' && ID.test(value);

/** A request from a browser, or nothing if it is not one. */
export function readAskRequest(value: unknown): AskRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, fish, size, panes, drop } = value as Record<string, unknown>;
  switch (type) {
    case 'cards':
    case 'window':
      return { type };
    case 'name':
      return isId(fish) ? { type, fish } : undefined;
    case 'daft':
      return size === 'small' || size === 'daft' ? { type, size } : undefined;
    case 'shut':
      return isPanes(panes, 6) ? { type, panes: [...panes] } : undefined;
    case 'pick':
      return isId(drop) ? { type, drop } : undefined;
    default:
      return undefined;
  }
}
