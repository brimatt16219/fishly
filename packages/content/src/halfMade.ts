import type { HalfMadeRules } from './halfMadeTypes.ts';
import { HALF_AT, HALF_SPOTS } from './places/halfMadeIsland.ts';
import { FLATS_BENCH, SKYGLASS_FLATS } from './places/skyglassFlats.ts';
import { SEA_MARKS_RULES } from './seaMarks.ts';

/**
 * The Half-Made Island (task 5.117.4), as `halfMadeTypes.ts` explains it. To add a work, put it
 * at the end of `works` and never anywhere else: the number of finished ones is kept for ever.
 */
const at = ({ x, z }: { x: number; z: number }) => ({ x: HALF_AT.x + x, z: HALF_AT.z + z });
const bait = (id: string, count: number) => ({ id, count });
/** The farthest mark from home: a tap that somebody has left running. */
const TAP = SEA_MARKS_RULES.marks.find(({ id }) => id === 'tap') ?? { x: 0, z: 0 };
/** The light stands on a raft of its own beside it, where four floats keep the room free until then. */
export const FAR_LIGHT_AT = { x: TAP.x + 5.6, z: TAP.z - 5.6 } as const;
const flats = SKYGLASS_FLATS.sea;
/** Each piece of the long bench, in the sea's metres. `turn` is in degrees. */
export const LONG_BENCH = FLATS_BENCH.map(({ x, z, turn }) => ({
  x: flats.x + x,
  z: flats.z + z,
  turn,
}));
/** How the ids of its seats begin, two to a piece. Nobody sits there before it is built. */
export const LONG_BENCH_SEAT = 'long-bench-';
const middle = LONG_BENCH[LONG_BENCH.length / 2] ?? { x: flats.x, z: flats.z };

export const HALF_MADE: HalfMadeRules = {
  place: 'half-made-island',
  ...HALF_AT,
  area: 'midway-isles',
  works: [
    {
      id: 'far-light',
      name: 'the Far Light',
      plan: 'A light, for the mark that is farthest from anywhere. Somebody left a tap on out there, and nobody can see to turn it off.',
      done: 'The Far Light is finished! It was towed off with its ribbon on, to the farthest mark there is.',
      goes: { ...FAR_LIGHT_AT, reach: 11 },
      opens: 'Your bow goes through a ribbon. The Far Light is open, and some of it is you.',
      helps: { wait: 0.6, within: 26, hours: { from: 18, to: 6 } },
    },
    {
      id: 'long-bench',
      name: 'the Long Bench',
      plan: 'A bench of eighty metres, for a shore that has one chair. Nobody should have to look at that much sky alone.',
      done: 'The Long Bench is finished, all eighty metres! It went off to Skyglass Flats in thirty-two pieces.',
      goes: { x: middle.x, z: middle.z, reach: 3, along: LONG_BENCH },
      opens: 'You walk through a ribbon. The Long Bench is open. Sit anywhere. There is room.',
      helps: { wait: 0.75, within: 14 },
    },
  ],
  work: {
    needs: { least: 240, most: 60_000, hours: 144 },
    lasts: { least: 48, most: 336 },
  },
  upkeep: {
    name: 'the other half',
    plan: 'No plan today, so everybody is making the other half of the island. Once that is done, the first half will want doing.',
    done: 'The other half of the Half-Made Island is finished! So now the first half looks rather old.',
    needs: { least: 90, most: 20_000, hours: 72 },
    lasts: { least: 20, most: 120 },
  },
  stations: [
    {
      id: 'plank',
      ...at(HALF_SPOTS.timber),
      reach: 2.2,
      part: 'sea-oak',
      label: 'Lay down a Sea Oak',
      laid: 'Somebody measures it, nods, and has it nailed in before you can turn round.',
      none: 'A stack of planks. A Sea Oak would do for one: they come up beside fish at Lanternquay.',
    },
    {
      id: 'rope',
      ...at(HALF_SPOTS.rope),
      reach: 2.2,
      part: 'tarred-twine',
      label: 'Hang up some Twine',
      laid: 'It is round three things and knotted before it has stopped swinging.',
      none: 'A post for rope. Tarred Twine would do: it comes up beside fish at Lanternquay.',
    },
    {
      id: 'pot',
      ...at(HALF_SPOTS.pot),
      reach: 2.2,
      label: 'For the pot: {fish}',
      laid: 'In it goes. All over the island, somebody hammers a little faster.',
      none: 'The pot takes any small fish that you can spare. You have none with you.',
    },
  ],
  nail: { ...at(HALF_SPOTS.nail), reach: 2 },
  worth: { part: 2, fish: { common: 1, uncommon: 2, rare: 3 } },
  aDay: 12,
  xp: 9,
  bowl: {
    coins: 450,
    xp: 350,
    bait: bait('shore-shrimp', 6),
    says: 'That is a whole day of work. The cook puts a bowl in your hands: "Sit. Eat. Tomorrow is soon enough."',
  },
  thanks: [
    {
      at: 24,
      coins: 600,
      xp: 600,
      bait: bait('glow-grub', 8),
      says: 'Twenty-four strokes are yours. There is a plank here with your thumb on it, in paint.',
    },
    {
      at: 96,
      coins: 1800,
      xp: 1800,
      bait: bait('silver-minnow', 12),
      says: 'Ninety-six. Somebody gives you a pencil of your own, and it goes behind your ear.',
    },
    {
      at: 240,
      coins: 4000,
      xp: 4000,
      bait: bait('silver-minnow', 25),
      says: 'Two hundred and forty. Alone that would have been a whole work. And you were not alone.',
    },
  ],
  ribbon: { coins: 800, xp: 800, bait: bait('silver-minnow', 6) },
  party: { hours: 1, wait: 0.75 },
  words: {
    enough: 'You have done your share for today. It will still be half made tomorrow.',
    board: 'Wanted: Sea Oak, Tarred Twine, and any small fish for the cook.',
  },
};
