import {
  CARD_COLOURS,
  CARD_FACTS,
  CARD_PARTS,
  CARD_PATTERNS,
  type CardColour,
  type CardFact,
  type CardPart,
  type CardPattern,
  type CardRules,
  type FishSpecies,
} from '@fishly/content';
import type { Content, FishSecret } from '@fishly/content/secret';
import type { BookRecord } from './book.ts';
import { LIKINGS } from './likings.ts';
import { ownOrder } from './own.ts';
import type { QuestRecord } from './quests.ts';
import { riddleKey } from './riddle.ts';

/**
 * The twelve cards of the Lending Rocks (task 5.105). Each tells of a fish that is in the
 * player's own book, by true things that the book shows of it from the first catch on: its page,
 * the riddle of its hour and sky, its baits, its looks, its name, and what theirs weighed. Of
 * what a fish likes a card uses the book's own riddle and never the plain words, which the book
 * may still owe them. Server only: the page is sent the finished lines and no more.
 *
 * What is told is sure of a fish, not so, or doubtful: whether something is orange or yellow may
 * be argued. A card is fair if every line is sure of its own fish, and at least one line is surely
 * not so of each other fish in the book.
 */
export type Fits = 'yes' | 'no' | 'doubtful';

/** The record of the cards, among a player's quests. `count` is how many were read right, and only grows. */
export const CARDS_RECORD = 'nameless-cards';

/** A fish with what the player's book says of it. */
export interface CardFish {
  species: FishSpecies;
  secret: Pick<FishSecret, 'prefers'>;
  record: Pick<BookRecord, 'heaviestGrams' | 'giant' | 'coats'>;
}

export interface Card {
  fish: string;
  facts: readonly CardFact[];
  /** The kilograms its line on weight speaks of. */
  weight?: number;
  wrong: number;
}

export interface CardsKept {
  /** The fish of the cards read right, in their order. */
  read: readonly string[];
  /** The day by the calendar, and how many cards were drawn on it. */
  day: string;
  drawn: number;
  /** Cards drawn in all, so that each draw is another. */
  all: number;
  card?: Card;
}

export function readCards(record: Pick<QuestRecord, 'found'> | undefined): CardsKept {
  const after = (what: string): string[] =>
    (record?.found ?? []).flatMap((one) => (one.startsWith(what) ? [one.slice(what.length)] : []));
  const whole = (what: string): number => {
    const value = Number(after(what)[0] ?? 0);
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  };
  const [fish] = after('card:');
  const facts = after('fact:').flatMap((id) => CARD_FACTS.find((fact) => fact === id) ?? []);
  const weight = Number(after('weight:')[0] ?? 0);
  return {
    read: after('read:'),
    day: after('day:')[0] ?? '',
    drawn: whole('drawn:'),
    all: whole('all:'),
    ...(fish &&
      facts.length > 0 && {
        card: { fish, facts, wrong: whole('wrong:'), ...(weight > 0 && { weight }) },
      }),
  };
}

export const writeCards = ({ read, day, drawn, all, card }: CardsKept): string[] => [
  ...read.map((fish) => `read:${fish}`),
  `day:${day}`,
  `drawn:${drawn}`,
  `all:${all}`,
  ...(card
    ? [
        `card:${card.fish}`,
        ...card.facts.map((fact) => `fact:${fact}`),
        ...(card.weight ? [`weight:${card.weight}`] : []),
        `wrong:${card.wrong}`,
      ]
    : []),
];

// ------------------------------------------------------------ what can be told of a looks

/** Hue in degrees, and saturation and lightness from 0 to 1. */
function shadeOf(color: number): { h: number; s: number; l: number } {
  const r = (color >> 16) / 255;
  const g = ((color >> 8) & 255) / 255;
  const b = (color & 255) / 255;
  const most = Math.max(r, g, b);
  const wide = most - Math.min(r, g, b);
  const l = most - wide / 2;
  if (wide === 0) return { h: 0, s: 0, l };
  const sixth = most === r ? (g - b) / wide : most === g ? (b - r) / wide + 2 : (r - g) / wide + 4;
  return { h: sixth * 60, s: wide / (1 - Math.abs(2 * l - 1)), l };
}

