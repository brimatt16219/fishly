import { HIGH, LOW, NIP, TRAY } from './insides/godsdeepInsides.ts';
import { inRoom } from './insides/index.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { BOOK, CAGE, PLUMB, RIVETT, SOUNDINGS, WEIGH } from './places/godsdeep/index.ts';
import type { HiddenPlace, Townsperson } from './types.ts';

const { deck: DECK, step: STEP } = SOUNDINGS;

/**
 * The first eight people of the Godsdeep (task 5.27): seven in Soundings, who measure the
 * depth and have never touched the bottom, and one below, who is a crab. Every line must be
 * true of the game, as in `townsfolk.ts`. Nobody here raises their voice.
 */
export const GODSDEEP_FOLK: readonly Townsperson[] = [
  {
    id: 'nought',
    name: 'Clement Nought',
    role: 'Clerk of depths',
    area: 'lanternquay',
    ...onSoundings(BOOK.x + 0.2, BOOK.z - 1.5),
    y: STEP,
    turn: 0,
    reach: 3.2,
    greeting: 'One moment. I am crossing out.',
    lines: [
      'I should like one number that is still true after lunch. I have a page kept free for it.',
      'Hold, and the line runs down past the marks. Let go, and it stops. Deeper is slower, and it is other fish.',
      'Forty metres is day. A hundred is dusk. After that you will want a suit, and I shall want to know.',
    ],
    says: [
      {
        when: { done: 'how-deep-is-it' },
        line: 'I have written it down. It is not a number at all. I have not crossed it out, and it is after lunch.',
      },
      {
        when: { page: { area: 'godsdeep', share: 0.5 } },
        line: 'Half of all that lives down there, and each with its depth beside it. May I copy that? In pencil.',
      },
    ],
    after: {
      quest: 'how-deep-is-it',
      line: 'It is as deep as he is tired. I have ruled a line under it. I have never ruled a line before.',
    },
  },
  {
    id: 'bight',
    name: 'Ezra Bight',
    role: 'Master of ropes',
    area: 'lanternquay',
    ...onSoundings(CAGE.x + 3.6, CAGE.z + 2.6),
    y: DECK,
    turn: -60,
    reach: 2.6,
    greeting: 'Mind that one. And that one.',
    lines: [
      'Anybody may go down in the cage. Without a pressure suit it is fifteen seconds, and you wake at the shrine.',
      'Forty lines, and each has come up again with the knots that I tied. I wish that just one would surprise me.',
      'They hang straight whatever the sea does. Something down there holds it still. I do not ask what.',
    ],
    says: [
      {
        when: { done: 'how-deep-is-it' },
        greet: 'Look at this!',
        line: 'Number nineteen came up with a bow in it. A BOW. Somebody down there has very large, careful fingers.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Blow as it likes. Look at the ropes. Now look at the flags. The flags think that they are elsewhere.',
      },
    ],
  },
  {
    id: 'rivett',
    name: 'Dorothea Rivett',
    role: 'Rivets suits',
    area: 'lanternquay',
    ...onSoundings(RIVETT.x + 1.2, RIVETT.z - 1.6),
    y: DECK,
    turn: -30,
    reach: 3.6,
    greeting: 'Arms out. Breathe in. Lovely.',
    lines: [
      'One suit for all the ledges. It is ribbed, so that the sea has something to lean on.',
      'I count the rivets in, and I count them out, and there is always one over. (She smiles.) It has held so far.',
      'If you would rather not pay, rivet one up yourself, at any workbench. In star iron. I shall want to count it.',
    ],
    says: [
      {
        when: { rod: 'dead-weight-rod' },
        line: 'You will be down there before the cage is. Do not let go of it over your foot.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I hear them tick, on the rack. It is only the brass going to sleep.',
      },
    ],
  },
  {
    id: 'plumb',
    name: 'Selwyn Plumb',
    role: 'Makes rods',
    area: 'lanternquay',
    ...onSoundings(PLUMB.x - 1.4, PLUMB.z - 1.5),
    y: DECK,
    turn: 30,
    reach: 3.4,
    greeting: 'You lean a little. All do.',
    lines: [
      'The sea is crooked. I have said so for years. The ropes are straight, and look at the angle between the two.',
      'My sister is on Coral Steps, and says the same. It is the only thing that we have ever agreed on.',
      'Dead Weight for whoever goes deep. Wick for whoever likes it dark. The other one asks for a favour first.',
    ],
    says: [
      {
        when: { rod: 'night-light-rod' },
        line: 'It is still on. Good. I have a feeling that somebody would notice if it were not.',
      },
      {
        when: { rod: 'not-today-rod' },
        line: 'I did not make that. It is a repair, and older than this town. It is dead straight. DEAD straight.',
      },
    ],
    after: {
      quest: 'a-light-left-on',
      line: 'I put a candle in the window now, on the side that looks down. It cannot do any harm.',
    },
  },
  {
    id: 'weigh',
    name: 'Griselda Weigh',
    role: 'Buys fish',
    area: 'lanternquay',
    ...onSoundings(WEIGH.x - 1.5, WEIGH.z - 0.9),
    y: DECK,
    turn: 60,
    reach: 3.4,
    greeting: '(She whispers a number.)',
    lines: [
      'I say it softly, so that it sounds like more. It is the same as anywhere. But does it not sound like more?',
      '(She lays a fish on the scale as if it were asleep. It is not asleep. Nobody has told her.)',
    ],
    says: [
      {
        when: { carrying: { area: 'godsdeep', rarity: 'epic' } },
        line: 'What have you got there? No, do not tell me. Let me guess the number, and then I shall whisper it.',
      },
      {
        when: { weather: ['rain'] },
        line: 'It is loud today. (It is raining.) Come under here, and I shall say it into your ear.',
      },
    ],
  },
  {
    id: 'weir',
    name: 'Abner Weir',
    role: 'Has been at the bottom',
    area: 'lanternquay',
    ...onSoundings(13.4, 11),
    y: DECK,
    neck: 1.02,
    turn: -130,
    reach: 2.6,
    greeting: 'It is all true. Sit down.',
    lines: [
      'I have been right down. There is a bed. They buy me a drink every time I say it, so I say it.',
      'In the Ink there is a light that is not yours. Lay your line beside it. It is only being friendly.',
      'From the last curtain nobody comes back who cannot stand a storm. I had stood one. The big ray, up north.',
    ],
    says: [
      {
        when: { done: 'how-deep-is-it' },
        line: 'You saw the ear! Nobody ever believes me about the ear. Sit down. This one is on me, for once.',
      },
      {
        when: { met: 'long' },
        line: 'You were gone a good while. I told them where you were. They bought me a drink for that as well.',
      },
    ],
  },
  {
    id: 'sotto',
    name: 'Keeper Sotto',
    role: 'Keeps the shrine',
    area: 'lanternquay',
    ...onSoundings(12.2, -14.6),
    y: STEP,
    turn: -40,
    reach: 2.6,
    greeting: 'QUIETER, please.',
    lines: [
      'If you run out of breath down there, you wake up here, with all you had. I ask only that you wake quietly.',
      'We do not know who it is that we keep quiet for. One lowers one voice, and then the other.',
    ],
    says: [
      {
        when: { done: 'how-deep-is-it' },
        line: 'So it IS somebody. (Very softly.) I have been shouting at people to be quiet for thirty years. Oh, dear.',
      },
      {
        when: { weather: ['storm'] },
        line: 'I have spoken to the weather about this. It says that it cannot help it. They all say that.',
      },
    ],
  },
  {
    // He is a crab, and very old, and the size of a stove.
    id: 'nip',
    name: 'Old Nip',
    role: 'Minds the box',
    area: 'lanternquay',
    ...inRoom('deep-box', NIP.x, NIP.z),
    y: LOW,
    neck: 0.92,
    turn: -20,
    reach: 2.8,
    greeting: 'Wipe your feet. All of them.',
    lines: [
      'Everything is in its place. The hooks are by the hooks. I have minded it since it was put down.',
      'It is a good box. Whoever owns it takes care of things. I should only like to be told whose it is.',
    ],
    says: [
      {
        when: { done: 'how-deep-is-it' },
        line: 'All eight back in the tray. I look at them in the evening. The smallest has a lighthouse. It is lit.',
      },
      {
        when: { rod: 'not-today-rod' },
        line: 'You have it with you. Good. It is only lent. There is no hurry. There was never any hurry down here.',
      },
    ],
    after: {
      quest: 'how-deep-is-it',
      line: 'His, then. I always thought that he would be larger. (He thinks.) No, I suppose that he could not be.',
    },
  },
];

