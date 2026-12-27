import { ASLANT_FLOOR, HOOK_FLOOR, onIsle } from './danglesTown.ts';
import { inRoom } from './insides/index.ts';
import { levelOf, onDangles } from './places/dangles/at.ts';
import type { HiddenPlace, Quest, Title } from './types.ts';

/**
 * The tale of the Dangles, its errands, the deed for Skyhook and its secrets (task 5.68.3).
 * Gethin Slack's isle was let go, years ago, and all he would like to know is whether he
 * left the gate open. Every step can be done by one player alone, those with isles that rise
 * as well. Every line must be true of the game, as in `townsfolk.ts`.
 */
const FIRST = levelOf('first');
const LOOSE = levelOf('loose');
/** The ring of reef that nobody has on a chart: straight under the Loose End, more or less. */
export const LOST_GARDEN = { x: 70, z: -58 } as const;
/** Where the garden stands, once it is back. */
export const GARDEN = { right: -3.2, away: 2.4 } as const;
const garden = { ...onIsle('loose', GARDEN.right, GARDEN.away), y: LOOSE, turn: 45 };
const BOBBER_FLOOR = 1;

export const DANGLES_QUESTS: readonly Quest[] = [
  {
    id: 'let-go',
    name: 'Let Go',
    kind: 'main',
    giver: 'gethin',
    needs: { level: 190, visited: 'the-dangles' },
    soon: 'I would ask you something. But it is a heavy sort of question. Come back when you can lift more.',
    ask: [
      'They got tired of it, I suppose. One evening the line came up slack, and there was no garden on it.',
      'I do not want it back. Things fall. But I had gone across for salt, in a hurry. And there is a gate.',
      'Did I leave it open? That is all. I have lain awake over it for eleven years. Would you find out?',
    ],
    replies: [
      {
        say: 'Does it matter now?',
        answer:
          'There were hens. If it was shut, then they were at home. If it was open, they had a chance.',
      },
      {
        say: 'Who let it go?',
        answer:
          'Whoever is up there. I am not angry. I have let go of fish myself, and never asked one how it was.',
      },
    ],
    no: 'No. It is a small thing. It is only that it is small every night.',
    off: 'I shall be here!',
    steps: [
      {
        goal: 'Land three fish where two waters meet',
        waiting:
          'What falls, falls straight. Hang one isle over another and fish under it. Then you will see how.',
        task: { by: 'catch', count: 3, area: 'the-dangles', habitat: 'met-waters' },
      },
      {
        goal: 'Tell Gethin how things fall',
        task: {
          by: 'talk',
          person: 'gethin',
          lines: [
            'Straight down, then. Every one of them. I had thought so. One hopes that a garden might drift.',
            'Then it lies under us. Or a little to the north-east. Take the slide, and then your boat.',
            'On no chart, no. Who would put it on one? It was never supposed to be there.',
          ],
        },
      },
      {
        goal: 'Find the reef north-east of the bobber',
        waiting:
          'North-east of the bobber. It cannot be far. I heard the splash, and I was counting.',
        task: {
          by: 'visit',
          ...onDangles(LOST_GARDEN.x, LOST_GARDEN.z),
          reach: 12,
          afloat: true,
          reads: [
            'A ring of coral, quite round. It has grown along something that was there before: a garden wall.',
            'You reach down into the gap of it and get hold of a post. It has a hinge, and no gate. You take it aboard.',
            'Low down, where only a hen would see it, somebody has painted: MIND YOUR HEAD.',
          ],
        },
      },
      {
        goal: 'Bring the gatepost up to Gethin',
        waiting:
          'You found it? Is it wet? Of course it is wet. Bring it up. Ring for it, as if it were a guest.',
        task: {
          by: 'talk',
          person: 'gethin',
          lines: [
            '(He puts his hand flat on it, as on a horse.) That is ours. That is the post. And where is the gate?',
            'Gone up, or gone down. Then there is only one who can tell us. Whoever had it on the line.',
            'They will not come for a man with a rope. I have stood here for years. Ask Florian what they take.',
          ],
        },
      },
      {
        goal: 'Ask Florian Tugg what a cloud bites on',
        waiting:
          'He is on First Bite, behind the pond. He will be so pleased. Nobody ever asks him.',
        task: {
          by: 'talk',
          person: 'florian',
          lines: [
            'What THEY take? Oh! Nobody has ever ... sit down. No, do not. Listen. I have watched for thirty years.',
            'It has never once been worms. They come for anything with writing on it. They cannot read. It annoys them.',
            'So you need a sign. A good loud one, that somebody would be glad to see the back of.',
            'There is an innkeeper by the beach at Lanternquay who has one in her cupboard. She cannot bear it.',
          ],
        },
      },
      {
        goal: 'Ask Bettany Cope for her sign',
        waiting:
          'At the Spare Blanket, in Lanternquay. She writes to me. She writes very long letters.',
        task: {
          by: 'talk',
          person: 'bettany',
          lines: [
            'The sign? How do you know about ... Florian. (She looks up and down the path, and fetches it.)',
            '"FULL". It came with the house. In all my years I have never once hung it out. I will not have it said.',
            'Feed it to somebody. Do. And tell them that there is always a bed.',
          ],
        },
      },
      {
        goal: 'Hang it on the loose line and pull at the bite',
        waiting:
          'On the hook of the line, here. It will twitch. That is only a nibble. Leave it. When it goes DOWN, pull.',
        task: { by: 'cloud' },
      },
      {
        goal: 'Go in by the gate',
        waiting: 'I cannot look. Is it ... you go. You go first. Tell me about the gate.',
        task: {
          by: 'find',
          label: 'Look at the gate',
          model: 'dangles-garden',
          leaves: 'dangles-garden',
          reach: 2.4,
          spots: [{ id: 'the-gate', ...garden }],
          reads: [
            'It is all there: the bench, the bean on its pole, the watering can, full. It has been full for years.',
            'The gate is open. It is not broken. It is open as somebody leaves it who is coming straight back.',
            'In the mud before it are the feet of hens, a great many of them, all going out.',
          ],
        },
      },
      {
        goal: 'Tell Gethin about the gate',
        task: {
          by: 'talk',
          person: 'gethin',
          lines: [
            'Open. (He sits down on the wet bench.) It was open. Then they got out. I did leave it open.',
            'Eleven years I thought that would be the bad answer.',
            'Listen. The line. Do you hear it? It has come up a whole tone. It was only waiting for some weight.',
            'This was my first rod. It never took the first bite. It always waited. Now you know what for.',
          ],
        },
      },
    ],
    prize: { coins: 145_000, xp: 115_000, rod: 'second-bite-rod' },
  },
  {
    id: 'ballast-for-a-bride',
    name: 'Ballast for a Bride',
    kind: 'errand',
    giver: 'prudence',
    needs: { visited: 'the-dangles' },
    ask: [
      'Lark is to be married on Sunday. Up here. In THAT dress. Have you seen it? It is nothing but sail.',
      'And happy people weigh less. Everybody knows that. She will be over Lanternquay by the first toast.',
      'I put three good weights by for her, and somebody has used them. Nobody respects a weight.',
    ],
    steps: [
      {
        goal: 'Find the three weights on First Bite',
        waiting:
          'One holds a door, one holds a letter down, and one holds nothing at all. That is the saddest.',
        task: {
          by: 'find',
          label: 'Take the weight',
          model: 'dangles-ballast',
          reach: 1.9,
          spots: [
            {
              id: 'by-the-door',
              ...onIsle('first', -6.6, -4.6),
              y: FIRST,
              turn: 20,
              tells: ['It was holding a door open. The door shuts, quite slowly.'],
            },
            {
              id: 'on-a-letter',
              ...onIsle('first', 5.4, -6.6),
              y: FIRST,
              turn: 100,
              tells: ['Under it lies a letter: "Dear below". The rest is only hope.'],
            },
            {
              id: 'on-nothing',
              ...onIsle('first', 13, 3.8),
              y: FIRST,
              turn: 200,
              tells: ['It holds nothing down. It does so with great care.'],
            },
          ],
        },
      },
      {
        goal: 'Bring them to Lark Merriweather',
        waiting: 'To Lark, dear. One in each shoe, and one in the flowers. She must not notice.',
        task: {
          by: 'talk',
          person: 'lark',
          lines: [
            'From Prudence? One in each shoe, and one in the flowers. She has told me three times that I must not notice.',
            '(She jumps. She comes down again.) Oh. That is rather nice. That is like being told to stay.',
          ],
        },
      },
    ],
    prize: { coins: 11_000, xp: 16_000 },
  },
  {
    id: 'the-one-reply',
    name: 'The One Reply',
    kind: 'errand',
    giver: 'evander',
    needs: { visited: 'the-dangles' },
    ask: [
      'I have let go of eleven thousand letters. How many have come back up? None. That is as it should be.',
      'But last night there was a knock from below. On the bobber. And when it came up, there was nobody in it.',
      'I think that somebody has ANSWERED. I cannot look. I have pins and needles. Would you?',
    ],
    steps: [
      {
        goal: 'Look for a letter in the bobber',
        waiting: 'By the slide, and in by the door. If it is a bill, say that you found nothing.',
        task: {
          by: 'find',
          label: 'Look under the bunk',
          reach: 2,
          spots: [
            { id: 'under-the-bunk', ...inRoom('dangles-bobber', -1.8, 0.8), y: BOBBER_FLOOR },
          ],
          reads: [
            'A letter, under the lower bed, with a wet thumb on it. "To the Harbour Master, Above".',
            'It is open already. Or it was never shut. There is one line in it, and it is addressed to him.',
          ],
        },
      },
      {
        goal: 'Bring it to Commander Tether',
        waiting:
          'For ALOYSIUS? Go! He is on the stage! Do not drop it! I say that as a professional!',
        task: {
          by: 'talk',
          person: 'aloysius',
          lines: [
            'For me? From below? (He takes off his cap to read it. He reads it for longer than it is.)',
            '"Yours of the 4th received. The ship is late, but she is coming." You see? You SEE? I have always said so.',
            'I shall have the stage swept. Tell the lady with the broom. No. She is doing it. She has always known.',
          ],
        },
      },
      {
        goal: 'Tell Evander Drop what it said',
        task: {
          by: 'talk',
          person: 'evander',
          lines: [
            'So one of them arrived. One of them was the right island.',
            '(He looks over the edge for some time.) Then perhaps the others only have not got round to it.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
  {
    id: 'quite-crooked',
    name: 'Quite Crooked',
    kind: 'errand',
    giver: 'horace',
    needs: { visited: 'the-dangles' },
    ask: [
      'Forty visitors this year. Forty times somebody has put my aunt right. And she was hung straight.',
      'So I have had a thought. If they were REALLY crooked, people would leave them alone. Out of manners.',
      'We cannot do it. We have tried. Our hands put them back. But you are from outside. You have a natural slant.',
    ],
    steps: [
      {
        goal: 'Put the three pictures crooked',
        waiting:
          'My aunt, the ship and the bowl of fruit. More than that. MORE. Do not look at Harriet.',
        task: {
          by: 'find',
          label: 'Put it crooked',
          reach: 1.6,
          spots: [
            {
              id: 'the-aunt',
              ...inRoom('dangles-aslant', -3.6, -2.6),
              y: ASLANT_FLOOR,
              tells: [
                'The aunt. She looks better for it. She looks as if she had heard something.',
              ],
            },
            {
              id: 'the-ship',
              ...inRoom('dangles-aslant', 0.6, -2.8),
              y: ASLANT_FLOOR,
              tells: ['The ship. Now there is weather in it.'],
            },
            {
              id: 'the-fruit',
              ...inRoom('dangles-aslant', 3.7, -2.6),
              y: ASLANT_FLOOR,
              tells: ['A pear rolls out of the bowl of fruit, into the frame.'],
            },
          ],
        },
      },
      {
        goal: 'Ask Harriet Level how it looks',
        waiting: 'Do not look at me. Ask HER. I am holding on to the table.',
        task: {
          by: 'talk',
          person: 'harriet',
          lines: [
            '(She looks at them with her head on one side. Then on the other. Then she sits down.)',
            'Horace. They are STRAIGHT. For the first time in its life. How did they do that?',
            'I shall have to hold on to something when I dust. Have a pear.',
          ],
        },
      },
    ],
    prize: { coins: 9_000, xp: 14_000 },
  },
  {
    id: 'three-pieces-of-luggage',
    name: 'Three Pieces of Luggage',
    kind: 'errand',
    giver: 'stopover',
    needs: { visited: 'the-dangles' },
    ask: [
      'I am as good as gone. I only want my luggage. There were three pieces. I put them down for one moment.',
      'A case, a hatbox and a small one that I do not discuss. They will not be far. I have not been here long.',
      'Do hurry. The others left on a Monday. I could still catch them up.',
    ],
    steps: [
      {
        goal: 'Find the three pieces of luggage',
        waiting:
          'One is by the hammocks. One is where the tall glass stands. The small one is at the Loose End.',
        task: {
          by: 'find',
          label: 'Pick it up',
          model: 'dangles-case',
          reach: 1.9,
          spots: [
            {
              id: 'the-case',
              ...onIsle('first', -11.2, 7),
              y: FIRST,
              turn: 30,
              tells: ['A case. A bean has grown through the handle and flowered twice.'],
            },
            {
              id: 'the-hatbox',
              ...onIsle('first', 12.4, 2.6),
              y: FIRST,
              turn: 120,
              tells: ['The hatbox. A family of moths moves over, to let you see that it is full.'],
            },
            {
              id: 'the-small-one',
              ...onIsle('loose', 3.6, -2.6),
              y: LOOSE,
              turn: 240,
              tells: ['The small one. It is warm, and it ticks. No: it taps.'],
            },
          ],
        },
      },
      {
        goal: 'Bring them to Stopover',
        task: {
          by: 'talk',
          person: 'stopover',
          lines: [
            'All three! Then there is nothing to keep me. Nothing at all. Is that the time?',
            'The small one goes under me. Do not look like that. It is an egg. One travels with an egg.',
            'It will want a few more weeks. And it could not possibly fly on a Tuesday.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
];

/** The deed for Skyhook, which stands with the others in `deeds.ts`. */
export const SKYHOOK_DEED: Quest = {
  id: 'one-fall-through-three',
  name: 'One Fall Through Three',
  kind: 'deed',
  opens: 'skyhook-rod',
  stands: { ...onIsle('first', 9.6, 8.4), y: FIRST, turn: 15 },
  giver: 'florian',
  needs: { level: 190, visited: 'the-dangles' },
  ask: [
    'It is finished, but it has only ever hung. It has not been THROUGH anything. A hook wants to be let down once.',
    'Put the Sunny Side over Askew, and Askew over the Drippings. Then one fall runs through all three of them.',
    'Stand at the bottom, by the wet pond, and land one of what comes down that whole way. Then it will know.',
  ],
  replies: [
    {
      say: 'How does one do that alone?',
      answer:
        'Tug the Sunny Side all the way up, and take its rope. Over to Askew, and tug that up once. Rope again. Run.',
    },
    {
      say: 'How long have I got?',
      answer:
        'They hang for three minutes after the last tug. And if they sink, you begin again. I can wait.',
    },
  ],
  no: 'Then it hangs a while longer. It is good at that.',
  off: 'Sunny! Askew! Drippings!',
  steps: [
    {
      goal: 'Land a fish that fell through three isles',
      waiting:
        'White over yellow over violet, by the rims. And then not a minute lost. By the wet pond.',
      task: { by: 'catch', count: 1, area: 'the-dangles', habitat: 'long-fall' },
    },
    {
      goal: 'Tell Florian Tugg',
      task: {
        by: 'talk',
        person: 'florian',
        lines: [
          'All the way through? And it bit at the BOTTOM? (He draws it on the bench, with an arrow each way.)',
          'Then they do look down, up there. One would have to, to hit it.',
          'There. It hangs differently now, do you see? It is sold like any other. But it has seen something.',
        ],
      },
    },
  ],
  prize: { coins: 20_000, xp: 25_000 },
};

const island = 'the-dangles';
export const DANGLES_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'one-stroke-too-many',
    island,
    name: 'One stroke too many',
    hint: 'In the bobber somebody has kept count of every bite.',
    label: 'Read the slate',
    ...inRoom('dangles-bobber', 1.5, -1.5),
    y: BOBBER_FLOOR,
    reach: 1.7,
    lines: [
      'Strokes in fives, one for each time that the bobber went under. Somebody was very careful about it.',
      'Below the last of them, in another hand, and from the outside in: "14. All too small."',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
  {
    id: 'an-ear-to-the-line',
    island,
    name: 'An ear to the line',
    hint: 'Within the hook the line comes in. It is not a hymn.',
    label: 'Lay your ear against it',
    ...inRoom('dangles-hook', -1.4, 0.9),
    y: HOOK_FLOOR,
    reach: 1.6,
    lines: [
      'It hums. Then it stops, and there is somebody breathing. Then it goes on humming, a little out of tune.',
      'You know it. It is what everybody hums who sits with a rod in their hand and has not had a bite all day.',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
  {
    id: 'read-and-sent-back',
    island,
    name: 'Read, and sent back',
    hint: 'A letter fell upwards, and stuck fast in the hook.',
    label: 'Read the letter',
    ...inRoom('dangles-hook', -1.8, -3.2),
    y: HOOK_FLOOR,
    reach: 1.6,
    lines: [
      '"Dear Sir or Madam above, my kite is on your side. Please throw it down. Yours, S. Spool."',
      'It has been read. Somebody has held it by the corner, with something as wide as a door, and very gently.',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
  {
    id: 'swithins-other-kite',
    island,
    name: "Swithin's other kite",
    hint: 'Something flew up here from a bluff, and will not go home.',
    label: 'Look at the kite',
    ...onIsle('first', -8, -1),
    y: FIRST,
    reach: 2,
    lines: [
      'Behind the tall white house a kite is pegged down like washing. "S. SPOOL. PLEASE RETURN" is written on it.',
      'It pulls towards the edge. It does not want to go home. It wants to go higher.',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
  {
    id: 'the-hole-in-the-cloud',
    island,
    name: 'The hole in the cloud',
    hint: 'From the end of a jetty, by day, one sees more than a chart.',
    label: 'Look straight down',
    ...onIsle('loose', 0, -10.8),
    y: LOOSE,
    reach: 1.8,
    hours: {
      from: 6,
      to: 19,
      else: 'White below, and dark under that. By day there would be a hole in it.',
    },
    lines: [
      'The cloud opens, as large as a plate. Straight below lies a ring of reef, quite round, with a gap in it.',
      'You have the chart with you. It is not on it. You look again, and somebody has shut the cloud.',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
  {
    id: 'what-we-are-for',
    island,
    name: 'What we are for',
    hint: 'What is the nicest thing on First Bite? Look underneath.',
    label: 'Look under the bench',
    ...onIsle('first', -4.6, 6.2),
    y: FIRST,
    reach: 1.8,
    lines: [
      'A good bench, by the water, with the best view there is. Everybody who comes up sits down on it at once.',
      'Under the seat is a barb as long as your arm. It is quite blunt. Nobody up there has had the heart.',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
];

export const DANGLES_TITLES: readonly Title[] = [
  { id: 'open-hands', name: 'Both Hands Open', earn: { by: 'quest', quest: 'let-go' } },
  { id: 'well-hung-up', name: 'Head in the Clouds', earn: { by: 'page', area: 'the-dangles' } },
];
