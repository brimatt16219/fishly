import { VISITOR_FOLK, VISITOR_QUESTS } from './berthVisitors.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN, type Row } from './maps/rows.ts';
import type { Quest, Townsperson } from './types.ts';

/**
 * The guest berth of Lanternquay (task 5.116.1): a mooring in the harbour with a bench
 * and a bell, for whoever comes from far away. Its first guest is Mr Boat, who came with
 * one word and learns more of them from the player, and then by himself as days go by.
 * Those who come and go by the calendar are in `berthVisitors.ts`; a word more for Mr Boat is one more line in `says`,
 * with the days it takes him.
 */

/** The middle of the berth, on the lawn at the water's edge. */
const BERTH = at.guests();

export const BERTH_THINGS: readonly Row[] = [
  ['guest-bench', BERTH.x - 1.5, LAWN, BERTH.z, 0],
  ['guest-bell', BERTH.x + 1.5, LAWN, BERTH.z + 0.4, 0],
];
export const BERTH_BLOCKING: Readonly<Record<string, number>> = {
  'guest-bench': 0.9,
  'guest-bell': 0.6,
};
/** What he came in: it lies before the bench. */
export const BERTH_AFLOAT: readonly Row[] = [['guest-boat', BERTH.x - 1.7, 0, BERTH.z + 5.2, 100]];

const MEETING: Quest = {
  id: 'one-word',
  name: 'One Word',
  kind: 'errand',
  giver: 'mr-boat',
  needs: { level: 3 },
  ask: [
    'Boat.',
    '(He points at his boat. Then at the bench, at the bell, and at your hat. "Boat," he says warmly, each time.)',
    '(He holds out an empty hand to you, as one does when asking for a little more of something.)',
  ],
  replies: [
    {
      say: 'Boat?',
      answer:
        'BOAT! (He shakes your hand for a long time. That was the best talk he has had in weeks.)',
    },
    {
      say: 'I am not a boat.',
      answer: '(He walks round you once, to make sure. "Boat," he says kindly.)',
    },
  ],
  no: 'Boat. (He says it a little lower than before.)',
  off: 'BOAT!',
  steps: [
    {
      goal: 'Ask Hattie Oakum about his word',
      waiting: 'Boat? (He looks over to the boatyard, and back at you.)',
      task: {
        by: 'talk',
        person: 'hattie',
        lines: [
          'He came in at dawn on that thing and said "boat". I said that it was, yes. We were both very moved.',
          'I have told him the word for everything here. He nods, and says "boat". It is my fault. I only know boats.',
          'Show him something that is NOT one. A fish. Any old fish. And then say it slowly, so that he can see it.',
        ],
      },
    },
    {
      goal: 'Show Mr Boat a fish from Lanternquay',
      waiting: 'Boat! (He makes room for you on the bench.)',
      task: {
        by: 'show',
        person: 'mr-boat',
        wants: { area: 'lanternquay' },
        wrong: '(He looks at it from both ends. "Boat?" he asks, without much hope.)',
        lines: [
          'Boat. (You shake your head, and say it slowly.) ... F... Fi... FISH. (He has to sit down.)',
          'Fish! Boat! Fish, boat. BOAT fish. (He has two of them now, and tries every way that they go together.)',
        ],
      },
    },
    {
      goal: 'Wave to Mr Boat',
      waiting:
        'Fish! (He looks at you closely, and lifts one hand a little way, as if to see what it is for.)',
      task: {
        by: 'emote',
        emote: 'wave',
        x: BERTH.x,
        z: BERTH.z,
        reach: 4,
        reads: [
          'He looks at your hand, and then at his own. He lifts it, and moves it about. "Hello," you say.',
          '"Hello," says Mr Boat to his hand. Then he looks up. It has dawned on him that it was meant for him.',
        ],
      },
    },
    {
      goal: 'Talk to Mr Boat',
      task: {
        by: 'talk',
        person: 'mr-boat',
        lines: [
          'Hello. Fish. Boat. (He counts them off on three fingers. Then he looks at the fourth one, and at you.)',
          '(You tell him your name. He says it. It comes out quite right, only that there is a little "boat" in it.)',
          'Hello! (He gives you what was in his pockets. It was all he brought. He does not seem to need it any more.)',
        ],
      },
    },
  ],
  prize: { coins: 160, xp: 220, bait: { id: 'shore-shrimp', count: 10 } },
};

const learnt = (days: number) => ({ done: MEETING.id, days });

export const GUEST_FOLK: readonly Townsperson[] = [
  {
    id: 'mr-boat',
    name: 'Mr Boat',
    role: 'Is learning',
    area: 'lanternquay',
    x: BERTH.x,
    y: LAWN,
    z: BERTH.z - 0.7,
    turn: 0,
    reach: 2.4,
    greeting: 'Boat!',
    lines: [
      'Boat.',
      'Boat? Boat, boat. (He laughs. It must have been a good one.)',
      'Boat. (He means the weather.)',
    ],
    after: {
      quest: MEETING.id,
      line: 'Hello! Fish. Boat. Hello, fish! (He is getting about with it very well.)',
    },
    says: [
      {
        when: learnt(14),
        greet: 'Good day. Mind the bench.',
        line: "I have two hundred words now. I keep them in order. The first is the best. One does not forget one's boat.",
      },
      {
        when: learnt(10),
        greet: 'Good day to you!',
        line: 'Where I come from? It is far. There we have one word. It is enough, if one says it to the right person.',
      },
      {
        when: learnt(7),
        greet: 'Hello. How is the fish?',
        line: 'I ask everybody "How is the fish?" They all say "Not bad." So all fish is not bad. That is good to know.',
      },
      {
        when: learnt(4),
        greet: 'Hello, you!',
        line: 'You. Good. I good. Bench good. Gull ... (He thinks for a long time.) Gull is not good.',
      },
      {
        when: learnt(2),
        greet: 'Hello! Hello! Hello!',
        line: 'Fish in water. Boat ON water. (He has found that out by himself, and it has kept him up all night.)',
      },
    ],
  },
  ...VISITOR_FOLK,
];

export const GUEST_QUESTS: readonly Quest[] = [MEETING, ...VISITOR_QUESTS];
