import type { HiddenPlace, Puzzle, Quest, Rod, Townsperson } from '../types.ts';
import { KETTLE, LEVEL, onSimmerdown, SHRINE_Y, SPOTS } from './simmerdown/at.ts';
import { BATHHOUSE_AT, SHOP_AT } from './simmerdown/village.ts';

/**
 * The people of the hot-spring village of Simmerdown and what they want (task 5.133). They
 * go about in robes and are in no hurry. Those of the four old places are where they always
 * were: Berrin Hobday by the kettle, the Pinnocks in their forts, Enid Tallow and Fenella
 * Gage on the knoll, and Winnow Reed at the rafts.
 */
type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const ashore = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onSimmerdown(x, z),
});
const { lawn: LAWN, sand: SAND, garden: GARDEN } = LEVEL;

const TALE = 'off-the-boil';
const TOWELS = 'one-short-of-eleven-hundred';

export const SIMMER_FOLK: readonly Townsperson[] = [
  ashore(BATHHOUSE_AT.x + 0.6, BATHHOUSE_AT.z + 10, {
    id: 'bettina',
    name: 'Bettina Dunk',
    role: 'Keeper of the baths',
    y: LAWN,
    turn: 40,
    reach: 2.4,
    greeting: 'Shoes off, dear.',
    lines: [
      'It comes out of the kettle, goes round by every bath, and leaves by the river. So do most guests.',
      'You may fish in the baths. All but the great one on the Maple Walk. That one has people in it.',
      'Who put a kettle on a mountain? Somebody who wanted a very large cup of tea, and then was called away.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        greet: 'Lovely, is it not?',
        line: 'Cold on top and hot below. People come a long way for that. Then they ask me when it will stop.',
      },
      {
        when: { time: ['night'] },
        line: 'I lock up at midnight, and I go home. Straight home. I do not stop anywhere. Why do you ask?',
      },
      {
        when: { doing: TALE },
        line: 'I had an elbow in it just now. Tepid. I have not told the guests. They think it is modern.',
      },
      {
        when: { done: TALE },
        greet: 'Mind, it is HOT!',
        line: 'Listen to them. "Ooh", "ah", and "ooh" again. That is how a bath house ought to sound.',
      },
    ],
  }),
  ashore(SHOP_AT.x + 3, SHOP_AT.z + 3.6, {
    id: 'sidony',
    name: 'Sidony Clogg',
    role: 'Robes, tubs and slippers',
    y: LAWN,
    turn: 40,
    reach: 2,
    greeting: 'What size is your head?',
    lines: [
      'A towel goes on the head, folded in three. Not on the shoulders. We are not at the seaside.',
      'I buy fish as well. Guests catch them in the bath, and then they have nowhere to put them.',
      'Slippers I do not sell singly. I have a whole drawer of single ones. It is a sad drawer.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'Paper lanterns sell best now. People see how dark it is, and then they see mine.',
      },
      {
        when: { weather: ['rain', 'fog'] },
        greet: 'In or out! It is raining in!',
        line: 'Best weather there is for robes. I sold nine. One to a man who only came in to ask the way.',
      },
      {
        when: { done: 'the-other-slipper' },
        line: 'They swim side by side in the window now. It is the first pair I have ever had in stock.',
      },
    ],
  }),
  ashore(-51.6, 56, {
    id: 'gerda',
    name: 'Gerda Wringe',
    role: 'Eleven hundred towels',
    y: LAWN,
    turn: 55,
    reach: 2.2,
    greeting: 'Is that one of mine?',
    lines: [
      'Eleven hundred towels. By the time the last one is dry, the first one is wet again. It is steady work.',
      'In all this steam nothing ever dries through. It gets to a point, and there we agree to call it dry.',
      'I can tell a guest by the towel. That one there sings in the bath. That one there cries, but nicely.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hold this! And this!',
        line: 'There goes number six hundred and four. It has always wanted to travel. I had seen it coming.',
      },
      {
        when: { weather: ['rain'] },
        line: 'I leave them out. They have been wet before. They know what it is like.',
      },
      {
        when: { done: TOWELS },
        line: 'Eleven hundred, all present. I counted them twice, and then I sat down on a bench. I did not know how.',
      },
    ],
  }),
  ashore(76.6, 47.4, {
    id: 'wendell',
    name: 'Wendell Tarry',
    role: 'Leaves tomorrow',
    y: SAND,
    turn: 35,
    reach: 2.2,
    greeting: 'Last day today, sadly.',
    lines: [
      'I go home tomorrow. I came for a weekend, eleven years ago, and it has been very restful.',
      'My bag is packed. It has been packed for so long that there is a bird in it. I would not like to disturb her.',
      'Sand to the chin, then an egg, then the high bath. Then it is evening, and one cannot sail in the dark.',
    ],
    says: [
      {
        when: { time: ['dusk', 'night'] },
        line: 'Too late to set off now. First thing in the morning, then. I have asked to be woken. I always ask.',
      },
      {
        when: { weather: ['storm', 'rain', 'fog'] },
        line: 'Nobody could leave in this. Such a pity. I shall have to have another egg.',
      },
      {
        when: { done: 'heels-first' },
        line: 'Heels like a baby. I am quite ready to go. I shall just wait until the bird is.',
      },
    ],
  }),
];

