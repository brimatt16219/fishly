import {
  GREEN_LAKE,
  LAKE_FLOOR,
  LAKE_SHORE,
  LAST_STOP,
  STOP_FLOOR,
  STOP_PORCH,
} from './insides/halfPintLowerInsides.ts';
import { inRoom } from './insides/index.ts';
import type { Bobber, Flight, HiddenPlace, Quest, Title, Townsperson } from './types.ts';

/**
 * Who is met in the lower two layers under the Half-Pint (`halfPintLower.ts`): the keeper of
 * five lights, who may not leave before she is relieved, and the man who was sent to relieve
 * her, and may not leave the stop in case it comes. They sit a short way from each other.
 */
export const HALF_PINT_LOWER_FOLK: readonly Townsperson[] = [
  {
    id: 'millicent',
    name: 'Millicent Snuff',
    role: 'Keeper of Five Lights',
    area: 'lanternquay',
    ...inRoom(GREEN_LAKE, 2.4, -3.8),
    y: LAKE_FLOOR,
    turn: 10,
    reach: 2.3,
    greeting: 'Are you the relief? ... No hat.',
    lines: [
      'I had five lights up there. One night they sank, one by one, so I went down with them. It is in the rules.',
      'They only want a flame. There is one left, where you came in. It keeps for a moment, if you do not dawdle.',
      "Somebody left some air under this ledge. I have asked round, and it is nobody's, so I am using it.",
      'The lake? It is saltier than the sea is, so it lies at the bottom and sulks. I am very fond of it.',
      'When all five burn, you may have my bell. Ring it at the barrier. I have nobody left to ring it for.',
    ],
    after: {
      quest: 'or-thereabouts',
      line: 'I put my feet up on Tuesdays now. He rings, I ring. It is a great weight off, being relieved.',
    },
    says: [
      {
        when: { time: ['night'] },
        greet: 'Good evening. It always is.',
        line: 'I still wind the clock at eight. Which eight it is, I have rather lost hold of.',
      },
      {
        when: { friend: true },
        line: 'Two of you? One lamp each, then, and be quick. The flame does not mind who carries it.',
      },
      {
        when: { been: 'the-last-stop' },
        line: 'There is a man at the stop? With a hat? ... What KIND of hat?',
      },
    ],
  },
  {
    id: 'percival',
    name: 'Percival Tarry',
    role: 'Waiting',
    area: 'lanternquay',
    ...inRoom(LAST_STOP, -1.2, -3.2),
    y: STOP_FLOOR,
    turn: 0,
    reach: 2.6,
    neck: 1.02,
    greeting: 'Ah. You are not it either.',
    lines: [
      'It comes every nine hundred years. Or thereabouts. It says so. I should hate to miss it by a minute.',
      'I do not know what it is. The timetable does not say. One does not like to ask, when one is next in line.',
      'People have been past. There was a fish, once, with its lights on. It did not stop.',
      'I was on my way to work when I sat down here. One stop more, they told me. I have the hat for it.',
    ],
    after: {
      quest: 'or-thereabouts',
      line: 'All five are burning. I count them every quarter of an hour. It passes the time, and it is my job.',
    },
    says: [
      {
        when: { friend: true },
        line: 'Oh, there are two of you. Then we are a queue! I have never been at the front of one.',
      },
      {
        when: { time: ['dawn'] },
        greet: 'Good morning! It may be today.',
        line: 'I say that every morning. One of these days I shall be right, and then I shall be unbearable.',
      },
    ],
  },
];

