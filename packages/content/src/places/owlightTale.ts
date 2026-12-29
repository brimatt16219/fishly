import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onOwlight, SPOTS } from './owlight/at.ts';
import { SHAPE } from './owlight/shape.ts';
import { BED, CURTAIN_POLE, OWLS, PERCH_DOOR, SHOP } from './owlight/wood.ts';

/**
 * The people of Owlight and what they want (task 5.133). One evening, about four hundred years
 * ago, the sun sat down in a tree to get its breath. It has been bedtime here ever since, and
 * nobody can go to bed, since it is not dark. The night is not far off. It is only shy.
 *
 * There is nobody to beat here: the wood wants a little courage, and a chair.
 */
const { lawn: LAWN, bank: BANK, top: TOP } = LEVEL;
const DARK = ['dusk', 'night'] as const;
const { chair, dark } = SPOTS;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (who: keyof typeof SHAPE.people, person: Person): Townsperson => {
  const [x = 0, z = 0] = SHAPE.people[who];
  return { ...person, area: 'lanternquay', ...onOwlight(x, z) };
};

const TALE = 'a-chair-for-the-night';
const SECRET = 'past-bedtime';
/** The five wooden owls, the smallest first. */
const OWL_SPOTS = OWLS.map(({ x, z, y }, i) => ({ id: `owl-${i + 1}`, ...onOwlight(x, z), y }));

export const OWL_FOLK: readonly Townsperson[] = [
  by('nodd', {
    id: 'nodd',
    name: 'Lettice Nodd',
    role: 'Minds the landing',
    y: LAWN,
    turn: -50,
    reach: 2.4,
    greeting: 'You are just in time.',
    lines: [
      'It is about to get dark. Come in, come in. It has been about to get dark since my great-grandmother.',
      'The way goes past the houses and up to the Perch. The river goes the other way. It is in no hurry either.',
      'I have my nightcap on already. One likes to be ready.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'They say that it is noon out there, on the water. In here you would not know. It is always nearly.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain on the leaves. If anything could get us to sleep, it would be that. I counted to nine thousand.',
      },
      {
        when: { done: TALE },
        greet: 'I slept!',
        line: 'A whole minute. I had a dream, and there was a duck in it. I have told everybody about the duck.',
      },
    ],
  }),
  by('eiderdown', {
    id: 'eiderdown',
    name: 'Mungo Eiderdown',
    role: 'Night things, unused',
    y: LAWN,
    turn: 75,
    reach: 2.6,
    greeting: 'Feel how soft it is.',
    lines: [
      'Quilts, masks, hoods. As good as new. Nobody here has ever had a night to use one in.',
      'I buy fish as well. One has to live. There is not much money in pillows, where nobody lies down.',
      'My father sold nightshirts. So did his. Not one customer ever came back.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'You came from the dark? What is it like? Is it heavy? How many quilts does one need?',
      },
      {
        when: { done: TALE },
        greet: 'I sold eleven!',
        line: 'Eleven quilts in one minute. I had to sit down. On a quilt. Then I sold that one too.',
      },
    ],
  }),
  by('amabel', {
    id: 'amabel',
    name: 'Amabel Wick',
    role: 'Sits with the sun',
    y: TOP,
    turn: 30,
    reach: 2.4,
    greeting: 'Softly. It is resting.',
    lines: [
      'It came by one evening and sat down to get its breath. That was a long way to walk, every day, for anybody.',
      'It is not the whole of the sun. It is the bit that was tired. The rest got up again and went on.',
      'You may fish in the light. It runs down off the branches and has to go somewhere.',
      'It eats in bed. I sweep up under it every evening, and by now the broom glows. I would sell you that one.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'It burns lower at night, out of politeness. It would go to sleep, if somebody else went first.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'The tree has it. The tree has held it for four hundred years. Look, not one spark.',
      },
      {
        when: { done: TALE },
        greet: 'It snores, you know.',
        line: 'Every night now she comes and sits a minute. They do not say much. They had never met, only passed.',
      },
    ],
  }),
  by('hoole', {
    id: 'hoole',
    name: 'Josiah Hoole',
    role: 'Counts the owls',
    y: BANK,
    turn: 30,
    reach: 2.4,
    greeting: 'Hush. Forty-one.',
    lines: [
      'There are forty-six owls in this wood, and I say good night to every one. It is only manners.',
      'Up here one yawns. It is the bank that does it, or the bed. Do not look at the bed.',
      'An owl likes to be told. The small ones first, or they feel that they have been left till last.',
    ],
    says: [
      {
        when: { time: ['dusk', 'night'] },
        line: 'Five of them will not settle for me. They want to hear it from somebody new, I think.',
      },
      {
        when: { done: SECRET },
        greet: 'Forty-five!',
        line: 'And one that went home with you. I have written it down under "out". It looks well on you.',
      },
    ],
  }),
  by('mim', {
    id: 'mim',
    name: 'Mim',
    role: 'Not tired, seven',
    y: BANK,
    turn: -30,
    reach: 2.2,
    neck: 0.92,
    greeting: 'I am NOT tired.',
    lines: [
      'I may stay up until it gets dark. That is the rule. I have been up for my whole life.',
      'That bed is not mine. I am only standing beside it. By accident.',
      'If you look at the fish in the river it yawns, and then you yawn. I did not. That was a breath.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        line: 'I am not tired and I am not wet either.',
      },
      {
        when: { done: TALE },
        greet: 'I saw all of it!',
        line: 'Stars! There are holes in it, did you know? Then somebody carried me home. I do not know who.',
      },
    ],
  }),
  by('night', {
    id: 'the-night',
    name: 'The Night',
    role: 'Waiting to be asked',
    y: LAWN,
    turn: 20,
    reach: 2.8,
    neck: 1.12,
    greeting: 'Oh. Good evening.',
    lines: [
      'I do not want to be any trouble. I only came to see whether it was my turn.',
      'It is very bright in there. Everybody looks so nice. I should put it all out.',
      'I go everywhere else, you know. They leave the door open. Here I thought that I would wait.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'By day I am on the other side of the world, mostly. This is only the hem of me.',
      },
      {
        when: { done: TALE },
        greet: 'Good evening, you.',
        line: 'They have kept the chair. It has my name on it. I had never seen it written down.',
      },
    ],
  }),
];

