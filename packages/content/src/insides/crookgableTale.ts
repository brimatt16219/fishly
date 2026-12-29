import { LEVEL, onCrookgable } from '../places/crookgable/at.ts';
import { WATCH_BOX } from '../places/crookgable/quay.ts';
import { CISTERN, ROOF_STALL } from '../places/crookgable/slates.ts';
import { TOWER } from '../places/crookgable/story.ts';
import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { BOOK, CITY_FLOOR, CITY_STALLS, MARK, THIRD_CHAIR } from './crookgableInsides.ts';
import { inRoom } from './index.ts';

/**
 * The people of Crookgable and what they want (task 5.133). The city is a place to be somebody
 * else in. The Quiet Hands take nothing from anybody any more: they keep the names that people
 * left at the door, and the Watch would give a good deal for them.
 *
 * Nothing is ever stolen from a player here, and nobody asks them to steal.
 */
const { lawn: LAWN, upper: UPPER, slates: SLATES, crown: CROWN } = LEVEL;
const DARK = ['dusk', 'night'] as const;

type Person = Omit<Townsperson, 'area' | 'x' | 'z'>;
const ashore = (x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...onCrookgable(x, z),
});
const within = (room: string, x: number, z: number, person: Person): Townsperson => ({
  ...person,
  area: 'lanternquay',
  ...inRoom(room, x, z),
});
/** Behind the boards of a stall of the market. */
const behind = (id: keyof typeof CITY_STALLS, person: Person): Townsperson => {
  const { room, x, z } = CITY_STALLS[id];
  return within(room, x, z - 0.95, person);
};

const TALE = 'the-quiet-hands';
const SECRET = 'the-tenth-floor';

/** Before Aunt Nettle's boards on the street of the first roofs. */
export const NETTLES_BOARDS = onCrookgable(-4, -4);