type Range = readonly [from: number, to: number];
/** The hues that are surely a colour, and those that somebody might still call by it. */
const HUES: Readonly<Partial<Record<CardColour, { sure: Range; some: Range }>>> = {
  red: { sure: [-10, 8], some: [-34, 26] },
  orange: { sure: [20, 34], some: [2, 52] },
  yellow: { sure: [46, 60], some: [28, 80] },
  green: { sure: [90, 150], some: [54, 188] },
  blue: { sure: [200, 236], some: [162, 262] },
  purple: { sure: [262, 290], some: [234, 328] },
  pink: { sure: [318, 344], some: [284, 366] },
};

const isIn = (h: number, [from, to]: Range): boolean =>
  [h - 360, h, h + 360].some((one) => one >= from && one <= to);

/** Whether somebody would call this colour by that name. */
export function callsIt(color: number, name: CardColour): Fits {
  const { h, s, l } = shadeOf(color);
  if (name === 'pale') return l > 0.84 ? 'yes' : l > 0.68 ? 'doubtful' : 'no';
  if (name === 'dark') return l < 0.17 ? 'yes' : l < 0.34 ? 'doubtful' : 'no';
  if (name === 'grey') {
    if (s < 0.1 && l > 0.35 && l < 0.7) return 'yes';
    return s < 0.34 ? 'doubtful' : 'no';
  }
  const hues = HUES[name];
  if (!hues || s < 0.06 || !isIn(h, hues.some)) return 'no';
  return isIn(h, hues.sure) && s > 0.42 && l > 0.32 && l < 0.74 ? 'yes' : 'doubtful';
}

/** Its flank decides. Whatever else is painted on it can make it doubtful. */
function colourOf({ look }: FishSpecies, name: CardColour): Fits {
  const { side, back, belly, fin } = look.colors;
  const others = [
    back,
    belly,
    fin,
    ...(look.pattern.kind === 'none' ? [] : [look.pattern.color]),
    ...(look.marks ?? []).map(({ color }) => color),
    ...(look.parts ?? []).map(({ color }) => color),
  ];
  const flank = callsIt(side, name);
  // Of one that is seen through, or sits in a shell, nobody could say.
  const isPlain =
    look.seeThrough === undefined && !look.parts?.some(({ part }) => part === 'shell');
  if (flank === 'yes' && isPlain && callsIt(back, name) !== 'no') return 'yes';
  return flank === 'no' && others.every((one) => callsIt(one, name) === 'no') ? 'no' : 'doubtful';
}

/** What else each pattern may be taken for. */
const ALIKE: Readonly<Record<CardPattern, readonly string[]>> = {
  bars: ['ribs', 'stripe'],
  spots: ['dots', 'net'],
  net: ['spots', 'dots', 'ribs'],
};

function patternOf({ look }: FishSpecies, name: CardPattern): Fits {
  const { kind, amount, color } = look.pattern;
  if (kind === name) {
    const against = Math.abs(shadeOf(color).l - shadeOf(look.colors.side).l);
    const least = name === 'bars' ? 3 : name === 'spots' ? 0.25 : 0;
    return against > 0.14 && amount >= least ? 'yes' : 'doubtful';
  }
  // Paint laid over the pattern can look like bars, or like spots.
  return ALIKE[name].includes(kind) || (look.marks?.length ?? 0) > 0 ? 'doubtful' : 'no';
}

/** What each part may be taken for. */
const TAKEN_FOR: Readonly<Record<CardPart, readonly string[]>> = {
  legs: ['claws'],
  claws: ['legs'],
  shell: [],
  tentacles: ['feelers', 'gills', 'lure'],
  lure: ['feelers'],
};

function partOf({ look }: FishSpecies, name: CardPart): Fits {
  const parts = look.parts ?? [];
  const its = parts.find(({ part }) => part === name);
  if (its)
    return its.part !== 'tentacles' || (its.count >= 3 && its.length > 0.2) ? 'yes' : 'doubtful';
  if (parts.some(({ part }) => TAKEN_FOR[name].includes(part))) return 'doubtful';
  const { arms, sideFins } = look;
  if (name === 'tentacles') return arms ? 'doubtful' : 'no';
  return name === 'legs' && (arms || sideFins?.shape === 'lobed') ? 'doubtful' : 'no';
}

const wordsOf = ({ name }: FishSpecies): string[] => name.split(/[\s-]+/).filter(Boolean);
/** The letter its last word begins with. */
const initialOf = (species: FishSpecies): string =>
  (wordsOf(species).at(-1)?.[0] ?? '').toUpperCase();

// ------------------------------------------------------------ whether a line is so

type Liking = (typeof LIKINGS)[number];
const isLiking = (fact: CardFact): fact is Liking => LIKINGS.some((one) => one === fact);
const isName = (fact: CardFact): boolean => fact === 'words' || fact === 'letter';

