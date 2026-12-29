import { inRoom } from './insides/index.ts';
import { LIE_DOWN_AT, LIE_DOWN_BEDS, LIE_DOWN_LIST, LIE_DOWN_STOVE } from './insides/lieDown.ts';
import { at } from './maps/quayPlaces.ts';
import { DECK, LAWN } from './maps/rows.ts';
import type { ShelterRules } from './shelterTypes.ts';
import type { Quest, Title, Townsperson } from './types.ts';

/**
 * The Lie-Down of Lanternquay (task 5.52). Whoever helps in a hunt is followed home by
 * something small that was in it, and is tired; it lies down in the shed of Clementine Doss
 * and says one thing. It is read from the hunts a player has had a part in, so those from
 * before there was a shed count, and nothing of it is saved.
 *
 * Beside it stand the two other favours of that task: something small that is walked home
 * and must not get wet, and somebody who only came for the evening.
 */

const { x: SHED_X, z: SHED_Z } = LIE_DOWN_AT;
/** Before the door. */
const STEP = { x: SHED_X, z: SHED_Z + 2.9 } as const;

export const SHELTER: ShelterRules = {
  room: 'lie-down',
  name: 'The Lie-Down',
  where: 'the shed in the west wood of Lanternquay',
  door: [STEP.x, STEP.z],
  beds: LIE_DOWN_BEDS,
  reach: 1.5,
  list: { ...LIE_DOWN_LIST, reach: 1.4 },
  // The easiest hunt first, so that the beds by the door fill first.
  lodgers: [
    {
      hunt: 'long-lantern',
      name: 'The hindmost of nine lamp eels',
      line: 'We swam in a row, and each held the tail in front. I let go to scratch. That was in March.',
      label: 'For somebody who lost their place.',
    },
    {
      hunt: 'old-douse',
      name: 'A puffin with a book',
      line: 'I have been reading one sentence for a year. Whenever I get to the verb, he comes and puts out the light.',
      label: 'For somebody who would like the lamp left on.',
    },
    {
      hunt: 'odd-guest',
      name: 'A small octopus',
      line: 'I was a hat. Then I was a table. Today I should like to be nothing at all, if nobody needs one.',
      label: 'For anybody. Or anything. We shall see.',
    },
    {
      hunt: 'hum-below',
      name: 'A porpoise',
      line: 'It hums one note, and somebody has to hold the other. Nine years. Would you take it for a moment?',
      label: 'For somebody with a dry throat.',
    },
    {
      hunt: 'stairgoer',
      name: 'A water snail',
      line: 'It goes up every step, and I was on the bottom one. I have nearly caught up. Which floor is this?',
      label: 'Ground floor. Please do not move this bed.',
    },
    {
      hunt: 'yawnshell',
      name: 'An otter',
      line: 'It yawned, and so I yawned. And it saw me, and yawned. You do not know what it is to be polite.',
      label: 'Do not yawn near this one.',
    },
    {
      hunt: 'bailiff',
      name: 'A clam with a label on',
      line: 'I have been taken into account. There is a number on me. I open when I have been paid for.',
      label: 'Reserved. See label.',
    },
    {
      hunt: 'nobodys-ship',
      name: 'A pelican',
      line: 'I had a cabin to myself, with a view. It turns out to have been a tooth. They might have said.',
      label: 'For somebody used to a cabin.',
    },
    {
      hunt: 'ash-flight',
      name: 'A ray, half of it stone',
      line: 'The left side is asleep already. It has been since the mountain. I am only waiting for the right.',
      label: 'Mind your toes. It is heavy on one side.',
    },
    {
      hunt: 'house-that-left',
      name: 'A crab on a doormat',
      line: 'I held on to the mat when the house left. A house is mostly the mat. Wipe your feet, please.',
      label: 'Bring your own mat.',
    },
    {
      hunt: 'the-quarrel',
      name: 'A sea horse with a stiff neck',
      line: 'They both asked me who was right. I nodded to one and then to the other. For eleven days.',
      label: 'No questions, please.',
    },
    {
      hunt: 'slowburn',
      name: 'A lobster',
      line: 'I am not red because I am cooked. I am red because everybody ASKS whether I am cooked.',
      label: 'For somebody warm. Keep the blanket off.',
    },
    {
      hunt: 'long-drink',
      name: 'A turtle',
      line: 'It drank the river that I was in. I found another, and it drank that. Is there anything in this bucket?',
      label: 'The bucket stays FULL.',
    },
    {
      hunt: 'walking-light',
      name: 'A seal pup',
      line: 'I followed the light because I thought that it knew the way. It thought that I did. We went rather far.',
      label: 'For somebody small. Two pillows.',
    },
    {
      hunt: 'bergback',
      name: 'A walrus',
      line: 'I sat down on some ice for a minute. It had a back. One does not like to get up first.',
      label: 'We have put two crates together.',
    },
    {
      hunt: 'stray-point',
      name: 'A star of the sea with four arms',
      line: 'There used to be five. It has gone to be a star by itself. It writes. It cannot write very well.',
      label: 'Round pillow. Do not count aloud.',
    },
    {
      hunt: 'one-outside',
      name: 'A nautilus',
      line: 'I know nobody here. I knew nobody there, either. But there I knew them for much longer.',
      label: 'For somebody from before beds.',
    },
    {
      hunt: 'empty-robes',
      name: 'A penguin',
      line: 'I saw people standing one behind the other, so I stood behind them. There was nobody in the clothes.',
      label: 'This is NOT a queue.',
    },
    {
      hunt: 'small-tug',
      name: 'A squid, holding on',
      line: 'I have got hold of it. I do not know what it is. If I open my arms to look, I shall have let go.',
      label: 'For somebody with their hands full.',
    },
    {
      hunt: 'sinker-taker',
      name: 'A fish that is mostly chin',
      line: 'Down there I was handsome. It is the air. It lets everybody down. Might I have the blanket to here?',
      label: 'For somebody from a long way down.',
    },
  ],
};

