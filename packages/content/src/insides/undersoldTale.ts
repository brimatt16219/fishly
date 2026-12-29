import { at } from '../maps/quayPlaces.ts';
import type { HiddenPlace, Quest, Title, Townsperson } from '../types.ts';
import { inRoom } from './index.ts';
import { MARKET_FLOOR, SMALL_DOOR, STALL_SPOTS } from './undersoldInsides.ts';

/** Behind the boards of a stall, or beside something of its own. */
const behind = (id: keyof typeof STALL_SPOTS, back = 0.95) => {
  const { room, x, z, turn } = STALL_SPOTS[id];
  const way = (turn * Math.PI) / 180;
  const round = (metres: number): number => Math.round(metres * 100) / 100;
  return {
    area: 'lanternquay',
    ...inRoom(room, round(x - Math.sin(way) * back), round(z - Math.cos(way) * back)),
    y: MARKET_FLOOR,
    turn,
    reach: 2.5,
  } as const;
};

/** Who keeps the stalls of Undersold: four people and three who are not. */
export const UNDERSOLD_FOLK: readonly Townsperson[] = [
  {
    id: 'ephraim',
    name: 'Ephraim Latch',
    role: 'Rods and relics',
    ...behind('hooks'),
    greeting: 'Did you knock? Once, or twice?',
    lines: [
      'Three rods and two relics, every night, at one price. I do not come down. I do not go up either.',
      'I answer second knocks. The first is always the wind. The wind has never bought a rod.',
      'What is not on the other stalls tonight is on them tomorrow. Nobody down here has ever run out.',
    ],
    after: {
      quest: 'who-is-it',
      line: 'I left the post up. People keep knocking on it twice now. You have started something.',
    },
    says: [
      {
        when: { rod: 'second-knock-rod' },
        greet: 'Ah. A patient hand.',
        line: 'Did you let the first one go? And who was there? No, do not say. I like to imagine it.',
      },
      {
        when: { done: 'the-quiet-hands' },
        line: 'The house is quiet again, I hear. Whist sent me a letter. It was signed. I have read it twice.',
      },
      {
        when: { rod: 'say-again-rod' },
        line: 'I should not say anything into that shell that you would mind hearing at breakfast.',
      },
      {
        when: { done: 'who-is-it', days: 2 },
        line: 'Somebody knocked three times last night. I did not know what to do. I sat down.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: 'You have let {n} get away. Were those first knocks, or second? It makes a difference to me.',
      },
    ],
  },
  {
    id: 'flannel',
    name: 'Mr Flannel',
    role: 'Lights',
    ...behind('lamps'),
    neck: 1.22,
    greeting: 'I am not staring. It is lit.',
    lines: [
      'I have been fond of every one of these. It never lasts. So I sell them, to people with fish tanks.',
      'The waistcoat is for business. Without it people try to let me out of a window.',
      'I do not go up by day. It is all one lamp up there, and nobody can get near it.',
    ],
    after: {
      quest: 'the-first-one',
      line: 'Still up there, you said. Good. I shall not write. One has to leave some things as they were.',
    },
    says: [
      {
        when: { been: 'mothwick-wood' },
        line: 'You have been to Mothwick Wood. With a net. We need not talk about it. I have a cousin there.',
      },
      {
        when: { bobber: 'quay-lantern' },
        greet: 'Oh. Hello.',
        line: 'Not you. The little lantern on your line. We were speaking. Do go on.',
      },
      {
        when: { done: 'the-first-one', days: 2 },
        line: 'I dreamt that I got there. It was mostly dust. So am I. We got on very well.',
      },
      {
        when: { met: 'long' },
        line: 'You have been away. I looked at a candle for the whole of it. It was a very short relationship.',
      },
    ],
  },
  {
    id: 'verity',
    name: 'Verity Fold',
    role: 'Things to wear',
    ...behind('hats'),
    greeting: 'That is a coat. I can hear it.',
    lines: [
      'I do not see well, and it has never held me back. Everybody looks exactly as I imagine them.',
      'Put it on at the Last Peg, by the market stalls upstairs. The mirror down here is mine, and it is shy.',
      'The shadow is second-hand. The last gentleman stood still too long, and it went home without him.',
    ],
    after: {
      quest: 'a-bow-for-lady-pell',
      line: 'She has not said a word since you bowed. She is not one for words. She is one for hats.',
    },
    says: [
      {
        when: { done: 'a-bow-for-lady-pell', days: 2 },
        line: 'They tell me that Lady Pell is a hat stand. I said, "Then she has done very well for herself."',
      },
      {
        when: { friend: true },
        line: 'There are two of you. One of you is taller, and one of you is worried about it.',
      },
      {
        when: { been: 'raftmarket' },
        line: 'I had a letter from a Juno Truck. It said that she had not written it. A careful woman.',
      },
    ],
  },
  {
    id: 'dab',
    name: 'Dab',
    role: 'Bait and rumours',
    ...behind('worms', 0.85),
    neck: 0.84,
    greeting: 'Do you want to know a SECRET?',
    lines: [
      'There is a market under the BOAT! You did not hear it from me. That is one coin. No, it is free!',
      'The worms are all used. They still go. I tried one. I mean I tried it in the WATER.',
      'The word is on a wall. It is another wall every night. If a friend tells you, that is not cheating!',
    ],
    after: {
      quest: 'told-in-confidence',
      line: 'It has got back to me ALREADY. There is a market under a WHALE now. I never said whale!',
    },
    says: [
      {
        when: { done: 'told-in-confidence', days: 2 },
        line: 'Now it says the whale is for sale! How much is it? Did they SAY how much?',
      },
      {
        when: { number: { of: 'lost', least: 5 } },
        line: 'You LOSE a fish, and then there is a card! It is under the one place where all is weighed! Is that not FUNNY?',
      },
      {
        when: { been: 'smaller-market' },
        line: 'You found the little door! They have a boy who sells rumours, too! He says there are BIG people!',
      },
      {
        when: { number: { of: 'kinds', least: 100 } },
        line: 'You know {n} kinds of fish? Do you know the one that bites if you say its name? No? Nor do I!',
      },
      {
        when: { friend: true },
        greet: 'I told your friend first!',
        line: 'I sold your friend the same secret. You can both keep it! That way it is kept TWICE!',
      },
    ],
  },
  {
    id: 'hob',
    name: 'Hob Lidgate',
    role: 'Things in jars',
    ...behind('jars'),
    greeting: 'Breathe that way, please.',
    lines: [
      'You can keep anything if you are quick with the lid. Rain. A Tuesday. My wife says: a grudge.',
      'They go in a tank. The fish look in at the jar, the jar looks out at the fish. Everybody has something on.',
      'Do not shake the Tuesday. There is a harbour in it, and they will all have to start again.',
    ],
    after: {
      quest: 'fresh-with-the-lid-on',
      line: 'Yours is on the top shelf. It goes off at about four in the morning. I have stopped minding.',
    },
    says: [
      {
        when: { done: 'fresh-with-the-lid-on', days: 2 },
        line: 'I let a customer hear a bit of you. She bought two, and now she is telling people she knows you.',
      },
      {
        when: { been: 'drizzle-end' },
        line: 'Drizzle End? That is where I get it. There is a man there who will not have it called rain.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Thunder up there. I had a jar of that. It is why I have one eyebrow.',
      },
    ],
  },
  {
    id: 'mire',
    name: 'Mrs Mire',
    role: 'Floats',
    ...behind('floats'),
    neck: 0.92,
    greeting: 'Well, sit down. No, not there.',
    lines: [
      'One float a night. If you do not care for it, there is another tomorrow. I shall not be offended. Much.',
      'I have sat by that pool since it was a puddle. Everybody wishes for the same four things.',
      'The hole is quite safe. Put it in your pocket, but not in the same pocket as anything else.',
    ],
    after: {
      quest: 'it-was-in-one-of-them',
      line: 'I am wearing it. It is not mine, and it does not fit. I have never been so well dressed.',
    },
    says: [
      {
        when: { bobber: 'lily-frog' },
        greet: 'I know his mother.',
        line: 'He told her that he was in shipping. I see now what he meant by it.',
      },
      {
        when: { done: 'it-was-in-one-of-them', days: 2 },
        line: 'I found my own ring. I was sitting on it. I have said nothing to anybody, and nor have you.',
      },
      {
        when: { page: { area: 'undersold', share: 1 } },
        line: 'You have had them all up? The old one, too? Did it say anything? I had one in there. From before the Mister.',
      },
    ],
  },
  {
    id: 'moult',
    name: 'Sexton Moult',
    role: 'Buys fish',
    ...behind('fish'),
    neck: 1.02,
    greeting: 'My condolences.',
    lines: [
      'I buy fish at what any stall pays, and I hear them out. Nobody else does. It is a dying trade.',
      'They always say something at the end. It is hardly ever about you.',
      'Those from this pool have a coin or two in them. That is yours. I only want the conversation.',
    ],
    after: {
      quest: 'one-with-something-to-say',
      line: 'I have thought about what yours said. I wrote it down, and then I ate the paper. Force of habit.',
    },
    says: [
      {
        when: { done: 'one-with-something-to-say', days: 2 },
        line: 'Another of them said it, word for word. They must have a school. No. Do not write that down.',
      },
      {
        when: { holding: { special: 'any' } },
        greet: 'Oh, how nicely turned out.',
        line: 'Dressed for it, too. Some of them know beforehand. Keep that one. It has things to do.',
      },
      {
        when: { number: { of: 'landed', least: 500 } },
        line: 'You have brought up {n}. I could fill a book. I did fill a book. Then I was hungry.',
      },
    ],
  },
];