/** What Mungo Eiderdown buys fish over, and the glass beside his door. */
const turned = (ahead: number, aside: number): { x: number; z: number } => {
  const turn = (SHOP.turn * Math.PI) / 180;
  return onOwlight(
    SHOP.x + Math.sin(turn) * ahead + Math.cos(turn) * aside,
    SHOP.z + Math.cos(turn) * ahead - Math.sin(turn) * aside,
  );
};
export const EIDERDOWNS_COUNTER = turned(3.6, -1.4);
export const EIDERDOWNS_MIRROR = turned(3.2, 2.4);

/** The tale of the wood: what it lacks is not a hero but somebody to ask the night in. */
const A_CHAIR_FOR_THE_NIGHT: Quest = {
  id: TALE,
  name: 'A Chair for the Night',
  kind: 'chain',
  giver: 'amabel',
  needs: { level: 35 },
  soon: 'It is a long errand and a quiet one. Come back when you have stayed up a few nights at sea.',
  ask: [
    'It would like to sleep. Look at it, it can hardly keep up. But one waits for the night to come.',
    'The night has got as far as the north shore, and stopped. Would you see what is keeping it?',
  ],
  replies: [
    { say: 'Is it dangerous?', answer: 'The night? It has never so much as slammed a door.' },
    {
      say: 'How long has it waited?',
      answer: 'Four hundred years. We thought that it was a wood.',
    },
  ],
  no: 'There is no hurry. That is rather the trouble.',
  steps: [
    {
      goal: 'See what is waiting at the Dark End',
      waiting:
        'North, down the stair by the fall and along to the shore, where the trees are black.',
      task: {
        by: 'talk',
        person: 'the-night',
        lines: [
          'You came right up to me. People do not, as a rule. They light something.',
          'I came to the edge one evening, and they were all sitting out so happily. And nobody said "come in".',
          'I would not stay long. I have nowhere to sit, and I do not know anybody. It is quite all right here.',
        ],
        replies: [
          { say: 'You could just come in.', answer: 'One is asked. I have always been told so.' },
          {
            say: 'They are waiting for you.',
            answer: 'For me? In nightcaps? I thought that was a fashion.',
          },
        ],
      },
    },
    {
      goal: 'Ask Hollis Tally for a chair',
      waiting:
        'A chair! Of course. Hollis grows things, in the west. Say that it is for somebody large.',
      task: {
        by: 'talk',
        person: 'hollis',
        lines: [
          'For whom? Well. That explains the draught. I will plant one now. It will be up when we have talked.',
          'There. It wanted to have a high back. I did not argue. Mind, it is still putting out leaves.',
        ],
      },
    },
    {
      goal: 'Ask Damaris for a pie',
      waiting:
        'And something to eat. In the orchard they always have a pie. South-west, by the stream.',
      task: {
        by: 'talk',
        person: 'damaris',
        lines: [
          'For a guest who has stood outside for four hundred years? That is not a slice. That is the whole pie.',
          'Tell them that it is best when it has gone cold. I should think that they will like that.',
        ],
      },
    },
    {
      goal: 'Ask Eudora for a lamp that gives no light',
      waiting:
        'Nobody can find a chair in the dark. But a light would be rude. Ask Eudora, in the birches.',
      task: {
        by: 'talk',
        person: 'eudora',
        lines: [
          'There is one that I have never been able to light. I thought that it was broken. It is only for somebody else.',
          'Hold it up. Do you see? It gives a little dark, all round, about as much as one needs to sit in.',
        ],
      },
    },
    {
      goal: 'Set the chair out under the Perch',
      waiting: 'Beside me, under the branches. Where the sun can see who it is.',
      task: {
        by: 'find',
        label: 'Set out the chair',
        leaves: 'night-chair',
        reach: 2,
        spots: [{ id: 'the-chair', ...onOwlight(chair.x, chair.z), y: TOP, turn: 45 }],
        reads: [
          'A chair with leaves on, a pie gone cold, and a lamp with a small dark round it.',
          'It looks like the end of a very good party, or the beginning of one.',
        ],
      },
    },
    {
      goal: 'Catch 2 Yawning Gudgeons in the Dimwater',
      waiting:
        'Somebody has to yawn first. Not me, I am on duty. There is a fish in the river that never stops.',
      hints: [
        'The Dimwater begins under the fall, and runs down the middle of the wood to the south.',
        'It bites best at night and at dawn, on a lugworm.',
        'Any stretch will do: by a bridge, or from the bank before the houses.',
      ],
      task: { by: 'catch', count: 2, fish: 'yawning-gudgeon' },
    },
    {
      goal: 'Bow to the night at the Dark End, from 18:00',
      waiting: 'Now you may ask her. Properly. How does one ask a lady in? Not with a shout.',
      hints: [
        'Go back to the black trees in the north, after 18:00.',
        'Do not wave. She is very old, and it is a formal sort of evening.',
        'Stand before the night and bow. It is among the emotes.',
      ],
      task: {
        by: 'emote',
        emote: 'bow',
        ...onOwlight(dark.x, dark.z + 0.4),
        reach: 4,
        time: DARK,
        reads: [
          'She looks behind her, to see whom you mean. There is only the sea.',
          'She takes her hat from the stand, puts it on, takes it off again, and says: "After you."',
        ],
      },
    },
    {
      goal: 'Keep still by the chair, from 18:00',
      waiting:
        'She is coming. I can feel it on my neck. Sit down, everybody. Nobody say anything clever.',
      task: {
        by: 'still',
        ...onOwlight(chair.x - 1.8, chair.z + 1.8),
        reach: 4,
        seconds: 15,
        time: DARK,
        reads: [
          'The chair creaks. All over the wood the lamps lean down, and for one minute it is night in Owlight.',
          'You hear four hundred years of people going to sleep. Then the chair is empty, and so is the plate.',
        ],
      },
    },
    {
      goal: 'Whisper to Amabel Wick',
      task: {
        by: 'talk',
        person: 'amabel',
        lines: [
          'Did you hear it? It snored. The SUN. She said: "I shall look in tomorrow, if it is no trouble."',
          'It is evening again. We found that we like it, now that it has an end.',
          'She left this against the chair. It is for sitting up late with. She says that you were good company.',
        ],
      },
    },
  ],
  prize: { coins: 6_000, xp: 6_500, rod: 'sit-up-late-rod' },
};

