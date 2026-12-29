import { emberjaw } from './caldera.ts';
import { CAMPS } from './camps.ts';
import { placeNamed } from './districts.ts';
import { CABINS } from './insides/choirInsides.ts';
import { STANDS } from './insides/danglesInsides.ts';
import { BUNKS } from './insides/godsdeepLater.ts';
import { inRoom } from './insides/index.ts';
import { SPARE_BLANKET } from './insides/spareBlanket.ts';
import { INN_SPOTS, type OutdoorInn } from './maps/innThings.ts';
import { above, seen } from './places/dangles/at.ts';
import { onBoot } from './places/frostspireReach/at.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { inSea, QUAY } from './places/lashings/at.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { onSwelter } from './places/swelter/at.ts';
import { SEA } from './sea.ts';
import type { Inn } from './townTypes.ts';

/**
 * The inns of the large towns (tasks 5.60 and 5.115.1), one in each: whoever
 * has slept in a bed begins there the next time they come, unless they were
 * gone for so short a while that they are put back where they stood. It costs
 * nothing. A town built later joins with its spots in `maps/innThings.ts`, a
 * version of `inn-bed` in `tools/models/town.py` and a keeper in `innFolk.ts`.
 */

type Spot = (x: number, z: number) => { x: number; z: number };

const round = (id: string): Spot => {
  const place = placeNamed(SEA, id);
  if (!place) throw new Error(`${id} is no place in the sea`);
  return (x, z) => ({ x: place.x + x, z: place.z + z });
};

/** How each town is written, and by how much it is turned from that. */
const LIES: Readonly<Record<OutdoorInn, { at: Spot; turn: number }>> = {
  'coral-steps': { at: round('coral-steps'), turn: 0 },
  'mistmere-fen': { at: round('mistmere-fen'), turn: 0 },
  'emberjaw-caldera': { at: emberjaw, turn: 45 },
  'frostspire-reach': { at: onBoot, turn: 45 },
  lashings: { at: (x, z) => inSea(QUAY.at(x, z)), turn: QUAY.turn },
  swelter: { at: onSwelter, turn: 0 },
  'stormcrown-isles': { at: onCrown, turn: 0 },
  'old-daylight': { at: onDaylight, turn: 0 },
};

/** Where the keeper of an inn stands, for `innFolk.ts`. */
export function keeperAt(town: OutdoorInn): { x: number; y: number; z: number; turn: number } {
  const [x, y, z, turn] = INN_SPOTS[town].keeper;
  const { at, turn: turned } = LIES[town];
  return { ...at(x, z), y, turn: turn + turned };
}

const inn = (town: OutdoorInn, rest: Omit<Inn, 'id' | 'town' | 'bed' | 'wakes'>): Inn => {
  const { bed, wakes } = INN_SPOTS[town];
  const { at, turn } = LIES[town];
  return {
    id: town,
    town,
    ...rest,
    bed: { area: 'lanternquay', ...at(bed[0], bed[2]), reach: 2.6 },
    wakes: { ...at(...wakes), facing: bed[3] + turn },
  };
};

