import { GREAT_WATERS } from '../fish/greatFish.ts';
import { OFF_THE_TOP_WATERS } from '../fish/offTheTop.ts';
import { POT_LUCK_WATERS } from '../fish/potLuck.ts';
import { ISLETS } from '../maps/islets.ts';
import type { PasserOdds } from '../passerTypes.ts';
import { POUR } from '../pour.ts';

const POUR_WATERS = POUR.roads.map(({ habitat }) => ({ id: habitat }));

const every = (waters: readonly { id: string }[], why: string): Record<string, string> =>
  Object.fromEntries(waters.map(({ id }) => [id, why]));

/**
 * How many fish one sees, when, and what a cast beside one is worth. First-pass
 * numbers. Server only: a page is told of those near it, and what it draws.
 *
 * It is an extra and no more. A cast beside one draws its kind and no rarity, and
 * the little that the wait is shorter pays for the looking (`pnpm places seen`).
 */
export const PASSER_ODDS: PasserOdds = {
  without: {
    skyglass: 'Its fish are all seen before the cast, by a rule of their own.',
    'dart-shadow': 'One of the shadows of Skyglass Flats.',
    'leaf-shadow': 'One of the shadows of Skyglass Flats.',
    'kite-shadow': 'One of the shadows of Skyglass Flats.',
    'rolling-boil': 'It boils for forty seconds, and nothing shows through that.',
    'red-cracks': 'A crust lies over it, and a crack is open for a minute.',
    'the-grin': 'A crust lies over it, and it is open for a minute.',
    'stirred-water': 'The Dawdler has just put its feet there, and it is mud.',
    'shell-pond': 'It is carried about on a back, and is hardly wider than a fish.',
    'cap-shade': 'What it is goes by how far down one is oneself (`toadstools.ts`).',
    'half-light': 'What it is goes by how far down one is oneself (`toadstools.ts`).',
    marmalade: 'It is far too thick to see anything in it.',
    'brim-water': 'What it is goes by how many have been landed (`lowering.ts`).',
    'ledge-water': 'What it is goes by how many have been landed (`lowering.ts`).',
    'old-water': 'What it is goes by how many have been landed (`lowering.ts`).',
    'snap-hole': 'It is a hole in the floor of a hut, and hardly wider than a fish.',
    'first-thaw': 'What it is goes by the fire in the cabin (`hearth.ts`).',
    'black-pool': 'What it is goes by the fire in the cabin (`hearth.ts`).',
    'under-lights': 'What it is goes by the fire in the cabin (`hearth.ts`).',
    'drip-tray': 'It is the tray under an umbrella stand, and indoors.',
    'cloak-pool': 'What it is goes by the bell on the counter (`cloakroom.ts`).',
    'old-whispers': 'What it is goes by the bell on the counter (`cloakroom.ts`).',
    'dull-pool': 'What it is goes by the light that lies on it (`geode.ts`).',
    'pool-by-violet': 'What it is goes by the light that lies on it (`geode.ts`).',
    'pool-by-amber': 'What it is goes by the light that lies on it (`geode.ts`).',
    'pool-by-green': 'What it is goes by the light that lies on it (`geode.ts`).',
    'toad-light': 'What it is goes by how far down one is oneself (`toadstools.ts`).',
    'cup-wake': 'It is the wake of a cup, and goes where the cup goes.',
    'under-the-ice': 'It is a hole in the ice, and hardly wider than a fish.',
    'oil-bath': 'It is oil, and nothing shows in it before it comes up.',
    'spare-hour': 'There is an hour of it in a day, and nothing goes by in it.',
    'odd-day': 'One fish at a time is in it, while a lid is open.',
    'level-water': 'It is there for ten minutes, for whoever has paid the scales.',
    'flooded-kitchen': 'The bell empties it, and nothing may lie about on the floor.',
    homelight: 'It is the light of a window, for whoever saw somebody home.',
    'dream-sea': 'Every player has a dream of their own there.',
    'dream-snow': 'Every player has a dream of their own there.',
    'dream-supper': 'Every player has a dream of their own there.',
    'dream-night': 'Every player has a dream of their own there.',
    'rime-lake': 'Ice and snow lie over it.',
    'sliver-pane': 'What is under a rubbed window shows by a rule of its own (`frost.ts`).',
    'broad-pane': 'What is under a rubbed window shows by a rule of its own (`frost.ts`).',
    'dark-pane': 'What is under a rubbed window shows by a rule of its own (`frost.ts`).',
    ...every(POUR_WATERS, 'It has just come down four shelves, and is gone again in minutes.'),
    'tar-pans': 'It is black, and nothing shows in it before it comes up.',
    'ring-hollows': 'It is dry, but on a night after a full ring.',
    'low-cloud': 'The bait hangs from a kite, and what comes to it comes out of the cloud.',
    'open-air': 'There is nothing there to swim in.',
    'high-air': 'There is nothing there to swim in.',
    'breath-dew': 'It is dew, a hand deep, between one breath and the next.',
    'on-the-way': 'It is no water but a page: a traveller has no outline that would give it away.',
    'only-looking-in':
      'It is no water but a page: an animal comes to the float, and is not hunted.',
    'under-a-stray':
      'It is no water but a page: what comes with a stray weather is seen by the weather.',
    'in-the-wake': 'It is no water but a page: what comes along behind the whales is seen by them.',
    'bed-pool': 'One kind of fish lives in it.',
    'sootpoppy-pool': 'What comes to a flower comes once.',
    'wickbell-pool': 'What comes to a flower comes once.',
    'cinderposy-pool': 'What comes to a flower comes once.',
    'kindlecrown-pool': 'What comes to a flower comes once.',
    'left-spring': 'It sinks as the other fills, and nothing may lie about in the dry.',
    'right-spring': 'It sinks as the other fills, and nothing may lie about in the dry.',
    'dull-light': 'Its fish are as grey as it is, until a light is lent to them.',
    'rose-light': 'Every player lends it a light of their own.',
    'gold-light': 'Every player lends it a light of their own.',
    'green-light': 'Every player lends it a light of their own.',
    'blue-light': 'Every player lends it a light of their own.',
    ...every(POT_LUCK_WATERS, 'What comes up in a trap lies deeper than anybody sees.'),
    ...every(OFF_THE_TOP_WATERS, 'They are seen in the waters of each area, and are its skimmers.'),
    ...every(GREAT_WATERS, 'A great fish shows itself (`hunts.ts`).'),
  },
  about: { usual: 2.4, least: 1, most: 3 },
  // The long pools of Gracefall: there one sees first, and casts then.
  clear: { 'still-waters': { about: { usual: 5, least: 4, most: 6 }, draw: 12 } },
  stir: {
    time: { dawn: 1.25, dusk: 1.25, night: 0.9 },
    weather: { rain: 1.15, fog: 1.1, wind: 0.8, storm: 0.55 },
    season: { spring: 1.1, winter: 0.85 },
  },
  great: 0.07,
  schools: {
    fry: { share: 1, least: 7, most: 15 },
    fish: { share: 0.4, least: 5, most: 8 },
  },
  haunts: {
    fry: ['shade', 'fall', 'edge'],
    fish: ['open', 'fall'],
    ribbon: ['shade', 'edge'],
    round: ['edge'],
    great: ['open'],
    skim: ['open'],
  },
  lasts: { least: 150, most: 330 },
  rest: { least: 12, most: 35 },
  told: 62,
  boat: 3,
  draw: 4,
  wait: 0.85,
  greatGives: { luck: 1.5, giants: 8 },
  greatFrom: { kg: 5, most: 4 },
  falls: ISLETS.flatMap(({ falls = [] }) => falls.map(({ x, z, out }) => ({ x, z: z + out }))),
};