/** A fish weighed surely more than so much from this share of it on, for the book rounds what it shows. */
const SURELY = 1.1;

/** What a card would name of a fish, or nothing if nothing of the kind can surely be said of it. */
function toldOf(rules: CardRules, fact: CardFact, of: CardFish): string | undefined {
  const { species, secret, record } = of;
  if (isLiking(fact)) return riddleKey(fact, secret.prefers[fact] ?? []) || undefined;
  switch (fact) {
    case 'area':
      return species.area;
    case 'bait':
      return secret.prefers.bait?.[0];
    case 'rarity':
      return species.rarity;
    case 'colour':
      return CARD_COLOURS.find((name) => colourOf(species, name) === 'yes');
    case 'pattern':
      return CARD_PATTERNS.find((name) => patternOf(species, name) === 'yes');
    case 'part':
      return CARD_PARTS.find((name) => partOf(species, name) === 'yes');
    case 'weight':
      return rules.weights
        .filter((one) => record.heaviestGrams >= one * 1000 * SURELY)
        .at(-1)
        ?.toString();
    case 'giant':
      return record.giant ? 'giant' : undefined;
    case 'coat':
      return record.coats.length > 0 ? 'coat' : undefined;
    case 'words':
      return String(wordsOf(species).length);
    case 'letter':
      return initialOf(species) || undefined;
  }
}

function fits(fact: CardFact, told: string, { species, secret, record }: CardFish): Fits {
  const so = (is: boolean): Fits => (is ? 'yes' : 'no');
  if (isLiking(fact)) {
    const wish: readonly string[] = secret.prefers[fact] ?? [];
    if (riddleKey(fact, wish) === told) return 'yes';
    // Whoever likes the night alone does come after dark, too.
    return told.split('+').some((one) => wish.includes(one)) ? 'doubtful' : 'no';
  }
  switch (fact) {
    case 'area':
      return so(species.area === told);
    case 'bait':
      return so(secret.prefers.bait?.includes(told) === true);
    case 'rarity':
      return so(species.rarity === told);
    case 'colour':
      return colourOf(species, told as CardColour);
    case 'pattern':
      return patternOf(species, told as CardPattern);
    case 'part':
      return partOf(species, told as CardPart);
    case 'weight': {
      const share = record.heaviestGrams / 1000 / Number(told);
      return share >= SURELY ? 'yes' : share < 1 / SURELY ? 'no' : 'doubtful';
    }
    case 'giant':
      return so(record.giant);
    case 'coat':
      return so(record.coats.length > 0);
    case 'words':
      return so(String(wordsOf(species).length) === told);
    case 'letter':
      return so(initialOf(species) === told);
  }
}

// ------------------------------------------------------------ a card

/** The fish of a player's book, each of which a card can tell of or be answered with. */
export function cardFish(
  { fish, secrets }: Pick<Content, 'fish' | 'secrets'>,
  book: Iterable<BookRecord>,
): CardFish[] {
  const known = new Map(fish.map((species) => [species.id, species]));
  return [...book].flatMap((record) => {
    const species = known.get(record.fishId);
    const secret = secrets[record.fishId];
    return species && secret && record.catches > 0 ? [{ species, secret, record }] : [];
  });
}

interface Told {
  fact: CardFact;
  told: string;
}

/** What a card says of its fish, line by line. The weight is the one it was written with. */
const toldOn = (rules: CardRules, { facts, weight }: Card, answer: CardFish): Told[] =>
  facts.flatMap((fact) => {
    const told = fact === 'weight' && weight ? String(weight) : toldOf(rules, fact, answer);
    return told === undefined ? [] : [{ fact, told }];
  });

/** The first line that is surely not so of a fish, counted from 0, or nothing if the card could mean it. */
export function lineAgainst(
  rules: CardRules,
  card: Card,
  answer: CardFish,
  other: CardFish,
): number | undefined {
  if (other.species.id === answer.species.id) return undefined;
  const at = toldOn(rules, card, answer).findIndex(
    ({ fact, told }) => fits(fact, told, other) === 'no',
  );
  return at < 0 ? undefined : at;
}

/** How each line of a card stands to a fish. */
export const linesOn = (rules: CardRules, card: Card, answer: CardFish, of: CardFish): Fits[] =>
  toldOn(rules, card, answer).map(({ fact, told }) => fits(fact, told, of));

