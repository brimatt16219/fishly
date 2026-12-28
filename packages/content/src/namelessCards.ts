import type { CardRules } from './askTypes.ts';
import type { Bobber, Quest } from './types.ts';

const QUEST = 'twelve-cards-without-a-name';

/**
 * The card index of the Lending Rocks (task 5.105): twelve cards whose headings the damp has
 * taken. Each tells of a fish in the player's own book. All Proposed.
 */
export const NAMELESS_CARDS: CardRules = {
  person: 'eugenia-vellum',
  quest: QUEST,
  cards: 12,
  daily: 3,
  tries: 3,
  lines: { least: 3, most: 6 },
  weights: [0.5, 1, 2, 5, 10, 20, 50, 100, 250, 500, 1000, 5000],
  // About a quarter of what a hidden place on the rocks holds.
  pay: { coins: 250, xp: 280 },
  says: {
    area: ['Shelved under: {it}.', 'It came from {it}, and was not asked.'],
    time: ['Comes {it}.', 'It may be met {it}. Not otherwise, if it can help it.'],
    weather: ['Seen {it}.', 'Goes out {it}, and calls that fresh air.'],
    season: ['At its best {it}.', 'It keeps itself for the time {it}.'],
    bait: ['Weakness: {it}.', 'Would do a good deal for {it}. Has done.'],
    rarity: [
      'Rarity: {it}. It has been told.',
      'Stamped "{it}", twice, by somebody who liked stamping.',
    ],
    colour: ['For the most part {it}.', 'Colour: {it}. The card has run a little.'],
    pattern: ['It wears {it}.', 'Dress: {it}. Always the same one.'],
    part: ['Has {it}. This was queried, and is correct.', 'Note: {it}.'],
    weight: [
      'Yours weighed more than {it}. My shelf remembers.',
      'Over {it}, the one that you had.',
    ],
    giant: ['You have had one that was far too big.', 'One of yours was a Giant. See "Oversize".'],
    coat: ['One of yours came in a coat.', 'You once had it in a coat. It was not cold.'],
    words: ['Its name has {it}. That much can be made out.', 'The heading had {it}.'],
    letter: [
      'The last word of its name begins with {it}. The rest is a stain.',
      'Of its last word one letter is left, the first: {it}.',
    ],
  },
  colours: {
    red: 'red',
    orange: 'orange',
    yellow: 'yellow',
    green: 'green',
    blue: 'blue',
    purple: 'purple',
    pink: 'pink',
    pale: 'as good as white',
    grey: 'grey',
    dark: 'as good as black',
  },
  patterns: { bars: 'bars from top to bottom', spots: 'spots', net: 'a net, drawn all over it' },
  parts: {
    legs: 'legs',
    claws: 'claws',
    shell: 'a shell',
    tentacles: 'tentacles',
    lure: 'a light of its own, on a rod',
  },
  words: {
    thin: 'There are {n} kinds of fish in your book. The drawer opens at {of}. It is a stiff drawer.',
    right: 'So it is. (She writes it in, and stamps it, and looks at the stamp for a while.)',
    wrong: 'That it is not. Read line {n} again.',
    back: 'It was the {fish}. The card goes back into the drawer. It will come up again as something else.',
    tomorrow: 'That is all for today. The ink has to dry. Tomorrow there are more.',
    done: 'Twelve cards, twelve names. I have shut the drawer. I open it now and then, to look.',
    hint: 'Every card is of a fish in your own book, and fits only one of them.',
  },
};

export const CARD_QUESTS: readonly Quest[] = [
  {
    id: QUEST,
    name: 'Twelve Cards Without a Name',
    kind: 'errand',
    giver: NAMELESS_CARDS.person,
    ask: [
      'The damp got into my card index. Twelve cards have lost their heading. Everything else is still on them.',
      'I know books. I do not know fish. You have a book OF fish. It is badly kept, but it is all there.',
      'Three cards a day. Read one, look in your book, and tell me who it is. No guessing. I can hear guessing.',
    ],
    replies: [
      {
        say: 'Do you not remember them?',
        answer:
          'I remember where each card stood. That has turned out to be less help than one would think.',
      },
      {
        say: 'What if I am wrong?',
        answer:
          'Then I say so. The third time the card goes back. Nobody has ever been shut in the drawer.',
      },
    ],
    no: 'Then they stay as they are. I have put them under N, for Nobody.',
    steps: [
      {
        goal: "Name Eugenia Vellum's cards",
        waiting: 'Ask for the card index. Then read. Then look. In that order.',
        task: { by: 'act', act: 'card', count: NAMELESS_CARDS.cards },
      },
      {
        goal: 'Hear what Eugenia Vellum has to say',
        task: {
          by: 'talk',
          person: NAMELESS_CARDS.person,
          lines: [
            'All twelve. I read them through last night, aloud. It was like a dinner at which one knows everybody.',
            'I have a date stamp that I do not lend. Its days ran out years ago. It floats. I should like you to have it.',
          ],
        },
      },
    ],
    prize: { coins: 1500, xp: 1700 },
  },
];

/** For all twelve. It is sold nowhere. */
export const CARD_BOBBERS: readonly Bobber[] = [
  {
    id: 'date-stamp',
    name: 'Date Stamp',
    description: 'Due back on a day that has been and gone. Wherever it lands, that is overdue.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: QUEST },
    effect: { kind: 'glint', colors: [0xfff4dc, 0xb8505a, 0x5a4a8a], rate: 0.4, burst: 6 },
  },
];