export const CITY_FOLK: readonly Townsperson[] = [
  within('crookgable-snug', 3.2, -1.2, {
    id: 'whist',
    name: 'Whist',
    role: 'Knows somebody',
    y: CITY_FLOOR,
    turn: 10,
    reach: 2.4,
    greeting: 'You have not seen me.',
    lines: [
      'Sit where I can see the door. No. Not there. There, I can see you.',
      'There is no market in this town. I say so eleven times a day. I am very good at it.',
      'Do not turn round. Somebody has just stopped listening.',
    ],
    says: [
      {
        when: { time: ['day'] },
        line: 'By day this is a tavern. People eat soup in it. It is the best cover there is.',
      },
      {
        when: { done: MARK },
        greet: 'Evening, Thumb.',
        line: 'Hold it under a red lamp and it shows. Under any other you are only somebody with a clean thumb.',
      },
      {
        when: { done: TALE },
        greet: 'Good evening.',
        line: 'My name is on the first page. It can stay there. It turns out that I like this one better.',
      },
    ],
  }),
  ashore(WATCH_BOX.x + 2.8, WATCH_BOX.z + 2.8, {
    id: 'rudge',
    name: 'Cassian Rudge',
    role: 'Captain of the Watch',
    y: LAWN,
    turn: 40,
    reach: 2.4,
    greeting: 'Name. And the real one.',
    lines: [
      'I count what comes in by this quay. In nine years I have counted eleven barrels and a goose.',
      'Everybody in this town is somebody else. I mean to have the list.',
      'Walk on. I shall remember your boots.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'You are out late.',
        line: 'When the smoke is purple, they know that I am walking. I have never found out who tells it.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Fog. They love fog. I counted forty people tonight, and one of them was a post.',
      },
      {
        when: { done: TALE },
        greet: 'I did not see you.',
        line: 'I look at the sea now, mostly. It is what the quay is called after. It is a good view.',
      },
    ],
  }),
  within('quiet-room', 1.9, -1.2, {
    id: 'shade',
    name: 'Lavinia Shade',
    role: 'Keeps the quiet',
    y: CITY_FLOOR,
    turn: 10,
    reach: 2.6,
    greeting: 'Shut the door behind you.',
    lines: [
      'We are the Quiet Hands. We were thieves once. It is loud work, and it does not last.',
      'People come here to be somebody else. They leave the old name with me. I have never lost one.',
      'You need not give me yours. I should only have to look after it.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'The lamp at the top? I have the key to every room in this house. There is none for that one.',
      },
      {
        when: { doing: TALE },
        line: 'Say nothing on the stairs. This house is nine houses, and seven of them listen.',
      },
      {
        when: { done: TALE },
        greet: 'There you are.',
        line: 'The book is shut, and the key is in a fish again. I shall not tell you which fish.',
      },
    ],
  }),
  ashore(-76, -1.4, {
    id: 'madder',
    name: 'Isaura Madder',
    role: 'Dyes cloth, and smoke',
    y: LAWN,
    turn: 20,
    reach: 2.2,
    greeting: 'Touch nothing. It stays on.',
    lines: [
      'Purple is snails. Red is a root. Black is everything that went wrong, and it sells best.',
      'Cloth is for the day. At night I do the smoke. That is a commission, and I do not discuss it.',
      'My hands? I have not known their own colour since I was nine.',
    ],
    says: [
      {
        when: { time: ['dusk', 'night'] },
        line: 'Purple, and people stay in. Red, and people go out. It is only a chimney. It is only a chimney.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain. Whoever is out in it without a hood will be a pale violet by morning. We never mention it.',
      },
      {
        when: { done: TALE },
        line: 'I burn both now, a little of each. It means "good evening". The Captain has not asked, for once.',
      },
    ],
  }),
  ashore(-4, -6.1, {
    id: 'nettle',
    name: 'Aunt Nettle',
    role: 'Buys fish, asks nothing',
    y: UPPER,
    turn: 0,
    reach: 2.4,
    greeting: 'I did not ask, dear.',
    lines: [
      'Fish? I shall have it. Where it came from is between you and the water.',
      "I am nobody's aunt. It is only that people do not like to argue with one.",
      'I pay what they pay everywhere. If you want a better price, dear, want a better fish.',
    ],
    says: [
      {
        when: { time: ['night'] },
        line: 'Mind the edge of the roof. We lose a customer a year, and they are always found again, in the harbour.',
      },
      {
        when: { done: 'a-fish-for-nobody' },
        line: 'You are the one with the fish. I never saw it. It was a lovely fish.',
      },
    ],
  }),
  ashore(ROOF_STALL.x, ROOF_STALL.z - 0.9, {
    id: 'slatter',
    name: 'Corvin Slatter',
    role: 'Mends roofs by night',
    y: SLATES,
    turn: 0,
    reach: 2.4,
    greeting: 'Up here! No, further up.',
    lines: [
      'I mend what they put their feet through at night. There is always a foot. I send back the shoe.',
      'I sell a float or two. A roof has a pool on it, so somebody had to.',
      'Nobody looks up. I have lived over this town for thirty years, and I am still a rumour.',
    ],
    says: [
      {
        when: { weather: ['rain'] },
        line: 'Listen. That is every slate I ever laid. You can hear which ones I did on a Friday.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Hold on to something!',
        line: 'Not to that. That is only a weathercock, and it does not know either.',
      },
      {
        when: { done: MARK },
        line: 'So those were your feet. Not one slate. I was quite moved, and I have nothing to do today.',
      },
    ],
  }),
  ashore(2.6, -27.4, {
    id: 'cresset',
    name: 'Jem Cresset',
    role: 'Lights the lamps, ten',
    y: SLATES,
    turn: 30,
    reach: 2.2,
    neck: 0.92,
    greeting: 'I know all the lamps!',
    lines: [
      'I light the red ones and the purple ones. Ninety-one. I can do it in the dark. I have to.',
      'There is one that is not mine. Right at the top. I asked who does it. They asked me not to.',
      'I am not afraid of anything up here. Only of the gulls. And a bit of the top one.',
    ],
    says: [
      {
        when: { time: ['day'] },
        greet: 'I am asleep, actually.',
        line: 'You can see it by day as well, if you squint. It does not go out. Mine do.',
      },
      {
        when: { done: SECRET },
        greet: 'It did it for you too!',
        line: 'I wave every night now. It is always one, off and on. It might be a very shy person.',
      },
    ],
  }),
  behind('baits', {
    id: 'fallow',
    name: 'Grub Fallow',
    role: 'Bait, unlabelled',
    y: CITY_FLOOR,
    turn: 0,
    reach: 2.6,
    greeting: 'Do not smell that one.',
    lines: [
      'Five kinds, and one of them a night. I cannot have them all out together. They talk.',
      'It is all legal. That is the worst of it. I have to whisper for the sake of the others.',
      'Come again tomorrow. It is never the same worm twice, and never gone for good.',
    ],
    says: [
      {
        when: { time: ['day'] },
        greet: 'Shh. They are asleep.',
        line: 'By day they only mutter. Buy now, and carry them out before they wake up and have opinions.',
      },
      {
        when: { weather: ['rain'] },
        greet: 'Hear that? Rain.',
        line: 'They all want to go out in it. I have told them that it is a trick. It is always a trick.',
      },
    ],
  }),
  behind('clothes', {
    id: 'veil',
    name: 'Seraphine Veil',
    role: 'Dresses other people',
    y: CITY_FLOOR,
    turn: 0,
    reach: 2.6,
    greeting: 'Who would you like to be?',
    lines: [
      'One piece a night. Whoever wants the whole of somebody has to come back for the rest.',
      'My cousin Verity sells hats under a harbour somewhere. We do not speak. We curtsy.',
      'It will fit. Everything here has been taken in, by somebody who was in a hurry.',
    ],
    says: [
      {
        when: { time: ['day'] },
        greet: 'You came by daylight. How brave.',
        line: 'Nothing in here has ever been seen by day. If the colour is a surprise to you, it is one to me too.',
      },
      {
        when: { weather: ['fog'] },
        greet: 'Lovely weather for it.',
        line: 'In a fog, everybody wears my work and nobody can prove it. I sell twice as much and am thanked half as often.',
      },
    ],
  }),
  behind('things', {
    id: 'loose',
    name: 'Barnaby Loose',
    role: 'Things, from somewhere',
    y: CITY_FLOOR,
    turn: 0,
    reach: 2.6,
    greeting: 'It fell off nothing at all.',
    lines: [
      'All of it is bought and paid for. I keep the receipts on a string. Nobody has ever asked for one.',
      'For your tank at home. A fish likes to have something behind it that it can wonder about.',
      'If it is not out tonight, it is out another night. Five nights and we are round again.',
    ],
    says: [
      {
        when: { time: ['day'] },
        greet: 'Early, are we?',
        line: 'I am still putting things out. Or away. From here the two look very much the same.',
      },
      {
        when: { weather: ['rain'] },
        greet: 'Mind the bucket. It is for sale.',
        line: 'The roof leaks over exactly one shelf. I move the dearest thing under it. People feel sorry for it, and buy.',
      },
    ],
  }),
];

