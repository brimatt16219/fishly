import { inRoom } from '../insides/index.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { LEVEL, onThunderhearth, SHOP } from './thunderhearth/at.ts';

/**
 * The people of Thunderhearth and what they want (task 5.142). The sky has been writing to Old Flint
 * for as long as anybody has counted, and every letter of it is glass. Phineas Strike has counted, and
 * thinks it is time that somebody wrote back. Nobody here raises their voice: that is seen to already.
 */
const {
  sand: SAND,
  ash: ASH,
  bench: BENCH,
  brow: BROW,
  rod: ROD,
  ridge: RIDGE,
  dune: DUNE,
} = LEVEL;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const by = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'ember-isles',
  ...onThunderhearth(x, z),
});

const TALE = 'answer-by-return';
const SECRET = 'the-one-who-comes-after';
const LUKEWARM = 'neither-hot-nor-cold';

export const THUNDERHEARTH_FOLK: readonly Townsperson[] = [
  by(-10.8, 56.2, {
    id: 'garnet-bellweather',
    name: 'Garnet Bellweather',
    role: 'Sells what will not burn',
    y: ASH,
    turn: 20,
    reach: 2.3,
    greeting: 'It only sounds like that.',
    lines: [
      'Tongs, by the half-hour. They hold any line over the lava, and they do not mind. I have asked them.',
      'Copper on the roof, stone on the floor, and nothing in between that I would miss. That is all there is to it.',
      'The red thing beside me is not a rod for indoors. It says so on it. I had that painted on twice.',
      'You get used to the noise in a week. After that you only notice when it is quiet, and then you run.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'There. Now it rains as well.',
        line: 'In a storm everybody else goes in. Here we put the washing out. It is dry before it is wet.',
      },
      {
        when: { time: ['night'] },
        line: 'I have never owned a lamp. I put a chair by the window that looks at the mountain.',
      },
    ],
  }),
  by(-20.8, 63.8, {
    id: 'phineas-strike',
    name: 'Phineas Strike',
    role: 'Counts them',
    y: ASH,
    turn: 150,
    reach: 2.3,
    greeting: 'Two hundred and... there. Three.',
    lines: [
      'I have counted since I was nine. My mother said, count until it stops, and then come in.',
      'It never strikes twice in the same place, they say. They have not sat here. It strikes nowhere else.',
      'It goes flash, and then you say "one stone, two stones". By the square it is hardly half a stone.',
      'Sit down. You do not have to say anything. It would only get interrupted.',
    ],
    says: [
      {
        when: { done: TALE },
        greet: 'One. I have begun again.',
        line: 'It strikes a little to the left now. Where you put it. I think it is reading.',
      },
      {
        when: { doing: TALE },
        line: 'No hurry. It has waited since before there was a bench here. It can wait while you find your boots.',
      },
    ],
  }),
  by(37.2, 33.4, {
    id: 'persis-tyne',
    name: 'Persis Tyne',
    role: 'Has the rafts',
    y: BENCH,
    turn: 250,
    reach: 2.3,
    greeting: 'In the middle. That is all.',
    lines: [
      'Pumice. It is a stone that has changed its mind about being heavy. Four of them, and none has ever gone down.',
      'The rail is new. Before that I had a sign that said "Do not lean". People leaned on the sign.',
      'At the bottom the fire meets the sea, and they have words. Every day the same words. You will hear.',
      'They come back up by themselves in the night. I have sat up to see how. I fell asleep. It is very warm.',
    ],
    says: [
      {
        when: { done: LUKEWARM },
        greet: 'In the middle! Look at you.',
        line: 'I tell everybody about you now. I say, there was one who stood in the middle, and look.',
      },
      {
        when: { time: ['night'] },
        line: 'You need no lantern on the river. It is the only river I know that one can read by.',
      },
    ],
  }),
  by(61.6, -66.2, {
    id: 'emmeline-rodd',
    name: 'Emmeline Rodd',
    role: 'Minds the great rod',
    y: ROD,
    turn: 230,
    reach: 2.3,
    greeting: 'Mind your hat. It likes pins.',
    lines: [
      'Wind her up at the wheel, and the next one comes here instead. They like to be asked.',
      'It goes down through the rock and out into the cove. Four minutes, and whatever is worth having comes to look.',
      'It wakes the lake as well. I do not know how it knows. They are related, I suppose, all that fire.',
      'Afterwards she has to cool. You may touch her then, if you want to know what "afterwards" means.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        line: 'On a day like this I hardly have to ask. I only have to stand clear.',
      },
      {
        when: { time: ['night'] },
        line: 'From here you see all of it at once at night. And then you see none of it for a bit. And then again.',
      },
    ],
  }),
];