/** Somebody who only came for the evening, and where he lives once he has been taken home. */
const HOME: NonNullable<Townsperson['later']> = {
  quest: 'only-for-the-evening',
  x: 115.6,
  y: 2.2,
  z: 390.6,
  turn: 20,
};

export const SHELTER_FOLK: readonly Townsperson[] = [
  {
    id: 'clementine',
    name: 'Clementine Doss',
    role: 'Keeps the Lie-Down',
    area: 'lanternquay',
    x: SHED_X - 2.4,
    y: LAWN,
    z: SHED_Z + 3.4,
    turn: 15,
    reach: 2.2,
    greeting: 'Sh. Somebody has just gone off.',
    lines: [
      'It goes uphill, you know. The sea. Look at the far end of it! And they swim that, and nobody asks.',
      'There is a bed in here for each kind of tired. I know of twenty. I am the twenty-first, but I have a chair.',
      'Whenever you have helped out there with something enormous, look behind you. Somebody small will be there.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        line: 'That is only the sea trying to get level again. It never lasts. It always runs down to where it was.',
      },
      {
        when: { time: ['night'] },
        greet: 'They are all awake. Naturally.',
        line: 'They sleep by day. At night they lie there and are polite about it. One can hear them being polite.',
      },
      {
        when: { done: 'full-house', days: 1 },
        greet: 'Every one of them. Listen.',
        line: 'I went in to count, and I got as far as nine. They found me by the stove, with a blanket on.',
      },
      {
        when: { time: ['day'] },
        line: 'You walk as if it were flat here, too. Good. Somebody has to set them an example.',
      },
    ],
  },
  {
    id: 'jasper',
    name: 'Jasper Lately',
    role: 'Here for the evening',
    area: 'lanternquay',
    x: -23.4,
    y: LAWN,
    z: -14.6,
    turn: -60,
    travels: true,
    later: HOME,
    reach: 2.4,
    greeting: 'I must be off in a minute.',
    lines: [
      'I am only here for the evening. I came over with the ferry, nine years ago, to hear somebody play the spoons.',
      'I have not unpacked. It would look as if I were staying. I have had the same shirt on under this one since.',
      'They keep a bed for me in there, just in case. It would be rude to use it. I stand here, by the door.',
    ],
    says: [
      {
        when: { done: 'only-for-the-evening' },
        greet: 'Home! For the evening.',
        line: 'She put a plate down and said that it was still warm. It was. I have not dared to ask how she did it.',
      },
      {
        when: { done: 'only-for-the-evening' },
        line: 'I have unpacked one sock. One must not rush at these things. The other one is thinking it over.',
      },
      {
        when: { time: ['dusk'] },
        greet: 'There. That is the evening.',
        line: 'This is the bit that I came for. After this I shall go. I say that at about this time, as a rule.',
      },
    ],
  },
];