/** The first job: a fish with something in it, past the only man who looks. */
const A_FISH_FOR_NOBODY: Quest = {
  id: 'a-fish-for-nobody',
  name: 'A Fish for Nobody',
  kind: 'errand',
  giver: 'whist',
  needs: { level: 60 },
  soon: 'You are new. Not bad, only new. Come back when the sea has been at you a little longer.',
  ask: [
    'You are looking for something that is not there. Good. There are three jobs, and this is the first.',
    'A fish in our harbour has more room in it than a fish needs. Bring me one. Past the Watch, mind.',
  ],
  replies: [
    { say: 'Is it against the law?', answer: 'It is a fish. That is what makes it so clever.' },
    { say: 'Who are you?', answer: 'Nobody. It took me years.' },
  ],
  no: 'Then we have talked about the soup.',
  off: 'It was about the weather!',
  steps: [
    {
      goal: 'Catch a False Bottom in Lookaway Harbour',
      waiting: 'In the harbour, between the two moles. It looks like a trunk that has been sat on.',
      task: { by: 'catch', count: 1, fish: 'false-bottom' },
    },
    {
      goal: 'Walk up to Captain Rudge, and be nobody',
      waiting: 'He has seen you catch it. If you go round him, he will wonder. So go up to him.',
      task: {
        by: 'talk',
        person: 'rudge',
        lines: [
          'Stop. A fish. Whose? Yours. And there is nothing the matter with it. You are quite sure.',
          'It rattles.',
          '...So do I, in the mornings. Go on. I have written down "fish". I have underlined it.',
        ],
        replies: [
          { say: 'It had a big breakfast.', answer: 'So I hear. I hear it from here.' },
          { say: 'Say nothing.', answer: 'That is what they all say.' },
        ],
      },
    },
    {
      goal: 'Bring Whist the False Bottom',
      waiting: 'Not so loud. Under the table.',
      task: {
        by: 'bring',
        person: 'whist',
        fish: 'false-bottom',
        count: 1,
        lines: [
          'There. A key. No, I do not know what it opens, and now you do not know either.',
          'He let you by. He will think of you tonight. That is one.',
        ],
      },
    },
  ],
  prize: { coins: 3_000, xp: 4_500 },
};

const PARCEL_AT = { x: -73.6, z: -24.4 } as const;

