import { FIRST_KINDS, FIRSTS, type First, type FirstKind } from '@fishly/content';
import { FIRST_HINTS } from '@fishly/shared';

/** What each kind is called on the page. */
export const KIND_NAMES: Readonly<Record<FirstKind, string>> = {
  seen: 'Seen',
  done: 'Done',
  met: 'Met',
  daft: 'Daft',
};

const LONG = { day: 'numeric', month: 'long', year: 'numeric' } as const;
const DAY = 24 * 60 * 60 * 1000;

/** A day in words, as the book has them: "3 March 2026". */
export const dateWords = (at: number): string => new Date(at).toLocaleDateString('en-GB', LONG);

/** When one came: its day, or that nobody wrote it down. */
export const dayWords = (day: number): string =>
  day > 0
    ? // Days are counted by the clock of the room, wherever the player is.
      new Date(day * DAY).toLocaleDateString('en-GB', { ...LONG, timeZone: 'UTC' })
    : 'Before anybody wrote it down';

/** What is said as some of them come. */
export function gotWords(got: readonly First[], before: boolean): string | undefined {
  const [first] = got;
  if (!first) return undefined;
  if (before) {
    const all = got.length === 1 ? 'One First was' : `${got.length} Firsts were`;
    return `${all} yours already. They are at the back of the book.`;
  }
  if (got.length === 1) return `A First: ${first.name}. ${first.words}`;
  return `Firsts: ${got.map(({ name }) => name).join('; ')}. They are at the back of the book.`;
}

/** The page: of each kind what the player has, the newest first, and hints at a few that they have not. */
export function firstsPage(
  has: ReadonlyMap<string, number>,
): { kind: FirstKind; had: { first: First; day: number }[]; hints: First[] }[] {
  return FIRST_KINDS.map((kind) => {
    const all = FIRSTS.filter((first) => first.kind === kind);
    const had = all.flatMap((first) => {
      const day = has.get(first.id);
      return day === undefined ? [] : [{ first, day }];
    });
    had.sort((a, b) => b.day - a.day);
    const hints = all.filter(({ id }) => !has.has(id)).slice(0, FIRST_HINTS);
    return { kind, had, hints };
  });
}
