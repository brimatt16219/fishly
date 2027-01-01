import { inRoom } from '../insides/index.ts';
import { CUPBOARD, CUPBOARD_FOUND, HOLLOW } from '../insides/nodawayInsides.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { HUSH_AT, TOLL_AT } from './lateAt.ts';
import { BED, COUNT, DRIFTING, LEVEL, onNodaway, ROCK_DOOR, SHOP } from './nodaway/at.ts';
import { TOLL_FACE } from './tollRock.ts';

/**
 * The people of Nodaway and what they want (task 5.144). A rock lay down here to sleep, a long time
 * ago, and the island has been dreaming along with it ever since. Everybody likes it as it is. Now
 * its blanket has come off, and somebody has to put it back without waking it.
 */
const { lawn: LAWN, brink: BRINK, nod: NOD, crater: CRATER } = LEVEL;

const by = (x: number, z: number, person: Omit<Townsperson, 'area' | 'x' | 'z'>): Townsperson => ({
  ...person,
  area: 'late-isles',
  ...onNodaway(x, z),
});

/** A spot before the stall of Forty Winks, as one who stands at it sees it: so far to the right, and so far out. */
const atShop = (right: number, out: number): { x: number; z: number } => {
  const angle = (SHOP.turn * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return { x: SHOP.x + right * cos + out * sin, z: SHOP.z - right * sin + out * cos };
};
const shopSpot = (right: number, out: number) => {
  const { x, z } = atShop(right, out);
  return onNodaway(x, z);
};

export const NODAWAY_TALE = 'do-not-wake-it';
const TALE = NODAWAY_TALE;
const behind = atShop(0, -1.1);

export const NODAWAY_FOLK: readonly Townsperson[] = [
  by(4.6, 53.4, {
    id: 'barnaby-nodd',
    name: 'Barnaby Nodd',
    role: 'Keeps it quiet',
    y: LAWN,
    turn: 10,
    reach: 2.3,
    greeting: 'Softly. It is asleep.',
    lines: [
      'It came down one night, very slowly, and lay down in the meadow. We put a rug under one side.',
      'Nobody here weighs what they ought to. We tie down the houses. The cat ties itself.',
      'I am the night watchman. I am also the day watchman. It is much the same job here.',
      'I have a bell, for emergencies. I have taken the clapper out. It was ever so loud.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'It snored! Last night! Once!',
        line: 'You may walk about in your shoes now. It knows your step. It hums a little when you land.',
      },
      {
        when: { doing: TALE },
        line: 'No hurry. Hurrying is the one thing that might do it.',
      },
      {
        when: { time: ['day'] },
        line: 'You can see stars by day here, where there is shade enough. They have nowhere else to be.',
      },
    ],
  }),
  by(behind.x, behind.z, {
    id: 'ottoline-quilt',
    name: 'Ottoline Quilt',
    role: 'Blankets, hats and rods',
    y: LAWN,
    turn: SHOP.turn,
    reach: 2.9,
    greeting: 'Feel that. No, feel it.',
    lines: [
      'Everything is stuffed with cloud. It is free, but one has to reach.',
      'That rod is not broken. It hangs the way it hangs. I sold it twice. It came back up.',
      'The bright one does a little of everything. I told it to choose. It cried seven colours.',
      'I sew with a double thread. Single does not hold here. Things wander off.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'How is my seam?',
        line: 'It has turned over on it twice, and not one stitch has gone. I told everybody.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain. Some of it gets here. The rest stays up there and thinks about it.',
      },
    ],
  }),
  by(COUNT.x + 5.4, COUNT.z + 7.6, {
    id: 'ambrose-tally',
    name: 'Ambrose Tally',
    role: 'Counts sheep',
    y: LAWN,
    turn: 190,
    reach: 2.3,
    greeting: 'Thirty-nine. Forty. Hello.',
    lines: [
      'They go over, and I count. Nobody has ever heard how it ends. I drop off at about forty.',
      'Number twelve does not jump. She goes round. I count her twice, for the trouble.',
      'There are six doors here with nothing behind them. Nobody comes out of the one they went in by.',
      'Every night they lead somewhere else. I went through five in a row once. Then I sat down. Pity.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'Shh. Thirty-eight.',
        line: 'The sheep glow a little at night. It helps. It does not help enough.',
      },
      {
        when: { done: TALE },
        greet: 'Forty. Forty-ONE.',
        line: 'I got to forty-one last night. It is so quiet since you tucked it in. Then I dropped off.',
      },
    ],
  }),
  by(16.4, 6.4, {
    id: 'fenella-updraft',
    name: 'Fenella Updraft',
    role: 'Jumps first',
    y: BRINK,
    turn: 210,
    reach: 2.3,
    greeting: 'Bend your knees. Now do not.',
    lines: [
      'One leap to the first stone, one to the next. You are up there so long that you can have a think.',
      'Nobody has ever fallen in. One comes down where one meant to. It is that sort of place.',
      'From the middle stone you can go two ways. Up is the view. Along is the Far Rim.',
      'Look down half-way. Those are stars. The ones that swim are fish.',
    ],
    says: [
      {
        when: { doing: TALE },
        line: 'Something striped blew past here at breakfast. It is caught on the stones. All of them.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'Wind does nothing. I asked it to.',
      },
    ],
  }),
];

