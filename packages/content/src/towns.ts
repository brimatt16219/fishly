import { emberjaw } from './caldera.ts';
import { placeNamed } from './districts.ts';
import { POST_SPOTS } from './maps/postThings.ts';
import { onSpire } from './places/choir/at.ts';
import { onDangles } from './places/dangles/at.ts';
import { onReach } from './places/frostspireReach/at.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { inSea, QUAY } from './places/lashings/at.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { onSwelter } from './places/swelter/at.ts';
import type { PostSpot, Town, TownId } from './postTypes.ts';
import { SEA } from './sea.ts';

/**
 * The large towns: each with a mailbox, where the same letters wait for one, and
 * a board of jobs of its own (tasks 5.107 and 5.118.1). A town that is built
 * later joins `TOWN_IDS`, at the end, with a spot in `maps/postThings.ts`, a
 * version of both models in `tools/models/post.py` and its tags in `jobs.ts`.
 */

interface Lies {
  at: (x: number, z: number) => { x: number; z: number };
  /** By how much the town is turned from how it is written. */
  turn?: number;
}

/** A town that is written round its own middle and not turned. */
const round = (id: string): Lies => {
  const place = placeNamed(SEA, id);
  if (!place) throw new Error(`${id} is no place in the sea`);
  return { at: (x, z) => ({ x: place.x + x, z: place.z + z }) };
};

const LIES: Readonly<Record<TownId, Lies>> = {
  lanternquay: round('lanternquay'),
  'coral-steps': round('coral-steps'),
  'mistmere-fen': round('mistmere-fen'),
  'emberjaw-caldera': { at: emberjaw, turn: 45 },
  'frostspire-reach': { at: onReach },
  lashings: { at: (x, z) => inSea(QUAY.at(x, z)), turn: QUAY.turn },
  swelter: { at: onSwelter },
  'stormcrown-isles': { at: onCrown },
  // Up on the Spire, where a parcel is brought to without a suit.
  'sunken-choir': { at: onSpire },
  // On the deck of Soundings, on the way in from the boats.
  godsdeep: { at: onSoundings },
  'old-daylight': { at: onDaylight },
  // On the float round the bobber, where the post comes.
  'the-dangles': { at: onDangles },
};

const REACH = { mailbox: 1.9, board: 2.2 } as const;

function town({ id, ...rest }: Omit<Town, 'mailbox' | 'board'>): Town {
  const { at, turn: turned = 0 } = LIES[id];
  const spot = (kind: keyof typeof REACH): PostSpot => {
    const [x, y, z, turn] = POST_SPOTS[id][kind];
    return { area: 'lanternquay', ...at(x, z), y, turn: turn + turned, reach: REACH[kind] };
  };
  return { id, ...rest, mailbox: spot('mailbox'), board: spot('board') };
}

/** `hour` is what `pnpm places` printed on 2026-12-24 for the first half of each town's levels. */
export const TOWNS: readonly Town[] = [
  town({
    id: 'lanternquay',
    area: 'lanternquay',
    says: 'Take what you like. Somebody has to.',
    hour: { coins: 3_000, xp: 4_300 },
  }),
  town({
    id: 'coral-steps',
    area: 'coral-steps',
    says: 'Hung up level. The board is not.',
    hour: { coins: 4_800, xp: 6_900 },
  }),
  town({
    id: 'mistmere-fen',
    area: 'mistmere-fen',
    says: 'Please dry your hands before you take one. Thank you. We know.',
    hour: { coins: 9_000, xp: 12_000 },
  }),
  town({
    id: 'emberjaw-caldera',
    area: 'emberjaw-caldera',
    says: 'Quietly, please. He is a light sleeper.',
    hour: { coins: 10_000, xp: 13_500 },
  }),
  town({
    id: 'frostspire-reach',
    area: 'frostspire-reach',
    says: 'If the pin is frozen, breathe on it.',
    hour: { coins: 10_000, xp: 14_000 },
  }),
  town({
    id: 'lashings',
    area: 'lashings',
    says: 'Honest work. Do not tell anybody.',
    hour: { coins: 3_700, xp: 5_500 },
  }),
  town({
    id: 'swelter',
    area: 'swelter',
    says: 'The ink runs. If it reads oddly, that is the rain.',
    hour: { coins: 10_000, xp: 14_500 },
  }),
  town({
    id: 'stormcrown-isles',
    area: 'stormcrown-isles',
    says: 'Nailed down. So is the nail.',
    hour: { coins: 12_000, xp: 18_000 },
  }),
  town({
    id: 'sunken-choir',
    area: 'sunken-choir',
    says: 'Please hum while you wait. We are in the key of G.',
    hour: { coins: 13_000, xp: 20_000 },
  }),
  town({
    id: 'godsdeep',
    area: 'godsdeep',
    says: 'Take one down softly. The pins are out already.',
    hour: { coins: 29_000, xp: 34_000 },
  }),
  town({
    id: 'old-daylight',
    area: 'old-daylight',
    says: 'For the survey. Nearly done.',
    hour: { coins: 12_500, xp: 18_000 },
  }),
  town({
    id: 'the-dangles',
    area: 'the-dangles',
    says: 'What we need from below. Ring first.',
    hour: { coins: 17_000, xp: 22_000 },
  }),
];
