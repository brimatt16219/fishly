/**
 * What each boat alone does (task 5.50): one act, on a button at the helm. The room says who
 * did it and when, everybody near sees and hears it, and nearly all of it is for fun. A few
 * have a small use besides, for everybody who fishes near: bites a little sooner, for a while.
 *
 * It is all data: how the boat moves, what flies up, and a sound the game has. A new boat
 * needs a line here, and the checker says so. None moves the boat anywhere.
 */

/** How the hull moves while it lasts: round on the spot, up out of the water, from side to side, bow down, or not at all. */
export const ACT_MOVES = ['none', 'spin', 'hop', 'rock', 'dip', 'shiver'] as const;
export type ActMove = (typeof ACT_MOVES)[number];

/** How what it throws goes: straight up, out to all sides, over the stern, or slowly away on the wind. */
export const ACT_FLIES = ['up', 'out', 'astern', 'drift'] as const;
export type ActFlies = (typeof ACT_FLIES)[number];

export type ActShape =
  'dot' | 'plus' | 'star' | 'flake' | 'bubble' | 'drip' | 'feather' | 'note' | 'notes';

export type ActSound =
  | 'whistle'
  | 'bell'
  | 'bowl'
  | 'clap'
  | 'cheer'
  | 'laugh'
  | 'plunk'
  | 'haul'
  | 'spiritBell'
  | 'spiritToll'
  | 'doorBell'
  | 'gull'
  | 'hammer'
  | 'chest'
  | 'page'
  | 'stamp'
  | 'whisper'
  | 'coin'
  | 'dig'
  | 'step';

export interface BoatAct {
  /** What the button says. */
  name: string;
  /** What it does, under the name of the boat. */
  words: string;
  sound: ActSound;
  /** For the bowls: which of the five notes. */
  note?: number;
  /** 1 to 3: how loud and low. */
  size?: number;
  moves: ActMove;
  throws: { shape: ActShape; colors: readonly number[]; count: number; flies: ActFlies };
  /** Fish bite so much sooner for everybody within so many metres, for so many seconds. */
  helps?: { wait: number; radius: number; seconds: number };
}

export const BOAT_ACT_RULES = {
  /** Seconds from one act to the next, and from one that helped to the next that does. */
  rests: 6,
  helpRests: 150,
} as const;

const WHITE = 0xffffff;
/** The one use an act may have, always of this size. */
const HELPS = { wait: 0.94, radius: 12, seconds: 60 } as const;

const act = (
  name: string,
  words: string,
  sound: ActSound,
  moves: ActMove,
  [shape, flies, count, ...colors]: readonly [ActShape, ActFlies, number, ...number[]],
  more: Pick<BoatAct, 'note' | 'size' | 'helps'> = {},
): BoatAct => ({ name, words, sound, moves, throws: { shape, flies, count, colors }, ...more });

