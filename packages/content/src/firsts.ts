import type { Earn, RarityId, Season, Title, Weather } from './types.ts';

/**
 * The page of Firsts at the back of the book (task 5.54): small things a player has seen, done,
 * met or been daft enough for, one time. Each is only one's own: nobody is told who was first
 * in the world. They pay nothing. So many of them give a title, long before the last, since
 * nobody is meant to go through them as a list: the page shows what one has, and a few hints.
 *
 * A first is one of three sorts to the room (`apps/server/src/room/Firsts.ts`):
 *
 * - what a save tells already (`earn`, `count`, `been`, `person`): it counts at once for
 *   whoever did it before this page was there;
 * - what one stands in (`stood`), looked at once a second, out of doors;
 * - a fish as it is landed (`landed`), and a few things that happen (`did`).
 *
 * Ids are saved. Never change one.
 */
export const FIRST_KINDS = ['seen', 'done', 'met', 'daft'] as const;
export type FirstKind = (typeof FIRST_KINDS)[number];

/** Things that the room counts. */
export type FirstCount =
  | 'quests'
  | 'people'
  | 'rods'
  | 'bosses'
  | 'places'
  | 'pets'
  | 'pages'
  | 'friends'
  | 'tiny'
  | 'blessed';

export type FirstDeed =
  /** Something bit, and nobody struck. */
  | 'missed'
  /** One that had got away was landed after all. */
  | 'back'
  /** A game of draughts was played to its end on the board. */
  | 'draughts';

/** What has to be so at one moment. Whatever is left out does not matter. */
export interface FirstScene {
  weather?: Weather;
  season?: Season;
  /** Hours of the game's day, the second not included. It may go past midnight. */
  hours?: { from: number; to: number };
  /** On the ground or the water of this place in the sea. */
  place?: string;
  /** Aboard a boat, this one if it is named; at its helm, or as somebody's guest. */
  afloat?: true;
  boat?: string;
  helm?: true;
  guest?: true;
  /** An emote, by its id. Any seat is `sit`. */
  pose?: string;
  /** At least so many others about, or nobody at all. */
  company?: number;
  alone?: true;
  /** It has to stay so for this many seconds, without a step. */
  still?: number;
}

/** What the fish has to be, and what it was landed with. */
export interface FirstCatch extends Pick<FirstScene, 'weather' | 'afloat' | 'boat'> {
  rarity?: RarityId;
  atLeastGrams?: number;
  atMostGrams?: number;
  clean?: true;
  lava?: true;
  shoal?: true;
  /** Two on one line. */
  second?: true;
  rod?: string;
  bait?: string;
  bobber?: string;
  /** An animal of one's own, by its kind, has come along. */
  pet?: string;
  /** So many of one species in a row. */
  inARow?: number;
}

export type FirstBy =
  | { by: 'earn'; earn: Earn }
  | { by: 'count'; of: FirstCount; least: number }
  | { by: 'been'; place: string }
  | { by: 'person'; person: string }
  | ({ by: 'stood' } & FirstScene)
  | ({ by: 'landed' } & FirstCatch)
  | { by: 'did'; did: FirstDeed };

export interface First {
  id: string;
  kind: FirstKind;
  name: string;
  /** What the page says once one has it. */
  words: string;
  /** What the page says before, for the few that it shows. */
  hint: string;
  how: FirstBy;
}

/** Id, name, the words once one has it, and the hint before. */
type Row = readonly [id: string, name: string, words: string, hint: string, how: FirstBy];
const listed = (kind: FirstKind, rows: readonly Row[]): First[] =>
  rows.map(([id, name, words, hint, how]) => ({ id, kind, name, words, hint, how }));

