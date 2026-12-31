import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onLongwhile } from './longwhile/at.ts';

/**
 * The people of Longwhile and what they want (task 5.141). Old Punctual has never been wrong but for
 * once a day, when it strikes thirteen, and its keeper would like to know whose hour that is. The
 * tale gathers it, a quarter of an hour from each of the four old places. Nobody here is in a hurry,
 * nobody grows old, and everybody means something else by "soon".
 */
const { sand: SAND, lawn: LAWN, knoll: KNOLL, fell: FELL, meadow: MEADOW, ridge: RIDGE } = LEVEL;
/** The floor of the Works and of the ledge (`insides/longwhileInsides.json`). */
const FLOOR = 1;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onLongwhile(x, z),
});
const within = (room: string, x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...inRoom(room, x, z),
});

const TALE = 'the-hour-nobody-had';
const SECRET = 'right-twice-a-day';
const PARCEL = 'to-whoever-is-in';

export const LONGWHILE_FOLK: readonly Townsperson[] = [
  by(-3.6, 84, {
    id: 'hortense-halfpast',
    name: 'Hortense Halfpast',
    role: 'Rings for arrivals',
    y: SAND,
    turn: 30,
    reach: 2.3,
    greeting: 'There you are. To the minute.',
    lines: [
      'I ring once for a boat, and twice for one that I had given up. You were nearly a two.',
      'Summer is on your right as you go up, and autumn on your left. The other two are behind the clock.',
      'You can see what time it is from anywhere on this island. It has never made anybody any quicker.',
      'If the bells go up there, stay where you are. It is only the seasons, changing places.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Late? Not here.',
        line: 'At night it is one great lamp, and all the moths think it is the moon. The moon has complained.',
      },
      {
        when: { done: PARCEL },
        line: 'I have looked, and there is nothing for me today. I do not mind. I know now where it would be.',
      },
      {
        when: { done: TALE },
        line: 'Did you hear? Thirteen. I always thought I had miscounted. I have been so polite about it.',
      },
    ],
  }),
  by(-15.6, 75.9, {
    id: 'barley-latterday',
    name: 'Barley Latterday',
    role: 'Brings in the last of it',
    y: LAWN,
    turn: 180,
    reach: 2.6,
    greeting: 'Just the last of it now.',
    lines: [
      'I am bringing in the harvest. It has been autumn since I began, so there is always a little more.',
      'I buy fish as well. In this quarter nothing goes stale, it only becomes golden.',
      'The rod there has four minds, and changes them with the season. I would say that it is honest.',
      'When they pull the lever I am in winter for four minutes. I sit down. It is my holiday.',
    ],
    says: [
      {
        when: { season: ['autumn'] },
        line: 'Autumn out there as well! They come over and say how nice. Nobody has offered to carry anything.',
      },
      {
        when: { carrying: { fish: 'turncoat-trout' } },
        greet: 'Oh, him.',
        line: 'He was in here last week, in green. Said he had never been here before, in orange. I let him have it.',
      },
    ],
  }),
  by(-51.4, -31.4, {
    id: 'nils-floe',
    name: 'Nils Floe',
    role: 'Saws holes',
    y: LAWN,
    turn: -70,
    reach: 2.3,
    greeting: 'Walk flat. Like a plate.',
    lines: [
      "Go to one of the poles, and saw. It takes three pulls. The saw stands by the hole, it is everybody's.",
      'A hole keeps for five minutes, and never shuts on a line. It is a decent lake.',
      'You cannot fall in. I have tried. It is as thick as a church.',
      'They hear you up here. Small steps, and they come and look who it is. Large steps, and they know.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        line: 'Now it sings. That is the ice, stretching. My father said it was whales. He was a warm man, and often wrong.',
      },
      {
        when: { carrying: { fish: 'frostdial' } },
        line: 'Lay it down and it turns to the north. Mine is on the wall. The whole wall has turned a little.',
      },
    ],
  }),
  by(45, -73.2, {
    id: 'mortimer-nook',
    name: 'Mortimer Nook',
    role: 'Lives under the cuckoo',
    y: KNOLL,
    turn: 20,
    reach: 2.3,
    greeting: 'Speak up! It is nearly the hour.',
    lines: [
      'I took the house for the view, and the rent. I did ask what the small door was. They said "ventilation".',
      'She comes out on the hour. She has never once looked down. I wave all the same.',
      'You get used to it. At about four in the morning. Of the ninth year.',
      'It is always spring up here, but for when it is not. Then she comes out in a scarf.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Sh. She has only just gone in.',
        line: 'I have offered her worms, and a cushion. What she would really like is a day off. Who would not.',
      },
      {
        when: { done: SECRET },
        greet: 'Well! Two of you.',
        line: 'She has seen what you have on your head. She came out at ten past, to look. TEN PAST. I had to sit down.',
      },
    ],
  }),
  by(68, 22.4, {
    id: 'peony-quartermain',
    name: 'Peony Quartermain',
    role: 'Weeds a clock',
    y: MEADOW,
    turn: 60,
    reach: 2.3,
    greeting: 'Mind the four, it is just up.',
    lines: [
      'Twelve beds, and each of them opens at its hour. It is right to within a poppy.',
      'The poppies are never on time. I have spoken to them. They nodded. That is all that they ever do.',
      'It is a very warm clock. Bees sit on the edge of the shadow and ride round. I do not charge them.',
      'There are other clocks on this island, and they have all stopped but this. It is a matter of watering.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Rain. Now it will be fast for a week.',
      },
      {
        when: { time: ['night'] },
        line: 'They are all shut now, so it is no time at all. I like that. I come out here on purpose.',
      },
    ],
  }),
  within('the-works', 8.4, 10.6, {
    id: 'casimir-chime',
    name: 'Casimir Chime',
    role: 'Winds Old Punctual',
    y: FLOOR,
    turn: 30,
    reach: 2.4,
    greeting: 'Come in, come in. It is on time.',
    lines: [
      'Three hundred turns, each morning. In the afternoon I listen to whether it was enough.',
      'The platforms wait six seconds for you. For a clock that is a great deal. There are stairs too.',
      'Right at the top a ladder goes out, to the hands. The long one is ten metres. Do wave. I shall not see it.',
      'Somebody swims in the oil bath. I think they came for the warmth, and stayed for the regular hours.',
      'It is never wrong. Only at noon it strikes one too many. We do not speak of it before it.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'Listen. There it goes.',
        line: 'Thirteen, and quite right. I have stopped oiling that hammer. It was never the hammer.',
      },
      {
        when: { doing: TALE },
        line: 'A quarter of an hour is not much to miss. One hardly notices, until one lays them side by side.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I turn the lamps down behind the face, but never out. Somebody at sea might be wondering.',
      },
    ],
  }),
];

