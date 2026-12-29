import type { BoatPiece, LarderRules } from './caveTypes.ts';
import { inRoom } from './insides/index.ts';
import { BOW_WITHIN, ICE_BLOCK } from './insides/larderInside.ts';
import { CINDERBLOOM_AT } from './places/cinderbloomBeds.ts';
import { GLASSWRACK, KILN_MOUTH } from './places/glasswrack.ts';
import { SNUFFED_LIGHT_AT } from './places/hollowkeel/at.ts';
import { LONG_LEGS } from './places/longLegs.ts';
import { SMITH_AT } from './places/simmerdown/at.ts';
import type { HiddenPlace, SeaPlace } from './types.ts';

/** The floor of every cave. */
const FLOOR = 1;
const on = ({ sea }: { sea: Pick<SeaPlace, 'x' | 'z'> }, x: number, z: number) => ({
  x: sea.x + x,
  z: sea.z + z,
});

/**
 * The Ice Larder under Frostspire Reach (task 5.117.3). A rod is frozen into a
 * block there, and seven warm things from seven places thaw it, a hand's
 * breadth each. The slate beside it says where they are; each is held to the
 * ice and kept.
 */
export const LARDER: LarderRules = {
  room: 'ice-larder',
  door: 'larder-door',
  habitat: 'larder-melt',
  piece: 'boat-bow',
  things: [
    {
      id: 'kettle',
      name: 'kettle lid',
      hint: 'Kettle Rock: the lid of a tea kettle, by the cold forge',
      ...on({ sea: SMITH_AT }, -9.9, 4),
      reach: 1.7,
      label: 'Borrow the kettle lid',
      takes:
        'Berrin lends you the lid of his other kettle. It has not been cold since he moved in.',
    },
    {
      id: 'wax',
      name: 'warm wax',
      hint: 'The Snuffed Light: wax from the foot of the tower',
      ...on({ sea: SNUFFED_LIGHT_AT }, -3.6, 2.6),
      reach: 1.7,
      label: 'Break off some wax',
      takes: 'It comes away soft. The tower was put out long ago, and nobody has told the wax.',
    },
    {
      id: 'cushion',
      name: 'cushion',
      hint: 'Long Legs: whatever the cat has been sitting on',
      ...on(LONG_LEGS, 2.9, 4),
      reach: 1.4,
      label: "Take the cat's cushion",
      takes:
        'You lift the cat, take the cushion, and put the cat back. It pretends not to have noticed.',
    },
    {
      id: 'coal',
      name: 'coal',
      hint: 'Glasswrack: a coal from the mouth of the kiln',
      ...on(GLASSWRACK, KILN_MOUTH.x, KILN_MOUTH.z),
      reach: KILN_MOUTH.reach,
      label: 'Take a coal',
      takes: 'It rolls out by itself and into your pocket. The pocket is lined, luckily.',
    },
    {
      id: 'clinker',
      name: 'clinker',
      hint: 'Cinderbloom Beds: a clinker that never went out, by the wall',
      x: CINDERBLOOM_AT.x - 7,
      z: CINDERBLOOM_AT.z + 7,
      reach: 1.7,
      label: 'Pick up a clinker',
      takes: 'A stone that never quite went out. Fennimore puts them in his boots of an evening.',
    },
    {
      id: 'soup',
      name: 'soup',
      hint: "Emberjaw Caldera: a flask of soup, out of the giant's dream of supper",
      ...inRoom('his-dream', 5.4, -1.4),
      reach: 2,
      label: 'Fill a flask with soup',
      dream: 'supper',
      takes:
        'You fill a flask from the edge of his spoon. It stays hot for as long as he is asleep.',
    },
    {
      id: 'orange',
      name: 'orange',
      hint: 'Frostspire Reach: an orange that grew beside his heart',
      ...inRoom('greenheart', 4.7, -4.3),
      reach: 1.8,
      label: 'Pick an orange',
      takes:
        'Solveig nods. It is as warm as a hand, and once in a long while it gives a small thump.',
    },
  ],
  block: { ...inRoom('ice-larder', ICE_BLOCK.x, ICE_BLOCK.z), reach: 2.3 },
  seconds: 10,
  rod: 'long-thaw-rod',
  xp: 9_000,
  lines: [
    'The last of the ice lets go of it with a sigh. The ember in the grip was never out, only waiting.',
    'On the handle somebody has cut: "Back soon." It is the Long Thaw. It is used to the cold, and rather likes it.',
  ],
};

/** The bow of the great boat. The world sees its other end from the Shin Road. */
export const BOAT_BOW: BoatPiece = {
  id: 'boat-bow',
  name: 'bow',
  ...inRoom('ice-larder', BOW_WITHIN.x, BOW_WITHIN.z + 1.9),
  reach: 1.8,
  model: 'boat-bow',
  at: { ...inRoom('ice-larder', BOW_WITHIN.x, BOW_WITHIN.z - 1.4), y: FLOOR, turn: 0 },
  held: 'Frozen in, with the root round it. As long as there is ice about that rod, it stays where it is.',
  lines: [
    'The melt has run in under it, and that was all it needed. The root lets go, and the bow draws back out of the wall.',
    'It floats off, bow first, which is how it always meant to. On the Shin Road there is a hole, and a view.',
  ],
  pay: { coins: 6_500, xp: 7_000 },
};

export const LARDER_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'root-ice-larder',
    island: 'frostspire-reach',
    name: 'The root, asleep',
    hint: 'In the larder is one thing that nobody put by.',
    label: 'Follow the root',
    ...inRoom('ice-larder', 6.9, -3.5),
    y: FLOOR,
    reach: 1.5,
    lines: [
      'There is rust on it from the last cave, and peat, and wax. The frost has gone round all of that politely.',
      'It goes out to the south-west and up, for once. That end of it is dry, and there is sand in the bark.',
    ],
    prize: { coins: 1_200, xp: 1_400 },
  },
  {
    id: 'larder-marks',
    island: 'frostspire-reach',
    name: 'How tall they were',
    hint: 'Somebody small has stood behind the jars, more than once.',
    label: 'Look behind the jars',
    ...inRoom('ice-larder', -6.2, 5.3),
    y: FLOOR,
    reach: 1.5,
    lines: [
      'Eight marks are cut in the ice, one over the other. The lowest is at your knee, the highest out of sight.',
      'Beside each is a date, always a night. And beside the lowest, in another hand: "You again."',
    ],
    prize: { coins: 1_200, xp: 1_400 },
  },
];