export const GODSDEEP_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-page-kept-free',
    island: 'godsdeep',
    name: 'The page kept free',
    hint: 'All its numbers are crossed out, but for one page.',
    label: 'Turn the page',
    ...onSoundings(BOOK.x, BOOK.z + 1.5),
    y: STEP,
    reach: 1.4,
    lines: [
      'Every number in it has been crossed out, once, with a ruler. You turn to the very last page.',
      "It says, in a round hand that is not the clerk's: NOT FAR. COME DOWN WHEN YOU ARE TIRED.",
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
  {
    id: 'a-button',
    island: 'godsdeep',
    name: 'A button',
    hint: 'The cliff behind the glass sponges has a hem.',
    label: 'Look at the button',
    ...inRoom('deep-fold', 1.4, -0.7),
    y: LOW,
    reach: 1.8,
    lines: [
      'It is as large as a table, and has four holes. The thread through them is a hawser. The cliff is wool.',
      'Somebody has sewn it on again, long ago, in a colour that does not quite match. It is very neat.',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
  {
    id: 'half-a-sandwich',
    island: 'godsdeep',
    name: 'Half a sandwich',
    hint: 'One of his hands holds a rod. See what is in the other.',
    label: 'Look into the hand',
    ...inRoom('deep-bed', -20.6, 6),
    y: LOW,
    reach: 2.4,
    lines: [
      'It is a sandwich, about as long as a rowing boat. One bite is gone. It is cheese.',
      'He must have thought: I shall just close my eyes, and have the rest afterwards.',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
  {
    id: 'a-very-small-line',
    island: 'godsdeep',
    name: 'A very small line',
    hint: 'Somebody small fished beside him once, by his pool.',
    label: 'Look at the small rod',
    ...inRoom('deep-bed', -12.4, 18.6),
    y: LOW,
    reach: 1.8,
    lines: [
      'It is as long as a mast. He will have made it out of a twig. There is no hook on it.',
      'On the cork somebody has scratched eight strokes with a nail, and the last of them is the shortest.',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
  {
    id: 'the-first-hat',
    island: 'godsdeep',
    name: 'Your first hat',
    hint: 'The tackle box keeps what was ever dropped overboard.',
    label: 'Look under the float',
    ...inRoom('deep-box', 12, 6.4),
    y: LOW,
    reach: 1.8,
    lines: [
      'Between a fork and a glove lies a hat. You know it. You had it on at Lanternquay, on the very first day.',
      'It has been brushed. On a label, in tiny writing with a claw: WILL BE BACK FOR THIS.',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
];

/** Heights that the tale needs too. */
export const ON = { ledge: HIGH, floor: LOW, tray: TRAY } as const;
