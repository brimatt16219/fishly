import { inRoom } from '../insides/index.ts';
import { LENDING_FLOOR, LENDING_SPOTS } from '../insides/lendingInsides.ts';
import { LENDING } from '../lending.ts';
import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { ROCKS_AT, ROCKS_TROLLEY } from './lendingRocks.ts';

/** The keeper of the Lending Rocks (task 5.12), who has a rule for everything and knows who broke each. */
const WRITES = 'somebody-writes-in-them';
const { room, area } = LENDING;
const { keeper, register, ladder } = LENDING_SPOTS;
const at = ({ x, z }: { x: number; z: number }, dx = 0, dz = 0) => inRoom(room, x + dx, z + dz);

export const LENDING_FOLK: readonly Townsperson[] = [
  {
    id: 'eugenia-vellum',
    name: 'Eugenia Vellum',
    role: 'Keeps the books',
    area: 'lanternquay',
    ...at(keeper),
    y: LENDING_FLOOR,
    turn: 40,
    reach: 2.6,
    greeting: 'Dry hands?',
    lines: [
      'One book at a time. Take it down, lay it on the lectern, step in. Then you bring it back.',
      'The box for returns is by the door. It has a flap. People find the flap very satisfying.',
      'No, there is no fine. I tried fines. People paid them, and thought that made it all right.',
      'Any order you like. The books on the left are the gentle ones. I say that once.',
      'Each has its own water in it. I do not lend out the fish. You may keep those.',
      'Shut a book, and all you left in it stays behind. So count your boots before you do.',
    ],
    after: {
      quest: WRITES,
      line: 'I have sharpened a pencil. I have not done anything with it. I wanted you to know.',
    },
    says: [
      {
        when: { carrying: { fish: 'misprint-pike' } },
        line: 'Is that the pike out of Errata? It ought to be on page six. Do not tell it.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Shake it off OUTSIDE.',
        line: 'You are dripping. No, stay there. I will bring the floor cloth, and you stand on it.',
      },
      {
        when: { friend: true },
        line: 'Two readers. You may both be in the same book. You may not both turn the page.',
      },
    ],
  },
];

export const LENDING_QUESTS: readonly Quest[] = [
  {
    id: WRITES,
    name: 'Somebody Writes in Them',
    kind: 'errand',
    giver: 'eugenia-vellum',
    ask: [
      'Somebody has been writing in my books. In the margins. In PENCIL, as if that made it better.',
      'They give advice. Do as it says, in all five, and tell me whether it is even right.',
    ],
    replies: [
      {
        say: 'Could you not rub it out?',
        answer: 'I have a rubber. I have stood there with it. I would like to know first.',
      },
      {
        say: 'Perhaps they meant well.',
        answer: 'Everybody who ever wrote in a book meant well. That is what is wrong with it.',
      },
    ],
    no: 'Then you will leave them as they are. And you will wipe your feet.',
    steps: [
      {
        goal: "Play the pool's tune back, in Forty Tunes",
        waiting:
          'Forty Tunes, far left on the back wall. There are three stones in it. Step on one, and listen.',
        task: { by: 'act', act: 'answer', count: 1 },
      },
      {
        goal: 'Count 2 strikes right, in History of Bang',
        waiting:
          'Bring back the first, then take the second from the left. Flash, count, bang. Say the number.',
        task: { by: 'act', act: 'count', count: 2 },
      },
      {
        goal: 'Land a fish in each of the other three',
        waiting:
          'Fingers, Window and Errata, in any order. One at a time. The box is still by the door.',
        task: {
          by: 'gather',
          parts: [
            {
              id: 'fingers',
              goal: 'Land a fish in Mind Your Fingers',
              task: { by: 'catch', count: 1, area, habitat: 'finger-pool' },
            },
            {
              id: 'window',
              goal: 'Land a fish in Read by a Window',
              task: { by: 'catch', count: 1, area, habitat: 'window-pool' },
            },
            {
              id: 'errata',
              goal: 'Land a fish in Errata',
              task: { by: 'catch', count: 1, area, habitat: 'errata-pool' },
            },
          ],
        },
      },
      {
        goal: 'Look at the first page of the old register',
        waiting:
          'So it is right. All five. Then somebody has READ them. Look in the old register, by the wall.',
        task: {
          by: 'visit',
          ...at(register, 1.1, 0.2),
          reach: 1.4,
          reads: [
            'The first line of the first page. "E. Vellum, aged seven. Five books, all at once." In pencil.',
            'The capital E has a little hook to it. You have seen that hook today, in five margins.',
            'In the column for the day they came back there is nothing at all.',
          ],
        },
      },
      {
        goal: 'Tell Eugenia Vellum whose hand it is',
        task: {
          by: 'talk',
          person: 'eugenia-vellum',
          lines: [
            'Aged seven. All at once. I see. (She holds the page as if it were asleep.)',
            'They would not lend me five, so I hid under the lectern until they locked up. I had forgotten.',
            'Fifty-three years late. There is no fine. Kindly stamp me, and we shall say no more of it.',
          ],
        },
      },
    ],
    prize: { coins: 4000, xp: 4400, bait: { id: 'silver-minnow', count: 14 } },
  },
];

export const LENDING_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'top-of-the-library-ladder',
    island: 'lending-rocks',
    name: 'The shelf nobody dusts',
    hint: 'The ladder in the library goes one rung higher than the shelves do.',
    label: 'Climb the ladder',
    ...at(ladder, -1.2, 0),
    y: LENDING_FLOOR,
    reach: 1.4,
    lines: [
      'On top of the bookcase lies a book as large as a thumbnail. "A Complete History of Dust, Vol. 1."',
      'It opens by itself at a page with a pressed anchovy in it, and a packet of bait to keep the place.',
    ],
    prize: { coins: 1200, xp: 1300, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: 'the-way-out-that-is-not',
    island: 'lending-rocks',
    name: 'This way out',
    hint: 'In one of the books a stair goes up to a wall. Somebody must have meant it.',
    label: 'Go up the stair',
    ...inRoom('book-errata', -5.2, 2.2),
    y: LENDING_FLOOR,
    reach: 1.4,
    lines: [
      'Four steps up to a painted door. You try it all the same. It opens the other way: into a cupboard.',
      'On a hook hangs a slip. "For CUPBOARD read PARCEL." So it is, with your name on it, spelt wrong.',
    ],
    prize: { coins: 1600, xp: 1700, bait: { id: 'glow-grub', count: 12 } },
  },
  {
    id: 'the-overdue-trolley',
    island: 'lending-rocks',
    name: 'Overdue since the spring tide',
    hint: 'A trolley of books stands out in the weather on the Lending Rocks. She would never.',
    label: 'Look under the cloth',
    x: ROCKS_AT.x + ROCKS_TROLLEY.x + 1.1,
    z: ROCKS_AT.z + ROCKS_TROLLEY.z + 0.9,
    y: LAWN,
    reach: 1.5,
    lines: [
      'They are not books at all. They are bricks, painted as books, so that gulls have somewhere to sit.',
      'One is hollow. In it is what the gulls have paid in fines so far. She has been most exact about it.',
    ],
    prize: { coins: 1000, xp: 1100, bait: { id: 'eel-strip', count: 10 } },
  },
];

export const LENDING_TITLES: readonly Title[] = [
  { id: 'brings-them-back', name: 'Who Brings Them Back', earn: { by: 'quest', quest: WRITES } },
];