/** The second: something that Tamsin Rook has never had, for somebody who never gets it. */
const A_PARCEL: Quest = {
  id: 'nobody-asks',
  name: 'Nobody Asks',
  kind: 'errand',
  giver: 'whist',
  needs: { level: 62, quests: ['a-fish-for-nobody'] },
  soon: 'He is still thinking of you. Let him think of somebody else first.',
  ask: [
    'The second. Tamsin Rook, on the stack in the north, has a parcel. She does not know that she has it.',
    "Leave it behind the last vat in the dyers' yard, after dark. Do not ask what is in it.",
  ],
  replies: [
    { say: 'What is in it?', answer: 'You see, that was the job. We shall begin again.' },
    { say: 'Does she know you?', answer: 'For years. She would be the last to say so.' },
  ],
  no: 'Very wise. It is heavy, too.',
  steps: [
    {
      goal: 'Ask Tamsin Rook for nothing at all',
      waiting:
        'The hut in the north-east, on the corner nearest home. Ask her for nothing. She will know.',
      task: {
        by: 'talk',
        person: 'tamsin',
        lines: [
          'Nothing? Ah. Nothing is under the counter. It came on Tuesday, and I have been sitting on it since.',
          'I sell bait, and I buy fish. I have no idea what goes on over there, and I have it in writing.',
        ],
      },
    },
    {
      goal: 'Leave it behind the last vat, from 18:00',
      waiting: 'In the west, where the smoke is made. After dark. And do not shake it.',
      hints: [
        "The dyers' yard lies in the west of the town, by the shore.",
        'Four vats. The last is the one farthest from the lanes and nearest the wall.',
        'After 18:00, behind the vats in the north of the yard. Look for a spot with no puddle.',
      ],
      task: {
        by: 'find',
        label: 'Leave the parcel',
        leaves: 'gable-parcel',
        reach: 1.8,
        time: DARK,
        spots: [{ id: 'last-vat', ...onCrookgable(PARCEL_AT.x, PARCEL_AT.z), y: LAWN, turn: 20 }],
        reads: [
          'You put it down. It gurgles, and something purple comes out at one corner.',
          'When you look round from the gate it is gone. Nobody has gone by.',
        ],
      },
    },
    {
      goal: 'Tell Whist that nothing happened',
      task: {
        by: 'talk',
        person: 'whist',
        lines: [
          'And? Nothing? Nobody? Well done. Most of them look inside. Their noses are purple for a month.',
          'I would have known, you see. That is two.',
        ],
      },
    },
  ],
  prize: { coins: 4_000, xp: 6_000 },
};

/** Beside a lamp on the way over the roofs, from the lowest to the last. */
const lamp = (id: string, x: number, y: number, z: number) => ({ id, ...onCrookgable(x, z), y });

/** The third: over the roofs at night. It ends with the mark, which opens the market for good. */
const THE_WAY_OVER: Quest = {
  id: MARK,
  name: 'The Way Over',
  kind: 'errand',
  giver: 'whist',
  needs: { level: 64, quests: ['nobody-asks'] },
  soon: 'One more, and it is a high one. Come back when you are steadier on your feet.',
  ask: [
    'The last. Five lamps burn on the way over the roofs, and tonight somebody would like it dark.',
    'Cover them, from the lowest to the highest. If you miss one, he sees you, and you begin again.',
  ],
  replies: [
    { say: 'Who would like it dark?', answer: 'Somebody with a great many names in a bag.' },
    {
      say: 'What if I fall?',
      answer: 'Then you fall into a street. They are all streets, up there.',
    },
  ],
  no: 'Then keep to the lanes. They are perfectly nice lanes.',
  steps: [
    {
      goal: 'Cover five lamps in order, 18:00 to 5:00',
      waiting: 'Begin at the west end of the street on the first roofs. Then always up.',
      hints: [
        'Two are on the first street over the lanes, two on the slates, and one before the Tall Story.',
        'The first is where that street begins, in the west. The second is by the stair to the slates.',
        'Then the slates by the cistern, the slates in the middle, and at last the square at the top, east.',
      ],
      task: {
        by: 'find',
        label: 'Cover the lamp',
        reach: 2,
        inOrder: true,
        time: DARK,
        spots: [
          lamp('lamp-one', -42.8, UPPER, -2),
          lamp('lamp-two', -20, UPPER, -11.6),
          lamp('lamp-three', -30, SLATES, -26.6),
          lamp('lamp-four', 0, SLATES, -28.6),
          lamp('lamp-five', 8.4, CROWN, -57),
        ],
        reads: [
          'The last one goes dark. Behind you, over all the roofs, there are quick soft feet, and then none.',
          'Down on the quay a whistle blows. It is blowing at the wrong end of the town.',
        ],
      },
    },
    {
      goal: 'Go back to Whist',
      waiting: 'You are out of breath. Sit down. You have been here all evening.',
      task: {
        by: 'talk',
        person: 'whist',
        lines: [
          'You have been here all evening. Eleven people will say so. Give me your thumb.',
          'Purple. You carried it here yourself, so it was only fair that you had some. It never comes off.',
          'Now go to the gate that is not there, in the lanes, under the red lamp. And hold it up.',
        ],
      },
    },
  ],
  prize: { coins: 5_000, xp: 7_500 },
};

