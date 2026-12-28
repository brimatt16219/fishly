import type { OrdinaryWeather } from './types.ts';

/** What a card of Eugenia Vellum's may say of a fish. Those of its name are the last resort. */
export const CARD_FACTS = [
  'area',
  'time',
  'weather',
  'season',
  'bait',
  'rarity',
  'colour',
  'pattern',
  'part',
  'weight',
  'giant',
  'coat',
  'words',
  'letter',
] as const;
export type CardFact = (typeof CARD_FACTS)[number];

/** The colours a card may name. */
export const CARD_COLOURS = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'pink',
  'pale',
  'grey',
  'dark',
] as const;
export type CardColour = (typeof CARD_COLOURS)[number];

export const CARD_PATTERNS = ['bars', 'spots', 'net'] as const;
export type CardPattern = (typeof CARD_PATTERNS)[number];

/** What a fish may have that nothing else on it is taken for. */
export const CARD_PARTS = ['legs', 'claws', 'shell', 'tentacles', 'lure'] as const;
export type CardPart = (typeof CARD_PARTS)[number];

/**
 * The twelve cards of the Lending Rocks that have lost their heading (task 5.105). Each tells
 * of one fish out of the player's own book, drawn by the room (`packages/shared/src/riddles.ts`).
 */
export interface CardRules {
  /** Whom one asks for them, and the quest that begins it. */
  person: string;
  quest: string;
  /** Cards in all, and how many different fish a book must hold before she opens the drawer. */
  cards: number;
  /** Cards a day, whether they are read right or not. */
  daily: number;
  /** Wrong answers after which a card goes back into the drawer. */
  tries: number;
  /** Lines on a card. */
  lines: { least: number; most: number };
  /** Kilograms a fish may be said to have weighed, the lightest first. */
  weights: readonly number[];
  /** For each card read right. */
  pay: { coins: number; xp: number };
  /** Several ways to say each thing. `{it}` is what is told of the fish. */
  says: Readonly<Record<CardFact, readonly string[]>>;
  colours: Readonly<Record<CardColour, string>>;
  patterns: Readonly<Record<CardPattern, string>>;
  parts: Readonly<Record<CardPart, string>>;
  words: Readonly<
    Record<'thin' | 'right' | 'wrong' | 'back' | 'tomorrow' | 'done' | 'hint', string>
  >;
}

/** What the creature with daft tasks may want. The room sees to it that it is done. */
/** `line` is what it says, and `goal` what there is to do, plainly. */
export type DaftTask = { id: string; goal: string; line: string } & (
  | { by: 'emote'; emote: string }
  /** Stand still, or stand still with one's back to it, for so many seconds. */
  | { by: 'still' | 'back'; seconds: number }
  /** Go round it so many times, either way. */
  | { by: 'round'; turns: number }
  /** Go so many metres off, and come back. */
  | { by: 'off'; metres: number }
);

export type DaftSize = 'small' | 'daft';

/** Nuisance, who turns up on known islands and wants daft things done (task 5.105). */
export interface DaftRules {
  name: string;
  /** Its model. */
  model: string;
  /** Seconds from one time it turns up to the next, and how long it stays. */
  every: number;
  stays: number;
  /** Where it turns up. `place` is the island as one says it. */
  spots: readonly { place: string; x: number; z: number; turn: number }[];
  /** How near one has to be to be asked, and how far one may go before it loses interest. */
  reach: number;
  leash: number;
  /** Seconds for each task. */
  within: number;
  tasks: readonly DaftTask[];
  /** How many tasks it is good for, and what share of an hour's fishing each choice pays. */
  asks: Readonly<Record<DaftSize, { label: string; tasks: number; share: number }>>;
  /** Paid at most so often in a day. */
  daily: number;
  words: Readonly<
    Record<'greets' | 'done' | 'bored' | 'gone' | 'had' | 'full' | 'news', readonly string[]>
  >;
}

/** A drop of glass that the root let go of, and the sky it brings. */
export interface RootDrop {
  id: string;
  name: string;
  /** From the palette: glass, and the paint of its button. */
  color: number;
  /** The hidden place where the root was followed for it, and what is said while that is still to do. */
  place: string;
  missing: string;
  /** Left out for the one that lets the window choose. */
  sky?: OrdinaryWeather;
  /** The sky as the button names it. */
  skyName: string;
}

/**
 * What One Root gives once it was followed through all six caves (task 5.51): a window on top of
 * the lighthouse, its panes in an order of each player's own, that chooses the sky of a night.
 */
export interface RootWindowRules {
  x: number;
  z: number;
  /** Which way it looks, in degrees. */
  turn: number;
  reach: number;
  /** As many panes as drops, from the top and on with the clock. */
  drops: readonly RootDrop[];
  /** Each time so many tries were wrong, one more pane sets itself. */
  helps: number;
  pay: { coins: number; xp: number };
  words: Readonly<
    Record<
      | 'bare'
      | 'asks'
      | 'solved'
      | 'done'
      | 'day'
      | 'taken'
      | 'yours'
      | 'held'
      | 'same'
      | 'picked'
      | 'drop',
      string
    >
  >;
}