/** Each of them wants one odd thing. */
export const UNDERSOLD_QUESTS: readonly Quest[] = [
  {
    id: 'who-is-it',
    name: 'Who Is It',
    kind: 'errand',
    giver: 'ephraim',
    ask: [
      'I have stood behind this stall for thirty years and never once been knocked for. They just walk up.',
      'There is a post by the crates. Knock on it. Then wait a little, and knock again. I shall do the rest.',
    ],
    steps: [
      {
        goal: 'Knock on the post, and then once more',
        waiting:
          'The post, by the crates. The first one is the wind. I shall look up at the second.',
        task: {
          by: 'find',
          label: 'Knock',
          reach: 1.6,
          inOrder: true,
          spots: [
            { id: 'first-knock', ...inRoom('undersold-upper', -7.8, -0.7), y: MARKET_FLOOR + 0.6 },
            { id: 'second-knock', ...inRoom('undersold-upper', -7.8, -0.5), y: MARKET_FLOOR + 0.6 },
          ],
          reads: [
            'Over at the stall a tall man has put down his cloth, and is looking at the door.',
          ],
        },
      },
      {
        goal: 'See whether Ephraim Latch is in',
        task: {
          by: 'talk',
          person: 'ephraim',
          lines: [
            '"Who is it?" There. I have waited thirty years to say that. Do not answer. It was perfect.',
            'Here. That was to be for the first customer who did it properly. I had put it by under D.',
          ],
        },
      },
    ],
    prize: { coins: 300, xp: 320 },
  },
  {
    id: 'the-first-one',
    name: 'The First One',
    kind: 'errand',
    giver: 'flannel',
    ask: [
      'I sell every light I was ever fond of but one. I could not reach it. I tried for most of a summer.',
      'Would you stand under it for me? On the end of the old quay, at night, and keep still. You cannot miss it.',
    ],
    no: 'No. Quite. It is a lot to ask of somebody on foot.',
    steps: [
      {
        goal: 'Stand still at the end of the quay by night',
        waiting:
          'The very end of the old quay, at night. Look up. You need not say anything. I never did.',
        task: {
          by: 'still',
          ...at.pier(0, 18.2),
          reach: 2.6,
          seconds: 12,
          time: ['night'],
          reads: ['It is up there. It is taking no notice of anybody. It looks well.'],
        },
      },
      {
        goal: 'Tell Mr Flannel that it is still there',
        task: {
          by: 'talk',
          person: 'flannel',
          lines: [
            'And how did it look? No. Do not tell me. Did it ask? No, do not tell me that either.',
            'I had thought that it might have got nearer. They do, sometimes, if you stop trying. Thank you.',
          ],
        },
      },
    ],
    prize: { coins: 350, xp: 380, bait: { id: 'glow-grub', count: 12 } },
  },
  {
    id: 'a-bow-for-lady-pell',
    name: 'A Bow for Lady Pell',
    kind: 'errand',
    giver: 'verity',
    ask: [
      'Lady Pell has been at my stall since dusk and nobody has so much as bowed to her. I am mortified.',
      'She is just there, at the end, very tall and thin, in the green hat. A bow. From the waist. Go on.',
    ],
    steps: [
      {
        goal: 'Bow to Lady Pell, beside the hats',
        waiting:
          'At the end of the stall. She does not turn round. She is not used to manners, down here.',
        task: {
          by: 'emote',
          emote: 'bow',
          ...inRoom('undersold-upper', 7.9, -2.5),
          reach: 1.7,
          reads: ['It is a hat stand. It takes the bow very well.'],
        },
      },
      {
        goal: 'Tell Verity Fold that it is done',
        task: {
          by: 'talk',
          person: 'verity',
          lines: [
            'I heard. She was quite overcome. She has gone stiff as a board.',
            'This is from her. She slipped it to me behind your back. She did not want any fuss.',
          ],
        },
      },
    ],
    prize: { coins: 320, xp: 340 },
  },
  {
    id: 'told-in-confidence',
    name: 'Told in Confidence',
    kind: 'errand',
    giver: 'dab',
    ask: [
      'I have ONE rumour and I have told everybody down here! It has to get OUT. It is going stale!',
      'Tell Pip, by the pond, up on the island! There is a market under a boat! Pip will tell EVERYONE!',
    ],
    steps: [
      {
        goal: 'Tell Pip by the pond about the market',
        waiting: 'Pip! By the pond! Whisper it! If you shout it, it is NEWS, and I do not do news!',
        task: {
          by: 'talk',
          person: 'pip',
          lines: [
            'A market? Under a BOAT? I KNEW it! Is it under the Unsinkable? No. It would be a small one.',
            'I will not tell anyone! Only Nell. And the ducks. And I have to put it in a bottle for Fig!',
          ],
        },
      },
      {
        goal: 'Tell Dab that it is out',
        task: {
          by: 'talk',
          person: 'dab',
          lines: [
            'The DUCKS! That is the best place for it! Ducks go everywhere! They never say who told them!',
            'You can have a share! Rumours do pay, but only if you do not wait for it!',
          ],
        },
      },
    ],
    prize: { coins: 300, xp: 340, bait: { id: 'warm-rumour', count: 10 } },
  },
  {
    id: 'fresh-with-the-lid-on',
    name: 'Fresh, with the Lid On',
    kind: 'errand',
    giver: 'hob',
    ask: [
      'I am out of laughs. I had one left, and it turned into a cough. They do, if there is air in the jar.',
      'Stand here at the boards and give me one. A proper one. I shall be very quick, and I shall not look.',
    ],
    off: 'It has to be a REAL one!',
    steps: [
      {
        goal: 'Laugh into the jar at the stall of Hob Lidgate',
        waiting:
          'Here at the boards. Any time you like. I have the lid in my hand. Do not think about it.',
        task: {
          by: 'emote',
          emote: 'laugh',
          ...inRoom('undersold-lower', 1.9, -4.3),
          reach: 1.7,
          reads: [
            'The lid goes on with a clack. In the jar somebody very like you is still laughing.',
          ],
        },
      },
      {
        goal: 'Ask Hob Lidgate how it came out',
        task: {
          by: 'talk',
          person: 'hob',
          lines: [
            'Oh, that is a good one. It has a bit at the end, hear that? Where you were not sure.',
            'That bit is what people pay for. Here is yours. Never let anybody tell you it is worth nothing.',
          ],
        },
      },
    ],
    prize: { coins: 360, xp: 360 },
  },
  {
    id: 'it-was-in-one-of-them',
    name: 'It Was in One of Them',
    kind: 'errand',
    giver: 'mire',
    ask: [
      'I dropped my ring in that pool. In the spring. Not this spring. Something had it before it sank.',
      'It is in one of them. Fetch me three, will you, and look at what falls out. Take your time. I have.',
    ],
    steps: [
      {
        goal: 'Land three fish from the Coin Pool',
        waiting:
          'Three out of the pool. It is a plain ring. It says "To Mire, with everything" on the inside.',
        task: { by: 'catch', count: 3, area: 'undersold' },
      },
      {
        goal: 'Show Mrs Mire what fell out',
        task: {
          by: 'talk',
          person: 'mire',
          lines: [
            'That is not my ring. That is a curtain ring. That is a curtain ring with a STONE in it.',
            'No, no. It is hers now, whoever she was. I shall look after it. You have been very good.',
          ],
        },
      },
    ],
    prize: { coins: 420, xp: 480 },
  },
  {
    id: 'one-with-something-to-say',
    name: 'A Word from the Deep',
    kind: 'errand',
    giver: 'moult',
    ask: [
      'All night long it is sprats. "Oh no," they say. "Oh no." One does get tired of it, after some years.',
      'Bring me somebody rare to listen to. I shall not buy it. I only want to hear how it puts things.',
    ],
    steps: [
      {
        goal: 'Show Sexton Moult a Rare fish or a rarer one',
        task: {
          by: 'show',
          person: 'moult',
          wants: { rarity: 'rare' },
          lines: [
            'Quiet, please. Yes. Yes. I see. And the lighthouse? No! With a spoon?',
            'I could not possibly repeat it. Here. For your trouble, and for looking the other way just now.',
          ],
          wrong: '"Oh no," it says. There. You heard it. Somebody rarer, if you would.',
        },
      },
    ],
    prize: { coins: 380, xp: 420 },
  },
];

/** What nobody down there points to: they are proud of it, and a little ashamed. */
export const UNDERSOLD_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'smaller-market',
    island: 'lanternquay',
    name: 'The smaller market',
    hint: 'Undersold is undersold. Look low, under a stair.',
    label: 'Look in at the door',
    ...inRoom('undersold-lower', SMALL_DOOR.x, SMALL_DOOR.z + 0.75),
    y: MARKET_FLOOR,
    reach: 1.4,
    lines: [
      'A market, a hand high. Mice in hats, six stalls, and a lamp made of a button. Everything is a crumb.',
      'Over the way in it says "UNDER UNDERSOLD". They have your size, says a mouse. It is not a compliment.',
      'She lets you have one thing at cost: a very small bag of coins. To her it was a very large one.',
    ],
    prize: { coins: 640, xp: 400, bait: { id: 'loud-cheese', count: 20 } },
  },
];

export const UNDERSOLD_TITLES: readonly Title[] = [
  { id: 'knows-a-boat', name: 'Knows a Boat', earn: { by: 'places', ids: ['smaller-market'] } },
  { id: 'small-change', name: 'Kept the Change', earn: { by: 'page', area: 'undersold' } },
];