/** On the Threshing Floor: Barley Latterday's scales, a glass that hangs on a post of the stall, and the rod beside it. */
export const LONGWHILE_COUNTER = onLongwhile(-15.6, 72.6);
export const LONGWHILE_MIRROR = onLongwhile(-18.8, 73);
export const LONGWHILE_STAND = onLongwhile(-11.8, 75.6);
/** On the grass of the Spare Hour, beside the clock that lies there. */
export const SPARE_STAND = inRoom('the-spare-hour', 6.2, 5.2);

/** The tale: whose hour is it that Old Punctual strikes at noon? */
const THE_HOUR: Quest = {
  id: TALE,
  name: 'The Hour Nobody Had',
  kind: 'chain',
  giver: 'casimir-chime',
  needs: { level: 104 },
  soon: 'You have an honest watch. Come again when it has a few more hours in it.',
  ask: [
    'I have wound this clock for thirty years, and it has never been wrong. And each noon it strikes thirteen.',
    'So it is not the clock. There is an hour too many somewhere on this island, and I should like to know whose.',
  ],
  replies: [
    {
      say: 'Can one have an hour too many?',
      answer: 'People tell me every day that they have too few. It has to come from somewhere.',
    },
    {
      say: 'Have you looked for it?',
      answer: 'When? I am always here at noon. Think about it for a moment. I have.',
    },
  ],
  no: 'As you like. It will strike tomorrow again. That is the trouble with it.',
  steps: [
    {
      goal: 'Ask Ottilie Tarry whether she misses any time',
      waiting:
        'Begin with clocks. There is one out there that lay down in the sea, and never got up.',
      hints: [
        'She minds a clock that has stopped, and mends nine that do not agree.',
        'Stopclock lies off the north-east shore, and a bridge goes over to it from the spring.',
        'Ottilie Tarry, on Stopclock. She sleeps at dawn.',
      ],
      task: {
        by: 'talk',
        person: 'ottilie',
        lines: [
          'Miss any? Look at it. It stopped at a quarter past, and I have dusted that quarter of an hour ever since.',
          'It is still quite good. Nobody has used it. I would not know what to do with it, I am always late anyway.',
          'Take it along. Hold it level. And ask Hester, she has one on her books that will not come out.',
        ],
      },
    },
    {
      goal: 'Ask Hester Scruple what will not come out',
      waiting:
        'A quarter! So it is in quarters. Then there are three more. I am quite good at that sum.',
      hints: [
        'She weighs everything on this island, to the ounce.',
        'The Weighhouse stands in the autumn, in the south-west.',
        'Hester Scruple, by the great scales.',
      ],
      task: {
        by: 'talk',
        person: 'hester',
        lines: [
          'A quarter of an hour. I have had it in the left bowl for years, to make it hang level. It weighs four grams.',
          'It is what people lose while they wait for the scales to settle. Somebody has to write it down.',
          'I shall put a pebble there. Sign here. And here. And here, to say that you have signed.',
        ],
      },
    },
    {
      goal: 'Ask Lowri Spill what runs through the glass',
      waiting:
        'Out of the scales? I should have thought it would be heavier. It always felt heavier.',
      hints: [
        'Where time runs, somebody will have caught some of it.',
        'The Upturned Glass lies in the summer, in the south-east.',
        'Lowri Spill, who fishes in the sand there.',
      ],
      task: {
        by: 'talk',
        person: 'lowri',
        lines: [
          'It runs from six to six, and from six to six again. But I have counted the grains, on a slow day.',
          'There is a quarter of an hour that goes neither way. It sits in the neck, in the blue, and looks out.',
          'I have never trusted that water. Here. It got into my boot. It tickles.',
        ],
      },
    },
    {
      goal: 'Ask the Odd Gate about the last quarter',
      waiting: "And one more. It will be under my feet, I expect. It is always under one's feet.",
      hints: [
        'Four seasons of ninety-one days leave one over. Somebody has done that sum.',
        'It stands in the middle of the island, under the tower, beside a basin with a lid.',
        'The Odd Gate. It has no wall.',
      ],
      task: {
        by: 'talk',
        person: 'odd-gate',
        lines: [
          'You want the odd day? No. A quarter of an hour of it. That is a very small thing to come through a gate for.',
          'I have it. I am, as you see, a gate, and people stand before me and wonder. It comes to about that much.',
          'Four of them. That is an hour. You cannot leave an hour lying about. It has to be put on a clock.',
        ],
        replies: [
          {
            say: 'On which clock?',
            answer: 'On the only one that has always known about it. Go up. Mind the platforms.',
          },
          {
            say: 'Whose hour is it, then?',
            answer: "Nobody's. That is why it is still there. Everybody else has used theirs.",
          },
        ],
      },
    },
    {
      goal: 'Set the four quarters down before the hands',
      waiting:
        'All four? Then up with them, before I look at my watch. Out by the ladder, right at the top.',
      hints: [
        'In through the door in the leg of the tower that stands in the autumn, and up through the Works.',
        'By platform or by the stairs, five floors, and then up the ladder.',
        'On the ledge, in the middle, under the six.',
      ],
      task: {
        by: 'find',
        label: 'Set down the hour',
        reach: 2,
        spots: [{ id: 'under-the-six', ...inRoom('the-dial', 0, 1.2), y: FLOOR }],
        reads: [
          'Four quarters of an hour lie in a row on the stone. The long hand comes by, and does not go round them.',
          'It picks them up, one after another, as one picks up children. Somewhere below a latch lifts by itself.',
        ],
      },
    },
    {
      goal: 'Go through the door of noon and spend the hour',
      waiting: 'Noon! I cannot go. I am the one who has to be here. You will have to tell me.',
      hints: [
        'A door opens in the leg of the tower that stands in the spring, on its east side.',
        'From 12:00 until 13:00, when the tower has struck thirteen. It lets you out again at any time.',
        'Sit it out on the grass there, by the little tree with the bench. Keep still for a moment.',
      ],
      task: {
        by: 'still',
        ...inRoom('the-spare-hour', -4, 1.6),
        reach: 3,
        seconds: 14,
        reads: [
          'Nothing falls, and nothing hurries. A splash stands over the water, and is in no doubt that it has time.',
          'You had meant to do something with it. You sit there instead, and find out that this was it.',
        ],
      },
    },
    {
      goal: 'Go back to Casimir Chime',
      task: {
        by: 'talk',
        person: 'casimir-chime',
        lines: [
          'So you have spent it. On nothing at all? (He takes off his cap.) That is what it is for.',
          'Then thirteen is right, and the others have miscounted. I shall not tell them. They have so little time.',
          'My father had this. Three lamps, and each wants its turn. He said it taught him patience. He was four.',
        ],
      },
    },
  ],
  prize: { coins: 14_000, xp: 20_000, rod: 'in-that-order-rod' },
};