/** At Ottoline Quilt's stall: her scales before it, the slates of rods on one side, and the glass on the other. */
export const NODAWAY_COUNTER = shopSpot(0, 2.3);
export const NODAWAY_STAND = shopSpot(4.2, 1.2);
export const NODAWAY_MIRROR = shopSpot(-4, 1.2);
/** In the Hollow, in the cradle of crystal that looks over the water. */
export const HOLLOW_STAND = inRoom(HOLLOW, 11, 2.6);

const onStone = (i: number, dx: number, dz: number) => {
  const { x = 0, z = 0, y = 0 } = DRIFTING[i - 1] ?? {};
  return { ...onNodaway(x + dx, z + dz), y };
};
const earAt = onNodaway(ROCK_DOOR.x + 3.4, ROCK_DOOR.z + 1.2);

/** The tale: a blanket, four stones, and somebody very large who should sleep on. */
const DO_NOT_WAKE_IT: Quest = {
  id: TALE,
  name: 'Do Not Wake It',
  kind: 'chain',
  giver: 'barnaby-nodd',
  needs: { level: 205 },
  soon: 'There is something you could do for it. But one has to have a quiet hand for that. Some levels yet.',
  ask: [
    'It hums in its sleep, the rock. Always has. Since Tuesday it hums a little higher, and it shivers.',
    'I think it is cold. Would you go and listen? With an ear, not with a hand. And take your time.',
  ],
  replies: [
    {
      say: 'What happens if it wakes?',
      answer: 'Then it gets up, I suppose, and goes home. And we are all ordinary again. Imagine.',
    },
    {
      say: 'Is it dangerous?',
      answer: 'It is the nicest thing that ever fell on us.',
    },
  ],
  no: 'Quite right. Sleep on it. We all do.',
  steps: [
    {
      goal: 'Put your ear to the rock',
      waiting:
        'Across the meadow to the crater, and over the stones to its door. On tiptoe, if you can.',
      hints: [
        'It is the largest thing on the island. One can hardly miss it.',
        'The rock lies in its crater in the north-west, and a causeway leads to a door in it.',
        'At the end of the causeway, just before the door.',
      ],
      task: {
        by: 'find',
        label: 'Listen',
        reach: 2,
        spots: [{ id: 'ear-to-the-rock', ...earAt, y: CRATER }],
        reads: [
          'It is warm. Very far in something hums, three notes, and stops, and hums them again.',
          'Between the notes there is a small cold draught, and the sound of somebody feeling for a blanket.',
        ],
      },
    },
    {
      goal: 'Find out what it needs to sleep well',
      waiting:
        'Ask those who know about it: how to be quiet, how to keep a light low, and what it had for supper.',
      hints: [
        'Three old places lie on this island, and each of them knows one thing about sleep.',
        'Quiet is to be learnt by Hush, a low light by the Moon Basin, and the Toll Rock knows about supper.',
        'Keep still inside the ring of Hush, talk to Merrin Halfpenny, and stand before the mouth of the Toll Rock.',
      ],
      task: {
        by: 'gather',
        parts: [
          {
            id: 'quiet',
            goal: 'Keep still by Hush',
            task: {
              by: 'still',
              ...HUSH_AT,
              reach: 20,
              seconds: 12,
              reads: [
                'Nothing. Then more of it. You could carry some of this away, if you were careful.',
              ],
            },
          },
          {
            id: 'light',
            goal: 'Ask Merrin Halfpenny about a low light',
            task: {
              by: 'talk',
              person: 'merrin',
              lines: [
                'For somebody who sleeps? Never the whole moon. A rind, and not too near the face.',
                'It has one of its own in there, you know. Deep in. It only burns low when it is warm.',
              ],
            },
          },
          {
            id: 'supper',
            goal: 'Ask the Toll Rock what it had',
            task: {
              by: 'visit',
              ...onNodawayFrom(TOLL_AT, TOLL_FACE.mouth),
              reach: 3.4,
              reads: [
                '"MY COUSIN," says the rock. "HE ATE WELL. IT IS NOT THAT. HE KICKS. HE HAS ALWAYS KICKED."',
                '"LOOK FOR HIS BLANKET. IT WILL HAVE GONE UP. EVERYTHING OF HIS GOES UP."',
              ],
            },
          },
        ],
      },
    },
    {
      goal: 'Fetch the blanket off the drifting stones',
      waiting:
        'It kicks! Well, so do I. Then the blanket is up there. Fenella says it hangs on the stones.',
      hints: [
        'It has gone up, as everything does here, and been caught on the way.',
        'Four pieces, on four of the stones over the Bay of Stars. One leaps there from the Brink.',
        'From the Brink to the first stone, to the second, up to the third and the fourth. Each holds a piece.',
      ],
      task: {
        by: 'find',
        label: 'Take the piece',
        model: 'nod-patch',
        reach: 2,
        spots: [
          { id: 'patch-first', ...onStone(1, -1.2, 1.6) },
          { id: 'patch-second', ...onStone(2, 1.8, 2) },
          { id: 'patch-third', ...onStone(3, -1.6, -1) },
          { id: 'patch-fourth', ...onStone(4, 1.4, -2.6) },
        ],
        reads: [
          'Four pieces of one blanket, each as large as a sail, and soft. They would like to go on up.',
          'One corner has a name sewn in. It is too long to read, and the last letter is a small star.',
        ],
      },
    },
    {
      goal: 'Have Ottoline Quilt sew it up',
      waiting: 'Four pieces. That is for Ottoline. I only sew when nobody is looking.',
      hints: [
        'Somebody here sews with a double thread.',
        'She has the stall on the square of Forty Winks.',
        'Ottoline Quilt.',
      ],
      task: {
        by: 'talk',
        person: 'ottoline-quilt',
        lines: [
          'Who made THIS? Look at the hem! That is not a hem, that is a promise. (She is already sewing.)',
          'There. And out of what was over I made somebody. (It is a doll. It has one button too many.)',
          'She goes with the rod that I did the long seams with. Come for it when he sleeps. Go on. Softly.',
        ],
      },
    },
    {
      goal: 'Tuck it in, in the Hollow',
      waiting:
        'Through the door and in to the water. Do not say anything. Not even "there, there".',
      hints: [
        'What sleeps is not the outside of it.',
        'The Hollow lies within the rock. The door is at the end of the causeway.',
        'On the near side of the water, under the great light.',
      ],
      task: {
        by: 'find',
        label: 'Tuck it in',
        reach: 2.2,
        spots: [{ id: 'tucked-in', ...inRoom(HOLLOW, 0.6, 7.2), y: 1 }],
        reads: [
          'You let go of the blanket, and it goes up by itself and settles round the light, and the corners fold in.',
          'The humming drops by a note. Everything in here breathes out. So do you.',
        ],
      },
    },
    {
      goal: 'Catch fish in the Hollow without a sound',
      waiting: 'And? Does it sleep? Stay with it for a little, and do something quiet.',
      hints: [
        'Somebody should sit with it until it is quite off. One may fish meanwhile.',
        'In the water of the Hollow, within the rock.',
        'Three of any kind, and each landed clean: a fight without one slip is a quiet one.',
      ],
      task: { by: 'catch', count: 3, area: 'late-isles', habitat: 'heart-water', clean: true },
    },
    {
      goal: 'Tell Barnaby Nodd that it sleeps',
      waiting: 'Well?',
      hints: [
        'He has been standing on one leg since you left.',
        'On the square of Forty Winks.',
        'Barnaby Nodd.',
      ],
      task: {
        by: 'talk',
        person: 'barnaby-nodd',
        lines: [
          'I heard it. I mean I did not hear it. I have not not-heard it so well in years.',
          'This is from Ottoline. It comes apart, and she says that it is supposed to. The doll will show you.',
          'And this is mine. The nightcap. I have another. One does not look after a sleeper in a bare head.',
        ],
      },
    },
  ],
  prize: { coins: 14_000, xp: 21_000, rod: 'loose-ends-rod' },
};

