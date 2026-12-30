import { ROCK, SAND } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { CINDERBLOOM_AT } from './cinderbloomBeds.ts';
import { GLASSWRACK_AT } from './glasswrack.ts';
import { BLUFF, KITEHOOK_AT } from './kitehookBluff.ts';

/** Somebody at a spot round a place's own middle. */
const at = (
  middle: { x: number; z: number },
  x: number,
  z: number,
  person: Omit<Townsperson, 'area' | 'x' | 'z'>,
): Townsperson => ({
  ...person,
  area: 'lanternquay',
  x: Math.round((middle.x + x) * 100) / 100,
  z: Math.round((middle.z + z) * 100) / 100,
});

/** The people of the Ember Isles. Every line must be true of the game, as in `townsfolk.ts`. */
export const EMBER_FOLK: readonly Townsperson[] = [
  at(GLASSWRACK_AT, 2.8, -1.4, {
    id: 'lettice',
    name: 'Lettice Gaffer',
    role: 'Glassblower',
    y: SAND,
    turn: 45,
    reach: 2.2,
    greeting: 'Mind your feet. It is sharp.',
    lines: [
      'Lightning comes down here as if it had lost something. Every stroke leaves a tree. I stopped counting.',
      'The kiln is for anybody. A fish gives the colour, a part the shape, and a bait goes in the bubble.',
      'I show you how it will come out before I take your fish. Glass is honest. It is people who say "surprise me".',
      'No two of mine float alike. None of them catches any better for it, and neither will yours.',
    ],
    after: {
      quest: 'a-coal-that-kept',
      line: 'Your coal is still in. I blow on it in the mornings, and it blows back.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'DUCK!',
        line: 'Every one that comes down is another tree by the morning. I have a forest. I had wanted a lawn.',
      },
      {
        when: { weather: ['clear'] },
        line: 'There is nothing in the sky at all. I do not trust it. It is only taking aim.',
      },
      {
        when: { time: ['night'] },
        line: 'I blow the best ones at night. By day one sees the glass. At night one sees what is in it.',
      },
      {
        when: { done: 'a-coal-that-kept', days: 3 },
        line: 'The driftwood is out of work, so I made a chair of it. I sit and look at the coal. We are both warm.',
      },
    ],
  }),
  at(CINDERBLOOM_AT, 2.9, -2.7, {
    id: 'fennimore',
    name: 'Fennimore Tilth',
    role: 'Gardener',
    y: ROCK,
    turn: 45,
    reach: 2.2,
    greeting: 'Slowly, slowly. They hear you.',
    lines: [
      'Every fish has a loose scale. Put one in warm ash, and it thinks again about what it was.',
      'The rarer the fish, the rarer the flower, and the longer it takes. I have never found a way to hurry one.',
      'What flowers will keep. Go home, sleep, come back in a month. It will be standing there, waiting for you.',
      'Each flower has one caller. It comes to the pool the once, for whoever planted it, and then the bed is free.',
    ],
    after: {
      quest: 'three-callers',
      line: 'There is a fourth. It needs a scale from something people tell stories about, and most of a day.',
    },
    says: [
      {
        when: { been: 'quarterholm' },
        line: 'Hesper Lammas sent me a snowdrop. I have never seen anything try so hard. I kept the ash. It has a pot.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'The wind is how they travel. I found one in my hat once. It had already put down roots.',
      },
      {
        when: { season: ['spring'] },
        line: 'Is it spring where you come from? In ash there is only the one season. It is called careful.',
      },
      {
        when: { done: 'room-for-one-more', days: 2 },
        line: 'Your name is on the slate now. I found the chalk. It was behind my ear, where I look last.',
      },
    ],
  }),
  at(KITEHOOK_AT, 1.6, -3, {
    id: 'swithin',
    name: 'Swithin Spool',
    role: 'Kite-maker',
    y: BLUFF.top,
    turn: 70,
    reach: 2.2,
    pose: 'leans',
    neck: 1.23,
    greeting: 'She is pulling well today!',
    lines: [
      'This cloud is a young one, and carries nothing. Up at the brink it does. Here we hang the bait from a kite.',
      'Stand at the brink and hold. Up she goes. Let go when the bait is as high as you want it.',
      'Some of them never leave the cloud, some go about over it, and some only come where it is thin and blue.',
      'If you hold too long she comes down again, and then she goes up again. She has all day, and so do I.',
    ],
    after: {
      quest: 'three-heights',
      line: 'That is your own kite up there now. I only hold on to it when you are out.',
    },
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Hold on to my legs!',
        line: 'In a wind like this she could lift a cow. I know, because of the cow.',
      },
      {
        when: { weather: ['fog'] },
        line: 'The cloud has come down to us today. It saves a great deal of string.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'Her bones are Fen reed, from Jory Withy. They bend, and they do not complain. I had an aunt like that.',
      },
      {
        when: { done: 'three-heights', days: 2 },
        line: 'Dorcas says that a sheet went over last night with nobody holding it. We both took off our hats.',
      },
    ],
  }),
  at(KITEHOOK_AT, -2.7, 4.5, {
    id: 'dorcas',
    name: 'Dorcas Mangle',
    role: 'Laundress',
    y: BLUFF.top,
    turn: 45,
    reach: 2.2,
    greeting: 'Dry in a minute, up here.',
    lines: [
      'They send me their washing from three islands. There is no wind like it for drying, or for losing things.',
      'I buy fish too. The scale is for soap, but it does not know the difference.',
      'I hung a ray out once with the sheets. It gave me such a look that I turned it round, to its good side.',
    ],
    after: {
      quest: 'what-the-wind-had',
      line: 'All five are back on the line. Three are gone again, but that is the wind for you.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Get it IN! Get it IN!',
        line: 'Forty pegs! It waits until I have done the last one. I have tried stopping at thirty-nine. It knows.',
      },
      {
        when: { been: 'slagwater-cut' },
        line: "Crispin Scaldwell's shirts are mostly hole. I wash round the edges, and hang them up by what is left.",
      },
      {
        when: { done: 'what-the-wind-had', days: 3 },
        line: "Nobody has come for the fifth one. I have ironed it all the same. It must be somebody's best.",
      },
    ],
  }),
];