/** At Garnet Bellweather's: her scales before the stall, a sheet of copper that one sees oneself in, and the red rod. */
export const THUNDERHEARTH_COUNTER = onThunderhearth(SHOP.x + 0.8, SHOP.z + 2.2);
export const THUNDERHEARTH_MIRROR = onThunderhearth(-16.8, 53.8);
export const THUNDERHEARTH_STAND = onThunderhearth(-9.6, 53.4);
/** In the Ringing Room, by the water. */
export const RINGING_STAND = inRoom('the-ringing-room', 3.6, 4.4);

/** The tale: somebody ought to write back. */
const ANSWER: Quest = {
  id: TALE,
  name: 'Answer by Return',
  kind: 'chain',
  giver: 'phineas-strike',
  needs: { level: 112 },
  soon: 'You would jump each time, still. Come back when you only blink. It takes some levels.',
  ask: [
    'I have it all in a book. Four hundred and six thousand of them, and every one of them on the same mountain.',
    'Nobody shouts at somebody for that long for nothing. I think it is waiting for an answer. Would you see to it?',
  ],
  replies: [
    {
      say: 'What does it want to know?',
      answer: 'That is the thing. Nobody has ever read one. They only say "Oh!", and go in.',
    },
    {
      say: 'Why have you not answered it?',
      answer: 'I am counting. If I get up, somebody will have to begin at one.',
    },
  ],
  no: 'As you like. It will write again. It is writing now.',
  steps: [
    {
      goal: 'Find three letters on the black beach',
      waiting:
        'Down where the arches are. It does not always hit the mountain. Now and then it spells one wrong.',
      hints: [
        'When lightning goes into sand it leaves a root of glass there. Nobody else writes like that.',
        'The black beach lies in the west, below the garden, where the arches stand in the surf.',
        'Three of them stick out of the sand, between the arches and the way.',
      ],
      task: {
        by: 'find',
        label: 'Pull it out',
        reach: 1.9,
        spots: [
          { id: 'letter-short', ...onThunderhearth(-86, 57), y: SAND },
          { id: 'letter-long', ...onThunderhearth(-74, 71), y: SAND },
          { id: 'letter-last', ...onThunderhearth(-61, 77), y: SAND },
        ],
        reads: [
          'A short one, hardly a hand long, thin as a twig and hollow. It is still a little warm.',
          'A long one, with a great many branches. Whoever wrote that was in a hurry and had a lot to say.',
          'This one breaks off in the middle. After that there is only sand. It has been waiting there ever since.',
        ],
      },
    },
    {
      goal: 'Ask Lettice Gaffer to read them',
      waiting: 'Glass? Then take them to somebody who speaks it.',
      hints: [
        'She has blown glass all her life, and most of it has talked back.',
        'Glasswrack lies in the east, beyond the gorge, beside the ringing trees.',
        'Lettice Gaffer, by the bowl of glass.',
      ],
      task: {
        by: 'talk',
        person: 'lettice',
        lines: [
          'Letters. (She holds one to her ear, and then to the light.) It is not a long letter, is it? None of them is.',
          'They all say the same. "Are you there?" And then a bang, so that one is sure to hear it.',
          'You cannot answer that in glass. It has only just sent you some. Go to Humphrey, he has leaves that keep.',
        ],
      },
    },
    {
      goal: 'Ask Humphrey Stook for a leaf that lasts',
      waiting:
        '"Are you there?" Four hundred thousand times. Oh dear. And I said "Oh!", and wrote down a number.',
      hints: [
        'Paper would be gone before it was read. There is a wood here that drops something better.',
        'Copperwood stands on its plateau in the north-east.',
        'Humphrey Stook, among the copper trees.',
      ],
      task: {
        by: 'talk',
        person: 'humphrey-stook',
        lines: [
          'A leaf to write on. A large one? For the sky. Yes, then a large one. (He goes along the tree and knocks.)',
          'This one let go by itself, in the autumn when I was ill. I have been keeping it for something.',
          'It takes ink, if the ink is hot enough. Fennimore burns the right sort. He calls it weeding.',
        ],
      },
    },
    {
      goal: 'Ask Fennimore Tilth for ink',
      waiting: 'Good. Copper. It will like that. It has always had a weakness for copper.',
      hints: [
        'Ink is soot and patience. Somebody here has beds full of both.',
        'Cinderbloom Beds lies in the west, inside its round wall, with terraces of fire below it.',
        'Fennimore Tilth, by the pool in the garden.',
      ],
      task: {
        by: 'talk',
        person: 'fennimore',
        lines: [
          'Ink? The black ones, when they have finished. Rub it with a drop from the pool. Do not breathe on it.',
          'What are you going to put? (You had not thought about that.) No. One does not, until one holds the pen.',
        ],
        replies: [
          {
            say: 'What would you write?',
            answer:
              '"The beds want rain, please, but not all at once." I have been meaning to say it for years.',
          },
          {
            say: '"Yes."',
            answer: 'Hm. It is short. But then nobody has ever told it that.',
          },
        ],
      },
    },
    {
      goal: 'Ask Crispin Scaldwell for a seal',
      waiting: 'Now it wants closing. One does not send an open letter up there. It is windy.',
      hints: [
        'Wax would run. It has to be something that has been hotter than whatever is coming.',
        'Slagwater Cut lies in the south-east, over the two bridges, where the ground creaks.',
        'Crispin Scaldwell, at the Cut.',
      ],
      task: {
        by: 'talk',
        person: 'crispin',
        lines: [
          'A seal of slag. That I can do. (It hisses.) Put your thumb in. No. Not your thumb. Use this.',
          'There. That will not come open for anybody who is not meant to open it. Or for anybody who is, mind you.',
        ],
      },
    },
    {
      goal: 'Ring what the mountain hums on the glass trees',
      waiting: 'It will want to know that there is post. Is there no bell? There must be a bell.',
      hints: [
        'Old Flint hums through the Organ, in the north: five notes, and after a while the same five again.',
        'Seven great trees ring along the way through the Glasswood, the lowest first. Count them from the south.',
        'The first, the third, the fifth, the fourth, and then the last. Not too slowly.',
      ],
      task: { by: 'act', act: 'tune', count: 1 },
    },
    {
      goal: 'Leave the answer on the Brow, where it strikes',
      waiting: 'I heard that! So did it. It stopped for a moment. I had to look at my own book.',
      hints: [
        'As high up as one can go, and in the open. It has never had trouble with the address.',
        'Four flights go up the flank of Old Flint, and it begins behind Emberwick.',
        'At the end of the way on the Brow, over the lake of lava.',
      ],
      task: {
        by: 'find',
        label: 'Lay down the answer',
        reach: 2,
        spots: [{ id: 'answer-on-the-brow', ...onThunderhearth(-27, -1.4), y: BROW }],
        reads: [
          'You put a stone on it. The purple up there turns once, slowly, like somebody looking for their glasses.',
          'Then it is there, quite close, and quite soft, and the leaf is gone. It leaves the stone where it was.',
        ],
      },
    },
    {
      goal: 'Go back to Phineas Strike',
      task: {
        by: 'talk',
        person: 'phineas-strike',
        lines: [
          'It has not struck for a whole minute. What did you write?',
          '(You tell him.) "Yes." (He shuts the book.) That is what I would have put. I am nearly sure.',
          'Then I shall not need this. A hair and a splinter. It goes off if you think of something else. Do not.',
        ],
      },
    },
  ],
  prize: { coins: 15_000, xp: 22_000, rod: 'touch-and-go-rod' },
};