const SHED = { x: STEP.x, z: STEP.z, reach: 2.6 } as const;

const NOT_QUITE_DRY: Quest = {
  id: 'not-quite-dry',
  name: 'Not Quite Dry',
  kind: 'errand',
  giver: 'clementine',
  needs: { level: 5 },
  soon: 'Come back when you have been up and down a bit. They do like to follow somebody who has been somewhere.',
  ask: [
    'There is a crab by the pond with a house on. It had the house painted this morning. Blue. It is not dry.',
    'It would like to come and lie down here. But it must not touch water, and it only walks behind somebody.',
    'Would you go in front? All the way on dry land. If you so much as wade, it turns round and goes back.',
  ],
  replies: [
    {
      say: 'A crab that must not get wet?',
      answer:
        'Only until Thursday. It read that on the tin. It holds with whatever it says on a tin.',
    },
    {
      say: 'Is it far?',
      answer:
        'It is all level, for once. There is a little bridge, and there is the way round behind the pond.',
    },
  ],
  no: 'Then it stands there and dries. That is something, too.',
  off: 'Only not through the STREAM!',
  steps: [
    {
      goal: 'Find the painted crab east of the pond',
      waiting:
        'It is on the grass, on the far side of the pond. It is the only one there that is blue.',
      task: {
        by: 'lead',
        name: 'The painted crab',
        model: 'painted-crab',
        label: 'Go in front',
        from: { x: -20.4, y: LAWN, z: -8.4, turn: -60 },
        to: SHED,
        along: 'Lead the crab to the Lie-Down on dry land',
        says: [
          { at: 0.02, line: 'Not too near, please. It is still tacky at the back.' },
          { at: 0.3, line: 'It is called Harbour Blue. I asked for Sky. One takes what is open.' },
          {
            at: 0.6,
            line: 'Is that WATER? No. Good. Do not tell me if there is any. Only go round it.',
          },
          {
            at: 0.85,
            line: 'I had a hat for a house before this one. One could never hang a picture.',
          },
        ],
        wet: 'A splash! The painted crab has turned round, and stands by the pond again to dry.',
        reads: [
          'The crab walks once round the step, looks at the door, and sits down where the sun gets to it.',
          'On the way it has brushed against you. There is a stripe of Harbour Blue on your boot.',
        ],
      },
    },
    {
      goal: 'Tell Clementine Doss that it is dry',
      task: {
        by: 'talk',
        person: 'clementine',
        lines: [
          'Not a drip on it! It says that it will stay outside until Thursday. It has put its name down for a bed.',
          'And you have a good back. They all said so. One can walk behind it and not think of anything.',
        ],
      },
    },
  ],
  prize: { coins: 260, xp: 320 },
  leaves: [
    { id: 'dry-crab', model: 'painted-crab', x: SHED_X - 1.4, y: LAWN, z: SHED_Z + 2.3, turn: 20 },
  ],
};

const counted = (
  { id, name, level, before }: { id: string; name: string; level: number; before: string },
  count: number,
  words: Pick<Quest, 'ask' | 'replies' | 'no' | 'off' | 'soon' | 'prize' | 'leaves'>,
  { goal, waiting, lines }: { goal: string; waiting: string; lines: readonly string[] },
): Quest => ({
  id,
  name,
  kind: 'errand',
  giver: 'clementine',
  needs: { level, quests: [before] },
  ...words,
  steps: [
    { goal, waiting, task: { by: 'shelter', count } },
    {
      goal: 'Tell Clementine Doss who is in',
      task: { by: 'talk', person: 'clementine', lines },
    },
  ],
});

const SOMEBODY_BEHIND_YOU = counted(
  { id: 'somebody-behind-you', name: 'Somebody Behind You', level: 5, before: 'not-quite-dry' },
  1,
  {
    ask: [
      'Something enormous goes by out there now and then, and everybody runs down with a rod. You will have seen.',
      'Nobody ever looks who comes along behind it. Somebody always does, and they are worn out.',
      'Help with one, whichever you like. You need not do anything else. They will follow you by themselves.',
    ],
    replies: [
      {
        say: 'How do I know when one is about?',
        answer:
          'It is on the notice board, in the market lane. The board is never sure what it is. It is sure where.',
      },
      {
        say: 'I have helped with one already.',
        answer:
          'Then look inside. I thought that there was one snoring in there whom I had not let in.',
      },
    ],
    no: 'Then I shall keep the lamp on. It is on anyway.',
    off: 'Look BEHIND you!',
    prize: { coins: 300, xp: 400 },
    leaves: [
      { id: 'step-bowl', model: 'step-bowl', x: SHED_X + 1.1, y: LAWN, z: SHED_Z + 2.05, turn: 0 },
    ],
  },
  {
    goal: 'Help in a hunt, and be followed home',
    waiting:
      'The notice board in the market lane says when and where. Being there and helping will do.',
    lines: [
      'You see? It did not even knock. It went in, and turned round three times, and that was that.',
      'I have put a bowl out, for the ones who are too tired to come as far as the door.',
    ],
  },
);