export const HALF_PINT_LOWER_QUESTS: readonly Quest[] = [
  {
    id: 'trimmed-and-filled',
    name: 'Trimmed and Filled',
    kind: 'errand',
    giver: 'millicent',
    ask: [
      'A keeper trims her wicks, fills her lamps and writes up what went by. I have not a hand free for it.',
      'I am holding this blanket, you see. If I let go of it, I shall have to get up.',
      'See to the three hand lamps, and tell me what is about out there. Somebody will want to read it one day.',
    ],
    replies: [
      {
        say: 'Who will read it?',
        answer: 'The relief. It is the first thing they do. Then they say my writing is dreadful.',
      },
      {
        say: 'Why not get up?',
        answer: 'Because then I should be up, and there would be no end of things to do.',
      },
    ],
    no: 'No, no. Nor would I, if I were not me.',
    off: 'Mind the edge. It is wet.',
    steps: [
      {
        goal: 'Trim the three hand lamps on the shore',
        waiting:
          'One by the hut, one by the reeds, one by the water. They are the ones that smell.',
        task: {
          by: 'find',
          label: 'Trim the wick',
          model: 'lake-handlamp',
          leaves: 'lake-handlamp-lit',
          reach: 1.7,
          spots: [
            { id: 'lamp-hut', ...inRoom(GREEN_LAKE, 8.6, -2.8), y: LAKE_FLOOR },
            { id: 'lamp-reeds', ...inRoom(GREEN_LAKE, -1.8, 6.4), y: LAKE_FLOOR },
            { id: 'lamp-water', ...inRoom(GREEN_LAKE, 2.6, 1.2), y: LAKE_FLOOR },
          ],
          reads: ['It smokes, it spits, and then it burns as if nothing had ever been the matter.'],
        },
      },
      {
        goal: 'Land five fish of the Lamps, for the log',
        waiting:
          'Five. Out there or out of the lake, it is all one water. Do not tell the lake that.',
        task: { by: 'catch', count: 5, area: 'half-pint', habitat: 'the-lamps' },
      },
      {
        goal: 'Tell Millicent Snuff what goes by',
        task: {
          by: 'talk',
          person: 'millicent',
          lines: [
            'Five. And one of them bumped into you? That will be the one from the kitchen. I shall put "as usual".',
            'There. The log is up to date, for the first time since I came down. You have earned what is in the tin.',
          ],
        },
      },
    ],
    prize: { coins: 11_000, xp: 15_000 },
  },
  {
    id: 'or-thereabouts',
    name: 'Or Thereabouts',
    kind: 'errand',
    giver: 'percival',
    ask: [
      'Might I trouble you? I cannot leave the bench. If it came just then, I should never forgive myself.',
      'Only I was sent to do something, before I sat down. It has quite gone. It was important, and there was a hat.',
      'Would you look about for me? What it says on things. I left myself a note, I am nearly sure.',
    ],
    replies: [
      {
        say: 'How long have you been here?',
        answer:
          'Well, it has not come yet. So it cannot have been nine hundred years. Or thereabouts.',
      },
      {
        say: 'What if it never comes?',
        answer: 'Then I am early. I have never minded being early.',
      },
    ],
    no: 'Of course. You will have somewhere to be. I envy you that.',
    off: 'Good-bye! If you see it, wave!',
    steps: [
      {
        goal: 'Read what there is to read at the stop',
        waiting:
          'The timetable, the ticket machine and the label on my bag. I would, but there is the bench.',
        task: {
          by: 'find',
          label: 'Read',
          reach: 1.9,
          spots: [
            { id: 'stop-times', ...inRoom(LAST_STOP, 3.4, -2.8), y: STOP_FLOOR },
            { id: 'stop-tickets', ...inRoom(LAST_STOP, -5, -2.2), y: STOP_FLOOR },
            { id: 'stop-label', ...inRoom(LAST_STOP, -3.4, -2.2), y: STOP_FLOOR },
          ],
          reads: [
            'The label on the bag says: "P. Tarry, Relief Keeper. To the Five Lights. Do NOT sit down."',
          ],
        },
      },
      {
        goal: 'Land five fish of the Road, while he thinks',
        waiting:
          'Relief Keeper. Relief ... Would you fish a little? I think better when somebody is fishing.',
        task: { by: 'catch', count: 5, area: 'half-pint', habitat: 'the-road' },
      },
      {
        goal: 'Tell Millicent Snuff where her relief is',
        waiting: 'Five lights. There will be somebody there. Oh dear. She will have been waiting.',
        task: {
          by: 'talk',
          person: 'millicent',
          lines: [
            'He sat DOWN? One stop away? I have kept his supper. I have kept it for forty years, or thereabouts.',
            'Can he see my lights from there? All five? Has he been counting them? ... Every quarter of an hour?',
            'Then he has been on watch the whole time, the silly man. Tell him so. Tell him I am relieved.',
          ],
        },
      },
      {
        goal: 'Tell Percival Tarry that he is on watch',
        task: {
          by: 'talk',
          person: 'percival',
          lines: [
            'On watch? I? The whole time? But I only counted them because there was nothing else to count!',
            'Then I need not go at all. I can do it from here, and still be next in line. How very well arranged.',
            'She is to have her Tuesdays. And this is for you: they gave me a spare, in case I lost the first.',
          ],
        },
      },
    ],
    prize: { coins: 17_000, xp: 26_000 },
  },
];