const earn = (what: Earn): FirstBy => ({ by: 'earn', earn: what });
const count = (of: FirstCount, least: number): FirstBy => ({ by: 'count', of, least });
const been = (place: string): FirstBy => ({ by: 'been', place });
const person = (id: string): FirstBy => ({ by: 'person', person: id });
const stood = (scene: FirstScene): FirstBy => ({ by: 'stood', ...scene });
const landed = (fish: FirstCatch): FirstBy => ({ by: 'landed', ...fish });

const SEEN: readonly Row[] = [
  [
    'rain',
    'Wet Hair',
    'It rained, and you were in it.',
    'Be out in the rain.',
    stood({ weather: 'rain' }),
  ],
  [
    'fog',
    'No Boots to Speak Of',
    'The fog came up past your boots, and they were not seen again until noon.',
    'Be out in the fog.',
    stood({ weather: 'fog' }),
  ],
  [
    'wind',
    'One Hand on the Hat',
    'A wind blew from the side, as they do.',
    'Be out in the wind.',
    stood({ weather: 'wind' }),
  ],
  [
    'storm',
    'Loud Overhead',
    'You were out in a storm. The sky was cross with somebody else.',
    'Be out in a storm.',
    stood({ weather: 'storm' }),
  ],
  [
    'rainbow',
    'Seven at Once',
    'A rainbow. You counted the colours, to be sure.',
    'Look up when the rain and the sun cannot agree.',
    stood({ weather: 'rainbow' }),
  ],
  [
    'eclipse',
    'Lunch in the Dark',
    'Something stood before the sun, and then thought better of it.',
    'Be out when the sun is covered.',
    stood({ weather: 'eclipse' }),
  ],
  [
    'falling-stars',
    'Lost Count at Forty',
    'The stars came down in handfuls.',
    'Be out on a night of falling stars.',
    stood({ weather: 'stars' }),
  ],
  [
    'aurora',
    'Somebody Shook the Sky',
    'Green, and then rose, and then you remembered to breathe.',
    'Be out under the northern light.',
    stood({ weather: 'aurora' }),
  ],
  [
    'first-light',
    'Before the Gulls',
    'You saw the sun come up over Lanternquay.',
    'Stand on Lanternquay at five in the morning.',
    stood({ place: 'lanternquay', hours: { from: 5, to: 6 } }),
  ],
  [
    'lamps-lit',
    'One After Another',
    'You were there as the lamps of Lanternquay came on.',
    'Stand on Lanternquay at dusk.',
    stood({ place: 'lanternquay', hours: { from: 18, to: 19 } }),
  ],
  [
    'midnight-sea',
    'Nobody Else Out',
    'The sea at midnight, with nobody else in it.',
    'Be out in a boat at midnight, alone.',
    stood({ afloat: true, alone: true, hours: { from: 0, to: 1 } }),
  ],
  [
    'storm-at-sea',
    'It Looked Smaller From the Pier',
    'You were in a boat, in a storm, and thought of the pier.',
    'Be out in a boat in a storm.',
    stood({ afloat: true, weather: 'storm' }),
  ],
  [
    'fog-at-sea',
    'Which Way Was It',
    'Fog on the sea. You are fairly sure that it was this way.',
    'Be out in a boat in the fog.',
    stood({ afloat: true, weather: 'fog' }),
  ],
  [
    'away',
    'Not Home',
    'You set foot on a shore that was not your own.',
    'Go ashore somewhere else.',
    count('places', 1),
  ],
  [
    'five-shores',
    'Sand From All Over',
    'Five shores, and some of each still in your boots.',
    'Go ashore at five places.',
    count('places', 5),
  ],
  [
    'fifteen-shores',
    'The Chart Fills Up',
    'Fifteen shores. The chart has more ink on it than paper.',
    'Go ashore at fifteen places.',
    count('places', 15),
  ],
  [
    'thirty-shores',
    'Ask Me the Way',
    'Twenty-five shores. People have begun to ask you.',
    'Go ashore at twenty-five places.',
    count('places', 25),
  ],
  [
    'the-steps',
    'Pink All the Way Down',
    'You saw Coral Steps, and how far down it goes.',
    'Go to where the coral has stairs.',
    been('coral-steps'),
  ],
  [
    'the-fen',
    'It Hummed',
    'You came to Mistmere Fen, and something there hummed.',
    'Go to where the mist lives.',
    been('mistmere-fen'),
  ],
  [
    'the-mountain',
    'Warm Underfoot',
    'You stood on a mountain that was asleep.',
    'Go to the mountain that smokes.',
    been('emberjaw-caldera'),
  ],
  [
    'the-ice',
    'Breath Like a Kettle',
    'You came to Frostspire Reach and saw your own breath.',
    'Go to where it is cold.',
    been('frostspire-reach'),
  ],
  [
    'the-jungle',
    'Something Dripped on You',
    'Swelter. It has been dripping since before there were people.',
    'Go to where the rain has a temple.',
    been('swelter'),
  ],
  [
    'the-crown',
    'What Was Left Standing',
    'You saw what the storm left of Stormcrown.',
    'Go to where the storm never goes home.',
    been('stormcrown-isles'),
  ],
  [
    'the-spire',
    'The Rest Is Downstairs',
    'A spire stood out of the sea, and under it was all the rest.',
    'Go to where the sea sings.',
    been('sunken-choir'),
  ],
  [
    'the-hollow',
    'Older Than Wood',
    'You stood in a light that had been there for a very long time.',
    'Go to where it is always one afternoon.',
    been('old-daylight'),
  ],
  [
    'the-air',
    'Mind the Edge',
    'You stood on an island that did not stand on anything.',
    'Go to where the islands hang.',
    been('the-dangles'),
  ],
  [
    'two-skies',
    'Two Skies',
    'Skyglass Flats by night: one sky above, one below, and you between.',
    'Stand on Skyglass Flats late at night.',
    stood({ place: 'skyglass-flats', hours: { from: 22, to: 4 } }),
  ],
  [
    'hand-closes',
    'It Closed',
    'You were in the Open Palm as the fingers came over.',
    'Be in the Open Palm at six in the evening.',
    stood({ place: 'open-palm', hours: { from: 18, to: 19 } }),
  ],
  [
    'red-night',
    'Lit From the Wrong Side',
    'Emberjaw by night. The light comes from below.',
    'Stand on the mountain that smokes, at night.',
    stood({ place: 'emberjaw-caldera', hours: { from: 22, to: 4 } }),
  ],
];

