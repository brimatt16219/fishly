import { DARK_LAMPS } from './choirQuarters.ts';
import type { ChoirRules, SongPool, Voice } from './choirTypes.ts';
import { ARRIVALS, CRADLES } from './insides/choirInsides.ts';
import { INSIDE_ROOMS, inRoom } from './insides/index.ts';
import { onSpire } from './places/choir/at.ts';
import { REAL_STRENGTH, WHIRL } from './whirlpools.ts';

/** Whose pool each of those in the Nave is, by its name in the room's file. */
const VOICE_OF: Readonly<Record<string, Voice>> = {
  treble: 'treble',
  alto: 'alto',
  tenor: 'tenor',
  bass: 'bass',
};
/** Firm ground on either side of what fills, round the middle of each room. */
const LIFTS: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  tenor: [
    [-9.4, -7],
    [-40.6, -4],
  ],
  bass: [
    [-9.4, 4],
    [-40.6, 4],
  ],
  treble: [
    [9.4, -7],
    [40.6, -4],
  ],
  alto: [
    [9.4, 4],
    [40.6, 4],
  ],
  'west-lane': [
    [-10.2, 2],
    [-10.2, 6],
  ],
  'east-lane': [
    [10.2, 2],
    [10.2, 6],
  ],
};

const POOLS: readonly SongPool[] = INSIDE_ROOMS.flatMap(({ room, sea }) =>
  (room.pools ?? []).flatMap(({ pool, habitat }): SongPool[] => {
    const shape = room.shape.pools?.[pool];
    if (!shape?.song) return [];
    const voice = VOICE_OF[pool];
    return [
      {
        room: room.id,
        pool,
        habitat,
        song: shape.song,
        ...(voice && { voice }),
        outline: shape.outline.map(([x, z]) => [x + sea.x, z + sea.z] as const),
        y: shape.y,
        floor: room.shape.floor,
        lifts: (LIFTS[pool] ?? []).map(([x, z]) => inRoom(room.id, x, z)),
      },
    ];
  }),
);

/** Where the two whirlpools have their homes, one on either hand of the Spire: between them lies the way in. */
const WHIRLS = [
  { id: 'west', x: -141, z: -24 },
  { id: 'east', x: 141, z: -24 },
] as const;

/**
 * The Sunken Choir's own rules (task 5.25): two whirlpools, and a song that moves the
 * water of the city from one side to the other every fourth hour of the game. Both songs
 * follow from the hour alone, so they are the same for everybody in a sea.
 */
export const CHOIR: ChoirRules = {
  area: 'sunken-choir',
  place: 'sunken-choir',
  whirl: {
    // They keep closer to their homes than the one of the test, so that the way in stays free.
    rules: { ...WHIRL, roams: 16 },
    pool: WHIRL.strengths[REAL_STRENGTH],
    homes: WHIRLS.map(({ id, x, z }) => ({ id, ...onSpire(x, z) })),
    landings: [onSpire(0, 0)],
    near: 330,
    grade: 1,
    lands: ARRIVALS.map(([x, z]) => inRoom('choir-dock', x, z)),
    facing: 0.6,
    words: {
      first:
        'The water here goes round and down. Steer out while the foam is thin, or let it have you.',
      down: 'Down, and round, and down. Your boat stands on a cradle and drips. It can be called at any dock.',
      without:
        'You had no suit to breathe in. You wake at the Spire, a little damp, with everything you had.',
    },
  },
  song: {
    every: 4,
    changes: 20 / 60,
    lifts: 9 / 60,
    pools: POOLS,
    loud: { every: 1, wait: 0.7 },
    words: {
      dry: 'The song has moved the water to the other side.',
      drained:
        'The song has changed, and the water goes. Your line comes in, with the bait still on.',
      lifted: 'The water came up under you, slowly, and set you down on the step.',
    },
  },
  quarters: {
    quest: 'who-put-out-the-lamps',
    room: 'choir-streets',
    habitat: 'drowned-streets',
    lamps: DARK_LAMPS.map(({ id, x, z, y, where }) => ({
      id,
      ...inRoom('choir-streets', x, z),
      y,
      where,
    })),
    wait: 0.85,
    calms: { every: 2.5, piece: 0.07, most: 3 },
    draught: {
      first: 20,
      every: 240,
      reach: 3,
      pays: { first: 8, again: 1 },
      warm: { within: 18, lasts: 180, wait: 0.7 },
      words: {
        out: 'A draught goes through the Streets. The lamp {where} is out.',
        lit: 'It burns again, and the fish come up to see who it is.',
      },
    },
  },
  cradles: CRADLES.map(({ x, z, turn }) => ({ ...inRoom('choir-dock', x, z), turn })),
  wrecks: ['rowboat', 'fishing-boat', 'rowboat'],
  chain: { ...inRoom('choir-rose', 0, 0), quest: 'the-missing-note', steps: 10 },
};
