/**
 * What fish do in the hand (task 5.122). Some species do something when whoever holds one up
 * gives it a nudge: it puffs up, sings, plays dead. Most of it is for looks. Five acts help for
 * a moment as well, which the room decides (`apps/server/src/room/Hands.ts`), and each kind of
 * help rests a while after it has come.
 */

/** How the fish itself moves meanwhile. */
export type HandMove =
  'puff' | 'jet' | 'sag' | 'sway' | 'still' | 'hop' | 'spin' | 'bow' | 'shake' | 'roll';

export type HandSound =
  | 'puffUp'
  | 'squirt'
  | 'snore'
  | 'hum'
  | 'shiver'
  | 'hiccup'
  | 'clap'
  | 'bell'
  | 'whistle'
  | 'squeak';

/** Where its sparks go: up, out all round, down in drops, or off to one side in a jet. */
export type HandSparks = 'up' | 'round' | 'down' | 'jet';

export const HAND_HELPS = ['hurry', 'luck', 'giant', 'warm', 'fetch'] as const;
/** What an act does for whoever holds the fish. The numbers are in the rules below. */
export type HandHelp = (typeof HAND_HELPS)[number];

export interface HandAct {
  id: string;
  /** The words of the button. */
  label: string;
  /** What is said over it as it happens. */
  words: string;
  /** What the book says of it, once it has been caught. */
  book: string;
  move: HandMove;
  sound: HandSound;
  sparks: { colors: readonly number[]; way: HandSparks; many: number };
  help?: HandHelp;
  /** The species that do it, by id. No species does two things. */
  fish: readonly string[];
}

export interface HandRules {
  acts: readonly HandAct[];
  /** Which greater fish each of those that fetch goes for: it lives in one of the same waters. */
  fetches: Readonly<Record<string, string>>;
  /** Seconds a fish is held up at least once it has been nudged. */
  seconds: number;
  /** Minutes until the same help comes again, whichever fish gives it. */
  rests: Readonly<Record<HandHelp, number>>;
  /** What the wait for the next bite is multiplied by. */
  hurry: number;
  /** Luck, which counts with all other luck of the moment and under its cap, and for how many seconds. */
  luck: { times: number; seconds: number };
  /** How much likelier a Giant is with the next cast. */
  giant: number;
  /** The chance that the greater fish comes along to the next cast, if that is in its water. */
  fetch: number;
  /** Help that waits for the next cast is over after so many seconds. */
  waits: number;
}