const DONE: readonly Row[] = [
  [
    'first-fish',
    'One, to Begin With',
    'You landed a fish. The sea has not noticed yet.',
    'Land a fish.',
    earn({ by: 'catches', catches: 1 }),
  ],
  [
    'hundred-fish',
    'A Hundred, Give or Take',
    'You landed a hundred fish.',
    'Land a hundred fish.',
    earn({ by: 'catches', catches: 100 }),
  ],
  [
    'thousand-fish',
    'It Has Noticed Now',
    'You landed a thousand fish.',
    'Land a thousand fish.',
    earn({ by: 'catches', catches: 1000 }),
  ],
  [
    'ten-thousand-fish',
    'Somebody Ought to Say Something',
    'You landed ten thousand fish.',
    'Land ten thousand fish.',
    earn({ by: 'catches', catches: 10_000 }),
  ],
  [
    'rare',
    'Not One You See Every Day',
    'You landed a Rare one.',
    'Land a Rare fish.',
    earn({ by: 'rarity', rarity: 'rare' }),
  ],
  [
    'epic',
    'Called the Others Over',
    'You landed an Epic one.',
    'Land an Epic fish.',
    earn({ by: 'rarity', rarity: 'epic' }),
  ],
  [
    'legendary',
    'Had to Sit Down',
    'You landed a Legendary one.',
    'Land a Legendary fish.',
    earn({ by: 'rarity', rarity: 'legendary' }),
  ],
  [
    'mythic',
    'Told Nobody for an Hour',
    'You landed a Mythic one. For an hour it was only yours.',
    'Land a Mythic fish.',
    earn({ by: 'rarity', rarity: 'mythic' }),
  ],
  [
    'giant',
    'Mind the Doorway',
    'You landed a Giant.',
    'Land a Giant.',
    earn({ by: 'giant', species: 1 }),
  ],
  [
    'tiny',
    'There It Is, Look',
    'You landed a Tiny one. It is there. No, there.',
    'Land a Tiny one.',
    count('tiny', 1),
  ],
  [
    'shiny',
    'It Caught the Light',
    'You landed a Shiny one.',
    'Land a Shiny fish.',
    earn({ by: 'shiny', species: 1 }),
  ],
  [
    'blessed',
    'Warm to the Touch',
    'You landed a Blessed one.',
    'Land a Blessed fish.',
    count('blessed', 1),
  ],
  [
    'coat',
    'Dressed for It',
    'You landed a fish in a coat.',
    'Land a fish that wears a coat.',
    earn({ by: 'coats', coats: 1 }),
  ],
  [
    'ten-coats',
    'A Good Wardrobe',
    'You have seen ten coats, all of them on fish.',
    'See ten different coats on fish.',
    earn({ by: 'coats', coats: 10 }),
  ],
  [
    'clean',
    'Not a Drop Spilt',
    'You landed one clean.',
    'Land a fish without once letting it off the bar.',
    landed({ clean: true }),
  ],
  [
    'clean-epic',
    'Hands Like a Clockmaker',
    'You landed an Epic one clean.',
    'Land an Epic fish clean.',
    landed({ clean: true, rarity: 'epic' }),
  ],
  [
    'two-at-once',
    'And Another',
    'Two came up on the one line.',
    'Have two fish on one line.',
    landed({ second: true }),
  ],
  [
    'shoal',
    'They Were All In',
    'You landed one out of a shoal, and the others did not mind.',
    'Land a fish out of a shoal.',
    landed({ shoal: true }),
  ],
  [
    'lava',
    'Handle With Tongs',
    'You landed a fish out of fire.',
    'Land a fish out of something that is not water.',
    landed({ lava: true }),
  ],
  [
    'from-a-boat',
    'Over the Side',
    'You landed one from a boat.',
    'Land a fish from a boat.',
    landed({ afloat: true }),
  ],
  [
    'heavier-than-you',
    'It Weighed More Than You',
    'A hundred kilos, and all of them pulled.',
    'Land a fish of a hundred kilos.',
    landed({ atLeastGrams: 100_000 }),
  ],
  [
    'a-tonne',
    'They Sent for a Crane',
    'You landed a tonne of fish, in one piece.',
    'Land a fish of a tonne.',
    landed({ atLeastGrams: 1_000_000 }),
  ],
  [
    'driftwood-legend',
    'With the First Stick',
    'You landed a Legendary one on a Driftwood Rod. The rod has said nothing since.',
    'Land a Legendary fish with the rod you began with.',
    landed({ rod: 'driftwood-rod', rarity: 'legendary' }),
  ],
  [
    'came-back',
    'We Meet Again',
    'It got away once. Not twice.',
    'Land a fish that got away from you before.',
    { by: 'did', did: 'back' },
  ],
  [
    'chest',
    'X, as Marked',
    'You dug, and there was a chest.',
    'Dig where a map says.',
    earn({ by: 'chests', chests: 1 }),
  ],
  [
    'quest',
    'Somebody Asked You To',
    'You saw an errand through to the end.',
    'Finish a quest.',
    count('quests', 1),
  ],
  [
    'ten-quests',
    'Known to Be Useful',
    'You saw ten errands through.',
    'Finish ten quests.',
    count('quests', 10),
  ],
  [
    'fifty-quests',
    'Never Learned to Say No',
    'You saw fifty errands through.',
    'Finish fifty quests.',
    count('quests', 50),
  ],
  [
    'five-rods',
    'One for Each Finger',
    'You own five rods, and two hands.',
    'Own five rods.',
    count('rods', 5),
  ],
  [
    'boss',
    'Exactly as Big as It Looked',
    'You were there when one of the great ones gave in.',
    'Beat one of the great ones.',
    count('bosses', 1),
  ],
  [
    'hunt',
    'All Pull',
    'You held on to a great fish with everybody else.',
    'Land the fish of a hunt.',
    earn({ by: 'hunts', kinds: 1 }),
  ],
  [
    'page',
    'Nothing Left to Draw',
    'You filled a page of the book.',
    'Finish a page of the book.',
    count('pages', 1),
  ],
  [
    'week',
    'A Week Well Spent',
    'You filled a Tide Table.',
    'Fill the Tide Table of a week.',
    earn({ by: 'cards', cards: 1 }),
  ],
];

