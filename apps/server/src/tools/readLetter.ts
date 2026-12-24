import type { LetterText, Present } from '@fishly/content';
import { CONTENT, letterProblems } from '@fishly/content/secret';
import { averageGrams } from '@fishly/shared';

/** Reads the words of `pnpm post`: whom a letter is for, what comes with it and until when. */

export type For =
  | { who: 'everybody' }
  /** Also whoever joins while the letter is out. */
  | { who: 'anybody' }
  | { who: 'before'; day: Date }
  | { who: 'player'; name: string };

export interface PostOrder {
  to: For;
  file: string;
  presents: Present[];
  until?: Date;
}

/** A day such as 2027-01-31, at its beginning or its end in UTC. */
function dayOf(words: string, end = false): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(words)) return undefined;
  const day = new Date(`${words}T${end ? '23:59:59' : '00:00:00'}Z`);
  // 31 February is turned into a day of March, which is not what was meant.
  return Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== words ? undefined : day;
}

function readFor(words: string): For | undefined {
  if (words === 'everybody' || words === 'anybody') return { who: words };
  const [kind, value = ''] = words.split('=');
  if (kind === 'player' && value) return { who: 'player', name: value };
  const day = kind === 'before' ? dayOf(value) : undefined;
  return day && { who: 'before', day };
}

function readPresent(words: string): Present | undefined {
  const [give = '', value = ''] = words.split('=');
  const [id = '', ...rest] = value.split(':');
  const count = /^\d+$/.test(rest[0] ?? '1') ? Number(rest[0] ?? 1) : 0;
  switch (give) {
    case 'coins':
      return /^\d+$/.test(value) ? { give, coins: Number(value) } : undefined;
    case 'bait':
    case 'part':
      return { give, id, count };
    case 'bobber':
    case 'look':
    case 'decor':
      return rest.length === 0 ? { give, id } : undefined;
    case 'fish': {
      const species = CONTENT.fish.find((one) => one.id === id);
      const coat = rest.find((word) => word !== 'shiny' && word !== 'blessed');
      return {
        give,
        id,
        // An ordinary one of its kind: what is given is the kind and how it looks.
        grams: species ? Math.round(averageGrams(species, CONTENT.rules)) : 0,
        size: 'normal',
        ...(rest.includes('shiny') && { shiny: true }),
        ...(rest.includes('blessed') && { blessed: true }),
        ...(coat && { coat }),
      };
    }
    default:
      return undefined;
  }
}

/** Reads a whole command, without its `do`, or says what is wrong with it. */
export function readOrder(words: readonly string[]): { order: PostOrder } | { wrong: string } {
  const [whom = '', file = '', ...rest] = words;
  const to = readFor(whom);
  if (!to) {
    return { wrong: 'Say whom it is for: everybody, anybody, before=2027-01-31 or player=Nell.' };
  }
  if (!file) return { wrong: 'Say in which file the letter is.' };
  const order: PostOrder = { to, file, presents: [] };
  for (const word of rest) {
    if (word.startsWith('until=')) {
      const until = dayOf(word.slice('until='.length), true);
      if (!until) return { wrong: `"${word}" is no day. Write it like until=2027-01-31.` };
      if (until.getTime() < Date.now()) return { wrong: `${word} is over already.` };
      order.until = until;
      continue;
    }
    const present = readPresent(word);
    if (!present) return { wrong: `"${word}" is no present. Write it like coins=200.` };
    order.presents.push(present);
  }
  return { order };
}

/** Marks that a text editor puts in by itself, as the pixel font can draw them. */
const PLAIN: readonly (readonly [RegExp, string])[] = [
  [/[\u2018\u2019\u201a]/g, "'"],
  [/[\u201c\u201d\u201e]/g, '"'],
  [/[\u2013\u2014]/g, '-'],
  [/\u2026/g, '...'],
  [/\u00a0/g, ' '],
  [/\ufeff/g, ''],
];

/** The letter in a file: its first line is the title, and an empty line parts two paragraphs. */
export function readText(file: string, presents: readonly Present[]): LetterText {
  const words = PLAIN.reduce((text, [mark, plain]) => text.replace(mark, plain), file);
  const [title = '', ...body] = words.replace(/\r/g, '').trim().split('\n');
  const lines = body
    .join('\n')
    .split(/\n\s*\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line !== '');
  return { title: title.trim(), lines, presents };
}

/** What keeps a letter from being sent, if anything. */
export const wrongWith = (letter: LetterText): string[] => letterProblems(letter, CONTENT);