/** The secret: after the light somebody else always comes, and is always late. */
const COMES_AFTER: Quest = {
  id: SECRET,
  name: 'The One Who Comes After',
  kind: 'riddle',
  giver: 'phineas-strike',
  needs: { level: 60 },
  starts: {
    ...onThunderhearth(-51.4, 73.6),
    reach: 1.9,
    use: 'Read the bench',
    sight: { kind: 'lights', ...onThunderhearth(-50, 72.4), y: ASH + 0.7 },
  },
  ask: [
    'Into the bench by the black beach somebody has scratched a line, and under it a second, rather farther down:',
    '"She is always there at once, and everybody says Oh. I come as fast as I can. Nobody ever waits for me."',
  ],
  steps: [
    {
      goal: 'Wait where he is hardly late at all',
      hidden: true,
      waiting: 'Who comes after the light, and is louder, and is never first?',
      hints: [
        'It is the thunder. The nearer to the stroke, the less he is behind.',
        'As near to the crater as anybody can stand.',
        'On the Brow of Old Flint, by the bench. Keep still there.',
      ],
      task: {
        by: 'still',
        ...onThunderhearth(-29.4, -3.4),
        reach: 3,
        seconds: 10,
        reads: [
          'The flash, and the bang on its heels, quite out of breath. You nod to it. It seems surprised.',
        ],
      },
    },
    {
      goal: 'Wait where one can say one stone',
      hidden: true,
      waiting: 'Farther off. He needs a little longer there, and he is always sorry about it.',
      hints: [
        'Go where the way from the crater is longer, and where he has something to say it through.',
        'He goes over the columns in the north, and each of them says it after him.',
        'At the foot of the Organ, before the great pipes. Keep still there.',
      ],
      task: {
        by: 'still',
        ...onThunderhearth(0, -87),
        reach: 3.4,
        seconds: 10,
        reads: [
          'The light. One stone. And then he comes, over all thirty pipes, one after another, like somebody on stairs.',
        ],
      },
    },
    {
      goal: 'Wait where he nearly gives up',
      hidden: true,
      waiting: 'And now where hardly anybody would still be listening.',
      hints: [
        'As far from the mountain as this island goes.',
        'On the shore of the Glasswood, in the east, there is a jetty of its own.',
        'By the landing of Glasswrack. Keep still there, for as long as it takes.',
      ],
      task: {
        by: 'still',
        ...onThunderhearth(97, 7),
        reach: 3.6,
        seconds: 16,
        reads: [
          'The light. One stone. Two stones. You could go now. You stay. And there he is, small, and quite worn out.',
          'He stops. Nobody ever was there still. Something grey and soft settles on your head, and grumbles, pleased.',
        ],
      },
    },
  ],
  prize: { coins: 9_000, xp: 12_000 },
};