/** The secret: a bed that somebody has turned down, and five owls who will not go to theirs. */
const PAST_BEDTIME: Quest = {
  id: SECRET,
  name: 'Past Bedtime',
  kind: 'riddle',
  giver: 'hoole',
  needs: { level: 20 },
  starts: {
    ...onOwlight(BED.x, BED.z + 1.8),
    reach: 1.6,
    time: DARK,
    sight: { kind: 'lights', ...onOwlight(BED.x, BED.z), y: BANK + 1 },
  },
  ask: [
    'It is turned down, and the pillow is warm. On it lies a very small feather, and a note in very small writing.',
    '"Cannot sleep. Nobody has said it. Five of us. ME FIRST." The M has been gone over twice.',
  ],
  steps: [
    {
      goal: 'Say it',
      hidden: true,
      waiting: 'What would you want to hear, at bedtime? And who would want to hear it first?',
      hints: [
        'Five wooden owls stand about the island, each of another size. Begin with the smallest.',
        'From small to large: by the houses, above the orchard, the Perch, the Dark End, here.',
        'The first is on the way from Nightcap Row to the orchard. The second: south of the way to the Overnight Wood.',
      ],
      task: {
        by: 'find',
        label: 'Say good night',
        reach: 1.9,
        inOrder: true,
        spots: OWL_SPOTS,
        reads: [
          'The largest one shuts its eyes, first the left and then the right. They are made of wood.',
          'All round the wood, one after another, something says "hoo". It is the sound of a door being shut softly.',
        ],
      },
    },
    {
      goal: 'And now you',
      hidden: true,
      waiting: 'They are all in bed. All but one, I would say. No, not an owl.',
      hints: [
        'Who has not been to bed yet?',
        'There is a bed on the bank that nobody has claimed.',
        'Stand by the turned-down bed and keep still for a while.',
      ],
      task: {
        by: 'still',
        ...onOwlight(BED.x, BED.z + 1.8),
        reach: 2.6,
        seconds: 15,
        reads: [
          'You only meant to sit on the edge. When you look up, somebody very small is asleep on your shoulder.',
        ],
      },
    },
    {
      goal: 'Ask whose it is',
      hidden: true,
      waiting: 'Do not move. Do NOT move. Do you know what is on your shoulder?',
      hints: [
        'Somebody here knows every owl by number.',
        'He stands by his post on the Yawning Bank.',
        'Josiah Hoole, a few steps from the bed.',
      ],
      task: {
        by: 'talk',
        person: 'hoole',
        lines: [
          'That is Forty-Six. She has not slept since she hatched. She has never let me within a yard of her.',
          'No, no, you cannot put her down now. That is how it works. It is the same with cats.',
          'Take her with you. If she wakes, say it again.',
        ],
      },
    },
  ],
  prize: { coins: 2_500, xp: 3_000 },
};

