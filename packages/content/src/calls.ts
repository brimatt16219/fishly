import type { DaftId, RarityId } from './types.ts';

/**
 * What a player calls out over a fish they have landed, in a bubble over their head that
 * those near can read. The room picks one that fits (`packages/shared/src/calls.ts`): by
 * how rare the fish is, by what kind of animal, by how large or how new it is. It never
 * picks the same one twice running.
 *
 * Lines are numbered by their place in this list, which is sent in place of the words. So
 * add new ones wherever they belong: page and room always have the same list.
 *
 * How to write one: short, said aloud by somebody with wet sleeves, and about any fish of
 * its sort, never about one species. From Legendary up they shout.
 */

/** How rare the fish is, in five steps. */
export type CallTier = 'plain' | 'good' | 'fine' | 'grand' | 'wonder';
export const CALL_TIERS: Readonly<Record<RarityId, CallTier>> = {
  common: 'plain',
  uncommon: 'good',
  rare: 'good',
  epic: 'fine',
  legendary: 'grand',
  mythic: 'grand',
  exotic: 'wonder',
  prismatic: 'wonder',
  secret: 'wonder',
  divine: 'wonder',
};

/** What sort of animal it is, by its look alone. Most fish are none of these. */
export const CALL_KINDS = ['crab', 'ray', 'eel', 'jelly', 'arms', 'shell'] as const;
export type CallKind = (typeof CALL_KINDS)[number];

/** Something about this very catch. */
export const CALL_EVENTS = [
  'new',
  'giant',
  'tiny',
  'shiny',
  'coat',
  'famous',
  'second',
  'clean',
  'lava',
  'rain',
  'night',
  'heavy',
] as const;
export type CallEvent = (typeof CALL_EVENTS)[number];

export interface Call {
  line: string;
  /** Exactly one of the four: what it is said about. */
  tier?: CallTier;
  kind?: CallKind;
  event?: CallEvent;
  daft?: DaftId;
}

const of = <T extends Omit<Call, 'line'>>(about: T, lines: readonly string[]): Call[] =>
  lines.map((line) => ({ line, ...about }));

