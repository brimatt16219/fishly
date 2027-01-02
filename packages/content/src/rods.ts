import { BAND_RODS, WARM_RODS } from './bandGear.ts';
import { CALDERA_RODS } from './calderaGear.ts';
import { CHOIR_RODS } from './choirGear.ts';
import { CLAMORNE_RODS } from './clamorneGear.ts';
import { DANGLES_RODS } from './danglesGear.ts';
import { DAYLIGHT_RODS } from './daylightGear.ts';
import { FEN_OPEN, FEN_RODS } from './fenGear.ts';
import { FROST_RODS } from './frostGear.ts';
import { GLOWERING_RODS } from './gloweringGear.ts';
import { GODSDEEP_RODS } from './godsdeepGear.ts';
import { CITY_RODS } from './insides/crookgableTale.ts';
import { KEEL_RODS } from './insides/hollowkeelTale.ts';
import { LASHINGS_RODS } from './lashingsGear.ts';
import { LATE_RODS } from './lateGear.ts';
import { CUTTING_ROD } from './lovedFish.ts';
import { withOldMoment } from './oldMoments.ts';
import { ORROWEN_RODS } from './orrowenGear.ts';
import { BELLOWS_RODS } from './places/bellowsFolk.ts';
import { BURNISHAW_RODS } from './places/burnishawTale.ts';
import { DUSKQUILL_RODS } from './places/duskquillTale.ts';
import { EMBER_RODS } from './places/emberQuests.ts';
import { GRACEFALL_RODS } from './places/gracefallTale.ts';
import { HIGHLORN_RODS } from './places/highlornTale.ts';
import { LONGWHILE_RODS } from './places/longwhileTale.ts';
import { NEAR_RODS } from './places/nearQuests.ts';
import { NODAWAY_RODS } from './places/nodawayTale.ts';
import { OWL_RODS } from './places/owlightTale.ts';
import { QUARTERHOLM_RODS } from './places/quarterholmGives.ts';
import { ROSE_RODS } from './places/rosewaterTale.ts';
import { SIMMER_RODS } from './places/simmerdownTale.ts';
import { THUNDERHEARTH_RODS } from './places/thunderhearthTale.ts';
import { TRADE_RODS } from './places/tradeQuests.ts';
import {
  ALL_THUMBS,
  GULLWAKE,
  LONG_THAW,
  MANYHANDS,
  MOONRAKE,
  MOTHWING,
  REEFHEART,
} from './rodAbilities.ts';
import { STILL_RODS } from './stillOnLineGear.ts';
import { STORM_RODS } from './stormGear.ts';
import { SWELTER_RODS } from './swelterGear.ts';
import { TRIAL_RODS } from './trials.ts';
import type { Rod } from './types.ts';
import { UNDERSOLD_RODS } from './undersoldGear.ts';
import { WEATHERBACK_RODS } from './weatherbackGear.ts';

