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
  }),
  at(KITEHOOK_AT, 4.1, -2.2, {
    id: 'swithin',
    name: 'Swithin Spool',
    role: 'Kite-maker',
    y: BLUFF.top,
    turn: 70,
    reach: 2.2,
    greeting: 'She is pulling well today!',
    lines: [
      'You cannot throw a line into a cloud. It has nothing to land on. So we hang it from a kite.',
      'Stand at the brink and hold. Up she goes. Let go when the bait is as high as you want it.',
      'Some of them never leave the cloud, some go about over it, and some only come where it is thin and blue.',
      'If you hold too long she comes down again, and then she goes up again. She has all day, and so do I.',
    ],
    after: {
      quest: 'three-heights',
      line: 'That is your own kite up there now. I only hold on to it when you are out.',
    },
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
  }),
];
