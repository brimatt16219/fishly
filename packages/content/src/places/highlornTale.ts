import { inRoom } from '../insides/index.ts';
import { HUSH_FLOOR, HUSH_ROOM } from '../insides/theHush.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onHighlorn } from './highlorn/at.ts';

/**
 * The people of Highlorn and what they want (task 5.139). Two bells hang on two peaks. For as long
 * as anybody remembers the one was rung at dusk, and the other answered. For forty years it has not,
 * and the one is rung all the same. The tale is about that answer, and each of the three old
 * places has some part of it. Nobody here is in a hurry, and nobody says more than they need.
 */
const { lee: SHORE, village: VILLAGE, brink: LEDGE, crown: TOP, needle: LAST } = LEVEL;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onHighlorn(x, z),
});

const TALE = 'an-answer';
const SECRET = 'those-who-wait';
const STORM = 'something-small-and-grey';
const HALF = 'gone-ahead';

/** The low bell on the Cloudbrink and the high one on the Needle, and where whoever rings them stands. */
export const BELLS = {
  low: { x: -64.2, z: -19.4, y: LEDGE, turn: 90, ring: { x: -62.2, z: -19.4 } },
  high: { x: 59.8, z: -57.6, y: LAST, turn: 0, ring: { x: 59.8, z: -55.6 } },
} as const;
/** Where half a pair of curtains has blown to, on a pole that nobody put there. */
export const DAY_CURTAIN = { x: 9.4, z: -29.6, y: TOP } as const;

export const HIGHLORN_FOLK: readonly Townsperson[] = [
  by(2, 38, {
    id: 'maren-skerry',
    name: 'Maren Skerry',
    role: 'Rows people over',
    y: SHORE,
    turn: 30,
    reach: 2.4,
    greeting: 'You can speak up. It is allowed.',
    lines: [
      'People whisper when they land here. The mountain does not mind either way. It has heard everything twice.',
      'Three stairs go up. Or you step into a ring of stones, and the wind does it for you. Keep your elbows in.',
      'Down again there are the ropes. You need not be brave. You need only not let go.',
      'I row them over, and I wait. Most come down again saying less than when they went up.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'Sh. Wait for it.',
        line: 'She rings about now, up on the brink. One stroke. I have never gone home before I heard it.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In fog I row by the sound of the falls. The big one says left, and the small one says not so far.',
      },
      {
        when: { done: TALE },
        line: 'Two, last night. One, and then one more, from the other side. I put down the oars. I just sat there.',
      },
    ],
  }),
  by(-62.8, -22, {
    id: 'ingrith-fell',
    name: 'Ingrith Fell',
    role: 'Keeper of the low bell',
    y: LEDGE,
    turn: 110,
    reach: 2.2,
    greeting: 'Stand here. You see more.',
    lines: [
      'This is the Cloudbrink. Under the cloud there is the sea. One takes it on trust.',
      'My mother rang this bell, and her aunt before her. One stroke, when the light goes. It takes no time at all.',
      'Cast out over the edge if you like. It is an old cloud, and thick. It carries a float.',
      'The eagles go round below us. You get used to seeing their backs.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        line: 'I ring in a storm too. It goes no farther than my sleeve. But that is not a reason.',
      },
      {
        when: { done: TALE },
        greet: 'Did you hear it?',
        line: 'He is a little late every evening. Forty years, and then a little late. I could listen to it for ever.',
      },
    ],
  }),
  by(-14, 19.4, {
    id: 'eamon-stillwell',
    name: 'Eamon Stillwell',
    role: 'Lives by the water',
    y: VILLAGE,
    turn: 40,
    reach: 2.4,
    greeting: 'You must speak over the fall.',
    lines: [
      'I came down here for the quiet. Then it turned out that the water never stops. One does not hear a thing.',
      'I used to live higher up. A good deal higher. My knees asked me to come down.',
      'Four houses. We nod to each other. On a feast day we nod twice.',
    ],
    says: [
      {
        when: { season: ['winter'] },
        line: 'In a hard winter the fall freezes, and then I hear my own clock. I had not known that it was so loud.',
      },
      {
        when: { done: TALE },
        greet: 'Up twice a day. Me!',
        line: 'The wind takes me as far as the Crown, and the rest I walk. My knees have not said a word about it.',
      },
    ],
  }),
  by(3.6, 13.8, {
    id: 'rurik-stane',
    name: 'Rurik Stane',
    role: 'Walls, and what is over',
    y: VILLAGE,
    turn: 20,
    reach: 2.3,
    greeting: 'No mortar. Go on, push it.',
    lines: [
      'I lay walls. You choose the stone, and you put it down once. If you put it down twice it was the wrong one.',
      'What is too round for a wall I sell. A round stone wants to go somewhere. Best on the end of a line.',
      'I take fish as well. I weigh them against stones, and I know what my stones weigh.',
    ],
    says: [
      {
        when: { carrying: { special: 'any' } },
        line: 'I have no stone for that one. I shall have to go up and look. It may take me until the thaw.',
      },
      {
        when: { done: SECRET },
        line: 'My grandfather said that those five were never cut by anybody. He said it as one says good night.',
      },
    ],
  }),
  by(-47.4, -28, {
    id: 'sigrun-hale',
    name: 'Sigrun Hale',
    role: 'Watches the eagles',
    y: TOP,
    turn: 300,
    reach: 2.4,
    greeting: 'Slowly. She is looking at you.',
    lines: [
      'There are two of them. They have had the same nest for thirty years, and still bring each other sticks.',
      'They do not flap. They look for the place where the air goes up, and lean on it. The rings are the same.',
      'People ask what I do all day. I look at something until I have seen it. It takes about a day.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        line: 'The light touches the high stones first. If you are up here now you can watch it go from one to the next.',
      },
      {
        when: { weather: ['wind'] },
        line: 'On a day like this they go so high that I only know they are there because I saw them leave.',
      },
      {
        when: { done: SECRET },
        greet: 'She gave you one.',
        line: 'That is from the left wing. She has never given me one. I am not jealous. I am a little jealous.',
      },
    ],
  }),
];