/** The errand of the rafts: whoever wants to stay dry stands in the middle. */
const NEITHER: Quest = {
  id: LUKEWARM,
  name: 'Neither Hot Nor Cold',
  kind: 'errand',
  giver: 'persis-tyne',
  needs: { level: 98 },
  soon: 'You still stand on one leg when you think nobody looks. A few more levels, and then we shall talk.',
  ask: [
    'I am collecting middles. People here are all one thing or the other. Either it burns or it hisses.',
    'Would you bring me what they have to say about it? I should like to have it settled before the next shower.',
  ],
  no: 'You see? Neither yes nor quite no. That was almost a middle. Come back.',
  steps: [
    {
      goal: 'Ask Emmeline Rodd what lies in between',
      waiting: 'Begin at the top. She has the most to do with ends.',
      hints: [
        'She stands beside the tallest piece of copper on the island.',
        'On the headland of Copperwood, in the north-east, one more flight up.',
        'Emmeline Rodd, by the great rod.',
      ],
      task: {
        by: 'talk',
        person: 'emmeline-rodd',
        lines: [
          'Between two? That is when I have my tea. It is the best part. Nobody ever asks about that.',
          'Do not take my word for it. Wind her up, and stand there afterwards, when it has gone in and not yet come out.',
        ],
      },
    },
    {
      goal: 'Raise the great rod',
      waiting: 'Did she let you near the wheel? She does not let everybody.',
      hints: [
        'It lies down until somebody winds it up, and then it rests for a while.',
        'The wheel is on the tripod on the headland, over Struck Cove.',
        'If it still rests, wait there. Somebody has just been before you.',
      ],
      task: { by: 'act', act: 'raise', count: 1 },
    },
    {
      goal: 'Catch 2 Second Strikes in the charged cove',
      waiting: 'And what comes, when it is neither up there nor quite gone?',
      hints: [
        'They only come while the water under the rod is charged: four minutes, after a stroke.',
        'Cast into Struck Cove, below the headland, in the east.',
        'A storm or rain brings more of them, and so does a glow grub.',
      ],
      task: { by: 'catch', count: 2, fish: 'second-strike' },
    },
    {
      goal: 'Catch 3 Hearthlings in the lava',
      waiting: 'Good. And now the same thing from below.',
      hints: [
        'They live in the lava of Old Flint, and think that it is a mild day.',
        'Any rod that does not burn will do. For all the others, Garnet Bellweather hangs tongs on the hearth.',
        'From the banks of the lake in the middle of the island, or along the gorge.',
      ],
      task: { by: 'catch', count: 3, fish: 'hearthling' },
    },
    {
      goal: 'Ask Garnet Bellweather what is neither',
      waiting: 'And somebody who sells to both. That is the best kind of witness.',
      hints: [
        'She has an answer for everything that does not burn.',
        'In Emberwick, just above the landing, under a green roof.',
        'Garnet Bellweather, at her stall.',
      ],
      task: {
        by: 'talk',
        person: 'garnet-bellweather',
        lines: [
          'Neither hot nor cold? Tea, when I have had customers. (She thinks.) And the handles.',
          'On good tongs there is one spot where it neither burns you nor pinches. You hold it there. That is all.',
          'My aunt had a rod like that. It only listened to the middle. Give it to Persis, it will cheer her up.',
        ],
      },
    },
    {
      goal: 'Go back to Persis Tyne',
      task: {
        by: 'talk',
        person: 'persis-tyne',
        lines: [
          'Tea, and the handles. (She writes it down.) I had hoped for something larger. No. It is quite right.',
          'Keep the rod. I would only lean on it. Mind the middle, and it gets larger. That is the odd thing about it.',
        ],
      },
    },
  ],
  prize: { coins: 11_000, xp: 16_000, rod: 'happy-medium-rod' },
};

