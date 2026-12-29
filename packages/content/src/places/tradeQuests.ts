import { SAND } from '../maps/rows.ts';
import type { Bobber, Quest, Rod } from '../types.ts';
import { SHRINE_Y, LEVEL as SIMMER } from './simmerdown/at.ts';

/** What is asked for on Stopclock and at the Weighhouse, by the rules of `quests.ts`. */
export const TRADE_QUESTS: readonly Quest[] = [
  {
    // Opens the setting of the hands (`stopclock.ts`).
    id: 'what-stopped-the-clock',
    name: 'What Stopped the Clock',
    kind: 'errand',
    giver: 'ottilie',
    ask: [
      'It is not broken. It is only missing its hands, and the key. They went over the side in the great storm.',
      'I have had word of all three. The short hand is stuck in Gullwing Bar, where they take it for a mast.',
      'The long one is on Kettle Rock, with boots on it. The key is on Tidelight Knoll, up among the flowers.',
      'I would go myself, but somebody has to be here, in case it is time for something.',
    ],
    steps: [
      {
        goal: 'Find the short hand on Gullwing Bar',
        waiting: 'South and west of your harbour. It will be the only thing there that points.',
        task: {
          by: 'find',
          label: 'Pull out the hand',
          model: 'lost-hour-hand',
          reach: 1.9,
          spots: [{ id: 'short-hand', x: -262.6, y: SAND, z: 399.4, turn: 45 }],
        },
      },
      {
        goal: 'Find the long hand on Kettle Rock',
        waiting: 'North of your harbour, by the kettle. Be nice about the boots.',
        task: {
          by: 'find',
          label: 'Take the long hand',
          model: 'lost-minute-hand',
          reach: 1.9,
          spots: [{ id: 'long-hand', x: 108.6, y: SIMMER.garden, z: -246.6, turn: 20 }],
        },
      },
      {
        goal: 'Find the key on Tidelight Knoll',
        waiting:
          'By the shrine on the knoll. It is as long as your arm. You could not lose it. We did.',
        task: {
          by: 'find',
          label: 'Take the key',
          model: 'lost-clock-key',
          reach: 1.9,
          spots: [{ id: 'clock-key', x: 181.2, y: SHRINE_Y, z: -282.4, turn: 45 }],
        },
      },
      {
        goal: 'Take it all back to Ottilie Tarry',
        task: {
          by: 'talk',
          person: 'ottilie',
          lines: [
            'Short hand, long hand, key. And a boot. I will see that the boot goes home.',
            'There. Hear that? No, nor do I. It will not go by itself, you see. It waits to be told.',
            'Turn the wheel behind me, and tell it. Any hour you please. The fish will believe you.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 2_200 },
  },
  {
    id: 'all-hours',
    name: 'All Hours',
    kind: 'errand',
    giver: 'ottilie',
    needs: { level: 26, quests: ['what-stopped-the-clock'] },
    soon: 'There is a thing I shall ask of you, at level 26. Or you have done it already. It is one of the two.',
    ask: [
      'I have not seen a morning here in years. I am a night person, and it was never any use getting up.',
      'There is a fish that likes the dawn, and shouts about it. Land me three, and tell me what it is like?',
    ],
    steps: [
      {
        goal: 'Land Cockcrows on Stopclock',
        waiting: 'Set it to six or so. They are up at once, and they do go on.',
        task: { by: 'catch', count: 3, fish: 'cockcrow' },
      },
      {
        goal: 'Tell Ottilie about the morning',
        task: {
          by: 'talk',
          person: 'ottilie',
          lines: [
            'All pink, and then all gold, and noisy? It sounds dreadful. I am so glad to have heard about it.',
            'Have this. It is the pendulum. The clock is lying down, so it has nothing to hang from.',
          ],
        },
      },
    ],
    prize: { coins: 700, xp: 1_800, rod: 'pendulum-rod' },
  },
  {
    id: 'the-cats-share',
    name: "The Cat's Share",
    kind: 'errand',
    giver: 'juno',
    ask: [
      'That is Ballast. She keeps the front raft down. She was thinner when we took her on, and it floated better.',
      'She eats Fenderfish and nothing else, and they live right under us. Four would see her to the next berth.',
    ],
    steps: [
      {
        goal: 'Bring Juno 4 Fenderfish',
        waiting:
          'Under the rafts, or in the well there. Do not let her see you bring them. She gets loud.',
        task: {
          by: 'bring',
          person: 'juno',
          fish: 'fenderfish',
          count: 4,
          lines: [
            'She has not looked up. That means she is overcome.',
            'I carved you this. It is a very good likeness, in that it is asleep.',
          ],
        },
      },
    ],
    prize: { coins: 350, xp: 900 },
  },
  {
    id: 'on-the-level',
    name: 'On the Level',
    kind: 'errand',
    giver: 'hester',
    ask: [
      'There is a line in my book for everybody who has ever balanced these. It is not a long book.',
      'Balance them, and bring me two Makeweights out of the basin. I use them for the last ounce.',
    ],
    steps: [
      {
        goal: 'Bring Hester 2 Makeweights',
        waiting:
          'They are only in the basin, and it is only full when the bowls hang level. Lay in fish, and watch the tongue.',
        task: {
          by: 'bring',
          person: 'hester',
          fish: 'makeweight',
          count: 2,
          lines: [
            'Four hundred and six grams. Four hundred and eleven. Between them they are exactly right.',
            'This is for you. It is a very small copy, and I have checked it against the large one.',
          ],
        },
      },
    ],
    prize: { coins: 600, xp: 1_600 },
  },
];

/** Bobbers that these places give, by the rules of `bobbers.ts`. */
export const TRADE_BOBBERS: readonly Bobber[] = [
  {
    id: 'cuckoo',
    name: 'Cuckoo',
    description: 'It comes out at a bite, and is never wrong, because it only knows the one thing.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'what-stopped-the-clock' },
  },
  {
    id: 'stowaway',
    name: 'Stowaway',
    description: 'She was on the lid when you bought it. There has been no talk of a fare.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'the-cats-share' },
  },
  {
    id: 'small-business',
    name: 'Small Business',
    description: 'Open all hours, until somebody comes.',
    soldIn: null,
    price: 0,
    earn: { by: 'swap' },
  },
  {
    id: 'mended-teapot',
    name: 'Mended Teapot',
    description: 'Dropped once, and loved a good deal more since. It says when it is ready.',
    soldIn: null,
    price: 0,
    earn: { by: 'swap' },
    effect: { kind: 'glint', colors: [0xffffff, 0xf2c14e], rate: 0.5, burst: 7 },
  },
  {
    id: 'pocket-scales',
    name: 'Pocket Scales',
    description: 'Dead level, until something has an opinion.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'on-the-level' },
    effect: { kind: 'glint', colors: [0xffffff, 0xf2c14e, 0xc8a040], rate: 0.5, burst: 8 },
  },
];

/**
 * The Pendulum Rod: what a fish wishes for matters half as much to it. In a
 * water at its own hour it is no better than others of its worth, and out of
 * hours nothing else comes near it.
 */
export const TRADE_RODS: readonly Rod[] = [
  {
    id: 'pendulum-rod',
    name: 'Pendulum Rod',
    description: "It is always somebody's time of day, and it swings round to theirs.",
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 40_000,
    level: 26,
    stats: { lure: 34, luck: 62, control: 17, calm: 17, strength: 2_500 },
    gives: { outOfHours: 2 },
    effect: { kind: 'glint', colors: [0xffffff, 0xf2c14e, 0xc8a040], rate: 0.9, burst: 8 },
  },
];