/** What the five do once they have slept: each hums one note of a tune that nobody has written down. */
const HUM_IT_BACK: Quest = {
  id: 'hum-it-back',
  name: 'Hum It Back',
  kind: 'riddle',
  giver: 'hoole',
  needs: { level: 50, quests: [SECRET] },
  soon: 'Hush. They are asleep, all five. If you sit up a few more nights, you will hear it too.',
  ask: [
    'They sleep! And now they hum. One note each, all night, and it is a tune. I am nearly sure that it is a tune.',
    'I have forty-one others to see to. Would you go round and listen? And then hum it back to them?',
  ],
  no: 'Then I shall go on not knowing. It is a very small torment.',
  steps: [
    {
      goal: 'Listen to the five who sleep',
      waiting:
        'One ear on the wood. The wooden owls, I mean. You know where they are, you put them to bed.',
      hints: [
        'They are the five to whom you said good night.',
        'By the houses, above the orchard, the Perch, the Dark End, and the Yawning Bank.',
        'Go to each of the wooden owls and listen. In any order.',
      ],
      task: {
        by: 'find',
        label: 'Listen',
        reach: 1.9,
        spots: OWL_SPOTS,
        reads: [
          'Five notes. The smaller the owl, the higher it hums, like any flute.',
          'The tune goes down like a stair, and stops on the lowest step but one, and waits there.',
          'Somebody would have to begin at the bottom and go back up.',
        ],
      },
    },
    {
      goal: 'Hum it back, from the bottom to the top',
      hidden: true,
      waiting: 'From the bottom, you say? And who of them is at the bottom?',
      hints: [
        'The smaller the owl, the higher it hums. Begin with the lowest note.',
        'The largest first and the smallest last.',
        'The Yawning Bank, the Dark End, the Perch, above the orchard, by the houses.',
      ],
      task: {
        by: 'find',
        label: 'Hum its note',
        reach: 1.9,
        inOrder: true,
        spots: OWL_SPOTS.map((spot, i) => ({ ...spot, id: `hum-${i + 1}` })).reverse(),
        reads: [
          'The smallest of them hums the last note with you, and holds it.',
          'And then all five, over the whole wood, once through. Something is let down to you on a string.',
        ],
      },
    },
    {
      goal: 'Show Josiah Hoole what came down',
      waiting: 'What is that? What is that on the string?',
      task: {
        by: 'talk',
        person: 'hoole',
        lines: [
          'That hung over the first cradle on this island. Nobody has seen it since the sun sat down.',
          'They want you to have it, I think. It is no use to them. They ARE asleep.',
          'It plays, if you keep time with it. Do not mind a wrong note. Nobody has ever stayed awake to complain.',
        ],
      },
    },
  ],
  prize: { coins: 7_000, xp: 9_000, rod: 'lullaby-rod' },
};