export const THUNDERHEARTH_QUESTS: readonly Quest[] = [ANSWER, COMES_AFTER, NEITHER];

export const THUNDERHEARTH_RODS: readonly Rod[] = [
  // It says so on it, twice.
  {
    id: 'stand-back-rod',
    name: 'Stand Back',
    description: 'Red, with a string at the end that one should not pull. One pulls it, though.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 430_000,
    level: 82,
    stats: { lure: 80, luck: 226, control: 30, calm: 31, strength: 36_000 },
    gives: {
      heavier: 1.12,
      moments: [{ kind: 'bombs', fuse: 1.1, rests: 1.5, reach: 0.12, seconds: 1.6, stops: 0.7 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffb040, 0xd8402c], rate: 2, burst: 16 },
  },
  // It gets larger, if one minds it.
  {
    id: 'happy-medium-rod',
    name: 'Happy Medium',
    description: 'It only listens to the middle. The middle, once it is minded, grows.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 660_000,
    level: 98,
    stats: { lure: 80, luck: 244, control: 34, calm: 33, strength: 60_000 },
    gives: {
      heavier: 1.2,
      moments: [{ kind: 'middle', from: 0.3, to: 0.92, grows: 5, seconds: 0.62 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe080, 0xf0b030], rate: 2, burst: 14 },
  },
  // For whoever does not think of something else.
  {
    id: 'touch-and-go-rod',
    name: 'Touch and Go',
    description:
      'A hair and a splinter. The bar is hardly there, and the fish kicks. Do not think of tea.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 980_000,
    level: 112,
    stats: { lure: 90, luck: 290, control: -12, calm: 8, strength: 110_000 },
    coat: { id: 'struckglass', chance: 0.07 },
    gives: {
      heavier: 1.45,
      second: 0.1,
      moments: [{ kind: 'kicks', every: 3.2, darts: 0.42, stays: 0.8, far: 0.2, seconds: 1.7 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0x9cf0d8, 0xff9cc0], rate: 3, burst: 16 },
  },
  // They say that it never does.
  {
    id: 'twice-in-one-place-rod',
    name: 'Twice in One Place',
    description:
      'They say that it never does. This one strikes where the fish is, and then there again.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 3_000_000,
    level: 136,
    stats: { lure: 90, luck: 326, control: 33, calm: 34, strength: 175_000 },
    gives: {
      heavier: 1.9,
      second: 0.08,
      moments: [{ kind: 'strikes', holds: 1.5, count: 4, slips: 0.7, seconds: 0.37, stops: 0.9 }],
      wakes: {
        weather: 'storm',
        gives: {
          stats: { luck: 40 },
          heavier: 1.1,
          second: 0.1,
          moments: [{ kind: 'strikes', holds: 1, count: 4, slips: 0.7, seconds: 0.24, stops: 0.9 }],
        },
      },
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xc8b0ff, 0x7c50d0], rate: 4, burst: 16 },
  },
];

export const THUNDERHEARTH_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-dry-line',
    island: 'thunderhearth',
    name: 'Both sides at once',
    hint: 'Washing hangs where the ground does the ironing.',
    label: 'Feel the washing',
    ...onThunderhearth(-37.6, 72.8),
    y: ASH,
    reach: 1.9,
    lines: [
      'Behind the last house a line of copper wire, and on it six socks, dry, warm, and pressed flat from below.',
      'A slate says: "Wet side, Tuesday. Hot side, always. Do NOT hang out Garnet\'s good tablecloth again."',
    ],
    prize: { coins: 2_000, xp: 2_600 },
  },
  {
    id: 'the-first-page',
    island: 'thunderhearth',
    name: 'Page one',
    hint: 'He began to count where one can see it best, and was nine.',
    label: 'Lift the stone',
    ...onThunderhearth(-52, -4.6),
    y: RIDGE,
    reach: 1.9,
    lines: [
      'Under a flat stone a school book, brown at the edges: "1. 2. 3. It is VERY loud. 4. I am to come in. 5."',
      'It goes on like that to nine hundred and twelve, and then, smaller: "It has not stopped. I do not mind."',
    ],
    prize: { coins: 2_100, xp: 2_700, bait: { id: 'glow-grub', count: 15 } },
  },
  {
    id: 'the-glass-nest',
    island: 'thunderhearth',
    name: 'A room with a view',
    hint: 'Up on the dune of glass somebody minds the noise.',
    label: 'Look into the nest',
    ...onThunderhearth(65.6, -22.6),
    y: DUNE,
    reach: 1.9,
    lines: [
      'Between two blades of glass a nest of copper wire. In it three eggs, and round each a small muffler.',
      'The mother is out. She has left the storm on for them, low, and turned towards the wall.',
    ],
    prize: { coins: 2_200, xp: 2_800 },
  },
];
