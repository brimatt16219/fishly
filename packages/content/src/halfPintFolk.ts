import { HALL_FLOOR, SMALL_CHANGE_HALL } from './insides/halfPintInside.ts';
import { inRoom } from './insides/index.ts';
import { LAWN } from './maps/rows.ts';
import { yardSpot } from './places/halfPintAt.ts';
import type { Flight, HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who has to do with the Half-Pint (`halfPint.ts`): her engineer, who is very good
 * and afraid of water, and the banker in the hall under the Snow. And the errand
 * by which she is lent.
 */
export const HALF_PINT_FOLK: readonly Townsperson[] = [
  {
    id: 'effie',
    name: 'Effie Gasket',
    role: 'Engineer',
    area: 'lanternquay',
    ...yardSpot(2.6, 0.2),
    y: LAWN,
    turn: 40,
    reach: 2.3,
    greeting: 'Is it raining? It is WET out.',
    lines: [
      'She goes down, she comes up. I have never been in her. I have never been in a bath, if you must know.',
      'One window. Glass is where water gets in, so I gave her as little of it as I could bear to.',
      'If a parted rope or a poor signal takes you off, the duck brings her home. It is clockwork. It does not panic.',
      'There are parts for her lying about down there. I know, because I dropped them. Out of a boat. In a fright.',
    ],
    after: {
      quest: 'the-size-of-a-bath',
      line: 'She is yours for as long as you like. Bring her back wet on the OUTSIDE. That is all I ask.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Get in the shed. GET IN.',
        line: 'It is coming down in single drops! Nobody can seal against single drops!',
      },
      {
        when: { friend: true },
        line: 'Four go in her, if they are fond of one another. One steers, one has the lamp, two have biscuits.',
      },
      {
        when: { been: 'laid-for-eight' },
        line: 'Laid for eight? Down there? And the candles LIT? ... No. No, I shall not be going to see it.',
      },
      {
        when: { been: 'small-change' },
        line: 'A crab, with a ledger. I sent him an invoice once, for the pane. He sent me back a receipt for it.',
      },
    ],
  },
  {
    id: 'mr-small-change',
    name: 'Mr Small Change',
    role: 'Banker, and a crab',
    area: 'lanternquay',
    ...inRoom(SMALL_CHANGE_HALL, 0, -2.6),
    y: HALL_FLOOR + 1.02,
    turn: 0,
    reach: 3.2,
    neck: 0.4,
    greeting: 'Wipe your feet. All of them.',
    lines: [
      'It is not a hoard. A hoard is untidy. This is a balance.',
      'I began with one coin. I turned round, and there were two. I have been careful not to turn round since.',
      'Ships go down, I go through the pockets, I write it up. Everything is here. Everything has a line.',
      'You may look at it. Looking is free. I have thought about that a good deal, and it is free.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'We are open. We are always open.',
        line: 'Is it night up there? It makes no odds. I count by the whales. One lot, one page.',
      },
      {
        when: { been: 'swallow' },
        line: 'You have been in that whale. She has one of my spoons. I know which drawer. I know which SPOON.',
      },
      {
        when: { friend: true },
        line: 'You came with somebody? Did you count them on the way in? One should count them.',
      },
    ],
  },
];