export const HALF_PINT_LOWER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-green-shore',
    island: 'half-pint-yard',
    name: 'The green shore',
    hint: 'In the Lamps lies a lake, under the sea, with a shore.',
    ...inRoom(GREEN_LAKE, LAKE_SHORE.x, LAKE_SHORE.z),
    y: LAKE_FLOOR,
    reach: 2,
    lines: [
      'You climb out at the bottom of the sea, and stand on a beach. There is a lake, and it is green.',
      'Little waves come in, one after another. By a stove somebody sits in a blanket and does not get up.',
    ],
    prize: { coins: 8000, xp: 9000 },
  },
  {
    id: 'through-the-rose',
    island: 'half-pint-yard',
    name: 'Through the rose',
    hint: 'Past the first of the Lamps, off the chain, a window is lit.',
    x: 1340 + 79,
    y: 0,
    z: 2020 - 35.5,
    reach: 5,
    lines: [
      'A round window as large as a house, in a wall that goes on up. Behind it is a city, and its lamps are lit.',
      'You put your window against theirs. Down in there somebody looks up, and then there is only glass.',
    ],
    prize: { coins: 8000, xp: 9000 },
  },
  {
    id: 'the-last-stop',
    island: 'half-pint-yard',
    name: 'The last stop',
    hint: 'The milestones of the Road count down to something.',
    ...inRoom(LAST_STOP, STOP_PORCH.x, STOP_PORCH.z),
    y: STOP_FLOOR,
    reach: 2,
    lines: [
      'A bench, a lamp, a timetable, and a glass roof with the whole sea on top of it. It is quite dry.',
      'The timetable has one line: "Every 900 years, or thereabouts." Somebody moves up to make room.',
    ],
    prize: { coins: 11_000, xp: 12_000 },
  },
];

export const HALF_PINT_LOWER_TITLES: readonly Title[] = [
  {
    id: 'lamplighter-below',
    name: 'Up to Date',
    earn: { by: 'quest', quest: 'trimmed-and-filled' },
  },
  { id: 'or-thereabouts', name: 'Or Thereabouts', earn: { by: 'quest', quest: 'or-thereabouts' } },
  { id: 'next-in-line', name: 'Next in Line', earn: { by: 'places', ids: ['the-last-stop'] } },
];

export const HALF_PINT_LOWER_BOBBERS: readonly Bobber[] = [
  {
    id: 'sixth-light',
    name: 'The Sixth Light',
    description: 'A very small light-buoy, in case one of the five should go out again.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'or-thereabouts' },
    effect: { kind: 'bubbles', colors: [0xfff0c0, 0xffc860, 0xa878f0], rate: 0.5, burst: 9 },
  },
];

export const HALF_PINT_LOWER_FLIGHTS: readonly Flight[] = [
  { place: GREEN_LAKE, line: 'A shore, at the bottom', seconds: 3.8, stops: [[-3, 1.4, -0.4]] },
  {
    place: LAST_STOP,
    line: 'Every 900 years, or thereabouts',
    seconds: 3.8,
    stops: [[0, 1.6, -3]],
  },
];
