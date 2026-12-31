import { LISTENERS } from '../gracefall.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onGracefall } from './gracefall/at.ts';

/**
 * The people of Gracefall and what they want (task 5.140). The last ball never ended: one invitation
 * was never answered, and the steward does not put out the lights before the list is done. The tale
 * looks for that one guest by all four old places, and what it finds is a matter of manners. Nobody
 * here is a ghost, nobody is to blame, and everybody has very good posture.
 */
const { shore: SHORE, garden: LAWN, terrace: TERRACE } = LEVEL;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onGracefall(x, z),
});

const TALE = 'regrets-only';
const SECRET = 'nobody-stood-here';
const FACE = 'one-too-many';

export const GRACEFALL_FOLK: readonly Townsperson[] = [
  by(-0.6, 62.8, {
    id: 'hobart-trace',
    name: 'Hobart Trace',
    role: 'Calls the carriages',
    y: SHORE,
    turn: -30,
    reach: 2.4,
    greeting: 'Your carriage? One moment.',
    lines: [
      'I call the carriages when the ball is over. It is not over yet. It is quite a quiet post.',
      'Up the steps, along the water, and then up the great stairs. Mind the tree. It was not invited.',
      'There were sixty carriages here. The roses have had fifty-nine. I keep an eye on the last.',
      'If a statue is in your way, look at something else for a while. It has always worked for me.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Good evening. You are in time.',
        line: 'One is always in time here. Look up there. He has not let the lights go out a single night.',
      },
      {
        when: { weather: ['rain'] },
        line: 'When it rains they are all dancing in there, on the floor. The drops, I mean. Nobody else.',
      },
      {
        when: { done: TALE },
        line: 'So everybody has come? Then I might be wanted. (He straightens his hat.) No hurry. No hurry at all.',
      },
    ],
  }),
  by(9.4, 51.8, {
    id: 'mags-trowel',
    name: 'Mags Trowel',
    role: 'Takes it away, with care',
    y: SHORE,
    turn: 10,
    reach: 2.3,
    greeting: 'One brick at a time, love.',
    lines: [
      'I am carrying the palace off, before it falls on somebody. I should be done in four hundred years.',
      'Every brick gets a number. So I know just how it went, in case I should like to put it up again.',
      'I buy fish, too. I weigh them against a cornerstone. Do not look at me like that, it is a very honest stone.',
      'You want a rod that does not wobble? Nothing I sell has ever wobbled. It has other faults.',
    ],
    says: [
      {
        when: { carrying: { special: 'any' } },
        line: 'Now that one I should not take down. I should build something round it, and charge at the door.',
      },
      {
        when: { done: TALE },
        line: 'I found the bell for the last carriage in the rubble. I have put it back. Some things one does not carry off.',
      },
    ],
  }),
  by(37.8, 2.6, {
    id: 'linnet-shears',
    name: 'Linnet Shears',
    role: 'Asks the hedges in',
    y: LAWN,
    turn: -60,
    reach: 2.3,
    greeting: 'It was different yesterday.',
    lines: [
      'It lays itself out anew every morning. I used to clip it straight. Now I only ask how it slept.',
      'There are two ways in, and always one to the middle. It likes to be found, if one has looked a little.',
      'If you are still in there when it turns, it waits for you. It has very good manners, for a hedge.',
      'In the pool in the middle there is somebody who came very late, and never told anybody.',
    ],
    says: [
      {
        when: { time: ['dawn'] },
        greet: 'Sh. It is thinking.',
        line: 'You can hear it at this hour. A rustle, all at once, as when a room full of people sits down.',
      },
      {
        when: { season: ['autumn'] },
        line: 'In autumn it goes red about the ears. I tell it that everybody does.',
      },
      {
        when: { done: SECRET },
        greet: 'You have been listening.',
        line: 'Ivy goes with everything. They gave me one as well, once. I wear it when nobody looks. That is when they do.',
      },
    ],
  }),
  by(-57.4, -42.6, {
    id: 'isolde-varnish',
    name: 'Isolde Varnish',
    role: 'Mends the portraits',
    y: TERRACE,
    turn: -40,
    reach: 2.3,
    greeting: 'Mind the paint. It is wet.',
    lines: [
      'Forty-one portraits, and the rain comes in. When I am through with the last I begin with the first.',
      'I never paint anybody younger. I only take off what has been laid over them. It comes to the same.',
      'They look at you, yes. They have had nobody to look at. Do them the kindness and look back.',
      'The mirrors have gone blind. I leave them. A mirror has seen a great deal, and may be tired.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        line: 'Now the light comes in flat, and all of them blush. I have tried to paint it. One can only wait for it.',
      },
      {
        when: { done: FACE },
        greet: 'Show me. Yes. That is them.',
        line: 'I counted this morning. Forty-one, and each of them one of a kind. I do miss the other a little.',
      },
    ],
  }),
  by(2.8, -31.6, {
    id: 'auberon-sconce',
    name: 'Auberon Sconce',
    role: 'Steward of the last ball',
    y: TERRACE,
    turn: 10,
    reach: 2.4,
    greeting: 'Good evening. You are expected.',
    lines: [
      'The ball has not ended. It has become a little quiet. That happens at every ball, towards morning.',
      'I light four hundred candles at dusk, and by the time I have lit the last I may begin again with the first.',
      'The tree was not invited. It came through the floor in the ninth year, and has behaved perfectly since.',
      'Please do fish. The rain has laid us such a fine floor, and somebody ought to be on it.',
    ],
    says: [
      {
        when: { time: ['dusk'] },
        greet: 'One moment. The lights.',
        line: 'For as long as a match burns one sees them all as they were. Then one lights the next.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'In a wind the great chandelier plays by itself. It has kept one bar of the last waltz. It is the best bar.',
      },
      {
        when: { done: TALE },
        greet: 'Good evening. You came.',
        line: 'The list is done. I light them all the same. It turns out that I had never done it for the list.',
      },
    ],
  }),
];