/**
 * How everything on the island hangs together. The great kettle had a cosy once. It came off
 * in the big boiling over, went down the river, and was put to use; and the baths have been
 * getting cooler ever since, so slowly that only their keeper noticed.
 */
const OFF_THE_BOIL: Quest = {
  id: TALE,
  name: 'Off the Boil',
  kind: 'chain',
  giver: 'bettina',
  needs: { level: 18 },
  soon: 'I may have something for you when you have been about a little more. It is a long walk, uphill.',
  ask: [
    'Come here, and put your elbow in that. You see? Lukewarm. A little more so every year. I have not said a word.',
    'It all comes from the kettle. Would you go up, and ask the smith what he has done to it? Say it nicely.',
  ],
  replies: [
    { say: 'It feels warm to me.', answer: 'You are young, and you have been outdoors.' },
    {
      say: 'Why not ask him yourself?',
      answer: 'I did, nine years ago. He said "Hm". I have been thinking it over since.',
    },
  ],
  no: 'Then we shall all just have to sit closer together.',
  off: 'Up the steps! Then more steps!',
  steps: [
    {
      goal: 'Ask Berrin Hobday about the kettle',
      waiting:
        'Up the stairs and through the maples. He is beside the kettle, with a watering can.',
      task: {
        by: 'talk',
        person: 'berrin',
        lines: [
          'I have done nothing to it. The fire is what it always was. It boils. It only does not stay boiled.',
          'It had a coat on, once. Red wool, up to the rim. It came off the night it boiled over. I heard it go.',
          'Down the river, I should think. Everything goes down the river here. Ask whoever ties up the rafts.',
        ],
        replies: [
          {
            say: 'A kettle had a coat?',
            answer: 'A cosy, then. I am a smith. I do not know the word.',
          },
          { say: 'Did you not go after it?', answer: 'I had just retired.' },
        ],
      },
    },
    {
      goal: 'Ask Winnow Reed what came down the river',
      waiting: 'A coat, he says? Well, I never. Ask at the rafts, then, under the spout.',
      task: {
        by: 'talk',
        person: 'winnow-reed',
        lines: [
          'Something red, as big as a barn. It went by without a raft, and it leaned the right way at every fork.',
          'It did not come out at the bottom. It got off half way, by the forts. I took it that it had friends there.',
        ],
      },
    },
    {
      goal: 'Ask at both forts for something red',
      waiting: 'The forts? Oh dear. Take something to bargain with. Or be very tall at them.',
      task: {
        by: 'gather',
        parts: [
          {
            id: 'west',
            goal: 'Ask Marnie Pinnock',
            task: {
              by: 'talk',
              person: 'marnie-pinnock',
              lines: [
                'That is our TENT. We won it. Well, we found half of it. We will give it back if HE gives his back first.',
              ],
            },
          },
          {
            id: 'east',
            goal: 'Ask Bram Pinnock',
            task: {
              by: 'talk',
              person: 'bram-pinnock',
              lines: [
                'It is not a tent, it is a SAIL. For the fort. For when it sails. She can have hers sent back first!',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Ask Hetty Pinnock to make them see sense',
      waiting:
        'Each wants the other to go first? Then you want somebody who is on no side. With a needle.',
      task: {
        by: 'talk',
        person: 'hetty-pinnock',
        lines: [
          'I told them it is tea time, and that it is a cosy, and that without one there is no tea. They ran.',
          'Here, both halves. My mother knitted this. I have put in the seam that somebody took out with a cannon.',
          'It wants a wash. There is jam on it, and it has been at sea. Take it to Gerda, on the Drying Green.',
        ],
      },
    },
    {
      goal: 'Take the cosy to Gerda Wringe',
      waiting: 'You have it? All of it? Do not bring it in here like that. Gerda first!',
      task: {
        by: 'talk',
        person: 'gerda',
        lines: [
          'Eleven hundred and ONE. Put it down there. No, there. No. Put it round there, and there, and over the bench.',
          'So. Clean. But dry? In this steam? You will have to hang it by a fire that has never gone out.',
        ],
      },
    },
    {
      goal: 'Hang the cosy by the flame of Tidelight Knoll',
      waiting: 'There is only one flame that has never gone out. It is on the knoll, in the east.',
      hints: [
        'The point of the island, in the north-east, over the sea.',
        'There is a red gate, and then a shrine with a shell on it.',
        'Stand before the shrine on Tidelight Knoll.',
      ],
      task: {
        by: 'find',
        label: 'Hang up the cosy',
        reach: 2,
        spots: [
          {
            id: 'by-the-flame',
            ...onSimmerdown(SPOTS.knoll.x, SPOTS.knoll.z - 1.2),
            y: SHRINE_Y,
          },
        ],
        reads: [
          'It goes round the shrine twice. The flame leans over to have a look, and then goes on as before.',
          'A quarter of an hour, and it is dry right through. It smells of warm stone, and very slightly of jam.',
        ],
      },
    },
    {
      goal: 'Put the cosy back on the kettle',
      waiting: 'Up you go, then. I shall stand by the tap. I shall put my elbow in.',
      hints: [
        'It is the largest thing on the island. It is on top of it.',
        'There are steps up to the rim. The old smith keeps them swept.',
        'Climb the summit, and stand on the rim of the kettle.',
      ],
      task: {
        by: 'find',
        label: 'Tuck it in',
        reach: 2.4,
        spots: [
          {
            id: 'on-the-rim',
            ...onSimmerdown(SPOTS.kettle.x, SPOTS.kettle.z + 9.2),
            y: KETTLE.ledge,
          },
        ],
        reads: [
          'You let it down inside the rim, and tuck it in all the way round, where it does not show.',
          'The kettle goes quiet. Then it hums. Down in the village, one after another, people say "ooh".',
        ],
      },
    },
    {
      goal: 'Ask Bettina Dunk for her elbow',
      waiting: 'Well? Well?',
      task: {
        by: 'talk',
        person: 'bettina',
        lines: [
          'Ow! OW! Oh, that is beautiful. Feel that. No, do not feel that. Oh, I could cry, but it would only cool it.',
          'All those years, and it was only cold. One forgets that, about large things.',
          'Take the long dipper. It was made for stirring that kettle, and it never reached. It reaches fish.',
        ],
      },
    },
  ],
  prize: { coins: 1_000, xp: 1_700, rod: 'long-dipper' },
};

const ONE_SHORT: Quest = {
  id: TOWELS,
  name: 'Eleven Hundred Towels',
  kind: 'errand',
  giver: 'gerda',
  needs: { level: 6 },
  ask: [
    'Ten hundred and ninety-seven. I have counted since the morning. Three of them have gone off in the wind.',
    'White, folded or not. If one of them is on somebody, let them finish. Then bring it.',
  ],
  no: 'Then I shall count them again. They may come back. They do know where they live.',
  steps: [
    {
      goal: 'Bring back the three towels',
      waiting:
        'One went for the shore, one went up to the maples, and one just went. Look low. They get tired.',
      task: {
        by: 'find',
        label: 'Pick up the towel',
        model: 'stray-towel',
        reach: 1.8,
        spots: [
          { id: 'towel-shore', ...onSimmerdown(-24, 86.4), y: SAND, turn: 20 },
          { id: 'towel-maples', ...onSimmerdown(8, 7), y: GARDEN, turn: 70 },
          { id: 'towel-step', ...onSimmerdown(12.6, -92.4), y: LAWN, turn: -30 },
        ],
        reads: [
          'One is sandy, one is damp, and in the middle of the third lies a red leaf, exactly. You leave it there.',
        ],
      },
    },
    {
      goal: 'Take them to Gerda Wringe',
      waiting: 'Ninety-eight, ninety-nine. Yes? I am listening. Do not let me lose the place.',
      task: {
        by: 'talk',
        person: 'gerda',
        lines: [
          'Eleven hundred! And a leaf. I shall iron the leaf.',
          'Here. It is out of the pockets of the robes. I put it all in a jar, and nobody ever asks.',
        ],
      },
    },
  ],
  prize: { coins: 240, xp: 340 },
};

const OTHER_SLIPPER: Quest = {
  id: 'the-other-slipper',
  name: 'The Other Slipper',
  kind: 'errand',
  giver: 'sidony',
  needs: { level: 5 },
  ask: [
    'I have a Slipper Loach in the window. One. People come in and ask me for the other. It is hard on both of us.',
    'There must be another in the baths. Bring me that one, and I have a pair.',
  ],
  no: 'Then I shall turn it round every hour, and they will take it for two.',
  steps: [
    {
      goal: 'Bring Sidony Clogg a Slipper Loach',
      waiting:
        'Any of the baths with fish in. It looks like a slipper. It will be the one that is swimming.',
      task: {
        by: 'bring',
        person: 'sidony',
        fish: 'slipper-loach',
        count: 1,
        lines: ['Two left ones. Well! It is still a pair. It is a pair with a story.'],
      },
    },
  ],
  prize: { coins: 180, xp: 260 },
};

const HEELS_FIRST: Quest = {
  id: 'heels-first',
  name: 'Heels First',
  kind: 'errand',
  giver: 'wendell',
  needs: { level: 10 },
  ask: [
    'I should be off tomorrow, but look at my heels. One cannot travel on heels like these.',
    'There is a fish in the baths, all pumice. With that for a quarter of an hour, I could go in peace.',
  ],
  no: 'Then I must wait for them to get better by themselves. It may take me into spring.',
  steps: [
    {
      goal: 'Bring Wendell Tarry a Scrubstone Puffer',
      waiting:
        'It is grey and rough, and it floats. It goes about by day, in the baths. No hurry at all.',
      task: {
        by: 'bring',
        person: 'wendell',
        fish: 'scrubstone-puffer',
        count: 1,
        lines: [
          'Left. Now the right. Oh, that is very good. You have a gift, sir. I am speaking to the fish.',
          'So nothing keeps me now. Tomorrow, then. Or the day after, since tomorrow there is egg.',
        ],
      },
    },
  ],
  prize: { coins: 420, xp: 560 },
};

const SOAK = { x: 33, z: 17 } as const;
/** The bath that is on no sign: north of the forts' end of the river, behind the thicket. */
const STAFF_BATH = { x: -36.6, z: -56.4 } as const;

/** The secret of the island: where its keeper goes after midnight. It begins by itself, at night. */
const AFTER_HOURS: Quest = {
  id: 'after-hours',
  name: 'After Hours',
  kind: 'riddle',
  giver: 'bettina',
  needs: { level: 15, quests: [TALE] },
  starts: {
    ...onSimmerdown(SOAK.x, SOAK.z),
    reach: 2.4,
    time: ['night'],
    sight: { kind: 'lights', ...onSimmerdown(SOAK.x + 1.6, SOAK.z + 1), y: GARDEN + 0.6 },
  },
  ask: [
    'Wet footprints come out of the great bath and go off over the stones. Bare ones, with nobody in them.',
    'They are fresh, and steam a little. Beside them go the marks of something small, on wheels.',
  ],
  steps: [
    {
      goal: 'Go where the wet footprints went',
      hidden: true,
      waiting:
        'Footprints? In a bath house? I should be surprised if there were none. Good night, dear.',
      hints: [
        'They go past the kettle on its far side, where there are no lamps.',
        'There is one bath more on the island than its keeper will tell you.',
        'North-west of the kettle, on the same shelf, behind the bamboo. After dark.',
      ],
      task: {
        by: 'visit',
        ...onSimmerdown(STAFF_BATH.x, STAFF_BATH.z),
        reach: 3,
        time: ['night'],
        sight: {
          kind: 'lights',
          ...onSimmerdown(STAFF_BATH.x - 2.4, STAFF_BATH.z - 0.6),
          y: GARDEN + 0.8,
        },
        reads: [
          'A bath for one, in the bamboo. On the edge stand a cup, still warm, and a small wooden duck on wheels.',
          'There is a board. STAFF, it says. Under that, much smaller: "I am in here from midnight. I am not in."',
        ],
      },
    },
    {
      goal: 'Say nothing about it to the right person',
      hidden: true,
      waiting: 'Yes, dear? You look as if you were about to say something.',
      hints: [
        'Who locks up at midnight, and goes straight home?',
        'You are asking her this moment.',
        'Bettina Dunk, at the bath house. Talk to her.',
      ],
      task: {
        by: 'talk',
        person: 'bettina',
        lines: [
          'You have wet shoes. There is only one place on this island where one gets shoes wet like that.',
          'Thirty years I have run baths for other people. One is mine. It is on no map, and it stays on none.',
          'Good. Then you had better have a duck. One does not go in without a duck. I have another. I have several.',
        ],
      },
    },
  ],
  prize: { coins: 600, xp: 900 },
};

/** How one comes by the lid: the smith shut the steam off, once, and has been sorry about it since. */
const UNDER_PRESSURE: Quest = {
  id: 'under-pressure',
  name: 'Under Pressure',
  kind: 'errand',
  giver: 'berrin',
  needs: { level: 45, quests: [TALE] },
  ask: [
    'You put the cosy back, so I will tell you. There were two lids. I made the small one first, to practise.',
    'It sits under the kettle, shut in by steam. Five pipes go round to it. I turned them all wrong, on purpose.',
  ],
  replies: [
    { say: 'On purpose?', answer: 'It BITES. You will see. No, you will hear.' },
    { say: 'What is it good for?', answer: 'Coming down on things. It never wanted to be a lid.' },
  ],
  no: 'Very wise. It has waited this long. It can go on being cross by itself.',
  steps: [
    {
      goal: 'Turn five pipes to blow each into the next',
      waiting:
        'Start by the embers, on the side where the sun comes up. Each looks at the next, and the last at the kettle.',
      task: { by: 'solve', puzzle: 'steam-pipes' },
    },
    {
      goal: 'Bring Berrin a Copperbottom for the lid',
      waiting:
        'It is up. Do not put a hand near it! It wants something to hold. A Copperbottom, out of the kettle.',
      task: {
        by: 'bring',
        person: 'berrin',
        fish: 'copperbottom',
        count: 1,
        lines: [
          'There. Now it has hold of that, and I have hold of it. Quick, the poker! Through the knob!',
          'A lid on a stick. Hold a fish still under it, count to five, and mind your toes. It has a temper.',
        ],
      },
    },
  ],
  prize: { coins: 4_000, xp: 9_000, rod: 'kettle-lid-rod' },
};

/** Gerda's own: what beats eleven hundred towels, and has nothing to do now that it leaks. */
const UP_AND_DOWN: Quest = {
  id: 'up-and-down',
  name: 'Up and Down',
  kind: 'errand',
  giver: 'gerda',
  needs: { level: 34, quests: [TOWELS] },
  soon: 'You have good towels in you, I can tell. Come back when you have the arms for it as well.',
  ask: [
    'You found my three towels, so I will ask you. The posser has gone dull. The bell on it, the copper one.',
    'Nothing shines copper like a Scrubstone Puffer. Three, and clean ones! I do not want slime on it.',
  ],
  replies: [
    {
      say: 'What is a posser?',
      answer: 'Up, down, up, down. That is a posser. You are holding it wrong.',
    },
    {
      say: 'Does it take long?',
      answer: 'It takes as long as it takes. Do not HURRY it. It hates that.',
    },
  ],
  no: 'Then it is up and down by hand. I have two of those.',
  steps: [
    {
      goal: 'Land 3 Scrubstone Puffers without a slip',
      waiting: 'Any of the pools with fish in. They like the day, as I do. And not one slip, mind.',
      hints: [
        'They live in the steeping pools of Simmerdown.',
        'They bite best by day, on a shore shrimp.',
        'It has to be a clean catch: the fish never out of the bar for long.',
      ],
      task: { by: 'catch', count: 3, fish: 'scrubstone-puffer', clean: true },
    },
    {
      goal: 'Show Gerda Wringe how they shine it',
      waiting: 'Well? Is there a shine on you?',
      task: {
        by: 'talk',
        person: 'gerda',
        lines: [
          'Look at that. I can see my face in it. I had wondered what became of it.',
          'Now take it. No, take it! I bought a new one, with a handle that turns. I am ashamed, a little.',
          'Up and down, and never in a hurry. A towel knows when it is being rushed, and so does a fish.',
        ],
      },
    },
  ],
  prize: { coins: 1_800, xp: 3_600, rod: 'elbow-grease-rod' },
};

export const SIMMER_QUESTS: readonly Quest[] = [
  OFF_THE_BOIL,
  ONE_SHORT,
  OTHER_SLIPPER,
  HEELS_FIRST,
  AFTER_HOURS,
  UNDER_PRESSURE,
  UP_AND_DOWN,
];

/** Five pipes round the foot of the kettle. Each has to blow into the next, and the last under the kettle. */
export const SIMMER_PUZZLES: readonly Puzzle[] = [
  {
    id: 'steam-pipes',
    kind: 'turn',
    label: 'Turn the steam pipe',
    reach: 1.9,
    model: 'kettle-pipe',
    lift: 0,
    pieces: (
      [
        ['embers', 28, -26, 5],
        ['bench', 24, -10, 1],
        ['walk', 8, -8, 3],
        ['maples', -2, -8, 7],
        ['forge', -2, -18, 0],
      ] as const
    ).map(([id, x, z, turn]) => ({ id, ...onSimmerdown(x, z), y: GARDEN, turn })),
  },
];

export const SIMMER_RODS: readonly Rod[] = [
  {
    id: 'long-dipper',
    name: 'Long Dipper',
    description: 'Made to stir a kettle the size of a house, and too short for it by a house.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 4_600,
    level: 18,
    stats: { lure: 29, luck: 34, control: 14, calm: 15, strength: 900 },
    gives: {
      moments: [
        { kind: 'falls', every: 3, drops: 0.9, stays: 2.1, seconds: 0.8, near: 0.1, far: 0.24 },
      ],
    },
  },
  // Hung out over Sidony's door, until people asked what it cost.
  {
    id: 'nine-lanterns-rod',
    name: 'Nine Lanterns',
    description: 'One for each lane of Simmerdown, and one for whoever counted the lanes.',
    path: 'sidegrade',
    soldIn: 'near-isles',
    price: 32_000,
    level: 26,
    // The widest bar of its level, and it has to be lit first.
    stats: { lure: 32, luck: 78, control: 30, calm: 22, strength: 2_600 },
    gives: { moments: [{ kind: 'lamps', count: 9, each: 0.6, seconds: 3, stops: 1.2 }] },
    effect: { kind: 'embers', colors: [0xfff4c0, 0xffb347, 0xe0555c], rate: 3, burst: 9 },
  },
  // The smith made it first, to practise, and shut it in under the kettle (`UNDER_PRESSURE`).
  {
    id: 'kettle-lid-rod',
    name: 'The Lid',
    description:
      'The great lid has a small sister. It never wanted to be a lid. It wanted to come down.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 140_000,
    level: 45,
    stats: { lure: 67, luck: 200, control: 28, calm: 30, strength: 7_500 },
    gives: {
      moments: [{ kind: 'slam', holds: 5, rests: 3, seconds: 3.1, stops: 2 }],
      leaves: { every: 1, seconds: 45, radius: 3.5, wait: 0.85 },
    },
    effect: { kind: 'embers', colors: [0xffffff, 0xe6f6ff, 0xe2a060], rate: 4, burst: 16 },
  },
  // What has beaten eleven hundred towels, once a week, since Gerda was a girl (`UP_AND_DOWN`).
  {
    id: 'elbow-grease-rod',
    name: 'Elbow Grease',
    description: "Gerda's old posser. Up and down, up and down, and whatever it is comes clean.",
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 42_000,
    level: 34,
    // Heavy, and slow to call anything. All of it is in the arm.
    stats: { lure: 30, luck: 82, control: 20, calm: 26, strength: 3_600 },
    gives: { moments: [{ kind: 'taps', apart: 0.4, seconds: 0.15, round: 12, stops: 0.8 }] },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xe6f6ff, 0x8fc4de], rate: 3, burst: 10 },
  },
];

export const SIMMER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'a-baked-potato',
    island: 'simmerdown',
    name: 'A baked potato',
    hint: 'A fire that size, with only a kettle on it?',
    label: 'Look in the embers',
    ...onSimmerdown(SPOTS.kettle.x + 6, SPOTS.kettle.z + 13.4),
    y: GARDEN,
    reach: 2,
    lines: [
      'In the embers under the great kettle lies a potato, in leaves. "B. HOBDAY", it says on a label. "NOT READY".',
      'Beside it lies a second one, without a label. It is ready.',
    ],
    prize: { coins: 110, xp: 130 },
  },
  {
    id: 'the-visitors-book',
    island: 'simmerdown',
    name: "The visitors' book",
    hint: 'One guest signs out every morning, and in again every night.',
    label: 'Read the book',
    ...onSimmerdown(-9.6, 47.4),
    y: LAWN,
    reach: 1.7,
    lines: [
      '"Leaving tomorrow. Lovely stay. W. Tarry." It is on every page, and there are eleven years of pages.',
      'On the first of them somebody has added, in another hand: "Towel for one more night. B. D."',
    ],
    prize: { coins: 120, xp: 140 },
  },
  {
    id: 'an-egg-with-a-name',
    island: 'simmerdown',
    name: 'An egg with a name',
    hint: 'The sand does people to the chin, and eggs right through.',
    label: 'Lift the lid',
    ...onSimmerdown(71.6, 43.2),
    y: SAND,
    reach: 1.7,
    lines: [
      'Twelve eggs in warm sand. Eleven are for guests. On the twelfth is written, in pencil: "Not you, Wendell."',
      'It has been written over an older line that says the same.',
    ],
    prize: { coins: 100, xp: 120, bait: { id: 'lugworm', count: 10 } },
  },
];

/** Before Sidony's counter, where fish are bought, and the mirror his things are tried on at. */
export const CLOGGS_COUNTER = onSimmerdown(SHOP_AT.x + 0.6, SHOP_AT.z + 4.2);
export const CLOGGS_MIRROR = onSimmerdown(SHOP_AT.x - 3.4, SHOP_AT.z + 3.8);