function onNodawayFrom(
  at: { x: number; z: number },
  { x, z }: { x: number; z: number },
): { x: number; z: number } {
  return { x: at.x + x, z: at.z + z };
}

export const NODAWAY_QUESTS: readonly Quest[] = [DO_NOT_WAKE_IT];

export const NODAWAY_RODS: readonly Rod[] = [
  // What Ottoline had over, and the doll that came of it.
  {
    id: 'loose-ends-rod',
    name: 'Loose Ends',
    description:
      'It bursts, and you sew it up. Out of every third seam comes a doll. She means well.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 3_600_000,
    level: 205,
    stats: { lure: 82, luck: 300, control: 32, calm: 34, strength: 320_000 },
    gives: {
      heavier: 1.15,
      moments: [
        {
          kind: 'seams',
          every: 4.2,
          stays: 3.2,
          stitches: 4,
          apart: 0.045,
          count: 3,
          seconds: 1.2,
          stops: 1.1,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xf2a6c4, 0x8fdcf0], rate: 2, burst: 14 },
  },
  // It is not broken. It hangs the way it hangs.
  {
    id: 'this-way-up-rod',
    name: 'This Way Up',
    description:
      'Now and then it all turns over: the sea, the fish, your hat. Hold on. It comes down again.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 2_900_000,
    level: 208,
    stats: { lure: 84, luck: 272, control: 31, calm: 32, strength: 300_000 },
    gives: {
      xp: 1.25,
      moments: [{ kind: 'upside', every: 5.5, lasts: 2.4, seconds: 2, stops: 1.2 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe49a, 0x9ad8c0], rate: 2, burst: 14 },
  },
  // It was told to choose.
  {
    id: 'some-of-each-rod',
    name: 'Some of Each',
    description:
      'Seven colours, and each is good for a little something. It could not choose, and did not.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 3_700_000,
    level: 215,
    stats: { lure: 86, luck: 286, control: 32, calm: 32, strength: 340_000 },
    // Seven small things, one for each colour.
    gives: {
      xp: 1.07,
      heavier: 1.07,
      hook: 1.1,
      second: 0.07,
      again: 0.07,
      relics: 1.1,
      moments: [{ kind: 'colours', holds: 1.1, seconds: 0.7, stops: 0.5 }],
    },
    effect: { kind: 'glint', colors: [0xff8fa0, 0xffe07a, 0x8fdcf0], rate: 3, burst: 16 },
  },
  // It lay in the middle of the rock, and everything in there leans a little towards it.
  {
    id: 'heavy-hint-rod',
    name: 'Heavy Hint',
    description:
      'Hold a fish for long enough, and a hole opens in the sea. The fish takes the hint.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 12_500_000,
    level: 230,
    stats: { lure: 88, luck: 340, control: 34, calm: 34, strength: 395_000 },
    gives: {
      heavier: 2.3,
      second: 0.25,
      again: 0.25,
      moments: [
        {
          kind: 'hole',
          holds: 2.8,
          lasts: 2.2,
          pulls: 0.22,
          seconds: 0.5,
          gulp: 1.8,
          stops: 1.2,
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffd877, 0x7a5cc4], rate: 4, burst: 16 },
  },
];

export const NODAWAY_HIDDEN: readonly HiddenPlace[] = [
  {
    id: CUPBOARD_FOUND,
    island: 'nodaway',
    name: 'Hung up to dry',
    hint: 'Six doors in one night, each through the next. No sitting.',
    label: 'Take one off the line',
    ...inRoom(CUPBOARD, -0.6, 0.5),
    y: 1,
    reach: 2,
    lines: [
      'Dreams, pegged out in a row, and still a little damp. On the line a label: "Take ONE. They shrink."',
      'You take the smallest. It wraps itself round your shoulders, and the stair on it goes up another step.',
    ],
    prize: { coins: 3_200, xp: 3_800 },
  },
  {
    id: 'under-the-great-pillow',
    island: 'nodaway',
    name: 'Made, and never slept in',
    hint: 'On the hill somebody makes a bed every morning.',
    label: 'Look under the pillow',
    ...onNodaway(BED.x + 3.4, BED.z + 1.2),
    y: NOD,
    reach: 2.1,
    lines: [
      'Under the pillow lies a tooth as large as a loaf, and a note: "Sorry. I had no change. Will bring a boat."',
      'There is no boat. There is a pair of very small oars, though, and they have been used.',
    ],
    prize: { coins: 2_800, xp: 3_400 },
  },
  {
    id: 'sheep-that-goes-round',
    island: 'nodaway',
    name: 'Counted twice',
    hint: 'Not every sheep sees why one should jump.',
    label: 'Look behind the wall',
    ...onNodaway(COUNT.x - 1, COUNT.z - 5.6),
    y: LAWN,
    reach: 2.1,
    lines: [
      'Round the end of the wall goes a very small path, trodden by one sheep for many years.',
      'Half-way along she has put down a tuft of wool to sit on. It is quite a good view of the others.',
    ],
    prize: { coins: 2_700, xp: 3_300 },
  },
  {
    id: 'the-highest-chair',
    island: 'nodaway',
    name: 'The best seat there is',
    hint: 'Somebody was up on the highest stone first. They said so.',
    label: 'Sit for a moment',
    ...onStone(4, -2.4, 1.2),
    reach: 2,
    lines: [
      'Scratched into the stone, where a hand would rest: "F. U., first up. Nobody here. Lovely."',
      'And under it, in other hands: "M. H., second." "A. T., fell asleep." "Honoria, with cake."',
    ],
    prize: { coins: 3_000, xp: 3_600, bait: { id: 'glow-grub', count: 15 } },
  },
];
