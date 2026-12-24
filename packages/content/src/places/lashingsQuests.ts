import type { HiddenPlace, Quest, Title } from '../types.ts';
import { inSea, KEEL, LEVEL, onShip, QUAY, SHAPE } from './lashings/at.ts';
import { type WreckId, wreckAngle } from './lashings/ships.ts';

const { deck: DECK, quay: Q } = LEVEL;
const on = (id: WreckId, u: number, v: number) => inSea(onShip(wreckAngle(id)).at(u, v));
/** Where her keel ends, and the boards with the bell begin. */
const KEEL_END = 8 * SHAPE.keelson.long;

/** What the town asks for: one errand so far, that leads once round it. */
export const LASHINGS_QUESTS: readonly Quest[] = [
  {
    id: 'three-corks',
    name: 'Three Corks',
    kind: 'errand',
    giver: 'brack',
    needs: { visited: 'lashings' },
    ask: [
      'KEEP YOUR VOICE DOWN. THERE ARE THREE LEAKS IN THIS TOWN, AND NOBODY KNOWS IT BUT ME.',
      'HERE, THREE CORKS. ONE FOR THE GARDEN, ONE FOR THE DAMP SHIP, ONE FOR WHERE THEY SLEEP. TELL NOBODY.',
    ],
    steps: [
      {
        goal: 'Put corks in the three leaks of Lashings',
        waiting:
          'ONCE ROUND THE RING. YOU WILL HEAR THEM. I DO NOT, BUT THEY TELL ME THAT ONE DOES.',
        task: {
          by: 'find',
          label: 'Put a cork in it',
          model: 'lash-leak',
          leaves: 'lash-leak-stopped',
          reach: 1.8,
          spots: [
            { id: 'garden', ...on('garden', -1.5, -2.5), y: DECK, turn: 40 },
            { id: 'damp', ...on('damp', -0.9, 2.4), y: DECK, turn: 160 },
            { id: 'sleepers', ...on('sleepers', 1.3, -2.4), y: DECK, turn: 280 },
          ],
        },
      },
      {
        goal: 'Land fish out of the Dregs, to see if it holds',
        waiting:
          'THREE FISH. IF THE WATER GOES DOWN WHEN YOU TAKE THEM OUT, COME AND TELL ME AT ONCE.',
        task: { by: 'catch', count: 3, area: 'lashings' },
      },
      {
        goal: 'Whisper it to Captain Brack',
        task: {
          by: 'talk',
          person: 'brack',
          lines: [
            'ALL THREE? GOOD. NOT A WORD TO ANYBODY. THEY WOULD ONLY WORRY.',
            'YOU WOULD MAKE A BAILER. YOU ARE DAMP ALREADY. TAKE THIS, AND GO QUIETLY, AS I DO.',
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 260, bait: { id: 'shore-shrimp', count: 12 } },
  },
];

/** What nothing points to, by the rules of `hidden.ts`. */
export const LASHINGS_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'cannon-at-home',
    island: 'lashings',
    name: 'Number four, the cannon',
    hint: 'One cannon of the town has a doormat.',
    label: 'Knock',
    ...on('damp', 0.5, 5.0),
    y: DECK,
    reach: 1.7,
    lines: [
      'It rings like a bell. Something falls over inside, and rolls, and is told to stop.',
      'NOT TODAY, says a small voice with a large echo. WE ARE LOADED. That is, we are having a baby.',
      'A hand comes out, puts something on the mat, waters the plant, and shuts the door again.',
    ],
    prize: { coins: 220, xp: 200, bait: { id: 'bread-crust', count: 15 } },
  },
  {
    id: 'five-names',
    island: 'lashings',
    name: 'Five names for one ship',
    hint: 'The oldest hull has had many names. They were nailed on.',
    label: 'Read the boards',
    ...on('sleepers', -1.9, -6.7),
    y: DECK,
    reach: 1.6,
    lines: [
      'ONLY RESTING, says the top one. Under it, PAID IN FULL, then NOT THIS ONE, then SOLD, BUT NOT TO YOU.',
      'The lowest is part of the hull. Two letters are left of it, an L and an A.',
      'Lanternquay begins like that. So does Lashings. She was here before either of them, it seems.',
    ],
    prize: { coins: 200, xp: 260 },
  },
  {
    id: 'light-goes-along',
    island: 'lashings',
    name: 'Somebody with a candle',
    hint: 'Two chairs in her berth look up. After dark, sit there.',
    label: 'Look up at her',
    ...inSea(QUAY.at(0, 18.6)),
    y: Q,
    reach: 1.9,
    hours: {
      from: 20,
      to: 24,
      else: 'By day she is only a ship, a long way up, with the sun on her windows. She drips on you.',
    },
    lines: [
      'All her windows are pale but one. Behind that one stands a candle, a plain one, that burns yellow.',
      'It goes along the row from pane to pane, as if somebody were looking for a pair of glasses. It stops.',
      'It is lifted, twice. You find that you have lifted your hand. Then it goes back to where it was.',
    ],
    prize: { coins: 240, xp: 300, bait: { id: 'glow-grub', count: 6 } },
  },
  {
    id: 'thirteenth-ship',
    island: 'lashings',
    name: 'The thirteenth ship',
    hint: 'Past the bell in the Dregs is a board as long as a house.',
    label: 'Rub the weed off it',
    ...inSea(KEEL.at(0.9, KEEL_END + 3.4)),
    y: Q,
    reach: 2,
    lines: [
      'You have walked down the middle of her. She was longer than any ship there is room for in the sea now.',
      'One letter is left on the board, and it could be half of another. Nobody in the town has ever spoken of her.',
      'Under it somebody has written, in chalk, and it is quite fresh: STILL ROOM FOR ONE.',
    ],
    prize: { coins: 300, xp: 320, bait: { id: 'eel-strip', count: 8 } },
  },
];

export const LASHINGS_TITLES: readonly Title[] = [
  {
    id: 'well-tied',
    name: 'Well Tied',
    earn: { by: 'places', ids: LASHINGS_HIDDEN.map(({ id }) => id) },
  },
];
