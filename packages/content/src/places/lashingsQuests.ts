import type { HiddenPlace, Quest, Title } from '../types.ts';
import { inSea, KEEL, LEVEL, onShip, QUAY, SHAPE } from './lashings/at.ts';
import { type WreckId, wreckAngle } from './lashings/ships.ts';

const { deck: DECK, quay: Q } = LEVEL;
const on = (id: WreckId, u: number, v: number) => inSea(onShip(wreckAngle(id)).at(u, v));
/** Where her keel ends, and the boards with the bell begin. */
const KEEL_END = 8 * SHAPE.keelson.long;

/** What the town asks for: once round it, down with a grab, and after a map. */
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
  {
    id: 'up-she-comes',
    name: 'Up She Comes',
    kind: 'errand',
    giver: 'mercy',
    needs: { visited: 'lashings' },
    ask: [
      'You have two hands. Good. I have four cranes, and it was four of us once. Take the small one.',
      'The grab finds something by itself. It always does. What it cannot do is hold still. That part is you.',
    ],
    replies: [
      {
        say: 'How do I hold it still?',
        answer:
          'By not winding. Wind, and it swings. Wait, and it calms. Everybody hears the first half of that.',
      },
      {
        say: 'Whose are the things?',
        answer:
          'Ours. Then the sea had them. Now whoever keeps them on the boards. I have thought about it a good deal.',
      },
    ],
    no: 'Then mind the hook on your way out.',
    steps: [
      {
        goal: 'Bring something up with the small grab, twice',
        waiting: 'Behind me, by the bow. Hold to wind. Let go when it swings. Let GO, I said.',
        task: { by: 'act', act: 'haul', count: 2 },
      },
      {
        goal: 'Land a fish of the Drop, amid the town',
        waiting: 'It wants to be asked politely, too. Cast to the middle, where it goes down.',
        task: { by: 'catch', count: 1, area: 'lashings', habitat: 'drop' },
      },
      {
        goal: 'Tell Mercy Windlass what came up',
        task: {
          by: 'talk',
          person: 'mercy',
          lines: [
            'A boot. A left one. We have forty-one left ones. Somewhere down there is a very lopsided crew.',
            'If a bit of paper comes up, do not dry your hands on it. Isolde Maybury has been waiting for four of them.',
          ],
        },
      },
    ],
    prize: { coins: 340, xp: 360, bait: { id: 'ships-biscuit', count: 20 } },
  },
  {
    id: 'four-corners',
    name: 'Four Corners',
    kind: 'errand',
    giver: 'maybury',
    needs: { quests: ['up-she-comes'] },
    ask: [
      'We had one map, and all four captains wanted to hold it. That is how it became four maps, and none of any use.',
      'The Drop has the corners. Bring me all four, and lay them on my table. I shall look away. I would only help.',
    ],
    replies: [
      {
        say: 'What does it lead to?',
        answer:
          'A chest. Never the same one. My people were careful, and then they were careful about who had been careful.',
      },
      {
        say: 'Why not lay it yourself?',
        answer:
          'There are four captains in me when I look at a map. Nothing would lie straight. You are only one.',
      },
    ],
    no: 'Very well. It has waited since the four of them stopped speaking. It can wait for supper.',
    steps: [
      {
        goal: 'Lay a map together out of four corners',
        waiting:
          'The grabs bring them up. Mercy has two, and any boat may let one down where the water rings, round the town.',
        task: { by: 'act', act: 'map', count: 1 },
      },
      {
        goal: 'Bring up the chest where the map has its cross',
        waiting:
          'The cross is on your chart. On land, dig. At sea, stop your boat over it, and let the grab down.',
        task: { by: 'act', act: 'chest', count: 1 },
      },
      {
        goal: 'Tell Isolde Maybury what was in it',
        task: {
          by: 'talk',
          person: 'maybury',
          lines: [
            'Biscuit. They fell out over it for sixty years, and it was biscuit. Do not tell the others.',
            'Keep the rest. There are more corners down there than there ever were maps. I have decided not to count.',
          ],
        },
      },
    ],
    prize: { coins: 1_100, xp: 1_200, bait: { id: 'ships-biscuit', count: 30 } },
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
    id: 'cold-perch',
    island: 'lashings',
    name: 'A perch with no parrot',
    hint: 'The Purser has a second perch. It stands before a door.',
    label: 'Look at the door',
    ...on('buyer', 0.9, -3.2),
    y: DECK,
    reach: 1.6,
    lines: [
      'A perch, worn thin in the middle, set where one can hear through the door. There is a cracker on the sill.',
      'It is fresh. So was the one before it, by the crumbs, and the one before that. Nine years of them.',
      'Somebody has scratched into the wood with a beak: NOT YET. And lower down, older: NOT YET.',
    ],
    prize: { coins: 210, xp: 240, bait: { id: 'bread-crust', count: 9 } },
  },
  {
    id: 'she-winks',
    island: 'lashings',
    name: 'A lady with one eye open',
    hint: 'Before breakfast, one figurehead is not made of wood.',
    label: 'Look her in the eye',
    ...on('square', -0.6, 8.2),
    y: DECK,
    reach: 1.7,
    hours: {
      from: 4,
      to: 7,
      else: 'She looks straight ahead, over the bow, as she was carved to. You feel that you have come too late.',
    },
    lines: [
      'You lean out over the bow, in the first light, and look at her from the side. She looks back.',
      'Nobody says anything. Then she winks, very slowly, with a small creak, and is a figurehead again.',
      'There is a wet footprint on the rail, a wooden one. She has been for a swim.',
    ],
    prize: { coins: 230, xp: 280 },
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