/** Before Rurik Stane's house: his scales, the glass on the wall, and the round stones he sells. */
export const HIGHLORN_COUNTER = onHighlorn(2.4, 15.2);
export const HIGHLORN_MIRROR = onHighlorn(-1.6, 15);
export const HIGHLORN_STAND = onHighlorn(8.6, 16.6);

/** The tale: two bells, and somebody who does not know that they are still being asked. */
const AN_ANSWER: Quest = {
  id: TALE,
  name: 'An Answer',
  kind: 'chain',
  giver: 'ingrith-fell',
  needs: { level: 58 },
  soon: 'There is something that I should like to ask. Not yet. Come up here a few times more first.',
  ask: [
    'There are two bells here. Mine, and one on the Needle, over there. I ring at dusk, and the other one answers.',
    'It has not for forty years. I ring all the same. One does not stop asking only because it is quiet.',
  ],
  replies: [
    {
      say: 'Why do you still ring?',
      answer: 'Because the last time that it answered, I had rung first.',
    },
    {
      say: 'Who was over there?',
      answer: 'Somebody with a very good hand. I never saw them. One does not have to.',
    },
  ],
  no: 'It is all right. It has waited this long, and it is not in a hurry.',
  steps: [
    {
      goal: 'Stand by the low bell at dusk, and listen',
      waiting:
        'Stand there, by the stones, when the light goes. I shall ring. You need only listen.',
      hints: [
        'The bell hangs beside Ingrith Fell, on the Cloudbrink.',
        'From 18:00 until 20:00.',
        'Stand before it at dusk, and keep still.',
      ],
      task: {
        by: 'still',
        ...onHighlorn(BELLS.low.ring.x, BELLS.low.ring.z),
        reach: 2.4,
        seconds: 12,
        time: ['dusk'],
        reads: [
          'One stroke. It goes out over the cloud, and you hear how far that is. It is a long time going.',
          'Then nothing. Ingrith Fell does not move. She waits as long as an answer would take, and a little longer.',
        ],
      },
    },
    {
      goal: 'Ask Bryony Fetch what she hears at dusk',
      waiting:
        'Down in the water stands somebody who listens for a living. Ask her what she hears.',
      hints: [
        'She keeps the times at the Whistling Arches.',
        'They stand in the sea in front of the village.',
        'Bryony Fetch, beside the slate. It takes a boat.',
      ],
      task: {
        by: 'talk',
        person: 'bryony',
        lines: [
          'At dusk? One stroke from the brink. Then nine breaths of nothing. I have it down as "Nine, nobody".',
          'It is the longest silence that I keep. It has edges. Something used to go there, you know. It still fits.',
          'Whoever kept the other bell will have left their name. They all did. Behind the water, where it is quiet.',
        ],
      },
    },
    {
      goal: 'Read the names in the cave',
      waiting:
        'Behind the water? That is the Hush. I have not been in since my mother hung her bell up there.',
      hints: [
        'The stream falls from the Crown before the mouth of a cave.',
        'One goes in on the Cloudbrink, at the pool in the middle, behind the water.',
        'The stone with the names stands on the left.',
      ],
      task: {
        by: 'find',
        label: 'Read the names',
        reach: 2,
        spots: [{ id: 'the-names', ...inRoom(HUSH_ROOM, -3.6, -1.2), y: HUSH_FLOOR }],
        reads: [
          'Two rows of names. On the left the low bell, down to Ingrith Fell. On the right the high one.',
          'The last on the right is cut very neatly: "E. Stillwell". There is no small bell for it. So he is not gone.',
        ],
      },
    },
    {
      goal: 'Talk to Eamon Stillwell',
      waiting:
        'Stillwell? But he lives in the village. He nods to me. (She sits down.) He has NODDED to me.',
      hints: [
        'He lives in Stillsteps, by the fall.',
        'It is so loud there that one hears nothing else.',
        'Eamon Stillwell stands near the bridge over the stream.',
      ],
      task: {
        by: 'talk',
        person: 'eamon-stillwell',
        lines: [
          'She still rings? Every evening? (He looks up at the brink, and then at the water.) One cannot hear it here.',
          'My knees gave out. I thought that somebody would come after me. I thought that she would have stopped.',
          'I took out the tongue, so that the wind should not ring it by mistake. I let it down the long rope.',
        ],
        replies: [
          {
            say: 'Forty years of evenings.',
            answer:
              'And I lived three hundred steps from it. I asked for quiet. One should be careful with that.',
          },
          {
            say: 'Would you ring it again?',
            answer:
              'If I had the tongue of it. And if she wished it. No. If I had the tongue of it.',
          },
        ],
      },
    },
    {
      goal: 'Ask Swithin Spool what holds his kite',
      waiting:
        'The long rope ends at Kitehook. Whatever comes down there, somebody will have found a use for.',
      hints: [
        'The rope goes from the Needle to Kitehook Bluff.',
        'Swithin Spool has a kite, and something heavy on its string.',
        'He stands on the bluff in the south-east, over the hanging bridge.',
      ],
      task: {
        by: 'talk',
        person: 'swithin',
        lines: [
          'That? That is my weight. It came down the rope one night, before my time. My father thought it was a hint.',
          'A bell? It is the inside of a BELL? She has pulled at it for forty years, and I thought that it hummed.',
          '(He ties the kite to his own belt.) Go on, take it. Quickly. There is a wind getting up.',
        ],
      },
    },
    {
      goal: 'Ask Ambrose Tacet when to answer',
      waiting:
        'It should not come too soon, nor too late. There is a man on the lake who thinks of nothing else.',
      hints: [
        'He has one note to play, and has waited for it for years.',
        'He sits among the wet seats of the Upbeat, up in the lake.',
        'Ambrose Tacet, on the Crown.',
      ],
      task: {
        by: 'talk',
        person: 'ambrose-tacet',
        lines: [
          'WHEN? You are asking ME when? (He puts down the cymbal. He has never put down the cymbal.)',
          'Not while it sounds. That is interrupting. And not when it has stopped. That is only another question.',
          'There is a moment between. It is as wide as a hair. You do not count it. You let go as it comes by.',
        ],
      },
    },
    {
      goal: 'Hang the tongue in the bell on the Needle',
      waiting:
        'It goes over the great arch, and then there is only the Needle. Take care up there. It is a long way down.',
      hints: [
        'The way over the great arch begins on the Crown, in the east.',
        'The bell hangs beside the last shrine.',
        'On the ledge of the Needle, at the far end of the arch.',
      ],
      task: {
        by: 'find',
        label: 'Hang the tongue',
        reach: 2,
        spots: [
          { id: 'the-high-bell', ...onHighlorn(BELLS.high.ring.x, BELLS.high.ring.z), y: LAST },
        ],
        reads: [
          'It still knows its hook. The bell gives a very small sound, as one does who is woken and does not mind.',
          'From here you see the brink, and on it a light no bigger than a grain. It has been there every evening.',
        ],
      },
    },
    {
      goal: 'Answer her at dusk',
      waiting:
        'I shall ring at dusk. As always. (She says it quite calmly. She has put on her good shawl.)',
      hints: [
        'She rings from the brink when the light goes.',
        'From 18:00 until 20:00, by the bell on the Needle.',
        'Stand by the high bell at dusk, and wait.',
      ],
      task: {
        by: 'still',
        ...onHighlorn(BELLS.high.ring.x, BELLS.high.ring.z),
        reach: 2.4,
        seconds: 12,
        time: ['dusk'],
        reads: [
          'One stroke, from far over there. It comes over the cloud, and goes by. And then, there is the moment.',
          'You let go. It rings. Over on the brink a small light goes up, stands still, and does not come down.',
        ],
      },
    },
    {
      goal: 'Go back to Ingrith Fell',
      task: {
        by: 'talk',
        person: 'ingrith-fell',
        lines: [
          '(She says nothing for a while.) It was a little early. It does not matter. Mine was a little late.',
          'He has been here. He came up all the steps. He stood there with his hat, and he said: "Good evening."',
          'This was for whoever would come after me. It rings when you let go at the right moment. You will hear it.',
        ],
      },
    },
  ],
  prize: { coins: 7_500, xp: 10_500, rod: 'far-answer-rod' },
};