const SEVEN_AND_ONE_SNORES = counted(
  {
    id: 'seven-and-one-snores',
    name: 'Seven, and One Snores',
    level: 20,
    before: 'somebody-behind-you',
  },
  7,
  {
    ask: [
      'It is a cold shed, for all that there is somebody in it. One warms up a room by seven. I have read that.',
      'Bring me as many as seven, from seven different hunts, and I shall send for the stove.',
    ],
    replies: [
      {
        say: 'Why not send for the stove now?',
        answer: 'For whom would it be lit? A stove knows when it is only being tried.',
      },
      {
        say: 'Does one of them snore?',
        answer: 'Not yet. With seven one of them always does. That is not a rule, it is only true.',
      },
    ],
    no: 'Then another blanket each. We do have blankets.',
    off: 'I shall write to the STOVE!',
    prize: { coins: 1200, xp: 1500 },
    leaves: [
      {
        id: 'lie-stove',
        model: 'lie-stove',
        ...inRoom('lie-down', LIE_DOWN_STOVE.x, LIE_DOWN_STOVE.z),
        y: LIE_DOWN_STOVE.y,
        turn: -90,
      },
    ],
  },
  {
    goal: 'Tired animals in the Lie-Down',
    waiting:
      'Look at the list on the wall in there. Whoever is still missing, their bed says something about it.',
    lines: [
      'Seven! And one of them snores. They have agreed not to say which. Each of them believes that it is them.',
      'The stove came by itself, on the afternoon cart. It is in, and it is lit. Go and see who has moved nearer.',
    ],
  },
);

const FULL_HOUSE = counted(
  { id: 'full-house', name: 'Full House', level: 100, before: 'seven-and-one-snores' },
  SHELTER.lodgers.length,
  {
    ask: [
      'There are twenty beds, because there are twenty kinds of tired. I should like to see them all lain in, once.',
      'Some come from a long way up, and one from very far down. There is no hurry. It is the opposite of a hurry.',
    ],
    replies: [
      {
        say: 'And if there are more than twenty?',
        answer: 'Then I was wrong about something, and I shall saw another crate in half.',
      },
      {
        say: 'What if they wake up?',
        answer:
          'Then they go home, and somebody else has the bed. So far they have only turned over.',
      },
    ],
    no: 'No hurry, I said. I meant it.',
    off: 'Go SLOWLY!',
    prize: { coins: 12000, xp: 14000 },
    leaves: [
      { id: 'full-lamps', model: 'full-lamps', x: SHED_X, y: LAWN, z: SHED_Z + 1.8, turn: 0 },
    ],
  },
  {
    goal: 'Tired animals in the Lie-Down',
    waiting: 'The list on the wall says who is still out there. I leave their corner turned back.',
    lines: [
      'All of them. I went from bed to bed, and there was somebody in every one, all pretending to sleep.',
      'I have hung the lamps out over the door. That means: full. It also means: come in all the same.',
    ],
  },
);

/** The end of the boatyard's pier has its own waiters; he stands on the shore side of it. */
const PIER = { ...at.boatDock(-0.6, 1.2), y: DECK, turn: 170 } as const;
const STACK = { x: 99.4, y: 0.6, z: 192.4, turn: -20 } as const;