/** The secret: a stopped clock is right twice a day, for whoever stands before it just then. */
const RIGHT_TWICE: Quest = {
  id: SECRET,
  name: 'Right Twice a Day',
  kind: 'riddle',
  giver: 'mortimer-nook',
  needs: { level: 60 },
  starts: {
    ...onLongwhile(-20.4, -20.4),
    reach: 1.9,
    use: 'Open the watch',
    sight: { kind: 'lights', ...onLongwhile(-19, -19), y: LAWN + 0.7 },
  },
  ask: [
    'On the bench in the snow lies a watch that has stopped. In the lid somebody has scratched, very small:',
    '"We are all four of us right twice a day. It is only that nobody is ever there to say so."',
  ],
  steps: [
    {
      goal: 'Be there when the clock of water is right',
      hidden: true,
      waiting: 'It runs in the autumn. It has stopped at the hour at which the sun comes up.',
      hints: [
        'One of the clocks is of water, and stands in the autumn, beyond the covered bridge.',
        'It stopped at half past five, and somebody has scratched a sunrise beside it.',
        'Stand before it at dawn, from 5:00 until 7:00.',
      ],
      task: {
        by: 'find',
        label: 'Tell it that it is right',
        reach: 2.4,
        time: ['dawn'],
        spots: [{ id: 'right-water', ...onLongwhile(-77, 36.4), y: RIDGE }],
        reads: [
          'A single drop falls. It has been waiting for that since before the barns were built.',
        ],
      },
    },
    {
      goal: 'Be there when the clock of ice is right',
      hidden: true,
      waiting: 'It has to have the sun on it, or it does not know what to say.',
      hints: [
        'One of the clocks is of ice, and stands on the Fell, in the winter.',
        'It is a sundial, and slow. It only knows the middle of the day.',
        'On the Fell, by day, from 7:00 until 18:00.',
      ],
      task: {
        by: 'find',
        label: 'Tell it that it is right',
        reach: 3,
        time: ['day'],
        spots: [{ id: 'right-ice', ...onLongwhile(-19.6, -69.4), y: FELL }],
        reads: [
          'The shadow moves on by the width of a hair. It creaks. It sounds pleased, for a glacier.',
        ],
      },
    },
    {
      goal: 'Be there when the clock of flowers is right',
      hidden: true,
      waiting: 'It closes, one bed after another. There is one that opens only then.',
      hints: [
        'One of the clocks grows, and lies on the high meadow of summer.',
        'The bed of the seven opens as the others shut.',
        'By the flower clock at dusk, from 18:00 until 20:00.',
      ],
      task: {
        by: 'find',
        label: 'Tell it that it is right',
        reach: 2.6,
        time: ['dusk'],
        spots: [{ id: 'right-flowers', ...onLongwhile(68.4, 13.4), y: MEADOW }],
        reads: ['A poppy opens, late, and bright red about it. It nods. This time it means it.'],
      },
    },
    {
      goal: 'Be there when she comes out',
      hidden: true,
      waiting: 'You have been to three. The fourth has been calling you the whole time.',
      hints: [
        "The last has a voice, and lives over somebody's door in the spring.",
        'At night she thinks that nobody is looking.',
        "Before the Cuckoo's, at night, from 20:00 until 5:00. Keep still there.",
      ],
      task: {
        by: 'still',
        ...onLongwhile(40.6, -72.6),
        reach: 2.6,
        seconds: 14,
        time: ['night'],
        reads: [
          'The small door opens. She does not call. She looks down, for the first time, and then at each side of her.',
          'Something settles on your head. It has a roof, a small door, and a very quick heart.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000 },
};

/** The errand: a parcel goes from neighbour to neighbour, and everybody was out. */
const WHOEVER_IS_IN: Quest = {
  id: PARCEL,
  name: 'To Whoever Is In',
  kind: 'errand',
  giver: 'hortense-halfpast',
  needs: { level: 92 },
  soon: 'There is a parcel here that will want somebody with longer legs. In a few levels, I should think.',
  ask: [
    "There is a parcel. It came for the Cuckoo's, but he was out, so they left it with me.",
    'Would you take it up to him? It rattles a little. I have only shaken it twice.',
  ],
  no: 'Then it can keep me company. It is a very good listener, for a parcel.',
  steps: [
    {
      goal: 'Bring the parcel to Mortimer Nook',
      waiting: 'Up on the Knoll, in the spring. You will hear when you are near.',
      hints: [
        'He lives in the north-east, on a small hill, under a very large bird.',
        'The way goes up from the ring road, by two short stairs.',
        "Mortimer Nook, before the Cuckoo's.",
      ],
      task: {
        by: 'talk',
        person: 'mortimer-nook',
        lines: [
          'For me? Oh. No. It says "Quartermain" here, underneath. They only left it with me, because she was out.',
          'She was weeding the six. One is not in, when one weeds the six. Would you?',
        ],
      },
    },
    {
      goal: 'Bring the parcel to Peony Quartermain',
      waiting: 'To Peony? But then what was he doing with it? Well. He was in.',
      hints: [
        'She weeds a clock, in the summer, in the east.',
        'It lies on the high meadow, south of the east road. A stair goes up from the ring.',
        'Peony Quartermain, by the flower clock.',
      ],
      task: {
        by: 'talk',
        person: 'peony-quartermain',
        lines: [
          'That old thing! That was for Nils. I took it in for him, and it was in the way of the four, so I passed it on.',
          'It is not even heavy. I think it has got lighter. Do tell him I am sorry about the earth.',
        ],
      },
    },
    {
      goal: 'Bring the parcel to Nils Floe',
      waiting: 'Nils! Of course it is Nils. Nobody ever finds him in, he has no door.',
      hints: [
        'He stands by a lake that one can walk on, in the north-west.',
        'From the west road, go north before the ring road bends.',
        'Nils Floe, by the Long Ice.',
      ],
      task: {
        by: 'talk',
        person: 'nils-floe',
        lines: [
          "I did not send for anything. (He turns it over.) Ah. This is Barley's. He asked me to hold it for a moment.",
          'That was in the autumn. I know that does not help.',
        ],
      },
    },
    {
      goal: 'Put something in it: catch 3 Minutelings',
      waiting: 'Something in it? So it is empty? Then what is it that rattles?',
      hints: [
        'Nils says that a parcel should not arrive empty. He means it kindly.',
        'Saw a hole by one of the poles in the Long Ice, and fish there. They also like the oil in the Works.',
        'At any hour. They are small, and there are many of them.',
      ],
      task: { by: 'catch', count: 3, fish: 'minuteling' },
    },
    {
      goal: 'Bring the parcel to Barley Latterday',
      waiting: 'It wriggles now. I am not going to ask.',
      hints: [
        'He is getting the harvest in, in the south-west.',
        'From the landing, a way goes off to the west, before the ring road.',
        'Barley Latterday, at his stall on the Threshing Floor.',
      ],
      task: {
        by: 'talk',
        person: 'barley-latterday',
        lines: [
          'There it is! I sent it off myself, years ago. It is for Hortense. She was out, so I asked a neighbour.',
          'She is so good to everybody who comes, and I thought that nobody ever brings her anything.',
        ],
      },
    },
    {
      goal: 'Bring the parcel to Hortense Halfpast',
      task: {
        by: 'talk',
        person: 'hortense-halfpast',
        lines: [
          'For me. (She reads the label for a long time.) It has been to everybody, then.',
          'That is the present, I think. (She opens it all the same. Three small fish look up at her.) And these.',
          'Have this. It was his as well. The post never quite finds you with it. But it nearly does.',
        ],
      },
    },
  ],
  prize: { coins: 10_500, xp: 15_000, rod: 'left-with-a-neighbour-rod' },
};

export const LONGWHILE_QUESTS: readonly Quest[] = [THE_HOUR, RIGHT_TWICE, WHOEVER_IS_IN];

export const LONGWHILE_RODS: readonly Rod[] = [
  // It has four minds.
  {
    id: 'all-year-round-rod',
    name: 'All Year Round',
    description: 'A living branch that is another rod in each season. It is honest about it.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 340_000,
    level: 73,
    stats: { lure: 66, luck: 170, control: 27, calm: 27, strength: 30_000 },
    gives: {
      seasons: {
        spring: {
          name: 'In blossom',
          gives: {
            stats: { lure: 34 },
            moments: [
              {
                kind: 'falls',
                of: 'petal',
                every: 3.4,
                drops: 1.1,
                stays: 2.3,
                seconds: 1.3,
                near: 0.05,
                far: 0.2,
              },
            ],
          },
        },
        summer: {
          name: 'In full leaf',
          gives: {
            heavier: 1.25,
            moments: [{ kind: 'drapes', of: 'day', holds: 3.4, seconds: 1.5, stops: 0.8 }],
          },
        },
        autumn: {
          name: 'In all colours',
          gives: {
            stats: { luck: 48 },
            moments: [
              {
                kind: 'wave',
                of: 'leaves',
                every: 4,
                crosses: 1.9,
                seconds: 1.3,
                carries: 0.12,
              },
            ],
          },
        },
        winter: {
          name: 'In the snow',
          gives: {
            stats: { calm: 9, control: 5 },
            moments: [{ kind: 'tiptoe', of: 'ice', from: 0.62 }],
          },
        },
      },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xf4b4c4, 0xe8a048], rate: 2, burst: 14 },
  },
  // Nobody was in.
  {
    id: 'left-with-a-neighbour-rod',
    name: 'Left With a Neighbour',
    description: 'It is always expecting something. The post does come, only never quite to you.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 580_000,
    level: 92,
    stats: { lure: 80, luck: 232, control: 31, calm: 31, strength: 50_000 },
    gives: {
      parcels: { every: 9, stays: 240, coins: { least: 260, most: 700 } },
      moments: [
        {
          kind: 'falls',
          of: 'parcel',
          every: 4.6,
          drops: 1.5,
          stays: 2.3,
          seconds: 1.8,
          near: 0.06,
          far: 0.24,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8b078, 0xc84c4c], rate: 2, burst: 14 },
  },
  // One, two, and only then three.
  {
    id: 'in-that-order-rod',
    name: 'In That Order',
    description: 'Three lamps, and each wants its turn. It has all the time in the world.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 720_000,
    level: 104,
    stats: { lure: 84, luck: 252, control: 32, calm: 33, strength: 72_000 },
    gives: {
      heavier: 1.2,
      moments: [
        { kind: 'signs', count: 3, apart: 0.12, rests: 2.2, stays: 6, seconds: 2.2, stops: 1.2 },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffd070, 0x6ca8d8], rate: 2, burst: 16 },
  },
  // A dull old thing, for all but a few minutes.
  {
    id: 'dark-at-noon-rod',
    name: 'Dark at Noon',
    description:
      'An old sundial on a stick. In an eclipse it opens, and there is a black sun in it.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 2_600_000,
    level: 128,
    stats: { lure: 90, luck: 320, control: 32, calm: 34, strength: 150_000 },
    gives: {
      heavier: 1.88,
      moments: [{ kind: 'eclipse', holds: 2.2, lasts: 3.4, seconds: 1 }],
      second: 0.08,
      wakes: {
        weather: 'eclipse',
        gives: {
          stats: { lure: 45, control: -14 },
          heavier: 1.12,
          second: 0.15,
          coat: { id: 'solar', chance: 0.12 },
        },
      },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffa040, 0x2c2040], rate: 4, burst: 16 },
  },
];

export const LONGWHILE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-first-sheaf',
    island: 'longwhile',
    name: 'The first sheaf',
    hint: 'He brings in the last of it. Where is the first?',
    label: 'Look behind the barn',
    ...onLongwhile(-34, 71.2),
    y: LAWN,
    reach: 1.9,
    lines: [
      'Behind the barn hangs a very old sheaf with a ribbon, and a note in a boy\'s hand: "Done! Only the rest now."',
      'Under it lies half a sandwich. It is autumn here, so it is still quite good. You leave it. He may come back.',
    ],
    prize: { coins: 1_800, xp: 2_400 },
  },
  {
    id: 'the-sledge',
    island: 'longwhile',
    name: 'One more time',
    hint: 'On the Fell somebody goes downhill, and up, and downhill.',
    label: 'Look at the tracks',
    ...onLongwhile(-30, -83),
    y: FELL,
    reach: 1.9,
    lines: [
      'Two lines go down the slope in the snow, and beside them small feet come up. A great many small feet.',
      'In a mitten on a stick is a list: "ONE more time", crossed out, four hundred and eleven times.',
    ],
    prize: { coins: 1_900, xp: 2_500, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'the-late-swallow',
    island: 'longwhile',
    name: 'Which way is south',
    hint: 'A swallow left in autumn, and got as far as the next garden.',
    label: 'Look into the nest',
    ...onLongwhile(20.6, 58),
    y: LAWN,
    reach: 1.9,
    lines: [
      'A nest, low down, and in it a tiny suitcase. It has been packed for the south. It has also been unpacked.',
      '"Arrived," it says on a leaf. "Forty steps. The weather is lovely. Do not know what they all go on about."',
    ],
    prize: { coins: 2_000, xp: 2_600 },
  },
];