/**
 * The tale of the guild: somebody sells names to the Watch. What ties the three jobs together
 * is all in it: the key out of the fish, the purple ink, and the way over the roofs.
 */
const THE_QUIET_HANDS: Quest = {
  id: TALE,
  name: 'The Quiet Hands',
  kind: 'chain',
  giver: 'shade',
  needs: { level: 75, quests: [MARK] },
  soon: 'You have the mark. Wear it for a while. I like to see what people do with one.',
  ask: [
    'A slip of paper came through my door. It has a name on it, a true one, out of my book.',
    'It was addressed to the Watch. Somebody of ours is selling. Find out what Rudge knows. Be careful.',
  ],
  replies: [
    {
      say: 'Whose name was it?',
      answer: "A baker's. He has been a baker for thirty years. He was not before.",
    },
    { say: 'Why me?', answer: 'You are the only one here who is still who they were.' },
  ],
  no: 'I shall ask nobody else. There is nobody else that I can ask.',
  steps: [
    {
      goal: 'Find out what Captain Rudge knows',
      waiting: 'On the quay, by his box. Let him do the talking. He has nobody to do it to.',
      task: {
        by: 'talk',
        person: 'rudge',
        lines: [
          'You again. I am offered names now. One at a time, through a crack. I have paid for none of them yet.',
          'I am told: watch the smoke. When I walk and it burns RED, a name is waiting. Is that not odd?',
          'It ought to be purple when I walk. So somebody has a hand on the chimney. Good night.',
        ],
      },
    },
    {
      goal: 'Watch the smoke at the Vats, from 18:00',
      waiting: 'Purple when he walks, red when he does not. It has never once been wrong.',
      task: {
        by: 'visit',
        ...onCrookgable(-76, -13),
        reach: 4,
        time: DARK,
        reads: [
          'Boots on the quay. The Watch is out. For a moment the smoke is purple. Then it is red.',
          'On the rim of the vat somebody has left a thumb, in purple. It is a mark like yours.',
        ],
      },
    },
    {
      goal: 'Ask Isaura Madder who buys red',
      waiting: 'Isaura mixes it. She does not discuss it. You might discuss it.',
      task: {
        by: 'talk',
        person: 'madder',
        lines: [
          'Red, after dark? I sold a pinch. Hood up, face in the steam, and paid with an old coin.',
          'And left me an order for more, look, in writing. I cannot read it. It is joined up.',
          'There is one who knows every hand that ever wrote to us. He sells rods now, under a boat.',
        ],
      },
    },
    {
      goal: 'Show the order to Ephraim Latch, in Undersold',
      waiting: 'Ephraim? He opened the branch for us. Under Lanternquay, under a boat, after dark.',
      hints: [
        'It is on another island. It is on the first one, in fact.',
        'An old boat lies keel up in the market street of Lanternquay. By night somebody answers it.',
        'The word of the night is chalked on a wall there, low down. The notice board says which wall.',
      ],
      task: {
        by: 'talk',
        person: 'ephraim',
        lines: [
          'From the house? Then this is not about rods. Give it here. Hm. Look how the W leans.',
          'I taught that hand to write. Fourteen, wet through, and would not say a word. So we called it Whist.',
          'Be gentle. Whoever sells one name at a time does not want money. They want to be caught.',
        ],
      },
    },
    {
      goal: 'Sit down with Whist',
      waiting: 'You know who. I can see it. Do not tell me yet. Go and hear it first.',
      task: {
        by: 'talk',
        person: 'whist',
        lines: [
          'Do not look at the door. I am not going anywhere. I have been no one for twenty-six years.',
          'I gave him the baker so that he would come for the book. And in the book there is my name.',
          'I only wanted somebody to read it out. I have forgotten it. Can you think of that?',
        ],
        replies: [
          {
            say: 'You could have asked her.',
            answer: 'One does not ask. It was the first thing I learnt.',
          },
          {
            say: 'The baker has children.',
            answer: 'I know. I sent bread. It was his bread. It was not my best idea.',
          },
        ],
      },
    },
    {
      goal: 'Open the book in the Tall Story',
      waiting: 'You may open it. You have had the key in a fish. The first page, and no other.',
      task: {
        by: 'find',
        label: 'Turn the key',
        reach: 1.7,
        spots: [{ id: 'the-book', ...inRoom('quiet-room', BOOK.x, BOOK.z + 1.1), y: CITY_FLOOR }],
        reads: [
          'The first page. A child\'s name, and beside it: "Would not speak. Given soup. Stayed."',
          'The page turns by itself, as pages do. The second name on it is Cassian Rudge.',
        ],
      },
    },
    {
      goal: 'Say one name to Captain Rudge',
      waiting:
        'You turned over. Everybody does. Well, now there are three who know. Go and tell him.',
      task: {
        by: 'talk',
        person: 'rudge',
        lines: [
          '...Where did you read that? No. I know where. I was nineteen. I climbed very well.',
          'Nine years I have looked for that book. I thought that if I had it, nobody else could.',
          'She has had it all along, and has not said a word. Tell her that I have mislaid my list.',
        ],
        replies: [
          {
            say: 'I shall not tell anybody.',
            answer: 'No. You people never do. It is infuriating.',
          },
          { say: 'You climbed?', answer: 'Like a cat. I still look at drainpipes, on my day off.' },
        ],
      },
    },
    {
      goal: 'Tell Lavinia Shade that it is quiet again',
      waiting: 'Well?',
      task: {
        by: 'talk',
        person: 'shade',
        lines: [
          'I knew his step the day he came back in those boots. One does not say. One keeps it. That is the work.',
          'And I have read Whist the first page. Twice. There was a good deal of nose-blowing, and then soup.',
          'This was mine, when I was loud. It has never made a sound. Go softly, whoever you are.',
        ],
      },
    },
  ],
  prize: { coins: 12_000, xp: 14_000, rod: 'softshoe-rod' },
};