/** Where somebody has hung one curtain of two, before nothing at all: under the pole of `wood.ts`. */
const CURTAIN_AT = { x: CURTAIN_POLE.x, z: CURTAIN_POLE.z + 1 } as const;

/** Nobody points to it: half a pair of curtains, on a pole among the trees, far from any way. */
const ONE_OF_TWO: Quest = {
  id: 'one-of-two',
  name: 'One of Two',
  kind: 'riddle',
  giver: 'eiderdown',
  needs: { level: 42 },
  starts: {
    ...onOwlight(CURTAIN_AT.x, CURTAIN_AT.z),
    reach: 1.8,
    time: DARK,
    sight: { kind: 'lights', ...onOwlight(CURTAIN_AT.x, CURTAIN_AT.z), y: LAWN + 1.4 },
  },
  ask: [
    'A curtain, and no window. You feel it before you see it: what you took for moths are stars, sewn on.',
    'There are rings for a second one. You draw it, to see what it hides. It hides the evening. All of it.',
  ],
  steps: [
    {
      goal: 'Find out who sews curtains here',
      hidden: true,
      waiting: 'Who on this island would have a needle, and a father, and no customers?',
      hints: [
        'It is good cloth. Somebody sells such things in Nightcap Row.',
        'He stands before his shop, not far from the landing.',
        'Mungo Eiderdown, who sells night things.',
      ],
      task: {
        by: 'talk',
        person: 'eiderdown',
        lines: [
          'My grandfather made those. A pair: one to draw at night, and one to draw in the morning.',
          'The other went off in a wind. Up, they say. Somewhere high. He always said that it had only gone ahead.',
          'Have it. It is no use to a shop, half a pair. It will be glad of anybody. But if you ever meet the other!',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 5_000, rod: 'curtains-drawn-rod' },
};

export const OWL_QUESTS: readonly Quest[] = [
  A_CHAIR_FOR_THE_NIGHT,
  PAST_BEDTIME,
  HUM_IT_BACK,
  ONE_OF_TWO,
];

export const OWL_RODS: readonly Rod[] = [
  {
    id: 'sit-up-late-rod',
    name: 'Sit-Up-Late Rod',
    description: 'It is a chair leg, a quilt and a small dark lamp. It keeps you company.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 58_000,
    level: 35,
    stats: { lure: 40, luck: 78, control: 18, calm: 28, strength: 3_500 },
    gives: {
      dreams: [
        { id: 'fall', of: 'falling, and never landing', gives: { stats: { lure: 26 } } },
        { id: 'whale', of: 'a fish as big as a street', gives: { heavier: 1.45 } },
        { id: 'bed', of: 'a bed with no edges', gives: { stats: { control: 12 } } },
        { id: 'moon', of: 'a pond with the moon in it', gives: { stats: { calm: 18 } } },
        { id: 'clover', of: 'a field of clover, all of it with four', gives: { luckier: 1.45 } },
        { id: 'school', of: 'school, in a nightshirt', gives: { xp: 1.5 } },
      ],
    },
  },
  // What Amabel sweeps up under the Perch. It would be a pity to throw it away.
  {
    id: 'crumbs-rod',
    name: 'Crumbs of the Sun',
    description: 'A broom, more or less. The sun eats in bed, and somebody has to sweep.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 36_000,
    level: 28,
    stats: { lure: 40, luck: 82, control: 18, calm: 16, strength: 2_800 },
    gives: {
      moments: [
        {
          kind: 'falls',
          of: 'crumb',
          every: 2.8,
          drops: 1.1,
          stays: 1.5,
          seconds: 1.5,
          near: 0.05,
          far: 0.26,
        },
        {
          kind: 'dodge',
          of: 'conker',
          every: 4.6,
          drops: 1.3,
          seconds: 0.9,
          near: 0.08,
          far: 0.24,
        },
      ],
    },
    effect: { kind: 'embers', colors: [0xfff4c0, 0xffd84a, 0xf08a3c], rate: 3, burst: 12 },
  },
  // From the five who have slept at last, and hum in their sleep.
  {
    id: 'lullaby-rod',
    name: 'Lullaby',
    description: 'What hangs over a cradle, with five owls on it. No fish has heard the end of it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 170_000,
    level: 50,
    stats: { lure: 67, luck: 196, control: 28, calm: 30, strength: 9_000 },
    gives: {
      moments: [
        {
          kind: 'tune',
          beat: 0.5,
          round: 8,
          notes: [0, 2, 3, 4, 6],
          window: 0.17,
          seconds: 0.45,
          sleeps: 9,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xcfdcf6, 0x8fa4e8], rate: 4, burst: 16 },
  },
  // One half of a pair. The other, the day, hangs in the windy heights, which are still to be
  // built: a rod with `half: { pair: 'curtains', of: 'day', ... }` is all that this one waits for.
  {
    id: 'curtains-drawn-rod',
    name: 'Curtains Drawn',
    description: 'The left one of a pair, for the night. It draws itself, and then it is evening.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 84_000,
    level: 42,
    stats: { lure: 52, luck: 124, control: 24, calm: 28, strength: 6_000 },
    gives: {
      moments: [{ kind: 'drapes', holds: 3.4, seconds: 1.3, stops: 1.2 }],
      half: {
        pair: 'curtains',
        of: 'night',
        radius: 15,
        near: { stats: { lure: 4, luck: 8 } },
        whole: { stats: { lure: 12, luck: 36, control: 6 } },
      },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe9a0, 0x4b3a70], rate: 3, burst: 14 },
  },
];

/** Where Amabel's crumbs are for sale, beside her under the Perch. */
export const AMABELS_CRUMBS = onOwlight(-34.6, -46.4);

export const OWL_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-suns-door',
    island: 'owlight',
    name: 'A door for the sun',
    hint: 'Whoever lives in a tree has a door in it somewhere.',
    label: 'Read the card',
    ...onOwlight(PERCH_DOOR.x, PERCH_DOOR.z),
    y: TOP,
    reach: 1.7,
    lines: [
      'Between two roots is a round door, no higher than your knee, and warm. A card is pinned on it.',
      '"Back in five minutes." Below that, in another hand and other ink: "It has been longer than that, dear."',
    ],
    prize: { coins: 240, xp: 340 },
  },
  {
    id: 'the-other-hat',
    island: 'owlight',
    name: 'The other hat',
    hint: 'She brought two, to be on the safe side.',
    label: 'Look at the hat stand',
    ...onOwlight(dark.x + 3, dark.z - 3.4),
    y: LAWN,
    reach: 1.4,
    lines: [
      'Two hooks. The one hat is for going in. In the other lies a slip of paper, folded small.',
      '"Good evening. How kind. No, I have eaten. What a lovely tree." It has been practised a great deal.',
    ],
    prize: { coins: 260, xp: 360, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'cocoa-gone-cold',
    island: 'owlight',
    name: 'Cocoa for one',
    hint: 'Where everybody yawns, somebody has put up a fight.',
    label: 'Look into the pot',
    ...onOwlight(31.2, -26.9),
    y: BANK,
    reach: 1.4,
    lines: [
      'The pot is empty, and so are nine cups. Under it lies a list: "Things to stay awake for."',
      '"1. The dark. 2. Fish. 3. In case somebody comes." The third has been ticked, just now. It is still wet.',
    ],
    prize: { coins: 220, xp: 320, bait: { id: 'silver-minnow', count: 8 } },
  },
  {
    id: 'under-the-root',
    island: 'owlight',
    name: 'Lost for the evening',
    hint: 'In the east a root makes a bridge. Things roll under it.',
    label: 'Look under the root',
    ...onOwlight(77.2, -18.6),
    y: LAWN,
    reach: 1.6,
    lines: [
      'Nine marbles, a button, half a sandwich and a boat of bark, all in a row and in order of size.',
      'A stick with a flag stands beside them: "Lost. Will be looked for in the morning."',
    ],
    prize: { coins: 240, xp: 340 },
  },
];