export const HALF_PINT_QUESTS: readonly Quest[] = [
  {
    id: 'the-size-of-a-bath',
    name: 'The Size of a Bath',
    kind: 'errand',
    giver: 'effie',
    needs: { level: 50, visited: 'half-pint-yard' },
    soon: 'She is a deep boat, and it is no place for beginners. I am one myself. Come back at level 50.',
    ask: [
      'I have built a boat that goes under the sea, and there is one thing wrong with her. She goes under the sea.',
      'Somebody has to try her, and it cannot be me. I should have to go NEAR it.',
      'Knock on her rivets, and see what is swimming about down there. If she is tight, you may have the loan of her.',
    ],
    replies: [
      {
        say: 'Why build her at all?',
        answer: 'I wanted to see what I am so afraid of. From up here. Through somebody else.',
      },
      {
        say: 'How big is she?',
        answer: 'You know a bath? Well then. With a lid. And a duck.',
      },
    ],
    no: 'No. No, I should not either.',
    off: 'Was that a yes, or a splash?',
    steps: [
      {
        goal: 'Knock on the rivets of the spare plates',
        waiting: 'Three plates, about the yard. A good one says bong. A bad one says glug.',
        task: {
          by: 'find',
          label: 'Knock',
          reach: 1.9,
          spots: [
            { id: 'plate-shed', ...yardSpot(5.6, -6.4), y: LAWN },
            { id: 'plate-bath', ...yardSpot(-6.8, 4.4), y: LAWN },
            { id: 'plate-slip', ...yardSpot(8.8, 0.6), y: LAWN },
          ],
          reads: ['Bong. It goes on for some time, and something far below answers it.'],
        },
      },
      {
        goal: 'Land six fish, to see what is down there',
        waiting: 'Any six. I want to know what is going to be looking in.',
        task: { by: 'catch', count: 6 },
      },
      {
        goal: 'Tell Effie Gasket what looks in',
        task: {
          by: 'talk',
          person: 'effie',
          lines: [
            'Fish. Only fish! Well, that is no worse than a restaurant.',
            'Then she is lent to you, for good. Go to the end of the slip and climb in. She also goes down at two buoys.',
            'I have written "half a pint" on her, because that is how much I allow to come in. Do WATCH it.',
          ],
        },
      },
    ],
    prize: { coins: 1800, xp: 3200 },
  },
];

export const HALF_PINT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'laid-for-eight',
    island: 'half-pint-yard',
    name: 'Laid for eight',
    hint: 'In the Green a table is laid. Somebody has lit the candles.',
    x: 1240 + 25,
    y: 0,
    z: 1560 + 33.5,
    reach: 5,
    lines: [
      'A wreck has come apart, and its long table stands in the kelp as if it had been carried out for the evening.',
      'Eight plates, eight glasses, eight folded napkins. The candles are lit. One chair is pulled back.',
    ],
    prize: { coins: 1500, xp: 1500 },
  },
  {
    id: 'the-wrong-turn',
    island: 'half-pint-yard',
    name: 'Up the wrong pipe',
    hint: 'At the other end of a pipe in the Green somebody washes up.',
    ...inRoom('scullery', 0, 4.9),
    y: 1,
    reach: 0.6,
    lines: [
      'It gets narrow, and then it gets soapy, and then you are standing in a kitchen that you know, dripping.',
      'Behind you the sink says glop. The duck has gone home without you.',
    ],
    prize: { coins: 1500, xp: 1500 },
  },
  {
    id: 'small-change',
    island: 'half-pint-yard',
    name: 'The hall of small change',
    hint: 'Behind a grate in the Snow there is gold, and counting.',
    ...inRoom(SMALL_CHANGE_HALL, 0, 2.4),
    y: HALL_FLOOR,
    reach: 2,
    lines: [
      'Gold to the roof, in heaps, sorted by size. In the middle of it a desk, and on the desk a very small crab.',
      'He does not look up. He puts out one claw, and turns the sign on his desk to OPEN.',
    ],
    prize: { coins: 4000, xp: 4500 },
  },
];

export const HALF_PINT_TITLES: readonly Title[] = [
  { id: 'half-a-pint', name: 'Half a Pint', earn: { by: 'quest', quest: 'the-size-of-a-bath' } },
  { id: 'washed-up', name: 'Washed Up', earn: { by: 'places', ids: ['the-wrong-turn'] } },
  { id: 'accounted-for', name: 'Accounted For', earn: { by: 'places', ids: ['small-change'] } },
  { id: 'deep-end', name: 'Off the Deep End', earn: { by: 'page', area: 'half-pint' } },
];

export const HALF_PINT_FLIGHTS: readonly Flight[] = [
  {
    place: 'half-pint-yard',
    line: 'A boat that is meant to sink',
    seconds: 4,
    stops: [
      [-5, 2.4, -5],
      [13, 1, -1.6],
    ],
  },
  {
    place: SMALL_CHANGE_HALL,
    line: 'Gold, and a very small crab',
    seconds: 3.6,
    stops: [[0, 2, -3]],
  },
];