/** Under the garden wall, beside the front stair: Mags Trowel's honest stone, a glass out of the gallery, and her rods. */
export const GRACEFALL_COUNTER = onGracefall(9.4, 53.8);
export const GRACEFALL_MIRROR = onGracefall(5, 52.6);
export const GRACEFALL_STAND = onGracefall(13.6, 53);

/** The tale: who was it that never answered? */
const REGRETS_ONLY: Quest = {
  id: TALE,
  name: 'Regrets Only',
  kind: 'chain',
  giver: 'auberon-sconce',
  needs: { level: 108 },
  soon: 'You are expected, but a little later. Do come again. The lights will be on.',
  ask: [
    'Two hundred and twelve were asked, and in that silver dish lie two hundred and eleven answers.',
    'One never came. Somebody may be on the way still. So you see that I cannot very well put out the lights.',
  ],
  replies: [
    {
      say: 'How long has it been?',
      answer: 'It is still the same evening. It is only that there have been a good many mornings.',
    },
    {
      say: 'Who was it?',
      answer: 'That is just it. The last card had no name. It said: "To whoever comes last."',
    },
  ],
  no: 'But of course. There is no hurry. There is only the matter of the candles.',
  steps: [
    {
      goal: 'Ask Wilfred Quayle about a letter',
      waiting: 'The last card went by sea. Somebody out there will have had it in their hands.',
      hints: [
        'The post went out from the landing, towards the south-east.',
        'Seven people live there on seven rocks, and each is quite alone.',
        'Wilfred Quayle, on Seven Alone. The fallen columns lead to the first rock.',
      ],
      task: {
        by: 'talk',
        person: 'wilfred',
        lines: [
          'Oh. Yes. It washed up here. "To whoever comes last." I was the first, so it could not be for me.',
          'One does not open what is not for one. I dried it, and I begged its pardon, and I sent it on to the bay.',
          'I thought, whoever lies there so quietly must have been waiting for something.',
        ],
      },
    },
    {
      goal: 'Ask Blythe Shush whether it ever got a letter',
      waiting: 'To the bay? But nobody lives in the bay. There is only the hill that breathes.',
      hints: [
        'The bay lies in the south-west, over the long bridge from the Carriage Steps.',
        'There is somebody who keeps everybody quiet there.',
        'Blythe Shush, on Turnturtle. Go softly.',
      ],
      task: {
        by: 'talk',
        person: 'blythe',
        lines: [
          'Sh. Yes, there was one. I read it out to it, twice. It did not answer. It did breathe a little deeper.',
          'There was a stone in the envelope, to weigh it down. A plain grey one. I did not dare to drop it.',
          'So I gave it to the man who likes plain stones. Here is the card. I could not read the small line at the foot.',
        ],
      },
    },
    {
      goal: 'Ask Edmund Drabble about the stone',
      waiting:
        'A stone? Each guest had one at their place, so that the card should not blow off the table.',
      hints: [
        'He belongs to a society that looks at stones, as long as they are plain.',
        'His own lies off the north-east shore, and is quite grey.',
        'Edmund Drabble, on Dullstone, behind the Rose Court.',
      ],
      task: {
        by: 'talk',
        person: 'drabble',
        lines: [
          'I remember it well. Grey. Oval. I gave it four out of ten, which is high. Then I saw the writing.',
          'I was very disappointed. "R. O.", underneath, cut quite small. Somebody had been at it with an idea.',
          'You may have it. I have no notion what it means. You want somebody with evening manners.',
        ],
      },
    },
    {
      goal: 'Ask Edgar Nodd what R. O. means',
      waiting: 'R. O.? I wrote two hundred and twelve of them. One stops reading what one writes.',
      hints: [
        'Somebody who is up all night among people who do not say anything.',
        'He watches over thirteen statues, in the garden in the west.',
        'Edgar Nodd, in the garden of the Unmoved.',
      ],
      task: {
        by: 'talk',
        person: 'edgar-nodd',
        lines: [
          '"Regrets only." It is on the card as well, look, right at the foot. You only write if you are NOT coming.',
          'So whoever says nothing, comes. (He counts.) Two hundred and eleven wrote all the same, to be polite.',
          'And he is still waiting for an answer from the only one who read the card to the end.',
        ],
        replies: [
          {
            say: 'Who is going to tell him?',
            answer:
              'Not I. I would sooner tell a statue. But I think he knows. He wrote it on all those cards himself.',
          },
          {
            say: 'And who is the one?',
            answer:
              'Whoever comes last, it says. (He looks at you for some time, and then at the card.) Well. Somebody must.',
          },
        ],
      },
    },
    {
      goal: 'Lay the stone at the last place',
      waiting: 'There is a table laid in the Long Gallery. I have never cleared it. Do look.',
      hints: [
        'Supper was laid in the Long Gallery, on the terrace in the west.',
        'The table is at the far end, under the open roof.',
        'One of its chairs is a little drawn back.',
      ],
      task: {
        by: 'find',
        label: 'Lay the stone down',
        reach: 2.2,
        spots: [{ id: 'the-last-place', ...onGracefall(-76, -37), y: TERRACE }],
        reads: [
          'In the dust there is one clean ring, and the stone fits it. The chair is drawn back, as if just now.',
          'The card stands up by itself. "To whoever comes last." There is nobody behind you. You have looked.',
        ],
      },
    },
    {
      goal: 'Come to the ball: stand under the dome at dusk',
      waiting:
        'I shall be lighting the candles. (He has seen the card in your hand. He says nothing.)',
      hints: [
        'At dusk, from 18:00 until 20:00.',
        'On the floor of the Open Ballroom, before the water.',
        'Between the great stairs and the rain on the floor. Keep still there.',
      ],
      task: {
        by: 'still',
        ...onGracefall(-3.4, -35.4),
        reach: 2.6,
        seconds: 14,
        time: ['dusk'],
        reads: [
          'One light after another goes on, up to the stars that are painted there. The water has them all twice.',
          'Two shadows come up under the lights. The one bows, and the other waits to be asked. It is very quiet.',
        ],
      },
    },
    {
      goal: 'Go back to Auberon Sconce',
      task: {
        by: 'talk',
        person: 'auberon-sconce',
        lines: [
          '(He draws a line under the list.) Two hundred and eleven letters that nobody needed. And one guest.',
          'Now I may put out the lights. (He looks up.) But one does not put out the lights while a guest is there.',
          'This stood by the door, for anybody who had not been asked yet. You will find that there are always two.',
        ],
      },
    },
  ],
  prize: { coins: 14_000, xp: 20_000, rod: 'shall-we-rod' },
};