/** By the boat's id. */
export const BOAT_ACTS: Readonly<Record<string, BoatAct>> = {
  rowboat: act(
    'Slap the oars',
    'Both at once, flat on the water. It clears the mind.',
    'plunk',
    'rock',
    ['drip', 'out', 14, WHITE, 0x8fc4de],
  ),
  'sailing-skiff': act(
    'Heel her over',
    'Right over on one side, and up again. She likes it.',
    'whistle',
    'rock',
    ['drip', 'astern', 12, WHITE, 0x8ff0ff],
  ),
  'fishing-boat': act(
    'Throw the scraps',
    'Over the side with the bucket. Fish near here will hear of it.',
    'gull',
    'none',
    ['dot', 'out', 16, 0xe0a070, 0xd8483a],
    { helps: HELPS },
  ),
  'outrigger-canoe': act(
    'Walk the float',
    'Out of the water with it, and hold it there.',
    'cheer',
    'rock',
    ['drip', 'up', 10, WHITE, 0x6fd0aa],
    { size: 1 },
  ),
  catamaran: act('Bounce the net', 'Everybody up, everybody down.', 'laugh', 'hop', [
    'drip',
    'out',
    14,
    WHITE,
    0x8fc4de,
  ]),
  'racing-cutter': act(
    'Spin on her keel',
    'Once round, on the spot. It cost extra.',
    'whistle',
    'spin',
    ['star', 'out', 14, WHITE, 0xffd84a],
    { size: 2 },
  ),
  ketch: act(
    'Put the kettle on',
    'You can hear it from the bow. Two sugars.',
    'whistle',
    'none',
    ['dot', 'drift', 14, WHITE, 0xc8d4de],
    { size: 1 },
  ),
  'paddle-steamer': act(
    'Blow the whistle',
    'She arrives, and this is her saying so.',
    'whistle',
    'shiver',
    ['dot', 'up', 26, WHITE, 0xa9bcc8],
    { size: 3 },
  ),
  'old-galleon': act(
    'Fire a salute',
    'Powder and no ball. The gulls have stopped minding.',
    'hammer',
    'rock',
    ['dot', 'out', 26, 0xffd27a, 0xa9bcc8],
    { size: 3 },
  ),
  'barrel-raft': act(
    'Roll the barrels',
    'All four, the same way. They have to be asked nicely.',
    'step',
    'rock',
    ['drip', 'up', 10, WHITE, 0x8a5f3a],
  ),
  'bench-raft': act(
    'Shove up',
    'There is always room for one more, once everybody has.',
    'laugh',
    'shiver',
    ['dot', 'out', 8, 0x6fae4f, 0xd6b684],
  ),
  bathtub: act(
    'Make a lather',
    'Fish come to see what it is. Then they stay.',
    'plunk',
    'shiver',
    ['bubble', 'drift', 24, WHITE, 0xf7aebf, 0x8ff0ff],
    { helps: HELPS },
  ),
  'paper-ship': act('Turn the page', 'To the weather, which is wrong.', 'page', 'hop', [
    'flake',
    'drift',
    10,
    WHITE,
    0xd6d0c0,
  ]),
  'melon-slice': act(
    'Spit a pip',
    'Over the bow, a good long way.',
    'plunk',
    'dip',
    ['dot', 'astern', 12, 0x26262e, 0xd8483a],
    { size: 1 },
  ),
  'sailing-teapot': act('Pour a cup', 'From a height, without spilling. Nearly.', 'plunk', 'dip', [
    'drip',
    'up',
    14,
    0x8a5f3a,
    0xf0c060,
  ]),
  'four-poster': act(
    'Shake the quilt',
    'Feathers for a mile around. Good night.',
    'whisper',
    'shiver',
    ['feather', 'drift', 18, WHITE, 0xe8d8ff],
  ),
  'grand-piano': act(
    'Play the low end',
    'Four notes, and all of them meant.',
    'bowl',
    'none',
    ['notes', 'up', 10, WHITE, 0x26262e],
    { note: 0, helps: HELPS },
  ),
  'swan-pedalo': act(
    'Bow the neck',
    'Down, and up again. People have proposed on less.',
    'whisper',
    'dip',
    ['feather', 'drift', 12, WHITE, 0xf7aebf],
  ),
  'rubber-duck': act(
    'Squeak',
    'Once. It is enough.',
    'laugh',
    'hop',
    ['note', 'up', 5, 0xffd84a, 0xf09030],
    { size: 1 },
  ),
  'narrow-boat': act(
    'Stoke the stove',
    'Soup in ten minutes. The chimney says so already.',
    'haul',
    'none',
    ['dot', 'drift', 20, 0x5a6270, 0xa9bcc8],
  ),
  'garden-shed': act(
    'Look for the rake',
    'It is behind the other things. So are the other things.',
    'chest',
    'shiver',
    ['dot', 'out', 14, 0x8a5f3a, 0x6fae4f],
  ),
  'dragon-prow': act(
    'Have it roar',
    'Fire from the nose, and a cough after it.',
    'hammer',
    'dip',
    ['plus', 'astern', 24, 0xffe49c, 0xf08a3c, 0xd8483a],
    { size: 2 },
  ),
  carousel: act(
    'Once round',
    'With the music. Hold on to your horse.',
    'bowl',
    'spin',
    ['notes', 'up', 12, 0xf7aebf, 0xffe49c, 0x8ff0ff],
    { note: 3 },
  ),
  'old-boot': act(
    'Stamp',
    'It was somebody’s left. It leads with it.',
    'step',
    'hop',
    ['drip', 'out', 14, WHITE, 0x8a5f3a],
    { size: 3 },
  ),
  scallop: act(
    'Shut and open',
    'A small wind comes out, that smells of low tide.',
    'chest',
    'dip',
    ['bubble', 'up', 14, WHITE, 0xf0b0b8],
  ),
  'lily-pad': act(
    'Croak',
    'Something under it answers. Then all of them do.',
    'whisper',
    'hop',
    ['drip', 'out', 10, 0x6fae4f, 0xd8ff3a],
    { helps: HELPS },
  ),
  'fire-basket': act(
    'Throw on a log',
    'Sparks to the masthead. Moths and fish think the same of it.',
    'dig',
    'none',
    ['plus', 'up', 26, 0xffe49c, 0xf08a3c, 0xd8483a],
    { helps: HELPS },
  ),
  'ice-floe': act('Crack', 'Not all the way through. Probably.', 'hammer', 'shiver', [
    'flake',
    'out',
    18,
    WHITE,
    0x8ff0ff,
  ]),
  'blown-umbrella': act('Turn inside out', 'And back, with a clap of the hand.', 'clap', 'spin', [
    'drip',
    'out',
    16,
    WHITE,
    0x4f84a8,
  ]),
  'pipe-organ': act(
    'Pull every stop',
    'The water shakes in rings. What lives in it comes to listen.',
    'bowl',
    'shiver',
    ['note', 'up', 16, 0xffe49c, WHITE],
    { note: 1, size: 3, helps: HELPS },
  ),
  'night-barge': act(
    'Light the lamps',
    'One after another, down the whole side, though nobody is there.',
    'spiritBell',
    'none',
    ['star', 'up', 18, 0x8ff0ff, 0xb494f4],
  ),
  'rib-boat': act(
    'Rattle',
    'From the first rib to the last. A tune, if you are fond of it.',
    'clap',
    'shiver',
    ['dot', 'out', 14, 0xf2ece0, 0xc8b07a],
  ),
  'lost-cloud': act(
    'Rain a little',
    'On itself alone. It feels better afterwards.',
    'whisper',
    'none',
    ['drip', 'out', 22, 0x8fc4de, WHITE],
  ),
  'big-mouth': act(
    'Gulp',
    'Down goes the bow, and up it comes, chewing.',
    'plunk',
    'dip',
    ['bubble', 'out', 16, WHITE, 0x6fd0aa],
    { size: 3 },
  ),
  'sea-chest': act(
    'Slam the lid',
    'It is still locked. You are on the outside of it.',
    'chest',
    'hop',
    ['star', 'up', 14, 0xffd84a, WHITE],
  ),
  'little-niece': act(
    'Splash back',
    'She does it to everybody. It is how you know.',
    'laugh',
    'dip',
    ['drip', 'up', 22, WHITE, 0x8fc4de],
  ),
  'layer-cake': act(
    'Blow out the candles',
    'Wish first. They light again by themselves.',
    'cheer',
    'none',
    ['star', 'up', 16, 0xffe49c, 0xf7aebf, 0x8ff0ff],
  ),
  'bailers-tub': act(
    'Bail',
    'Three buckets out. Two and a half come back.',
    'plunk',
    'rock',
    ['drip', 'astern', 20, 0x8fc4de, WHITE],
    { size: 2 },
  ),
  'searchers-cutter': act(
    'Call a name',
    'Then they are quiet for a moment, all of them, and listen.',
    'bell',
    'none',
    ['dot', 'out', 10, 0xffe49c, WHITE],
  ),
  'overdue-ship': act(
    'Ring her in',
    'A bell for a harbour that struck her off its list.',
    'spiritToll',
    'shiver',
    ['dot', 'drift', 18, 0xb8fff0, 0x8fc4de],
  ),
};

/** What a sail is dyed with: a coat, by the colours of its back, its side and its belly. */
export const SAIL_COATS = {
  /** The record it is kept in: every coat that was held out to a sail, and the one it wears. */
  record: 'sail-coats',
} as const;

/** Races through the Whistling Arches, side by side (`packages/shared/src/race.ts`). */
export const RACES = {
  /** Metres round the middle of the place within which one may say that one is ready. */
  reach: 60,
  least: 2,
  most: 6,
  /** Seconds that the others have once two are ready, and from the call to the first start. */
  waits: 12,
  counts: 6,
  /** Seconds after the last start in which a race is over, whoever is still out. */
  lasts: 150,
  /** The one gust each boat has: so many metres a second more, for so many seconds. */
  gust: { more: 1.6, seconds: 3 },
} as const;