/** The secret: the lamp in the top window. Nobody lights it, and this does not say who does. */
const THE_TENTH_FLOOR: Quest = {
  id: SECRET,
  name: 'The Tenth Floor',
  kind: 'riddle',
  giver: 'cresset',
  needs: { level: 60 },
  starts: {
    ...onCrookgable(CISTERN.x, CISTERN.z + 5),
    reach: 1.8,
    time: ['night'],
    sight: { kind: 'lights', ...onCrookgable(CISTERN.x, CISTERN.z), y: SLATES + 1 },
  },
  ask: [
    'The Tall Story stands on its head in the cistern, lamp and all. You count the floors: ten.',
    'You look up and count again. Nine. In the water, in the tenth, somebody is looking at you.',
  ],
  steps: [
    {
      goal: 'Look back',
      hidden: true,
      waiting: 'Did you count as well? I always get nine. I always count again.',
      hints: [
        'Whoever is up there looks down. So go where one would look down to.',
        'The square before the door of the Tall Story. At night, when the lamp is all there is.',
        'Stand before the Tall Story at night, and keep quite still for a while.',
      ],
      task: {
        by: 'still',
        ...onCrookgable(TOWER.x, TOWER.z + 11),
        reach: 3,
        seconds: 20,
        time: ['night'],
        reads: [
          'Nothing moves. The red lamp burns. It has the look of something that is keeping still, too.',
        ],
      },
    },
    {
      goal: 'Be polite',
      hidden: true,
      waiting: 'I would say good evening. That is what I would do. I have never dared.',
      hints: [
        'What does one do with somebody at a window?',
        'It is a long way up. Do not shout. Use your arm.',
        'Wave, at night, on the square before the Tall Story.',
      ],
      task: {
        by: 'emote',
        emote: 'wave',
        ...onCrookgable(TOWER.x, TOWER.z + 11),
        reach: 4,
        time: ['night'],
        reads: ['The lamp goes out. You count to one. It is lit again. That is all.'],
      },
    },
    {
      goal: 'Tell somebody who would believe it',
      hidden: true,
      waiting: 'What? What is it? You look all funny.',
      hints: [
        'Somebody up here knows every lamp but one.',
        'It is somebody small, on the slates.',
        'Jem Cresset, in the middle of the slates.',
      ],
      task: {
        by: 'talk',
        person: 'cresset',
        lines: [
          'You WAVED? And it went off and on? It never did that for me! I never waved.',
          'I shall not tell. Who would I tell? They would only ask me not to.',
          'Here, I had this for if I ever got frightened up here. It follows you about. It is only smoke.',
        ],
      },
    },
  ],
  prize: { coins: 4_000, xp: 5_000 },
};

