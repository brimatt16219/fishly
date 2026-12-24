import { inRoom } from './insides/index.ts';
import { TEMPLE_SPOTS } from './insides/swelterInsides.ts';
import { onSwelter } from './places/swelter/at.ts';
import { SHOOT } from './places/swelter/dry.ts';
import { LEVEL } from './places/swelter/shape.ts';
import type { TempleRules } from './templeTypes.ts';

/** Spots of a room, as the sea's map has them. */
const put = (room: string, spots: readonly { x: number; z: number }[]) =>
  spots.map(({ x, z }) => inRoom(room, x, z));

const PRIZE = { coins: 2_500, xp: 3_000 };
const STONE = 1.4;
const COLUMNS = 5;

/**
 * The five rooms of the Asking. What each asks for is another thing for each
 * player (`packages/shared/src/temple.ts`), and nothing here says what.
 */
export const TEMPLE: TempleRules = {
  place: 'swelter',
  area: 'swelter',
  reach: 1.4,
  rains: [
    {
      id: 'drizzle',
      name: 'Drizzle',
      room: 'drizzle-room',
      reads: [
        'Nobody has crossed here without a sound for nine hundred years. A small rain comes in after you.',
        'Under the dots of its sign there are letters, now that they are wet: EXCUSE ME.',
      ],
      habitat: 'cistern',
      prize: PRIZE,
    },
    {
      id: 'downpour',
      name: 'Downpour',
      room: 'downpour-room',
      reads: [
        'The wall coughs, and opens. All the water in the room remembers that it has somewhere to be.',
        'Its sign, wet through, says: SOME RAIN. And below, much larger, in another hand: LOTS.',
      ],
      habitat: 'cistern-downpour',
      prize: PRIZE,
    },
    {
      id: 'steam',
      name: 'Steam',
      room: 'steam-room',
      reads: [
        'All four dials click. The steam goes out by the door before you, as if it had only been waiting.',
        'Its sign comes up in the wet, and fades again: IF IT IS NO TROUBLE.',
      ],
      habitat: 'cistern-steam',
      prize: PRIZE,
    },
    {
      id: 'dew',
      name: 'Dew',
      room: 'dew-room',
      reads: [
        'The last drop is as large as an apple. It looks round once, and lets go.',
        'Its sign has run together as well, and can be read: AND HOW ARE YOU?',
      ],
      habitat: 'cistern-dew',
      prize: PRIZE,
    },
    {
      id: 'dry',
      name: 'Dry',
      room: 'dry-room',
      reads: [
        'You had nearly stopped listening. One drop falls. It is by far the loudest thing you have ever heard.',
        'The ring over the door is still empty. That is what it says. One has asked, and now one waits.',
      ],
      habitat: 'cistern-dry',
      prize: PRIZE,
    },
  ],
  drizzle: {
    columns: COLUMNS,
    rows: 6,
    size: STONE,
    // A foot on the seam is on neither of two.
    heart: 0.54,
    first: inRoom('drizzle-room', -STONE * ((COLUMNS - 1) / 2), 2.4),
    back: { ...inRoom('drizzle-room', 0, 3.7), facing: 180 },
    over: inRoom('drizzle-room', 0, -5.5).z,
  },
  downpour: {
    chain: inRoom('downpour-room', TEMPLE_SPOTS.chain.x, TEMPLE_SPOTS.chain.z),
    stones: put('downpour-room', TEMPLE_SPOTS.stones),
    marks: 4,
  },
  steam: {
    vents: put('steam-room', TEMPLE_SPOTS.vents),
    plates: put('steam-room', TEMPLE_SPOTS.plates),
    dials: put('steam-room', TEMPLE_SPOTS.dials),
  },
  dew: { pegs: put('dew-room', TEMPLE_SPOTS.pegs), hook: inRoom('dew-room', 0, 0) },
  dry: { ...inRoom('dry-room', 0, 0), reach: 1.8, seconds: 60 },
  figures: ['frog', 'leaf', 'jug', 'snail', 'umbrella', 'moon'],
  wheel: { ...inRoom('round-hall', TEMPLE_SPOTS.wheel.x, TEMPLE_SPOTS.wheel.z), reach: 2.5 },
  cave: 'under-the-fall',
  shoot: {
    ...onSwelter(SHOOT.x, SHOOT.z),
    y: LEVEL.low + 0.07,
    quests: ['one-moment-please', 'offended', 'what-falls-out-last', 'a-jar-of-dust'],
  },
};