export const HANDS: HandRules = {
  seconds: 4,
  rests: { hurry: 10, luck: 15, giant: 10, warm: 10, fetch: 30 },
  hurry: 0.5,
  luck: { times: 1.2, seconds: 90 },
  giant: 2,
  fetch: 0.25,
  waits: 180,
  fetches: {
    'reed-lancer': 'bellback-turtle',
    knockernose: 'pilgrim-snail',
    'ropeback-mackerel': 'moonbell-opah',
    coalbiter: 'reveille',
    'hobnail-herring': 'muffler-shark',
  },
  acts: [
    {
      id: 'puff',
      label: 'Poke it',
      words: 'It takes that personally.',
      book: 'Poked, it blows itself up.',
      move: 'puff',
      sound: 'puffUp',
      sparks: { colors: [0xffffff, 0xd8ecf4], way: 'round', many: 8 },
      fish: ['caltrop-puffer', 'snowglobe-puffer', 'roundshot-puffer', 'pumice-puffer'],
    },
    {
      id: 'squirt',
      label: 'Squeeze it',
      words: 'Straight in the eye.',
      book: 'Squeezed, it squirts at whoever is nearest.',
      move: 'jet',
      sound: 'squirt',
      sparks: { colors: [0xffffff, 0x9adcf4, 0x4a9ac8], way: 'jet', many: 22 },
      fish: [
        'loosestone-octopus',
        'nightcap-octopus',
        'bottleneck-squid',
        'postal-squid',
        'ten-umbrella-squid',
      ],
    },
    {
      id: 'snore',
      label: 'Listen to it',
      words: 'Zzz. Zzz. Mm. Zzz.',
      book: 'Listened to, it snores.',
      move: 'sag',
      sound: 'snore',
      sparks: { colors: [0xffffff, 0xb8c0f0], way: 'up', many: 6 },
      fish: ['forty-winks', 'nodfin', 'doormat-sole', 'lingerling', 'bolster-bass'],
    },
    {
      id: 'sing',
      label: 'Give it a note',
      words: 'It knows one song. This is it.',
      book: 'Given a note, it sings.',
      move: 'sway',
      sound: 'hum',
      sparks: { colors: [0xfff8c0, 0xffd84a, 0xe0a020], way: 'up', many: 12 },
      fish: ['tenor-drum', 'alto-bream', 'treble-tetra', 'tuning-gar', 'second-voice'],
    },
    {
      id: 'light',
      label: 'Cup your hands',
      words: 'There. It is on.',
      book: 'Between cupped hands it lights up.',
      move: 'still',
      sound: 'bell',
      sparks: { colors: [0xfff8c0, 0xffe07a, 0xf0a83a], way: 'round', many: 18 },
      fish: ['lantern-bream', 'wickfish', 'lampshade-jelly', 'night-light', 'wickwhisker'],
    },
    {
      id: 'clap',
      label: 'Applaud it',
      words: 'It claps back. It has more to clap with.',
      book: 'Applauded, it claps back.',
      move: 'hop',
      sound: 'clap',
      sparks: { colors: [0xffffff, 0xf4d8a0], way: 'round', many: 6 },
      fish: ['bollard-crab', 'compass-crab', 'bunion-crab', 'curtsy-scallop', 'kettle-crab'],
    },
    {
      id: 'bow',
      label: 'Bow to it',
      words: 'After you. No, after you.',
      book: 'It returns a bow.',
      move: 'bow',
      sound: 'whistle',
      sparks: { colors: [0xffffff, 0xe8d8f0], way: 'down', many: 5 },
      fish: ['afteryou', 'doffcap', 'gentleman-gar', 'croakwader'],
    },
    {
      id: 'spin',
      label: 'Flick its tail',
      words: 'Round it goes. It enjoyed that.',
      book: 'With a flick to its tail it spins.',
      move: 'spin',
      sound: 'whistle',
      sparks: { colors: [0xffffff, 0xf4b8a0, 0xd85a4a], way: 'round', many: 12 },
      fish: ['roundabout-mackerel', 'compass-ray', 'bilge-roller', 'waspwaist'],
    },
    {
      id: 'hiccup',
      label: 'Pat its back',
      words: 'Hic. Excuse it. Hic.',
      book: 'A pat on the back gives it the hiccups.',
      move: 'hop',
      sound: 'hiccup',
      sparks: { colors: [0xffffff, 0xf4b8e0, 0xc86ab0], way: 'up', many: 12 },
      fish: ['hiccup', 'wheezebox', 'perspirat', 'potlid'],
    },
    {
      id: 'shiver',
      label: 'Breathe on it',
      words: 'Brrr. Now you are both cold.',
      book: 'Breathed on, it shakes off its frost.',
      move: 'shake',
      sound: 'shiver',
      sparks: { colors: [0xffffff, 0xd8f0ff, 0x9ad4f4], way: 'down', many: 20 },
      fish: ['breath-char', 'sliver-smelt', 'bobble-cod', 'flurrykin', 'icicle-pike'],
    },
    {
      id: 'dead',
      label: 'Look away',
      words: 'It is dead. It is checking whether you believe it.',
      book: 'The moment you look away it plays dead.',
      move: 'roll',
      sound: 'squeak',
      sparks: { colors: [0xffffff, 0xc0c8d0], way: 'up', many: 3 },
      fish: ['topsy-perch', 'standoffish', 'stowaway-eel', 'haggler'],
    },
    {
      id: 'toll',
      label: 'Tap it',
      words: 'Dong.',
      book: 'Tapped, it rings.',
      move: 'sway',
      sound: 'bell',
      sparks: { colors: [0xfff8c0, 0xe0b050], way: 'round', many: 10 },
      fish: ['bellback-turtle', 'moonbell-opah', 'bell-metal-carp', 'bellpull-gourami'],
    },
    // ---- Five that help
    {
      id: 'rouse',
      label: 'Wake it',
      words: 'Up! Up! Everybody up!',
      book: 'Woken, it wakes the water: your next bite comes in half the time.',
      move: 'shake',
      sound: 'whistle',
      sparks: { colors: [0xffffff, 0xffd84a, 0xe05a3a], way: 'round', many: 16 },
      help: 'hurry',
      fish: ['reveille', 'cockcrow', 'toastfork'],
    },
    {
      id: 'wish',
      label: 'Make a wish',
      words: 'Do not say it aloud.',
      book: 'A wish on it brings a little luck for a minute and a half.',
      move: 'still',
      sound: 'bell',
      sparks: { colors: [0xffffff, 0xfff0a0, 0x9ad4f4], way: 'up', many: 24 },
      help: 'luck',
      fish: ['fortune-fin', 'wishfall', 'wishkeeper'],
    },
    {
      id: 'boast',
      label: 'Doubt it',
      words: 'You should see its cousin.',
      book: 'Doubted, it boasts: a Giant is twice as likely with your next cast.',
      move: 'puff',
      sound: 'hum',
      sparks: { colors: [0xffffff, 0xf0a83a], way: 'round', many: 10 },
      help: 'giant',
      fish: ['ear-to-ear', 'vain-angler', 'hullhead-cod'],
    },
    {
      id: 'warm',
      label: 'Hold it close',
      words: 'Like a loaf from the oven.',
      book: 'Held close, it warms you: cold, storm or depth has to begin again.',
      move: 'sag',
      sound: 'puffUp',
      sparks: { colors: [0xfff8c0, 0xf0a83a, 0xd85a3a], way: 'up', many: 16 },
      help: 'warm',
      fish: ['footwarmer', 'copperbottom', 'hearthkeeper'],
    },
    {
      id: 'fetch',
      label: 'Whisper to it',
      words: 'It will ask. It promises nothing.',
      book: 'It knows somebody greater, who may come to your next cast in the same water.',
      move: 'bow',
      sound: 'squirt',
      sparks: { colors: [0xffffff, 0x9adcf4, 0xb088e8], way: 'down', many: 14 },
      help: 'fetch',
      fish: ['reed-lancer', 'knockernose', 'ropeback-mackerel', 'coalbiter', 'hobnail-herring'],
    },
  ],
};

/** What a species does in the hand, if anything. */
export const handActOf = (fishId: string): HandAct | undefined =>
  HANDS.acts.find(({ fish }) => fish.includes(fishId));