export const INNS: readonly Inn[] = [
  {
    id: 'lanternquay',
    town: 'lanternquay',
    name: 'The Spare Blanket',
    person: 'bettany',
    bed: { area: 'lanternquay', ...inRoom('spare-blanket', ...SPARE_BLANKET.bed), reach: 1.9 },
    // Out before the door: she puts everybody out in the morning.
    wakes: SPARE_BLANKET.wakes,
    gives:
      'The one by the window is yours, then. I had it made up already. I had them all made up.',
    has: 'You have the one by the window. Nobody has been in it. I would have heard.',
  },
  inn('coral-steps', {
    name: 'The Fourth Riser',
    person: 'ondine',
    gives: 'Then this tub is yours. Head to the taps. No. The other end. It has moved.',
    has: 'Your tub is as you left it. I have turned it round twice since, and back.',
  }),
  inn('mistmere-fen', {
    name: 'The Dry Room',
    person: 'isolde',
    gives: 'It is yours. Feel the sheet. No, properly, with the back of your hand. There.',
    has: 'It is still yours, and still dry. I go in and check. Not because I am worried.',
  }),
  inn('emberjaw-caldera', {
    name: 'The Back Molar',
    person: 'dulcie',
    gives: 'There you are, all yours. One blanket. There IS a second one. I only mention it.',
    has: 'Your bed is made. And if you should wake in the night, and feel at all chilly, well.',
  }),
  inn('frostspire-reach', {
    name: 'The Lace Hole',
    person: 'ingrith',
    gives: 'Yours. In with you, feet first, so that I can see them go. Ten. Good.',
    has: 'You have a bed here. Ten went in, the last time, and ten came out. I made a note.',
  }),
  inn('lashings', {
    name: 'The Eleven Hammocks',
    person: 'philadelphia',
    gives: 'This one is yours. If it stops moving, call me. I will come and see to it.',
    has: 'Yours has been swinging all this while. I would not let it get out of the habit.',
  }),
  inn('swelter', {
    name: 'Under the Leaf',
    person: 'leocadia',
    gives:
      'Yours. And the bucket goes with it. It is a good bucket. You will come to like the sound.',
    has: 'Yours, still. I have emptied your bucket. It is about where it was, now.',
  }),
  inn('stormcrown-isles', {
    name: 'The Battened Hatch',
    person: 'hugh',
    gives:
      'Then it is yours. Four screws, one at each corner. Of the bed. You I only do on request.',
    has: 'Yours is where you left it. It is where EVERYBODY left it. That is the beauty of it.',
  }),
  {
    id: 'sunken-choir',
    town: 'sunken-choir',
    name: "The Captains' Cabins",
    person: 'honora',
    bed: { area: 'lanternquay', ...inRoom('choir-cabins', ...CABINS.bed), reach: 2.2 },
    // Out in the Dry Dock, before the door.
    wakes: { ...inRoom('choir-dock', ...CABINS.wakes), facing: 90 },
    gives:
      'The Merry Widow, on the left. She went down very gently. I have folded the sheet back for you.',
    has: 'Yours is turned down. I did the pillow twice. It was looking at me.',
  },
  {
    id: 'godsdeep',
    town: 'godsdeep',
    name: 'The Level Bunks',
    person: 'thomasina',
    bed: { area: 'lanternquay', ...inRoom('sound-bunks', ...BUNKS.bed), reach: 2.2 },
    // Out on the quarterdeck, before the door of the cabin.
    wakes: { ...onSoundings(...BUNKS.wakes), facing: 30 },
    gives: 'That one, on the left. It hangs by one bolt. If you wake up level, it was me.',
    has: 'Yours is as you left it, but smooth. I have been over it with my hand. And the iron.',
  },
  inn('old-daylight', {
    name: 'The Long Canvas',
    person: 'mabel',
    gives:
      'Yours. It is by the wall that glows a little in the mornings. All of them do, but that one more.',
    has: 'Yours is made up. I shook the grey out of it. It comes in on people.',
  }),
  {
    id: 'the-dangles',
    town: 'the-dangles',
    name: 'The Knotted Nap',
    person: 'cassius',
    bed: { area: 'lanternquay', ...above(seen('first', ...STANDS.bed)), reach: 2.6 },
    wakes: { ...above(seen('first', ...STANDS.wakes)), facing: 45 },
    gives: 'That one is yours. Feet first. I shall only just ... tuck you in. That is not a knot.',
    has: 'Yours hangs as you left it. I have looked at the ropes. Both of them. All night.',
  },
];

/** The inn of a town or a camp, by the id that is saved with a player. */
export const innOf = (id: string | null | undefined): Inn | undefined =>
  [...INNS, ...CAMPS].find((one) => one.id === id);