/** Under each statue's feet a line is cut, to be read only while nobody stands on it. */
const UNDER_THEM: readonly string[] = [
  '"They all said how good it was of me to stand. I had only not been offered a chair."',
  '"She laughed at everything that I said. I have thought about what I said ever since."',
  '"I held his glass for him. He was going to be right back."',
  '"I knew every step. Nobody asked. I should do it again, only for the steps."',
  '"We did not speak all evening. It was the best talk that I ever had."',
  '"I told a hedge about it, in the end. It moved over."',
  '"I came by the wrong door, and saw the garden first. I never got as far as the ball."',
  '"One of them was unhappy, and hid it well. I stood in front of her until it was over."',
  '"From here you hear every word in the gallery. I shall not repeat a single one."',
  '"It rained roses, for a moment. You had to look up just then. I looked up."',
];

/** The secret: ten plinths and six who stand on them. What somebody hides under their feet is for whoever does not stare. */
const NOBODY_STOOD_HERE: Quest = {
  id: SECRET,
  name: 'Nobody Stood Here',
  kind: 'riddle',
  giver: 'linnet-shears',
  needs: { level: 60 },
  starts: {
    ...onGracefall(24, 30.6),
    reach: 1.9,
    use: 'Read the gravel',
    sight: { kind: 'lights', ...onGracefall(24, 31.4), y: LAWN + 0.3 },
  },
  ask: [
    'Somebody in narrow shoes has stood in the gravel for a long time. Beside it is written, with a stick:',
    '"It is not polite to look at our feet. But nobody could mind if you read what is there when we are out."',
  ],
  steps: [
    {
      goal: 'Read what is under seven of the Listeners',
      hidden: true,
      waiting:
        'They only go when nobody sees them go. So do not wait. Come back, and somebody else will be out.',
      hints: [
        'There are ten low plinths and six statues. Four plinths are always empty.',
        'Walk on. A statue goes to another plinth only while nobody is near it.',
        'The gardens have six plinths, the terrace two, the Carriage Steps one, and one stands by the Rose Court wall.',
      ],
      task: {
        by: 'find',
        label: 'Read what is cut there',
        reach: 2.2,
        bare: true,
        enough: 7,
        spots: LISTENERS.plinths.map(({ id, x, y, z }, i) => ({
          id,
          x,
          z,
          y,
          tells: [UNDER_THEM[i] ?? ''],
        })),
        reads: [
          'That makes seven. You have the feeling that a great many people have just stopped talking about you, kindly.',
        ],
      },
    },
    {
      goal: 'Let them listen to you',
      hidden: true,
      waiting:
        'You have read all that? Then it is your turn. One need not say anything. They are very good at that.',
      hints: [
        'They like to look at the long water in the middle of the gardens.',
        'At night, from 20:00 until 5:00, where the walk crosses between the two halves of it.',
        'Stand between the long pools, before the dome, and keep still.',
      ],
      task: {
        by: 'still',
        ...onGracefall(-6, 18),
        reach: 2.6,
        seconds: 15,
        time: ['night'],
        reads: [
          'You say nothing, and it is the right thing. In the water stands the dome, whole, with every star in its place.',
          'When you turn round there are six plinths empty that you know of. On your shoulder lies a wreath of ivy.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000 },
};

/** Somebody is in all of the pictures who was not asked, and has nobody's face. */
const ONE_TOO_MANY: Quest = {
  id: FACE,
  name: 'One Too Many',
  kind: 'riddle',
  giver: 'isolde-varnish',
  needs: { level: 96 },
  soon: 'Count them for me some day. Not today. You still look at the frames.',
  ask: [
    'I have forty-one portraits, and today I counted forty-two faces. Each time it is another that has two.',
    'It is always a very good likeness of whoever stands beside it. Would you find me the one too many?',
  ],
  no: 'Then I shall go on counting. It is quite soothing, if one does not mind the answer.',
  steps: [
    {
      goal: 'Follow the face that is there twice',
      hidden: true,
      waiting: 'It goes where things are doubled anyway. I should, if I had no face of my own.',
      hints: [
        'First it is in a mirror, then in the still water, and then where two and two stand and look at each other.',
        'The blind mirrors on the north wall of the gallery. The end of the west water. The fountain in the Rose Court.',
        'Take them in that order: gallery, west water, roses.',
      ],
      task: {
        by: 'find',
        label: 'Look twice',
        reach: 2.2,
        inOrder: true,
        spots: [
          {
            id: 'twice-1',
            ...onGracefall(-70, -50.6),
            y: TERRACE,
            tells: [
              'You are in the glass, and a little behind you, you are in it again. That one blinks first.',
            ],
          },
          {
            id: 'twice-2',
            ...onGracefall(-20, 42.4),
            y: LAWN,
            tells: [
              'Two of you look up out of the water. The dark one has your hat on the wrong way round.',
            ],
          },
          {
            id: 'twice-3',
            ...onGracefall(36.4, -41.6),
            y: TERRACE,
            tells: [
              'Nobody is in the fountain. Then somebody is, a little late, and out of breath.',
            ],
          },
        ],
        reads: [
          'It has hair like yours and a coat like yours. It is only not quite sure of the hands. It hides them.',
          '"I was never asked," it says, with your voice. "I thought, if I look like everybody, I may be somebody."',
        ],
      },
    },
    {
      goal: 'Show it one in disguise: catch a Dance Card',
      waiting: 'It wants to be somebody? Show it something that has a whole evening written on it.',
      hints: [
        'It swims in the still pools of Gracefall, on the ballroom floor, and in the maze.',
        'It is not rare. Look for the small shadows.',
        'Any time, in any weather. Cast in the long water.',
      ],
      task: { by: 'catch', count: 1, fish: 'dance-card' },
    },
    {
      goal: 'Go back to Isolde Varnish',
      task: {
        by: 'talk',
        person: 'isolde-varnish',
        lines: [
          'So there you are. Sit. No, as yourself. (It takes a while. She paints with her tongue between her teeth.)',
          'There. That is nobody else at all. (On the canvas swims a small dark fish, extremely pleased.)',
          'It will want to go with you. It still pretends now and then. Do not fall for it. It likes that best.',
        ],
      },
    },
  ],
  prize: { coins: 11_000, xp: 16_000, rod: 'pretender-rod' },
};

export const GRACEFALL_QUESTS: readonly Quest[] = [REGRETS_ONLY, NOBODY_STOOD_HERE, ONE_TOO_MANY];

export const GRACEFALL_RODS: readonly Rod[] = [
  // Every one of them has a number.
  {
    id: 'cornerstone-rod',
    name: 'The Cornerstone',
    description:
      'A brick, on a rod made of bricks. It is slow to start, and there is no arguing with it.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 460_000,
    level: 84,
    stats: { lure: 66, luck: 214, control: 38, calm: 34, strength: 62_000 },
    gives: {
      heavier: 1.1,
      brick: { wide: 1.45, slow: 0.62 },
      moments: [{ kind: 'slam', holds: 4, rests: 3, seconds: 2.4, stops: 1, of: 'brick' }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8c8b0, 0xa86a4c], rate: 2, burst: 14 },
  },
  // It likes it best if one does not fall for it.
  {
    id: 'pretender-rod',
    name: 'The Pretender',
    description: 'A dark fish lives on it that would like to be the other one. Do not fall for it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 620_000,
    level: 96,
    stats: { lure: 80, luck: 246, control: 31, calm: 32, strength: 52_000 },
    gives: {
      heavier: 1.2,
      moments: [{ kind: 'decoy', holds: 1.4, strays: 0.36, fools: 1.1, seconds: 1.4, costs: 0.7 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xb8b0d8, 0x3c3858], rate: 2, burst: 14 },
  },
  // There are always two.
  {
    id: 'shall-we-rod',
    name: 'Shall We',
    description: 'Two shadows come up, and wait to be asked. It is for you to say which.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 760_000,
    level: 108,
    stats: { lure: 74, luck: 232, control: 33, calm: 34, strength: 66_000 },
    gives: { asks: 5 },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe0c8, 0xd88ca0], rate: 2, burst: 16 },
  },
  // It was left among the umbrellas, by somebody who meant to come back for it.
  {
    id: 'fine-point-rod',
    name: 'A Fine Point',
    description:
      'Left with the coats, and never called for. It has only one thing to say, three times.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 1_900_000,
    level: 118,
    stats: { lure: 88, luck: 285, control: 33, calm: 33, strength: 120_000 },
    gives: {
      heavier: 1.6,
      second: 0.1,
      moments: [{ kind: 'stabs', holds: 2.6, count: 3, apart: 0.3, seconds: 0.72, stops: 1.2 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xe8f0ff, 0xf2c860], rate: 4, burst: 16 },
  },
];

export const GRACEFALL_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-sixtieth-carriage',
    island: 'gracefall',
    name: 'The sixtieth carriage',
    hint: 'The roses have had fifty-nine. One wheel still stands.',
    label: 'Look into the carriage',
    ...onGracefall(-20.6, 54.4),
    y: SHORE,
    reach: 1.9,
    lines: [
      'Of a carriage there is a wheel, a step, and a lamp with a snail in it. The step has been scrubbed, and lately.',
      'On the seat lies a rug, folded, for whoever goes home last. It is warm. It has been held up to a stove.',
    ],
    prize: { coins: 1_800, xp: 2_400 },
  },
  {
    id: 'the-kitchen-mouse',
    island: 'gracefall',
    name: 'A very small ball',
    hint: 'In the great gallery there was a second party, on the floor.',
    label: 'Kneel down and look',
    ...onGracefall(-47.4, -46),
    y: TERRACE,
    reach: 1.9,
    lines: [
      'Behind the foot of a pillar stand thimbles in a ring, and in the middle a button on a thread: a chandelier.',
      'Crumbs, for the supper. Somebody has written a card, with a whisker by the look of it. "Everybody."',
    ],
    prize: { coins: 1_900, xp: 2_500, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'the-roots-gift',
    island: 'gracefall',
    name: 'What the tree brought',
    hint: 'The tree was not asked. It did bring something.',
    label: 'Look between the roots',
    ...onGracefall(18.6, -24.6),
    y: TERRACE,
    reach: 1.9,
    lines: [
      'A root has grown round something, as a hand does. It is a parcel, in leaves of every year since the ninth.',
      'Inside lies an acorn with a ribbon on it. The tag says: "Sorry about the floor."',
    ],
    prize: { coins: 2_000, xp: 2_600 },
  },
];
