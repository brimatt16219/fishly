import { INNS } from './inns.ts';
import type { LessonId } from './schoolTypes.ts';

/**
 * Potions that help for a time and drinks that are only daft (task 5.79).
 * They are drunk where they are poured. They cost coins, or parts to brew
 * them from, and never money. Two of one kind do not add up: the second only
 * begins the time anew.
 */
export interface Drink {
  id: string;
  name: string;
  /** What it does, as whoever pours it says. */
  words: string;
  /** Coins at level 0, and so many more for each level, so that it is never next to nothing. */
  price: { base: number; level: number };
  /** Parts it can be brewed from in place of coins, by id. */
  brew?: Readonly<Record<string, number>>;
  seconds: number;
  /** Nobody pours it: it comes with a catch, on the rod for it. Only the last of these helps. */
  byRod?: true;
  /**
   * No drink at all, but a small spell from the castle school of Duskquill: whoever has passed this
   * lesson says it wherever they are, for nothing, and then has to rest (`SPELL_REST`).
   */
  spell?: LessonId;
  gives:
    | {
        /** Counts with all other luck of the moment, under its cap of twice. */
        luck?: number;
        /** So many times as long until a bite. */
        wait?: number;
        /** How much likelier Giants are. */
        giants?: number;
      }
    /** Nothing but a sight: they dance, or stand as a statue, until they walk. */
    | { daft: 'dance' | 'stone' };
}

/** What comes with a catch on the Last Straw, in the order of the model's versions. Nobody of any age minds what is in them. */
const ROD_DRINKS: readonly Drink[] = [
  {
    id: 'foghorn-float',
    name: 'Foghorn Float',
    words: 'It hoots when you drink. Bites come an eighth sooner for three minutes.',
    gives: { wait: 0.88 },
  },
  {
    id: 'barnacle-fizz',
    name: 'Barnacle Fizz',
    words: 'It clings to the glass. A fifth more luck for three minutes, never past twice in all.',
    gives: { luck: 1.2 },
  },
  {
    id: 'kraken-cocoa',
    name: 'Kraken Cocoa',
    words: 'Something waves from the cup. Giants come two fifths more often for three minutes.',
    gives: { giants: 1.4 },
  },
  {
    id: 'sour-seaweed',
    name: 'Sour Seaweed Shake',
    words: 'Your ears go green. A little luck and quicker bites for three minutes.',
    gives: { luck: 1.1, wait: 0.94 },
  },
].map((drink) => ({
  ...drink,
  price: { base: 0, level: 0 },
  seconds: 180,
  byRod: true as const,
}));
export const FROM_THE_STRAW: readonly string[] = ROD_DRINKS.map(({ id }) => id);

/** Seconds from one small spell until the next, whichever it is. */
export const SPELL_REST = 600;
/** What the three first lessons of the castle school teach on the side. Each helps less than any potion. */
export const SPELLS: readonly Drink[] = [
  {
    id: 'spell-after-you',
    name: 'After You',
    words: 'You say it to the water, politely. Bites come a little sooner for two minutes.',
    spell: 'signs',
    gives: { wait: 0.92 },
  },
  {
    id: 'spell-second-helping',
    name: 'Second Helping',
    words: 'Whatever is down there eats up. Giants come a little more often for two minutes.',
    spell: 'kettle',
    gives: { giants: 1.2 },
  },
  {
    id: 'spell-borrowed-light',
    name: 'Borrowed Light',
    words: 'One star, to be given back. A little more luck for two minutes, never past twice.',
    spell: 'stars',
    gives: { luck: 1.1 },
  },
].map((one) => ({
  ...one,
  spell: one.spell as LessonId,
  price: { base: 0, level: 0 },
  seconds: 120,
}));

export const DRINKS: readonly Drink[] = [
  {
    id: 'clover-fizz',
    name: 'Clover Fizz',
    words: 'A quarter more luck for ten minutes, though never past twice in all.',
    price: { base: 60, level: 5 },
    brew: { 'sea-oak': 1, 'harbour-amber': 1 },
    seconds: 600,
    gives: { luck: 1.25 },
  },
  {
    id: 'ginger-hurry',
    name: 'Ginger Hurry',
    words: 'Bites come sooner for ten minutes. They can smell it on you.',
    price: { base: 40, level: 4 },
    brew: { 'tarred-twine': 1, 'coral-twig': 1 },
    seconds: 600,
    gives: { wait: 0.85 },
  },
  {
    id: 'tall-order',
    name: 'Tall Order',
    words: 'Giants come half as often again for ten minutes.',
    price: { base: 60, level: 5 },
    brew: { 'brass-scale': 1, 'singing-reed': 1 },
    seconds: 600,
    gives: { giants: 1.5 },
  },
  {
    id: 'jig-juice',
    name: 'Jig Juice',
    words: 'Good for nothing. Your feet will not agree.',
    price: { base: 15, level: 0 },
    seconds: 20,
    gives: { daft: 'dance' },
  },
  {
    id: 'statue-squash',
    name: 'Statue Squash',
    words: 'It sets rather quickly. Walk it off when you are bored.',
    price: { base: 15, level: 0 },
    seconds: 30,
    gives: { daft: 'stone' },
  },
  ...ROD_DRINKS,
  ...SPELLS,
];

/** Who lets a player brew at their kettles only once they have passed the lesson for it. */
export const BREWERS: Readonly<Record<string, LessonId>> = { 'bartholomew-scald': 'kettle' };

/** Who pours them: Nell on the first beach, the keeper of every inn, and whoever teaches it. */
export const POURERS: readonly string[] = [
  'nell',
  ...INNS.map(({ person }) => person),
  ...Object.keys(BREWERS),
];

export const drinkPrice = ({ price }: Drink, level: number): number =>
  price.base + price.level * level;