export const CALLS: readonly Call[] = [
  ...of({ tier: 'plain' }, [
    'There you are.',
    'Small, but it meant it.',
    'That is supper started.',
    'Hello. You will do.',
    'Somebody had to bite.',
    'It counts!',
    'Not the one I meant. Nice, though.',
    'It looked bigger down there.',
    'Do not look at me like that.',
    'A fish! On purpose!',
    'That is one more than none.',
    'You again?',
    'Mind the splash.',
    'Well, it is not a boot.',
    'Into the bag with you.',
    'Nobody saw me miss the first one.',
    'It put up a good think.',
    'That will keep the cat quiet.',
    'It was this or a nap.',
    'I know your mother.',
    'Wet. Very wet.',
    'My sleeve is full of sea again.',
    'One for the pan.',
    'I felt that one coming. Nearly.',
    'Slippery, polite, and mine.',
    'It let go of the worm. Too late.',
  ]),
  ...of({ tier: 'good' }, [
    'Oh, that is a good one.',
    'Now we are fishing!',
    'Did you see it turn?',
    'Somebody hold my hat.',
    'It had other plans today.',
    'That one read the book on it.',
    'Ha! Who is patient now?',
    'I take back what I said about this spot.',
    'Look at the colours on that!',
    'Not bad for wet socks.',
    'It fought like my grandmother.',
    'Please be looking, somebody.',
    'I shall be telling this one twice.',
    'Easy. Easy. EASY. Yes!',
    'And that is how it is done. I think.',
    'You are going to the front of the bag.',
    'I had a feeling about today.',
    'The rod did it. I only watched.',
  ]),
  ...of({ tier: 'fine' }, [
    'Would you look at THAT!',
    'My arms! My arms are worth it!',
    'Nobody move. Nobody breathe.',
    'I am going to need a bigger story.',
    'That is going over the fireplace. I need a fireplace.',
    'Is anybody seeing this?',
    'I am not crying. That is sea.',
    'Oh, you beauty. Oh, you absolute menace.',
    'Write this down! What day is it?',
    'It nearly had me!',
    'Somebody ring something!',
    'I will never wash this rod.',
  ]),
  ...of({ tier: 'grand' }, [
    'HOLD THE LAMP! LOOK! LOOK!',
    'THEY WERE RIGHT ABOUT IT!',
    'I HAVE GOT IT! IT HAS GOT ME!',
    'TELL EVERYBODY! TELL THEM TWICE!',
    'IT IS REAL! IT IS HEAVY! IT IS MINE!',
    'MY KNEES! MY HEART! MY FISH!',
    'RING THE BELL! ANY BELL!',
    'I SAID SO! NOBODY LISTENED!',
    'LOOK WHAT THE SEA WAS HIDING!',
    'THAT WAS NOT A ROCK AFTER ALL!',
    'SONGS, PLEASE! AT LEAST THREE!',
    'I AM NEVER GOING HOME!',
  ]),
  ...of({ tier: 'wonder' }, [
    'I DO NOT THINK THAT IS A FISH!',
    'WHAT IS IT? WHAT IS IT?',
    'IS IT ALLOWED TO DO THAT?',
    'NOBODY WILL EVER BELIEVE ME!',
    'I ONLY WANTED SUPPER!',
    'EVERYBODY! COME QUIETLY! AND HURRY!',
  ]),
  // ---- By the sort of animal
  ...of({ kind: 'crab' }, [
    'Ow. Ow. Ow. Hello.',
    'Mind the front end!',
    'It is shaking hands. Hard.',
    'Sideways into the bag, please.',
    'Fingers! I need those!',
    'More legs than I had planned for.',
  ]),
  ...of({ kind: 'ray' }, [
    'I have caught a tablecloth!',
    'Like lifting a door out of a pond.',
    'Flat, and proud of it.',
    'Somebody take the other end.',
    'It waved at me!',
  ]),
  ...of({ kind: 'eel' }, [
    'Which end is it?',
    'There is more. There is still more.',
    'It has tied itself. And me.',
    'Stop writing your name on my arm!',
    'I had it. I have it. I had it.',
  ]),
  ...of({ kind: 'jelly' }, [
    'I am not touching that.',
    'It wobbled at me.',
    'Pudding, and it is cross.',
    'No bones about it.',
  ]),
  ...of({ kind: 'arms' }, [
    'It has more hands than I have!',
    'Let go of the rod. All of you.',
    'That is my hat. Give it back.',
    'It is hugging the reel.',
  ]),
  ...of({ kind: 'shell' }, [
    'It brought its own house!',
    'Knock, knock.',
    'It has gone in. It will be out later.',
    'Solid. Do not drop it on a foot.',
    'Somebody is home!',
  ]),
  // ---- By what is special about the catch
  ...of({ event: 'new' }, [
    'I have never seen one of those!',
    'Now what are you?',
    'A new one! Where is my pencil?',
    'That was not in any picture.',
    'Pleased to meet you!',
    'Somebody ought to give that a name.',
  ]),
  ...of({ event: 'giant' }, [
    'IT IS AS BIG AS A BOAT! A SMALL BOAT!',
    'That is not one fish. That is a crew.',
    'What have they been FEEDING it?',
    'Mind out! Mind out! Mind OUT!',
    'It ate all the others!',
  ]),
  ...of({ event: 'tiny' }, [
    'I have had bigger in my tea.',
    'Is that all of it?',
    'Shh. It is only little.',
    'Do not laugh. It can hear you.',
    'I could post it.',
  ]),
  ...of({ event: 'heavy' }, [
    'As heavy as a piano, and it knows no tunes!',
    'My back! Put that on the bill!',
    'The dock went down a little.',
    'I have pulled up the plug, I think.',
    'Three of me would not weigh that!',
  ]),
  ...of({ event: 'shiny' }, [
    'IT SHINES! LOOK AT IT SHINE!',
    'Ooh. Shut your eyes. Now open them.',
    'I can see my face in it! I look delighted!',
    'Who has been polishing the sea?',
  ]),
  ...of({ event: 'coat' }, [
    'Who dressed you?',
    'It has come as something!',
    'That is not how they usually look.',
    'Out of the ordinary, that. All over.',
  ]),
  ...of({ event: 'famous' }, [
    'IT IS THAT ONE! THE ONE THEY TELL OF!',
    'I know that face! EVERYBODY knows that face!',
    'My grandfather lost his hat to you!',
    'Would you sign my bag?',
  ]),
  ...of({ event: 'second' }, [
    'Two! TWO! I have two!',
    'It brought a friend.',
    'One each! No, both mine.',
  ]),
  ...of({ event: 'clean' }, [
    'It never got away from me. Not once.',
    'Neat as a pin.',
    'Did not spill a drop.',
    'I would like that one written up.',
  ]),
  ...of({ event: 'lava' }, [
    'Hot! Hot! Hot! Mine! Hot!',
    'It comes ready cooked, and livid.',
    'Has anybody got a very long spoon?',
    'I can smell my eyebrows.',
  ]),
  ...of({ event: 'rain' }, [
    'I cannot tell which of us is wetter.',
    'Worth every drop down my neck.',
    'It thinks that this is nice weather.',
  ]),
  ...of({ event: 'night' }, [
    'Sorry! Sorry! Did I wake anybody?',
    'Quietly now. It has a bedtime.',
    'Past midnight, and the best one yet.',
  ]),
  // ---- Daft bait
  ...of({ daft: 'tears' }, [
    'It is only the onion. It is ONLY the onion.',
    'Has anybody got a hanky? The fish needs it.',
    'We are all being very brave.',
    'There, there. There, there. THERE, there.',
  ]),
  ...of({ daft: 'hiccups' }, [
    'Got it! Hic. Got it! Hic.',
    'Somebody give it a - hic - a fright!',
    'Hold your breath, fish. Hic. And me.',
    'It is not - hic - catching. Hic.',
  ]),
  ...of({ daft: 'squeaks' }, [
    'That was the duck. That was the DUCK.',
    'Squeak.',
    'It squeaked first!',
    'I have made a fool of a fish.',
  ]),
];
