import { inRoom } from './insides/index.ts';
import { MOON_HOOKS } from './insides/moonInside.ts';
import { CUPBOARD_LANDS } from './insides/nodawayInsides.ts';
import type { LateRules, MoonPhase } from './lateTypes.ts';
import { HUSH_AT, lateSpot, MOON_AT, TOE_AT, TOLL_AT } from './places/lateAt.ts';
import { MOON_BOARD, MOON_PAN } from './places/moonBasin.ts';
import { DOORS as LONE_DOORS, onNodaway } from './places/nodaway/at.ts';
import { TOE } from './places/theToe.ts';
import { TOLL_DOORS, TOLL_FACE, TOLL_POOL, TOLL_SEAS, type TollDoorId } from './places/tollRock.ts';

const phase = (id: string, name: string, words: string): MoonPhase => ({
  id,
  name,
  habitat: `moon-${id}`,
  words,
});

/** What each door says, and the plain fish of other seas that it asks for by turns. */
const DOORS: Readonly<Record<TollDoorId, { name: string; behind: string; asks: string[] }>> = {
  red: {
    name: 'The red door',
    behind: 'A warm shore. Somebody is snoring.',
    asks: ['pebble-perch', 'rustcoat-rockfish', 'fathom-eel', 'scupper-goby', 'hullhead-cod'],
  },
  yellow: {
    name: 'The yellow door',
    behind: 'Old ships, seen from under.',
    asks: ['newelnose', 'pumice-puffer', 'bollard-blenny', 'tickfin', 'hobnail-herring'],
  },
  blue: {
    name: 'The blue door',
    behind: 'A step too high for you, going down.',
    asks: ['eavesdropper', 'chain-bream', 'anchor-grouper', 'litterleaf', 'tin-herring'],
  },
  green: {
    name: 'The green door',
    behind: 'Lanes with a roof of water on.',
    asks: ['dock-sprat', 'keystone-trigger', 'lone-mitten', 'fippleback', 'saltcrack-bream'],
  },
  white: {
    name: 'The white door',
    behind: 'The dark side of an ice floe.',
    asks: ['lantern-bream', 'bathplug', 'rafter-catfish', 'saltpin', 'lodger-blenny'],
  },
};

/** A spot so many metres before a door of Nodaway. */
const before = ({ x, z, turn }: (typeof LONE_DOORS)[number], metres: number) => {
  const angle = (turn * Math.PI) / 180;
  return onNodaway(x + Math.sin(angle) * metres, z + Math.cos(angle) * metres);
};

/** The four old places of Nodaway (tasks 5.28 and 5.144), as `lateTypes.ts` explains them. */
export const LATE: LateRules = {
  area: 'late-isles',
  turns: 12,
  hush: {
    place: 'hush',
    ...HUSH_AT,
    ring: 21,
    fades: 9,
    water: 'hush-water',
    deep: 'dead-quiet',
    still: 20,
    hook: 1.3,
  },
  moon: {
    place: 'moon-basin',
    ...MOON_AT,
    radius: MOON_PAN.radius,
    habitat: 'moon-none',
    rises: 18,
    sets: 6,
    phases: [
      phase('none', 'No moon', 'No moon tonight. The water is black, and the round door is bare.'),
      phase('sliver', 'The first sliver', 'A sliver of a moon lies in the basin, thin as a nail.'),
      phase('half', 'The half moon', 'Half a moon lies in the basin, cut quite straight.'),
      phase('swelling', 'The swelling moon', 'A moon lies in the basin, and is not done rising.'),
      phase('full', 'The full moon', 'The whole moon lies in the basin. Mind where you step.'),
      phase(
        'shrinking',
        'The shrinking moon',
        'Something has had a bite of the moon in the basin.',
      ),
      phase('late-half', 'The other half', 'The other half of the moon lies in the basin.'),
      phase('rind', 'The rind', 'Only the rind of the moon is left in the basin.'),
    ],
    board: { ...lateSpot(MOON_AT, MOON_BOARD.x, MOON_BOARD.z), reach: 2.4 },
    hooks: MOON_HOOKS.map(({ phase: hangs, x, z }) => ({
      phase: hangs,
      ...inRoom('moon-cellar', x, z),
      reach: 1.7,
    })),
  },
  toll: {
    place: 'toll-rock',
    mouth: { ...lateSpot(TOLL_AT, TOLL_FACE.mouth.x, TOLL_FACE.mouth.z), reach: 3 },
    lasts: 600,
    doors: TOLL_DOORS.map(({ id, x, z }) => ({
      id,
      ...DOORS[id],
      ...TOLL_SEAS[id],
      ...lateSpot(TOLL_AT, x, z),
      radius: TOLL_POOL.radius,
    })),
    giants: 4,
    wait: 0.65,
  },
  toe: {
    place: 'the-toe',
    ...TOE_AT,
    sole: { ...lateSpot(TOE_AT, TOE.sole.x, TOE.sole.z), reach: 1.9 },
    water: 'toe-water',
    stirred: 'toe-stirred',
    reach: 30,
    lasts: 120,
    rests: 240,
    lands: { ...lateSpot(TOE_AT, TOE.lands.x, TOE.lands.z), facing: -90 },
    far: { area: 'godsdeep', wait: 0.85 },
  },
  doors: {
    all: LONE_DOORS.map((door) => ({
      id: door.id,
      name: door.name,
      ...before(door, 0.5),
      reach: 1.7,
      lands: { ...before(door, 2.4), facing: door.turn },
    })),
    within: 60,
    last: {
      ...inRoom(CUPBOARD_LANDS.room, CUPBOARD_LANDS.x, CUPBOARD_LANDS.z),
      facing: CUPBOARD_LANDS.facing,
    },
  },
};