/** She dyes nothing in this one: she takes the look of a fish, and gives the fish back. */
const THE_SAME_IN_GREY: Quest = {
  id: 'the-same-in-grey',
  name: 'The Same, in Grey',
  kind: 'errand',
  giver: 'madder',
  needs: { level: 92, quests: [TALE] },
  soon: 'I may have something for you to hold still for. Not yet. You still move too much.',
  ask: [
    'There is a frame at the back, with a pencil on one end and nothing on the other. It draws what you show it.',
    'It has only ever been shown cloth. Let it see a fish! Three, and I want to look at them. You keep them.',
  ],
  replies: [
    { say: 'Is that forgery?', answer: 'It is grey. Nobody has ever been taken in by grey.' },
    { say: 'Why three?', answer: 'Once is luck, twice is a habit. After three it knows how.' },
  ],
  no: 'As you like. It will draw the wall again. It is very good at the wall.',
  steps: [
    {
      goal: 'Show Isaura Madder a Turncoat',
      waiting:
        'An easy one first. A Turncoat, out of the harbour. It has two sides, so there is a choice.',
      task: {
        by: 'show',
        person: 'madder',
        wants: { fish: 'turncoat' },
        wrong: 'Lovely. But that has only one side. I asked for the one that has two.',
        lines: [
          'Hold it still. So. It has drawn both sides, and then it has drawn you, and crossed you out.',
        ],
      },
    },
    {
      goal: 'Show her a Watertight Alibi',
      waiting:
        'Now one that does not want to be drawn. A Watertight Alibi. Mind, it will say it was elsewhere.',
      hints: [
        'It lives in the harbour, and in the cistern on the roofs.',
        'It likes fog and rain, and a glow-grub.',
        'It feints. Let it, and stay where you are.',
      ],
      task: {
        by: 'show',
        person: 'madder',
        wants: { fish: 'watertight-alibi' },
        wrong: 'That one has nothing to hide. Look at it. An open face.',
        lines: [
          'It swears that it was never here. And here it is, on paper, twice. How awkward for it.',
        ],
      },
    },
    {
      goal: 'Show her a False Bottom',
      waiting: 'And one with something inside. If the pencil finds that as well, then it is ready.',
      task: {
        by: 'show',
        person: 'madder',
        wants: { fish: 'false-bottom' },
        wrong: 'No. That one is the same all the way through. I can tell by the sound.',
        lines: [
          'It has drawn the trunk. Now it draws what is IN the trunk. ...We shall not look at that.',
          'Take it. It is no use to me: it copies, and I invent. Stand near somebody who can fish.',
          'They lose nothing by it. They will only look at you a little longer than people do.',
        ],
      },
    },
  ],
  prize: { coins: 12_000, xp: 16_000, rod: 'likewise-rod' },
};

export const CITY_QUESTS: readonly Quest[] = [
  A_FISH_FOR_NOBODY,
  A_PARCEL,
  THE_WAY_OVER,
  THE_QUIET_HANDS,
  THE_TENTH_FLOOR,
  THE_SAME_IN_GREY,
];

