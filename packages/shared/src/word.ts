/**
 * What the owner of the game has said of a player, in the words that player
 * reads: what happened, for how long, why, and where to say that it is wrong.
 * The server decides all of it; this only knows how to say it.
 */

/** In order of weight, the lightest first. */
export type WordKind = 'warning' | 'name' | 'mute' | 'boards' | 'gains' | 'suspension' | 'ban';
export type WhyReason = 'rude' | 'personal' | 'spam' | 'name' | 'cheating' | 'other';

export interface Word {
  id: string;
  kind: WordKind;
  why: WhyReason;
  /** What the owner added, or empty. */
  said: string;
  /** Milliseconds since 1970: when it was said, and until when it holds. */
  at: number;
  until?: number;
  /** For gains taken back: the coins, and how many fish. */
  coins?: number;
  fish?: number;
}

/** Who a word is for, and where they can answer it. */
export interface WordFor {
  name: string;
  /** The address appeals go to, once the owner has set one. */
  appeals?: string;
}

export type WordMessage =
  /** What holds now, and what the player has not read yet. Sent on joining and after every change. */
  | ({ type: 'words'; muted?: Word; unread: Word[] } & WordFor)
  /** They cannot play. The room closes the page right after this; joining is refused with the same. */
  | ({ type: 'held'; word: Word } & WordFor);

/** The player has read one. */
export type WordRequest = { type: 'read'; id: string };

export function readWordRequest(value: unknown): WordRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, id } = value as Record<string, unknown>;
  return type === 'read' &&
    typeof id === 'string' &&
    /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)
    ? { type, id }
    : undefined;
}

/** What a refusal to join says, or nothing if that was not why. */
export function readHeld(text: unknown): Extract<WordMessage, { type: 'held' }> | undefined {
  if (typeof text !== 'string' || !text.startsWith('{')) return undefined;
  try {
    const held = JSON.parse(text) as { type?: unknown };
    return held.type === 'held' ? (held as Extract<WordMessage, { type: 'held' }>) : undefined;
  } catch {
    return undefined;
  }
}

/** Whether a word keeps a player out of the game. */
export const keepsOut = ({ kind }: Pick<Word, 'kind'>): boolean =>
  kind === 'suspension' || kind === 'ban';

export const WHY_WORDS: Record<WhyReason, string> = {
  rude: 'rude or hurtful words',
  personal: 'asking for or sharing personal details',
  spam: 'spam in chat',
  name: 'a name that is against the rules',
  cheating: 'playing with a script, or cheating in another way',
  other: 'breaking the rules of the game',
};

const TITLES: Record<WordKind, string> = {
  warning: 'A warning',
  name: 'Your name was changed',
  mute: 'Your chat is paused',
  boards: 'You are off the boards',
  gains: 'Something was taken back',
  suspension: 'You cannot play for now',
  ban: 'You can no longer play Fishly',
};

const counted = (count: number, one: string, many: string): string =>
  `${count.toLocaleString('en-GB')} ${count === 1 ? one : many}`;

/** What it means for the player, first in what they read. */
function meaning(
  { kind, until, coins = 0, fish = 0 }: Word,
  name: string,
  time: (at: number) => string,
) {
  const end = until === undefined ? '' : time(until);
  switch (kind) {
    case 'warning':
      return 'This is only a warning: nothing was taken from you. If it happens again, more will follow.';
    case 'name':
      return `You are now called ${name}. You can choose another name in Settings.`;
    case 'mute':
      return `You cannot write in chat until ${end}. You can go on fishing and doing everything else.`;
    case 'boards':
      return 'Your name and your fish no longer stand on the boards. You can go on playing.';
    case 'gains': {
      const things = [
        ...(coins > 0 ? [counted(coins, 'coin', 'coins')] : []),
        ...(fish > 0 ? [`${fish} fish`] : []),
      ];
      return things.length > 0
        ? `${things.join(' and ')} were taken back. Your level, your book and your other things are still yours.`
        : 'There was nothing left to take back. Your level, your book and your things are still yours.';
    }
    case 'suspension':
      return `You can play again from ${end}. Everything you have is kept for you.`;
    case 'ban':
      return 'Your player has been closed, with no end date.';
  }
}

/** A title and lines for a player to read. `time` writes a moment as people on that page read it. */
export function wordLines(
  word: Word,
  { name, appeals }: WordFor,
  time: (at: number) => string,
): { title: string; lines: string[] } {
  return {
    title: TITLES[word.kind],
    lines: [
      meaning(word, name, time),
      `Why: ${WHY_WORDS[word.why]}.`,
      ...(word.said ? [`From the owner of the game: "${word.said}"`] : []),
      appeals
        ? `If you think this is a mistake, write to ${appeals} and give your name in the game, ${name}. A person will read it.`
        : `If you think this is a mistake, tell whoever invited you to the game, and give your name in it, ${name}. A person will look at it again.`,
    ],
  };
}

/** What the chat box says to somebody whose chat is paused. */
export const mutedLine = (until: number | undefined, time: (at: number) => string): string =>
  until === undefined
    ? 'Your chat is paused.'
    : `Your chat is paused until ${time(until)}. You can still read what others say.`;
