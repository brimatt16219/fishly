import type { HiddenPlace, QuestDraft, Title, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import {
  OVER_THE_GATE,
  STONE_AT,
  THIN_SPOOL,
  UNLANDED_FLOOR,
  UNLANDED_QUEST,
} from './unlandedInsides.ts';

const within = (room: string, x: number, z: number, turn: number) =>
  ({ area: 'lanternquay', ...inRoom(room, x, z), y: UNLANDED_FLOOR, turn, reach: 2.5 }) as const;

/** The members who are always in: five people in hoods, and a pike in one. */
export const UNLANDED_FOLK: readonly Townsperson[] = [
  {
    id: 'hodge',
    name: 'Hodge Wicket',
    role: 'Porter',
    ...within('unlanded-gate', -2.9, -3.5, 0),
    // Over his desk.
    reach: 3.2,
    greeting: 'How big?',
    lines: [
      'We do not ask what it was. We do not ask where. We ask how big, and then we say, "Goodness."',
      'The first curtain is for the long hall. The one on the right goes straight down to the water.',
      'You are above everybody here, in a way. The Weighhouse is on top of us. We try not to think of it.',
    ],
    after: {
      quest: 'a-very-thin-line',
      line: 'Have you looked up? Over the gate. That one is exactly as big as it is. I come in early to see it.',
    },
    says: [
      {
        when: { number: { of: 'lost', least: 30 } },
        greet: 'Goodness.',
        line: '{n} of them! Sit down. No, take my chair. I have only ever had the one, and the draught.',
      },
      {
        when: { friend: true },
        line: 'Two of you. Then one can hold the one hand and one the other. That is how the great ones are told.',
      },
    ],
  },
  {
    id: 'nil',
    name: 'Constance Nil',
    role: 'Treasurer',
    ...within('hall-of-measures', 10.4, -2, 0),
    greeting: 'We are owed nothing.',
    lines: [
      'I keep the money of the order. There has never been any. It is all in perfect condition.',
      'The upper row is the members. They get larger as you go along. It is the same fish, mostly.',
      'The frames below are yours. An outline goes up when you lose one, and it grows if you tell it.',
    ],
    says: [
      {
        when: { number: { of: 'landed', least: 1000 } },
        line: 'You have landed {n}? And you admit it? Well. We take all sorts. Do not mention it in the Telling.',
      },
      {
        when: { done: 'a-very-thin-line', days: 1 },
        line: 'Mr Inch has asked what his minnow is worth. I said that it is beyond price. I also said seventeen coins.',
      },
    ],
  },
  {
    id: 'overlong',
    name: 'Basil Overlong',
    role: 'Grand Exaggerator',
    ...within('the-telling', 0, -4, 0),
    greeting: 'Larger!',
    lines: [
      'Sit in the chair, choose the one that got away, and say what it did. We shall hold up our hands.',
      'Each thing you say makes it a tenth larger. Three, and no more. We are not savages.',
      'And once it is told, it is in the water below. They cannot stay away. They want to hear how it ends.',
    ],
    after: {
      quest: 'a-very-thin-line',
      line: 'Ninety grams. He SAID it. I have been Grand Exaggerator for thirty years, and I wept.',
    },
    says: [
      {
        when: { done: 'a-very-thin-line', days: 2 },
        line: 'Somebody told a perfectly true one last night. I had to lie down. It is spreading.',
      },
      {
        when: { number: { of: 'lost', least: 3 } },
        line: '{n} lost! And each of them larger than the last. You have the makings of a Grand Exaggerator.',
      },
    ],
  },
  {
    id: 'inch',
    name: 'Wilfred Inch',
    role: 'Oldest member',
    ...within('the-telling', 2.2, -4.2, -14),
    greeting: 'It was this... this big.',
    lines: [
      'I am the oldest member. I have told mine more than four thousand times. It has a tail like a barn now.',
      'One holds the hands apart, so. One gets used to it. I eat soup like this.',
    ],
    after: {
      quest: 'a-very-thin-line',
      line: 'I put them in my pockets this morning. My hands. I had forgotten that I had pockets.',
    },
    says: [
      {
        when: { done: 'a-very-thin-line', days: 2 },
        greet: 'It was so big.',
        line: 'There. That is it. You can see both my thumbs. They nod, you know, when I tell it now. They all nod.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} of them? You poor soul. Which was the first? One never forgets the first. I have tried to.',
      },
    ],
  },
  {
    id: 'rind',
    name: 'Mr Rind',
    role: 'Member',
    ...within('snapped-lines', 3.4, 1.4, -70),
    greeting: 'Fish! Yes. I love them.',
    lines: [
      'I am here about fish, as we all are. I lost a very great one. It was round, and had wax on it.',
      'Every line that ever broke is on these shelves. Not one is labelled "Stilton". I have only looked in passing.',
      'If anybody asks, there is no other order, and it does not meet on Thursdays, in a cellar, with crackers.',
    ],
    says: [
      {
        when: { number: { of: 'lost', least: 6 } },
        line: 'You have lost {n}! Fish, was it? Yes. Mine too. What is the usual thing to say of one? Was it ripe?',
      },
      {
        when: { done: 'a-very-thin-line', days: 1 },
        line: 'Ninety grams, over the gate! A lovely weight, for a tasting. I mean to say, for a minnow.',
      },
    ],
  },
  {
    id: 'luce',
    name: 'Brother Luce',
    role: 'Got away',
    ...within('other-shore', 4.6, 5.4, 190),
    neck: 1.02,
    greeting: 'So did I.',
    lines: [
      'You are all here for one that got away. I AM one that got away. I find that you people never ask.',
      'He was enormous. Two arms, a hat. He had me as far as the net. I tell it with my fins held apart.',
      'What you told upstairs is in there, for you alone. If it slips again, give it one cast. It sulks.',
    ],
    says: [
      {
        when: { number: { of: 'lost', least: 8 } },
        line: '{n} have got away from you, they say. Well done, all of them. I knew two personally.',
      },
      {
        when: { page: { area: 'hearsay', share: 1 } },
        line: 'You have had up all six? They were only rumours. You might have left us one of them.',
      },
    ],
  },
];

export const UNLANDED_QUESTS: readonly QuestDraft[] = [
  // The card begins it, wherever its player stands (`apps/server/src/room/Unlanded.ts`).
  {
    id: UNLANDED_QUEST,
    name: 'This Big',
    kind: 'main',
    giver: 'hodge',
    // A fish gets away at any level, and the card begins it there and then.
    needs: { level: 1 },
    ask: ['Did you lose one? Then you have a card. Everybody has a card.'],
    steps: [
      {
        goal: 'Do This big at the stone of the Weighhouse',
        waiting:
          'Beside the figure, out at the Weighhouse. The stone that leans. Hold your hands apart, and mean it.',
        task: {
          by: 'emote',
          emote: 'thisbig',
          ...STONE_AT,
          reach: 2.2,
          reads: [
            'The stone looks at your hands. It leans a little farther over, and there are steps.',
          ],
        },
      },
      {
        goal: 'Go down past the stone, and answer the porter',
        task: {
          by: 'talk',
          person: 'hodge',
          lines: [
            'How big? ... Goodness. In you come. That is the robe, and those are the hands. You know the hands.',
            'The Telling is at the end of the long hall. Tell yours there, and then go down to the water, and see.',
          ],
        },
      },
    ],
  },
  {
    id: 'a-very-thin-line',
    name: 'A Very Thin Line',
    kind: 'main',
    giver: 'inch',
    needs: { quests: [UNLANDED_QUEST] },
    ask: [
      'They are coming together. My hands. A little every night. I have told it so often that they are tired.',
      'I ought to look at it again, how it really was. My line is in the library. I have not dared. Would you?',
    ],
    steps: [
      {
        goal: 'Find the spool of Wilfred Inch in the library',
        waiting:
          'Through the curtain on the right, by the back wall. It will be a rope. It must be a rope.',
        task: {
          by: 'find',
          label: 'Look at the spool',
          reach: 1.7,
          spots: [
            {
              id: 'spool-of-inch',
              ...inRoom('snapped-lines', THIN_SPOOL.x, THIN_SPOOL.z),
              y: UNLANDED_FLOOR + 0.8,
            },
          ],
          reads: [
            'It is by itself on a great stand, under glass. It is as thin as a hair.',
            'The label says: "W. Inch. Snapped by a MONSTER." The word has been written over an older, shorter one.',
          ],
        },
      },
      {
        goal: 'Tell Wilfred Inch how thin it is',
        task: {
          by: 'talk',
          person: 'inch',
          lines: [
            'Thin. Yes. I knew that. I think that I have always known. It was a very small fish.',
            'It will be down there still. Nobody has ever told about it as it was, so it cannot have grown. Fetch it?',
          ],
        },
      },
      {
        goal: 'Bring Wilfred Inch the Small One',
        waiting:
          'In the pale water, at the bottom. It is the one that nobody has mentioned to you.',
        task: {
          by: 'bring',
          person: 'inch',
          fish: 'the-small-one',
          count: 1,
          lines: [
            'Oh. There you are. You have not changed at all. Ninety grams, I should say. Give or take nothing.',
            '"EVERYBODY! IT WAS THIS BIG!" ... They believe me. Look at them. In forty years nobody has believed me.',
            'It is to hang over the gate, at its true size. They will have to come quite close. I should like that.',
          ],
        },
      },
    ],
    leaves: [
      {
        id: 'true-size',
        ...inRoom('unlanded-gate', OVER_THE_GATE.x, OVER_THE_GATE.z),
        y: OVER_THE_GATE.y,
        model: 'true-size',
      },
    ],
  },
];

/** Nothing hidden is owed to anybody: it is a joke behind the shelves. */
export const UNLANDED_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'other-order',
    island: 'weighhouse',
    name: 'A letter about cheese',
    hint: 'In the library of the Unlanded is a letter, not about fish.',
    label: 'Read what lies open',
    ...inRoom('snapped-lines', 0.4, 2.4),
    y: UNLANDED_FLOOR,
    reach: 1.3,
    lines: [
      'A letter, not yet folded. "To the Grand Rind. Still no cheese. They speak only of fish, and with their hands."',
      '"I have been made a member. I have told of a great wheel of Gouda that got away. They wept. So did I."',
      '"I may be some time."',
    ],
    prize: { coins: 700, xp: 500 },
  },
];

export const UNLANDED_TITLES: readonly Title[] = [
  { id: 'unlanded', name: 'Unlanded', earn: { by: 'quest', quest: UNLANDED_QUEST } },
  {
    id: 'it-was-this-big',
    name: 'It Was This Big',
    earn: { by: 'unlanded', did: 'told', count: 5 },
  },
  {
    id: 'got-it-back',
    name: 'Got It Back',
    earn: { by: 'unlanded', did: 'landed', count: 3 },
  },
  { id: 'believed', name: 'Believed', earn: { by: 'quest', quest: 'a-very-thin-line' } },
];