const stone = (x: number, z: number, y: number, n: number) => ({
  id: `waits-${n}`,
  ...onHighlorn(x, z),
  y,
});

/** The secret: five standing stones, and what they are standing there for. */
const THOSE_WHO_WAIT: Quest = {
  id: SECRET,
  name: 'Those Who Wait',
  kind: 'riddle',
  giver: 'sigrun-hale',
  needs: { level: 20 },
  starts: {
    ...onHighlorn(-62.4, -12.4),
    reach: 2,
    time: ['dawn'],
    sight: { kind: 'lights', ...onHighlorn(-64, -14), y: LEDGE + 0.7 },
  },
  ask: [
    'Five small lights lie on the stone, in a row. As you bend down, one after another goes out. The highest first.',
    'Under them somebody has scratched: "We said that we would wait here until it got light. It has. Tell us."',
  ],
  steps: [
    {
      goal: 'Tell them, as the light does',
      hidden: true,
      waiting:
        'Five? There are five old stones up here. And the light comes from the east, and from above.',
      hints: [
        'The five standing stones: two on the Crown, and three on the Cloudbrink. The first light has an order.',
        'It touches the high ones before the low ones, and those in the east before those in the west.',
        'The Crown, east and then west. Then the Cloudbrink, from its north end down to the south.',
      ],
      task: {
        by: 'find',
        label: 'Lay a hand on it',
        reach: 2.2,
        inOrder: true,
        spots: [
          stone(9.4, -36, TOP, 1),
          stone(-40, -20, TOP, 2),
          stone(-58.6, -40, LEDGE, 3),
          stone(-56.6, -9.4, LEDGE, 4),
          stone(-57, 2.4, LEDGE, 5),
        ],
        reads: [
          'It is warm. It should not be. Under your hand there is something like a long breath let go.',
          'All five of them lean a little now, as people do who have stood for a long time and may sit down.',
        ],
      },
    },
    {
      goal: 'See what they were looking at',
      hidden: true,
      waiting:
        'They all look the same way. I have watched birds for thirty years, and never once looked where they look.',
      hints: [
        'Each of the stones is turned to the same place, high up and in the east.',
        'It is the highest place that one can stand on here, and there is water under it.',
        'The crest of the great arch, at dawn, from 5:00 until 8:00. Keep still there.',
      ],
      task: {
        by: 'still',
        ...onHighlorn(42.5, -44.5),
        reach: 3,
        seconds: 15,
        time: ['dawn'],
        reads: [
          'The sun comes up out of the sea, below you. For one breath your shadow lies right across the mountain.',
          'Five others stand beside it. Then a great bird goes through all six, and lets something fall into your hand.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 3_500 },
};

/** Something has come loose from the storm that never begins, and has followed somebody. */
const SMALL_AND_GREY: Quest = {
  id: STORM,
  name: 'Something Small and Grey',
  kind: 'riddle',
  giver: 'ambrose-tacet',
  needs: { level: 90, quests: [TALE] },
  soon: 'Have you seen a small one? No? If it comes, do not run. But it goes only to people who can stand still.',
  ask: [
    'You will not tell anybody. A piece of it has come off. A very small one. It turns the other way round.',
    'It cannot begin either. I dare not leave. Would you see that it does not frighten itself?',
  ],
  no: 'I understand. One does not take on a storm just like that. Not even a small one.',
  steps: [
    {
      goal: 'Follow the small cloud',
      hidden: true,
      waiting:
        'It rains a little wherever it has been. It likes to look at things from above. It is only small.',
      hints: [
        'It went out over the edge first, to look at the big ones. Then it was thirsty. Then it wanted to see a boat.',
        'A bench at the south end of the Cloudbrink. The bridge over the stream in Stillsteps. The landing.',
        'Take them in that order: brink, village, shore.',
      ],
      task: {
        by: 'find',
        label: 'Look where it is wet',
        reach: 2.2,
        inOrder: true,
        spots: [
          { id: 'small-1', ...onHighlorn(-62.4, 11), y: LEDGE },
          { id: 'small-2', ...onHighlorn(-22.4, 23.4), y: VILLAGE },
          { id: 'small-3', ...onHighlorn(9.4, 43.6), y: SHORE },
        ],
        reads: [
          'A wet spot, as wide as a hat, and all round it everything is dry. Something small thunders behind a stone.',
          'It comes out, no bigger than a sheep. It rains on you alone, and looks up to see if you mind.',
        ],
      },
    },
    {
      goal: 'Show it how it is done: catch a Cold Front',
      waiting:
        'It has never seen a real one. One should see a real one, once. From a safe place. With somebody beside one.',
      hints: [
        'It lives in the old cloud under the Cloudbrink.',
        'It comes with wind, rain or storm, and likes an eel strip.',
        'Cast from the edge in such weather. Bring a strong rod.',
      ],
      task: { by: 'catch', count: 1, fish: 'cold-front' },
    },
    {
      goal: 'Sit with it where no wind blows',
      hidden: true,
      waiting:
        'Now it is all wound up! It wants somewhere quiet. Is there such a place? I would not know. I count.',
      hints: [
        'One place on this mountain has no wind at all.',
        'It is behind the water, on the Cloudbrink.',
        'Keep still in the Hush, before the bench on the left.',
      ],
      task: {
        by: 'still',
        ...inRoom(HUSH_ROOM, -3, 2),
        reach: 2.6,
        seconds: 15,
        reads: [
          'It goes round the cave once, and looks at every bell, and does not touch one. Then it settles down beside you.',
          'After a while it stops raining. It has not begun, and it does not have to. It leans on you a little.',
        ],
      },
    },
    {
      goal: 'Go back to Ambrose Tacet',
      task: {
        by: 'talk',
        person: 'ambrose-tacet',
        lines: [
          'It is asleep? On a fishing rod? (He looks up at the great one, and then at yours.) It never sleeps for ME.',
          'Then it is yours. Rather, you are its. It will thunder now and then. That is only because it is happy.',
          'And let others stand under it. A storm is no use to anybody if one keeps it to oneself.',
        ],
      },
    },
  ],
  prize: { coins: 12_000, xp: 17_000, rod: 'weather-permitting-rod' },
};

/** The other half of a pair of curtains: the morning, which went off in a wind (`ONE_OF_TWO` on Owlight). */
const GONE_AHEAD: Quest = {
  id: HALF,
  name: 'Gone Ahead',
  kind: 'riddle',
  giver: 'eiderdown',
  needs: { level: 42 },
  starts: {
    ...onHighlorn(DAY_CURTAIN.x, DAY_CURTAIN.z),
    reach: 1.9,
    use: 'Draw the curtain',
    time: ['dawn', 'day'],
    sight: { kind: 'lights', ...onHighlorn(DAY_CURTAIN.x, DAY_CURTAIN.z), y: TOP + 1.4 },
  },
  ask: [
    'A curtain, up here, on a pole that two stones hold. It is the yellow of the inside of an egg, and warm.',
    'There are rings for a second one. You draw it back, to see what it hides. It hides the morning. All of it.',
  ],
  steps: [
    {
      goal: 'Find out whose curtain this is',
      hidden: true,
      waiting:
        'Who would sew a curtain for the morning? Somebody who sells the night, and wants to do things properly.',
      hints: [
        'It is good cloth. Night things are sold on an island where it is always late.',
        'On Owlight, in Nightcap Row, not far from the landing.',
        'Mungo Eiderdown, who sells night things.',
      ],
      task: {
        by: 'talk',
        person: 'eiderdown',
        lines: [
          'The MORNING! (He feels the hem, and turns away for a moment.) He always said that it had only gone ahead.',
          'Up, he said. Somewhere high. Where else would a morning go? It will have wanted to be the first.',
          'Keep it. It is used to fresh air. But if you ever stand beside somebody who has the evening, draw them both.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 5_000, rod: 'wide-awake-rod' },
};

export const HIGHLORN_QUESTS: readonly Quest[] = [
  AN_ANSWER,
  THOSE_WHO_WAIT,
  SMALL_AND_GREY,
  GONE_AHEAD,
];

export const HIGHLORN_RODS: readonly Rod[] = [
  // One half of a pair. The other, the night, is Curtains Drawn on Owlight.
  {
    id: 'wide-awake-rod',
    name: 'Wide Awake',
    description:
      'The right one of a pair, for the day. It draws itself back, and then it is morning.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 84_000,
    level: 42,
    stats: { lure: 56, luck: 118, control: 26, calm: 24, strength: 6_400 },
    gives: {
      moments: [{ kind: 'drapes', holds: 3.4, seconds: 1.3, stops: 1.2, of: 'day' }],
      half: {
        pair: 'curtains',
        of: 'day',
        radius: 15,
        near: { stats: { lure: 4, luck: 8 } },
        whole: { stats: { lure: 12, luck: 36, control: 6 } },
      },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe9a0, 0xf2b84c], rate: 3, burst: 14 },
  },
  // Ingrith Fell's own. All that it can do lies in the moment in which one lets go.
  {
    id: 'far-answer-rod',
    name: 'Far Answer',
    description: 'A bell hangs at its tip. Let go at the right moment, and another one answers.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 170_000,
    level: 58,
    stats: { lure: 54, luck: 122, control: 27, calm: 29, strength: 14_000 },
    gives: {
      perfect: { stats: { lure: 26, luck: 74 }, heavier: 1.15 },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe9b0, 0xa8bcd8], rate: 2, burst: 16 },
  },
  // Too round for a wall.
  {
    id: 'stones-throw-rod',
    name: "Stone's Throw",
    description:
      'A stone that was too round for a wall. Keep it in the air, and it keeps coming back.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 320_000,
    level: 71,
    stats: { lure: 74, luck: 196, control: 30, calm: 27, strength: 22_000 },
    gives: {
      heavier: 1.08,
      moments: [
        { kind: 'bounce', flies: 1.5, rests: 1.6, seconds: 0.16, most: 6, near: 0.02, far: 0.16 },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xc8d4e0, 0x8494a8], rate: 2, burst: 14 },
  },
  // It is no use to anybody if one keeps it to oneself.
  {
    id: 'weather-permitting-rod',
    name: 'Weather Permitting',
    description: 'A storm no bigger than a sheep lives on it. There is room for others under it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 600_000,
    level: 90,
    stats: { lure: 87, luck: 268, control: 33, calm: 32, strength: 44_000 },
    gives: {
      heavier: 1.32,
      leaves: { every: 6, seconds: 90, radius: 14, wait: 0.75, luck: 1.25, of: 'storm' },
      moments: [{ kind: 'bolt', holds: 2.6, drifts: 0.18, reach: 0.13, seconds: 2.08, stops: 0.8 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xcfe8ff, 0x5c7ca8], rate: 4, burst: 16 },
  },
];

export const HIGHLORN_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-ninth-breath',
    island: 'highlorn',
    name: 'Nine white stones',
    hint: 'She waits nine breaths. Somebody else has counted them.',
    label: 'Look behind the wall',
    ...onHighlorn(-46, -8.8),
    y: LEDGE,
    reach: 1.9,
    lines: [
      'Nine white pebbles in a row, laid down one at each breath. The snow has never been let lie on them.',
      'The ninth is worn quite smooth. Somebody has picked it up again every evening, and put it back.',
    ],
    prize: { coins: 800, xp: 900, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: 'a-nest-of-ribbons',
    island: 'highlorn',
    name: 'An old nest',
    hint: 'At the north end of the brink something is lined with silk.',
    label: 'Look into the nest',
    ...onHighlorn(-59.6, -41.4),
    y: LEDGE,
    reach: 1.9,
    lines: [
      'Sticks, moss, and forty tails of kites, red and yellow, woven in between as if they grew there.',
      'So that is where they go. In the middle lies a feather, and under it an egg made of stone, kept warm.',
    ],
    prize: { coins: 850, xp: 950 },
  },
  {
    id: 'the-waiting-oar',
    island: 'highlorn',
    name: 'An oar in the wall',
    hint: 'A wall on the shore, and in it something not of stone.',
    label: 'Look at the oar',
    ...onHighlorn(10, 30),
    y: SHORE,
    reach: 1.9,
    lines: [
      'An oar stands upright between the rocks. Notches go up it, one for each person who was rowed over.',
      'Most have a second notch beside them, for the way back. Five have none, and there somebody drew a sun.',
    ],
    prize: { coins: 750, xp: 850, bait: { id: 'glow-grub', count: 12 } },
  },
];