const MET: readonly Row[] = [
  [
    'first-word',
    'How Do You Do',
    'You talked to somebody.',
    'Talk to somebody.',
    count('people', 1),
  ],
  [
    'ten-people',
    'Good With Faces',
    'You have talked to ten people.',
    'Talk to ten people.',
    count('people', 10),
  ],
  [
    'forty-people',
    'Less Good With Names',
    'You have talked to forty people, and remember most.',
    'Talk to forty people.',
    count('people', 40),
  ],
  [
    'hundred-people',
    'Half the Sea Says Good Morning',
    'You have talked to a hundred people.',
    'Talk to a hundred people.',
    count('people', 100),
  ],
  [
    'friend',
    'One to Wave To',
    'You made a friend, with a rod of their own.',
    'Make friends with another player.',
    count('friends', 1),
  ],
  [
    'three-about',
    'Quite a Crowd',
    'There were four of you in one spot, and room for all.',
    'Stand about with three other players.',
    stood({ company: 3 }),
  ],
  [
    'as-a-guest',
    'Somebody Else Steers',
    'You went aboard a boat that was not yours, and were welcome.',
    'Go aboard the boat of another player.',
    stood({ guest: true }),
  ],
  [
    'an-animal',
    'It Chose You',
    'An animal has taken you on.',
    'Win over an animal.',
    count('pets', 1),
  ],
  [
    'four-animals',
    'Somebody Has to Feed Them',
    'Four animals have taken you on, and dinner is at six.',
    'Win over four animals.',
    count('pets', 4),
  ],
  [
    'all-animals',
    'No Room on the Bed',
    'Ten animals. You sleep on the floor.',
    'Win over ten animals.',
    count('pets', 10),
  ],
  [
    'met-ida',
    'Paid in Coins',
    'You met Ida Fairlead, who buys what you catch and asks no questions.',
    'Talk to whoever buys fish on Lanternquay.',
    person('ida'),
  ],
  [
    'met-pip',
    'Small and in Charge',
    'You met Pip.',
    'Talk to the smallest person on Lanternquay.',
    person('pip'),
  ],
  [
    'met-nil',
    'Nobody by Name',
    'You met Constance Nil.',
    'Somebody is called nothing at all.',
    person('nil'),
  ],
  [
    'met-sill',
    'Never Got Round to Leaving',
    'You met Marjorie Sill, who was swallowed once and stayed.',
    'Somebody keeps an inn inside a whale.',
    person('marjorie'),
  ],
  [
    'met-odd-gate',
    'It Was a Gate',
    'You talked to a gate, and it had the better of it.',
    'One of the gates of the sea has opinions.',
    person('odd-gate'),
  ],
  [
    'met-lock',
    'A Word With a Lock',
    'You talked to a very small lock. It was shy.',
    'Somebody out there could be lost in a pocket.',
    person('lock-small'),
  ],
  [
    'met-third-voice',
    'Between the Second and the Fourth',
    'You met the Third Voice.',
    'In the Sunken Choir somebody has a number and no name.',
    person('third-voice'),
  ],
  [
    'met-number-nine',
    'Eight Before It',
    'You met Number Nine.',
    'Somebody goes by a number.',
    person('number-nine'),
  ],
  [
    'met-gentleman',
    'Very Tidy Indeed',
    'You met a Tidy Gentleman.',
    'Somebody out there is tidier than one can be.',
    person('gentleman'),
  ],
  [
    'met-greatness',
    'Curtsied, to Be Safe',
    'You met Her Greatness.',
    'Somebody is never spoken of without a capital letter.',
    person('greatness'),
  ],
  [
    'met-small-change',
    'Exact Money Only',
    'You met Mr Small Change, at a desk, a long way down.',
    'Deep down, somebody minds the coins that fell in.',
    person('mr-small-change'),
  ],
  [
    'met-boat',
    'Any Relation?',
    'You met Mr Boat.',
    'There is a man with the name of a thing that floats.',
    person('mr-boat'),
  ],
];