export const CITY_RODS: readonly Rod[] = [
  {
    id: 'softshoe-rod',
    name: 'Softshoe Rod',
    description: 'It is bound in felt from end to end. The fish never hears who it was.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 340_000,
    level: 75,
    stats: { lure: 56, luck: 158, control: 27, calm: 31, strength: 22_000 },
    gives: { moments: [{ kind: 'tiptoe', from: 0.67 }] },
  },
  // On Sibyl Veil's boards, among the sleeves: the rod of a coat with one pocket too many.
  {
    id: 'second-pocket-rod',
    name: 'Second Pocket',
    description: 'A coat on a stick. There is room in the lining for one that nobody has seen.',
    path: 'sidegrade',
    soldIn: 'undersold',
    price: 460_000,
    level: 85,
    // Two at a time, and for that it waits for them, and is nothing special about which.
    stats: { lure: 12, luck: 96, control: 24, calm: 24, strength: 40_000 },
    gives: { moments: [{ kind: 'pair', share: 0.6, strays: 0.3 }] },
    effect: { kind: 'glint', colors: [0xffd84a, 0xb494f4, 0x4b3a70], rate: 2, burst: 10 },
  },
  // Behind the window on the roofs that five fish of the night open.
  {
    id: 'day-job-rod',
    name: 'Day Job',
    description: 'By day it is a walking stick, and has never been anywhere near your roof.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 1_100_000,
    level: 100,
    stats: { lure: 80, luck: 218, control: 30, calm: 30, strength: 55_000 },
    gives: {
      forms: [
        {
          name: 'The cane',
          times: ['dawn', 'day'],
          gives: {
            stats: { control: 6, calm: 4 },
            stands: 0.12,
            reel: { fill: 1.2 },
            heavier: 1.5,
          },
        },
        {
          name: 'The grapnel',
          times: ['dusk', 'night'],
          gives: {
            moments: [{ kind: 'grapnel', holds: 3.2, seconds: 1.8, stops: 0.8 }],
            heavier: 1.5,
            coat: { id: 'nightsilver', chance: 0.2 },
          },
        },
      ],
      risk: { times: ['dusk', 'night'], most: 5, each: { control: -5, luck: 12 }, heavier: 1.08 },
    },
    effect: { kind: 'glint', colors: [0xffd84a, 0xe6f6ff, 0x4b3a70], rate: 4, burst: 16 },
  },
  // Out of the back of Madder's dye house (`THE_SAME_IN_GREY`).
  {
    id: 'likewise-rod',
    name: 'Likewise',
    description:
      'A frame that draws whatever its neighbour does. In grey, and with no hard feelings.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 520_000,
    level: 92,
    // Alone it is an ordinary rod for less than its level: it is made for company.
    stats: { lure: 48, luck: 150, control: 27, calm: 27, strength: 48_000 },
    gives: { copies: { every: 5, radius: 25, rarest: 'epic' } },
    effect: { kind: 'glint', colors: [0xffffff, 0xcfdcf6, 0x6f7c8a], rate: 3, burst: 14 },
  },
];

export const CITY_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'complaints-box',
    island: 'crookgable',
    name: 'The box for complaints',
    hint: 'The Watch reads everything. Nearly everything.',
    label: 'Look in the box',
    ...onCrookgable(WATCH_BOX.x - 2.2, WATCH_BOX.z + 2),
    y: LAWN,
    reach: 1.6,
    lines: [
      "It is nailed to the back of the Watch's box, and full to the lid. All of them are in one hand.",
      '"Nobody complains here. It is most suspicious. C. R." He has been writing to himself since spring.',
    ],
    prize: { coins: 260, xp: 420 },
  },
  {
    id: 'third-chair',
    island: 'crookgable',
    name: 'The third chair',
    hint: 'Two sit there. There are always three glasses.',
    label: 'Look under the table',
    ...inRoom('crookgable-snug', THIRD_CHAIR.x + 1.3, THIRD_CHAIR.z),
    y: CITY_FLOOR,
    reach: 1.4,
    lines: [
      'Under the table is a drawer, and in the drawer a list: "People who are not here tonight."',
      'It is a long one. Your name has been added at the bottom, very politely, in pencil.',
    ],
    prize: { coins: 260, xp: 420 },
  },
  {
    id: 'garden-on-the-roof',
    island: 'crookgable',
    name: 'A garden on the roof',
    hint: 'Somebody up on the first roofs grows more than they say.',
    label: 'Look among the beans',
    ...onCrookgable(-32.6, 34),
    y: UPPER,
    reach: 1.5,
    lines: [
      'Beans, and between them small flags with names on. Not of the beans. "Thomas, was Edwin."',
      'Somebody has planted one for each. They are all doing well. A tin of worms is for the beans, or for you.',
    ],
    prize: { coins: 220, xp: 400, bait: { id: 'glow-grub', count: 10 } },
  },
  {
    id: 'spare-shoes',
    island: 'crookgable',
    name: 'Forty left shoes',
    hint: 'Whoever mends a roof finds what went through it.',
    label: 'Look at the shoes',
    ...onCrookgable(-14, -24.6),
    y: SLATES,
    reach: 1.6,
    lines: [
      'Behind the pile of slates stand forty shoes in a row, polished, and every one of them a left one.',
      'Each has a label with a street and a date. The last says: "Tonight, about ten. Mind the gutter."',
    ],
    prize: { coins: 260, xp: 420 },
  },
];