const ONLY_FOR_THE_EVENING: Quest = {
  id: 'only-for-the-evening',
  name: 'Only for the Evening',
  kind: 'errand',
  giver: 'jasper',
  needs: { level: 14 },
  soon: 'I shall be off any minute. If you should have a boat by then, we might go the same way.',
  ask: [
    'What is the time? Is it still evening? I said at home that I would not be late, you see. In Coral Steps.',
    "My sister has kept something warm for me. Nine years. One cannot simply walk in with nothing in one's hands.",
    "Would you take me over in your boat? And stop at Pedlar's Stack on the way. She likes a small lemon.",
  ],
  replies: [
    {
      say: 'Nine YEARS?',
      answer:
        'It was a very good evening. There was an encore. And then it had got a little late to go.',
    },
    {
      say: 'Why did you not take the ferry?',
      answer: 'It goes in the morning. I only came for the evening. I should have had to stay.',
    },
  ],
  no: 'Quite right. There is always this evening.',
  off: 'I shall just get my HAT!',
  steps: [
    {
      goal: 'Take Jasper Lately along by boat',
      waiting:
        'I am at the boatyard pier, with my case. If anybody asks, I have only just got here.',
      task: {
        by: 'ride',
        person: 'jasper',
        from: PIER,
        to: { x: 94, z: 200, reach: 18 },
        aboard: "Take Jasper Lately to Pedlar's Stack",
        fast: 'Gently! I am late already. It would be a pity to be late AND wet.',
        says: [
          {
            at: 0.02,
            line: 'There it goes. It looks smaller. I thought that one did that by oneself.',
          },
          {
            at: 0.3,
            line: 'I know all of their names by now. I never told them mine. I was not staying.',
          },
          {
            at: 0.6,
            line: 'I have practised what I shall say. "Is there any left?" No. That is not it.',
          },
          {
            at: 0.88,
            line: 'That is the Stack. Tamsin has everything. I need one thing. It ought to be quick.',
          },
        ],
        reads: [
          'He is out before the boat has quite stopped, looks at every shelf, and puts his hands behind his back.',
          '"You ask," he says quietly. "She will want to know how long I am staying."',
        ],
      },
    },
    {
      goal: 'Ask Tamsin for a small lemon',
      stands: [{ person: 'jasper', ...STACK }],
      waiting: 'It need not be a good one. It need only be a small one.',
      task: {
        by: 'talk',
        person: 'tamsin',
        lines: [
          'A lemon? There is one. It has been put by nine years, for a gentleman who was coming past that evening.',
          'It is not so much a lemon now as a memory of one. Tell him that there is nothing to pay. He paid. He forgot.',
        ],
      },
    },
    {
      goal: 'Take Jasper Lately along, with his lemon',
      waiting: 'She remembered! I had better go home before I am remembered anywhere else.',
      task: {
        by: 'ride',
        person: 'jasper',
        from: STACK,
        to: { x: 98, z: 417, reach: 18 },
        aboard: 'Take Jasper Lately home to Coral Steps',
        fast: 'You will bruise the lemon!',
        says: [
          {
            at: 0.02,
            line: 'It is very light. It rattles. I think that she will like that better, really.',
          },
          {
            at: 0.35,
            line: 'Suppose that she has let my room. Suppose that she has NOT. I do not know which.',
          },
          {
            at: 0.65,
            line: 'I can see the steps. They have washed them. They cannot have done that for me.',
          },
          {
            at: 0.88,
            line: 'Is it evening? It is, more or less. Then I am not late. I am only not early.',
          },
        ],
        reads: [
          'He goes up with the lemon held out before him. A door opens before he has got to it.',
          'Somebody says: "You will want to wash your hands." That is all that one hears, for quite some time.',
        ],
      },
    },
    {
      goal: 'Look in on Jasper Lately in Coral Steps',
      stands: [{ person: 'jasper', x: HOME.x, y: HOME.y, z: HOME.z, turn: HOME.turn }],
      task: {
        by: 'talk',
        person: 'jasper',
        lines: [
          'There was some left! She has put the lemon on the shelf, beside eight others. She had thought of it, too.',
          'I said that I could only stay for the evening. She said that this was all right. They have one every day.',
        ],
      },
    },
  ],
  prize: { coins: 800, xp: 900 },
};

export const SHELTER_QUESTS: readonly Quest[] = [
  NOT_QUITE_DRY,
  SOMEBODY_BEHIND_YOU,
  SEVEN_AND_ONE_SNORES,
  ONLY_FOR_THE_EVENING,
  FULL_HOUSE,
];

export const SHELTER_TITLES: readonly Title[] = [
  { id: 'dry-shod', name: 'Dry-Shod', earn: { by: 'quest', quest: 'not-quite-dry' } },
  { id: 'the-twenty-first', name: 'The Twenty-First', earn: { by: 'quest', quest: 'full-house' } },
];