const DAFT: readonly Row[] = [
  [
    'lost-one',
    'It Was Enormous',
    'One got away. It was enormous, whatever anybody says.',
    'Let one get away.',
    earn({ by: 'lost', fish: 1 }),
  ],
  [
    'lost-fifty',
    'They Tell Each Other',
    'Fifty have got away. Down there they speak well of you.',
    'Let fifty get away.',
    earn({ by: 'lost', fish: 50 }),
  ],
  [
    'missed',
    'Was Looking at a Gull',
    'Something took the hook, and you were elsewhere in your head.',
    'Be elsewhere in your head when something bites.',
    { by: 'did', did: 'missed' },
  ],
  [
    'draughts',
    'Crowned, or Not',
    'You played a whole game of draughts. Nobody got anything. It was lovely.',
    'Sit down to a board, and see it through.',
    { by: 'did', did: 'draughts' },
  ],
  [
    'dance-in-rain',
    'Nobody Told the Feet',
    'You danced in the rain.',
    'Dance, and pick your weather badly.',
    stood({ pose: 'dance', weather: 'rain' }),
  ],
  [
    'dance-alone',
    'The Pier Kept Time',
    'You danced at midnight, for nobody.',
    'Dance at midnight, with nobody about.',
    stood({ pose: 'dance', alone: true, hours: { from: 0, to: 1 } }),
  ],
  [
    'dance-together',
    'It Was Catching',
    'You danced, and there were three others in the way.',
    'Dance among three other players.',
    stood({ pose: 'dance', company: 3 }),
  ],
  [
    'did-nothing',
    'Did Nothing, and Did It Well',
    'You sat for two minutes and did nothing whatever.',
    'Sit down, and leave it at that.',
    stood({ pose: 'sit', still: 120 }),
  ],
  [
    'sat-in-storm',
    'Quite Comfortable, Thank You',
    'You sat down in a storm.',
    'Sit down when everybody else is running.',
    stood({ pose: 'sit', weather: 'storm' }),
  ],
  [
    'bow-to-nobody',
    'After You',
    'You bowed, and there was nobody there.',
    'Be polite to nobody.',
    stood({ pose: 'bow', alone: true }),
  ],
  [
    'wave-at-sea',
    'It Might Have Been a Boat',
    'You waved from your boat at the open sea. The sea waved back, as it does.',
    'Wave at the sea from a boat.',
    stood({ pose: 'wave', afloat: true, alone: true }),
  ],
  [
    'clap-rainbow',
    'Encore',
    'You clapped for a rainbow. It did not do another.',
    'Clap for something in the sky.',
    stood({ pose: 'clap', weather: 'rainbow' }),
  ],
  [
    'laugh-in-fog',
    'Who Was That',
    'You laughed in the fog, and gave somebody a fright. It was you.',
    'Laugh where nobody can see who it was.',
    stood({ pose: 'laugh', weather: 'fog' }),
  ],
  [
    'yawn-at-noon',
    'Already?',
    'You yawned at noon.',
    'Yawn with the whole day before you.',
    stood({ pose: 'yawn', hours: { from: 12, to: 13 } }),
  ],
  [
    'bath-in-rain',
    'Bath Night',
    'You sat in a bathtub, in the rain, at sea. Nothing was dry, and nothing was meant to be.',
    'Take a bathtub out in the rain.',
    stood({ boat: 'bathtub', weather: 'rain' }),
  ],
  [
    'duck-in-bath',
    'A Matching Set',
    'You landed a fish from a bathtub, on a bath duck.',
    'A bathtub at sea wants the right bobber.',
    landed({ boat: 'bathtub', bobber: 'bath-duck' }),
  ],
  [
    'paper-in-rain',
    'Soggy',
    'You took a paper ship out in the rain. It held. You have stopped asking why.',
    'Take the wrong ship out in the rain.',
    stood({ boat: 'paper-ship', weather: 'rain' }),
  ],
  [
    'bed-at-night',
    'In Bed at a Decent Hour',
    'You were in bed by night. The bed was at sea.',
    'Go to bed at sea.',
    stood({ boat: 'four-poster', hours: { from: 22, to: 4 } }),
  ],
  [
    'piano-in-storm',
    'Fortissimo',
    'You had a grand piano out in a storm. Nobody heard the wrong notes.',
    'A storm at sea wants music.',
    stood({ boat: 'grand-piano', weather: 'storm' }),
  ],
  [
    'same-again',
    'You Again',
    'You landed the same kind of fish four times in a row.',
    'Land the same kind of fish again. And again.',
    landed({ inARow: 4 }),
  ],
  [
    'raw-onion',
    'Not a Dry Eye',
    'You landed one on a raw onion.',
    'Bait a hook with something that makes one cry.',
    landed({ bait: 'raw-onion' }),
  ],
  [
    'squeaky-duck',
    'It Squeaked Twice',
    'You landed one on a squeaky duck.',
    'Bait a hook with a toy.',
    landed({ bait: 'squeaky-duck' }),
  ],
  [
    'under-the-brolly',
    'One of You Stayed Dry',
    'It rained, and your bobber had an umbrella.',
    'Look after your bobber in the rain.',
    landed({ bobber: 'little-brolly', weather: 'rain' }),
  ],
  [
    'for-the-cat',
    'For the Cat',
    'You landed a very small fish, and somebody beside you looked up.',
    'Land something of a few grams while a cat looks on.',
    landed({ atMostGrams: 40, pet: 'cat' }),
  ],
  [
    'steamer-before-dawn',
    'Full Steam at Four in the Morning',
    'You took a paddle steamer out before anybody was up. They are up now.',
    'Some boats are best left alone at four in the morning.',
    stood({ boat: 'paddle-steamer', helm: true, hours: { from: 3, to: 5 } }),
  ],
];

export const FIRSTS: readonly First[] = [
  ...listed('seen', SEEN),
  ...listed('done', DONE),
  ...listed('met', MET),
  ...listed('daft', DAFT),
];

/** Titles for so many of them, the last long before one has them all. */
export const FIRST_TITLES: readonly Title[] = [
  { id: 'firsts-10', name: 'New to All This', earn: { by: 'firsts', count: 10 } },
  { id: 'firsts-30', name: 'Tried That Too', earn: { by: 'firsts', count: 30 } },
  { id: 'firsts-60', name: 'Been There, Dropped It', earn: { by: 'firsts', count: 60 } },
];

/** The pennant that stands on the water where a great one was landed. */
export interface PennantRules {
  /** A fish as rare as this, or rarer. */
  least: RarityId;
  /** It is taken in at the next of these hours of the game's day. */
  until: readonly number[];
  /** So many in one sea, the oldest first to go. Each player has one. */
  most: number;
}
export const PENNANT: PennantRules = { least: 'legendary', until: [5, 18], most: 16 };