/**
 * Draws a card out of a player's own book: a fish that is not among those `not` wanted, and lines
 * that are true of it and of no other fish they have. The number of the draw makes each another.
 * Nothing if the book is too thin.
 */
export function drawCard(
  rules: CardRules,
  fish: readonly CardFish[],
  { seed, draw, not }: { seed: number; draw: number; not: readonly string[] },
): Card | undefined {
  if (fish.length < rules.cards) return undefined;
  const sorted = [...fish].sort((a, b) => (a.species.id < b.species.id ? -1 : 1));
  for (const answer of ownOrder(seed, `card ${draw}`, sorted)) {
    if (not.includes(answer.species.id)) continue;
    const others = fish.filter((one) => one !== answer);
    const card = cardOf(rules, others, answer, seed, draw);
    if (card) return card;
  }
  return undefined;
}

function cardOf(
  rules: CardRules,
  others: readonly CardFish[],
  answer: CardFish,
  seed: number,
  draw: number,
): Card | undefined {
  const { least, most } = rules.lines;
  const can = ownOrder(seed, `lines ${draw}`, CARD_FACTS).flatMap((fact): Told[] => {
    const told = toldOf(rules, fact, answer);
    return told === undefined ? [] : [{ fact, told }];
  });
  const stay = ({ fact, told }: Told, among: readonly CardFish[]): readonly CardFish[] =>
    among.filter((other) => fits(fact, told, other) !== 'no');
  const plain = can.filter(({ fact }) => !isName(fact));
  // The first two as they come, so that no two cards are built alike.
  const chosen = plain.slice(0, 2);
  let left = chosen.reduce((among, one) => stay(one, among), others);
  while (left.length > 0 && chosen.length < most) {
    const [best] = can
      .filter((one) => !chosen.includes(one))
      .map((one) => ({ one, stays: stay(one, left) }))
      .filter(({ stays }) => stays.length < left.length)
      // Its name gives the most away, and is the last resort.
      .sort(
        (a, b) => a.stays.length - b.stays.length + (nameCost(a.one, left) - nameCost(b.one, left)),
      );
    if (!best) return undefined;
    chosen.push(best.one);
    left = best.stays;
  }
  if (left.length > 0) return undefined;
  chosen.push(
    ...plain.filter((one) => !chosen.includes(one)).slice(0, Math.max(0, least - chosen.length)),
  );
  // Its name is told last, whenever it was thought of.
  const facts = [
    ...chosen.filter(({ fact }) => !isName(fact)),
    ...chosen.filter(({ fact }) => isName(fact)),
  ].map(({ fact }) => fact);
  const weight = Number(chosen.find(({ fact }) => fact === 'weight')?.told ?? 0);
  return { fish: answer.species.id, facts, wrong: 0, ...(weight > 0 && { weight }) };
}

const nameCost = ({ fact }: Told, left: readonly CardFish[]): number =>
  isName(fact) ? left.length / 2 + 0.5 : 0;

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

/** What is told, in words. */
function wordFor(content: Content, { fact, told }: Told): string {
  const { cards: rules, areas, baits, rarities, riddles } = content;
  const named = (list: readonly { id: string; name: string }[]): string =>
    list.find(({ id }) => id === told)?.name ?? told;
  if (isLiking(fact)) {
    const known: Readonly<Record<string, string>> = riddles[fact];
    return (
      known[told] ??
      told
        .split('+')
        .map((one) => known[one] ?? one)
        .join(', or ')
    );
  }
  switch (fact) {
    case 'area':
      return named(areas);
    case 'bait':
      return named(baits);
    case 'rarity':
      return named(rarities);
    case 'colour':
      return rules.colours[told as CardColour];
    case 'pattern':
      return rules.patterns[told as CardPattern];
    case 'part':
      return rules.parts[told as CardPart];
    case 'weight':
      return Number(told) < 1 ? `${Math.round(Number(told) * 1000)} g` : `${told} kg`;
    case 'words':
      return `${NUMBERS[Number(told)] ?? told} word${told === '1' ? '' : 's'}`;
    default:
      return told;
  }
}

/** The lines of a card as the player reads them. */
export function cardLines(content: Content, card: Card, answer: CardFish): string[] {
  const { says } = content.cards;
  return toldOn(content.cards, card, answer).map((one, i) => {
    const ways = says[one.fact];
    const way = ways[(answer.species.id.length + i) % ways.length] ?? '{it}';
    return way.replaceAll('{it}', wordFor(content, one));
  });
}