const ALL_RODS: readonly Rod[] = [
  {
    id: 'driftwood-rod',
    name: 'Driftwood Rod',
    description: 'Whittled from something the tide left. It will do.',
    path: 'main',
    soldIn: null,
    price: 0,
    level: 1,
    stats: { lure: 0, luck: 0, control: 0, calm: 0, strength: 10 },
  },
  {
    id: 'quayside-rod',
    name: 'Quayside Rod',
    description: 'Straight ash and a proper reel. The harbour standard.',
    path: 'main',
    soldIn: 'lanternquay',
    price: 500,
    level: 1,
    stats: { lure: 10, luck: 10, control: 5, calm: 5, strength: 100 },
  },
  {
    id: 'lamplighter-rod',
    name: 'Lamplighter Rod',
    description: 'Long enough to reach a lantern, strong enough for what swims under one.',
    path: 'main',
    soldIn: 'lanternquay',
    price: 2500,
    level: 6,
    stats: { lure: 20, luck: 25, control: 10, calm: 10, strength: 600 },
  },
  {
    id: 'buttress-rod',
    name: 'Buttress Rod',
    description: 'Cut from one block with the stair still in it. Nothing at sea will bend it far.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 7000,
    level: 12,
    stats: { lure: -20, luck: 25, control: 20, calm: 25, strength: 10_000 },
  },
  {
    id: 'stairwright-rod',
    name: 'Stairwright Rod',
    description: 'Every joint is cut to fit the next. Corin makes one a month.',
    path: 'main',
    soldIn: 'coral-steps',
    price: 10_000,
    level: 15,
    stats: { lure: 30, luck: 35, control: 14, calm: 14, strength: 900 },
  },
  {
    id: 'wishribbon-rod',
    name: 'Wishribbon Rod',
    description: 'Each ribbon is a wish someone left at the shrine. It wanders in the hand.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 11_000,
    level: 16,
    stats: { lure: 20, luck: 90, control: -10, calm: 10, strength: 600 },
    effect: { kind: 'petals', colors: [0xf7b4c8, 0xf0c25a], rate: 0.8, burst: 6 },
  },
  {
    id: 'spillway-rod',
    name: 'Spillway Rod',
    description: 'As thin as falling water, and as quick. Not for anything heavy.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 12_000,
    level: 16,
    stats: { lure: 55, luck: 25, control: 10, calm: 5, strength: 120 },
    effect: { kind: 'drip', colors: [0xd8f6f2, 0x6fd3d6], rate: 1.2, burst: 6 },
  },
  {
    id: 'derrick-rod',
    name: 'Derrick Rod',
    description: 'The arm of a small winch. It throws a line where nobody has thrown one.',
    path: 'sidegrade',
    soldIn: 'midway-isles',
    price: 9500,
    level: 14,
    stats: { lure: 18, luck: 28, control: 12, calm: 16, strength: 3000 },
    gives: { cast: 1.5 },
  },
  {
    id: 'reefheart-rod',
    name: 'Reefheart Rod',
    description: 'It was never made. It grew, and it is growing still.',
    path: 'main',
    soldIn: 'coral-steps',
    price: 30_000,
    level: 24,
    needs: { by: 'page', area: 'coral-steps', share: 0.5 },
    stats: { lure: 42, luck: 60, control: 20, calm: 20, strength: 2500 },
    coat: { id: 'reefgrown', chance: 0.2 },
    gives: REEFHEART,
    effect: { kind: 'bubbles', colors: [0xffd9a0, 0xff8f86, 0x6fd3d6], rate: 1.6, burst: 10 },
  },
  {
    id: 'bogoak-rod',
    name: 'Bogoak Rod',
    description:
      'Five thousand years in peat. For serpents and heavy fish. It will not make you rich.',
    path: 'sidegrade',
    soldIn: 'mistmere-fen',
    price: 45_000,
    level: 32,
    // Any steadier, and with the best enchants it would land fish by itself (gear-systems.md, 4.5).
    stats: { lure: 10, luck: 80, control: 32, calm: 34, strength: 30_000 },
  },
  {
    id: 'reedwhistle-rod',
    name: 'Reedwhistle Rod',
    description: 'Hollow all the way down. The bite sings in it before you feel it.',
    path: 'sidegrade',
    soldIn: 'mistmere-fen',
    price: 55_000,
    level: 34,
    stats: { lure: 72, luck: 70, control: 14, calm: 12, strength: 300 },
    gives: { plays: 'pipes' },
    effect: { kind: 'glint', colors: [0xf4f0c0, 0x9ad8a0], rate: 1.4, burst: 9 },
  },
  {
    id: 'strayfire-rod',
    name: 'Strayfire Rod',
    description: 'It points at treasure or at a bog. Nobody can say which until they are in it.',
    path: 'sidegrade',
    soldIn: 'mistmere-fen',
    price: 60_000,
    level: 35,
    stats: { lure: 42, luck: 200, control: 4, calm: 18, strength: 2500 },
    effect: { kind: 'embers', colors: [0xb8fff0, 0x5fd8d0, 0x8a7ae0], rate: 1.6, burst: 9 },
  },
  {
    id: 'ferrypole-rod',
    name: 'Ferrypole Rod',
    description: 'Cut down from a ferry pole. It knows every yard of the bottom.',
    path: 'main',
    soldIn: 'mistmere-fen',
    price: 75_000,
    level: 38,
    stats: { lure: 50, luck: 100, control: 24, calm: 24, strength: 4000 },
    effect: { kind: 'drip', colors: [0xbfe8e0, 0x4f9a96], rate: 1.2, burst: 8 },
  },
  {
    id: 'moonrake-rod',
    name: 'Moonrake Rod',
    description: 'Everyone laughed at the ones who raked the mere for the moon.',
    path: 'main',
    soldIn: 'mistmere-fen',
    price: 200_000,
    level: 60,
    needs: { by: 'page', area: 'mistmere-fen', share: 0.5 },
    stats: { lure: 56, luck: 130, control: 28, calm: 28, strength: 8000 },
    coat: { id: 'bogwrapped', chance: 0.16 },
    gives: MOONRAKE,
    effect: { kind: 'embers', colors: [0xffffff, 0xcfe4ff, 0xa58ae8], rate: 2.2, burst: 13 },
  },
  {
    // From the guild clerk, for the price in `GUILDS.gear`. No shop sells it and nobody owns it from the start.
    id: 'manyhands-rod',
    name: 'Manyhands Rod',
    description: 'Every length was bound by a different hand, and it forgives all of yours.',
    path: 'guild',
    soldIn: null,
    price: 0,
    worth: 75_000,
    level: 40,
    stats: { lure: 60, luck: 62, control: 30, calm: 30, strength: 4_000 },
    gives: MANYHANDS,
  },
  // The prize of the long riddle (`a-step-down` in quests.ts): the quickest to a
  // bite of all that are this strong, and no steadier than most.
  {
    id: 'tenth-lamp-rod',
    name: 'The Tenth Lamp',
    description: 'A stair rail with a lamp at its tip. It has found its way home, and yours.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 150_000,
    level: 45,
    stats: { lure: 72, luck: 125, control: 22, calm: 26, strength: 9000 },
    effect: { kind: 'embers', colors: [0xffffff, 0xffe0a0, 0xe08a50], rate: 2.4, burst: 14 },
  },
  // Eudora's, for whoever finds out who comes for her moths (`five-colours`).
  {
    id: 'mothwing-rod',
    name: 'Mothwing Rod',
    description: 'It weighs less when nobody is looking. Whatever you put on it is wanted.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 13_000,
    level: 15,
    stats: { lure: 26, luck: 40, control: 12, calm: 10, strength: 700 },
    gives: { bait: { kept: 0.3, stronger: 1.3 }, ...MOTHWING },
    effect: { kind: 'petals', colors: [0xfffaf0, 0xcfe4ff, 0x7f78d8], rate: 0.9, burst: 8 },
  },
  // For the swift time through the Whistling Arches (`before-the-echo`): nothing much on a
  // still day, and the best of its worth while it blows.
  {
    id: 'windpipe-rod',
    name: 'Windpipe Rod',
    description:
      'Hold it up on a still day and it is a stick. Hold it up in a gale and stand back.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 12_000,
    level: 15,
    stats: { lure: 28, luck: 34, control: 12, calm: 14, strength: 1_500 },
    gives: { when: { weather: ['wind', 'storm'], stats: { lure: 22, luck: 45 } }, plays: 'pipes' },
    effect: { kind: 'glint', colors: [0xffffff, 0xf6d04d, 0x5fa08c], rate: 0.7, burst: 6 },
  },
  // Perpetua's, for her letter (`post-from-the-dawdler`): in no hurry, and no more is the fish.
  {
    id: 'slowcoach-rod',
    name: 'Slowcoach Rod',
    description:
      'A bean pole that took root. Nothing about it hurries, and soon nor does the fish.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 14_000,
    level: 15,
    stats: { lure: 4, luck: 48, control: 14, calm: 14, strength: 2_000 },
    gives: { nap: 2, hold: { chance: 0.25, seconds: 0.5 } },
    effect: { kind: 'petals', colors: [0xf7aebf, 0xffd9e0, 0x7cbf4e], rate: 0.4, burst: 5 },
  },
  // Made at the workbench (`recipes.ts`).
  {
    id: 'bollard-rod',
    name: 'Bollard Rod',
    description: 'Oak, twine and stubbornness. It has never been moved by anything.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 3_000,
    level: 14,
    stats: { lure: 20, luck: 24, control: 16, calm: 16, strength: 800 },
    gives: { reel: { start: 0.1 }, peg: { at: 0.5, dart: 0.45, stops: 1.2, times: 3 } },
  },
  {
    id: 'mosaic-rod',
    name: 'Mosaic Rod',
    description: 'No two tiles agree on a colour, and the fish follow suit.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 14_000,
    level: 30,
    stats: { lure: 28, luck: 30, control: 10, calm: 10, strength: 1_200 },
    gives: { coats: 1.5 },
    effect: { kind: 'glint', colors: [0xffffff, 0xf6d04d, 0x4cc8c2], rate: 0.6 },
  },
  {
    id: 'gullwake-rod',
    name: 'Gullwake Rod',
    description: 'Point it at the gulls. It knows what they know.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 18_000,
    level: 33,
    stats: { lure: 32, luck: 38, control: 12, calm: 12, strength: 4_000 },
    gives: { shoal: 0.4, ...GULLWAKE },
    effect: { kind: 'drip', colors: [0xffffff, 0xa9bcc8, 0x4f84a8], rate: 0.8 },
  },
  ALL_THUMBS,
  ...(FEN_OPEN ? FEN_RODS : []),
  ...NEAR_RODS,
  ...SIMMER_RODS,
  ...KEEL_RODS,
  ...CITY_RODS,
  ...OWL_RODS,
  ...ROSE_RODS,
  ...BURNISHAW_RODS,
  ...HIGHLORN_RODS,
  ...BELLOWS_RODS,
  ...EMBER_RODS,
  ...CALDERA_RODS,
  ...FROST_RODS,
  ...GRACEFALL_RODS,
  ...LONGWHILE_RODS,
  ...THUNDERHEARTH_RODS,
  ...GLOWERING_RODS,
  ...DUSKQUILL_RODS,
  ...NODAWAY_RODS,
  ...ORROWEN_RODS,
  ...WEATHERBACK_RODS,
  ...CLAMORNE_RODS,
  ...STILL_RODS,
  ...STORM_RODS,
  ...CHOIR_RODS,
  ...GODSDEEP_RODS,
  ...SWELTER_RODS,
  ...LASHINGS_RODS,
  CUTTING_ROD,
  ...DAYLIGHT_RODS,
  ...DANGLES_RODS,
  ...TRADE_RODS,
  ...QUARTERHOLM_RODS,
  ...UNDERSOLD_RODS,
  // Made of Ithmere's shards at Linnet's bench (`BOSS_RECIPES` in fenGear.ts). For whoever
  // fights the bosses: a steady bar and great strength, and a coat of its own. Any steadier, and
  // with the best enchants it would land fish by itself (gear-systems.md, 4.5). In coins and
  // luck it stays behind the best rod sold at its level.
  {
    id: 'ithmere-rod',
    name: 'Fourth Face',
    description: 'Shards of three masks, joined with gold. The eyes on it never look the same way.',
    path: 'boss',
    soldIn: null,
    price: 0,
    worth: 140_000,
    level: 45,
    stats: { lure: 46, luck: 105, control: 30, calm: 33, strength: 12_000 },
    coat: { id: 'moonmasked', chance: 0.05 },
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xcfdcf6, 0xf2c14e, 0x6f86b8],
      rate: 2,
      burst: 13,
    },
  },
  // Thawed out in the Ice Larder. For whoever stays out in the cold.
  LONG_THAW,
  // Between the late places, one job each.
  ...LATE_RODS,
  ...BAND_RODS,
  ...WARM_RODS,
  // For passing the trials at the reel of the old towns.
  ...TRIAL_RODS,
];

/**
 * Lanternquay sells three rods, each simply better than the last. Coral Steps
 * sells five: three specialists, each the best at one thing and poor at
 * another, and two all-round ones on the main path. The dearest shows what
 * later rods bring: a coat of its own for the fish it lands, and more light.
 * Mistmere Fen sells five more in the same way, and Emberjaw Caldera too (`calderaGear.ts`).
 * Quest and boss rods come later. Each is a Blender model of the same name as
 * its id (`tools/models/rods.py`). Names are placeholders.
 */
export const RODS: readonly Rod[] = ALL_RODS.map(withOldMoment);
