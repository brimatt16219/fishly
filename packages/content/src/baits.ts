import { BAND_BAITS } from './bandGear.ts';
import { CITY_BAITS } from './crookgableGear.ts';
import { DANGLES_BAITS } from './danglesGear.ts';
import { DAYLIGHT_BAITS } from './daylightGear.ts';
import { FROST_BAITS } from './frostGear.ts';
import { LASHINGS_BAITS } from './lashingsGear.ts';
import { LATE_BAITS } from './lateGear.ts';
import { LOVED_BAITS } from './lovedFish.ts';
import { ODD_BAITS } from './oddBaits.ts';
import { STORM_BAITS } from './stormGear.ts';
import { SWELTER_BAITS } from './swelterGear.ts';
import type { Bait } from './types.ts';
import { UNDERSOLD_BAITS } from './undersoldGear.ts';

/**
 * The baits in the tackle shop, cheapest kind first. A bait does one or two
 * things: it draws certain fish, trades one stat for another, or can give a
 * coat found no other way. Which fish each draws is a secret of the server's
 * (`secret/lanternquay.ts`), hinted at here and shown by mastery in the book.
 *
 * Prices are a little above what a bait brings in at Lanternquay, so bait is
 * chosen for what it does and not as a way to make coins. The checker keeps
 * what a bait's coat adds to the average price small (design bible, "Bait").
 */
export const BAITS: readonly Bait[] = [
  // ---- For a kind of fish
  {
    id: 'lugworm',
    name: 'Lugworm',
    description: 'Dug from the beach. Small fish off the quay and the sand cannot leave it.',
    soldIn: 'lanternquay',
    price: 2,
    level: 1,
    draw: 60,
  },
  {
    id: 'shore-shrimp',
    name: 'Shore Shrimp',
    description: 'Still flicking. For whatever hunts the shallows.',
    soldIn: 'lanternquay',
    price: 3,
    level: 1,
    draw: 80,
  },
  {
    id: 'peeler-crab',
    name: 'Peeler Crab',
    description: 'Soft from its old shell. Fish of the rocks know the smell.',
    soldIn: 'lanternquay',
    price: 5,
    level: 3,
    draw: 80,
  },
  {
    id: 'glow-grub',
    name: 'Glow Grub',
    description: 'A little lamp on a hook. Things that feed after dark come to look.',
    soldIn: 'lanternquay',
    price: 7,
    level: 5,
    draw: 80,
  },
  {
    id: 'eel-strip',
    name: 'Eel Strip',
    description: 'Tough and oily, for the big and the rare. They fight harder for it.',
    soldIn: 'lanternquay',
    price: 10,
    level: 9,
    draw: 100,
    stats: { calm: -8 },
  },
  // ---- Caught in Mothwick Wood, and sold nowhere (`moths.ts`)
  ...(
    [
      [
        'paper-moth',
        'Paper Moth',
        'It weighs nothing. Something in the pools is folded the same way.',
        3,
      ],
      ['candle-moth', 'Candle Moth', 'Warm to the touch. Whiskers follow it about.', 3],
      ['fern-moth', 'Fern Moth', 'Long green tails. What it draws takes its time uncurling.', 5],
      [
        'dusk-moth',
        'Dusk Moth',
        'The colour of ten past nine. Something opens its wings for it.',
        7,
      ],
      [
        'cinder-moth',
        'Cinder Moth',
        'It has been too near a lamp, and it has seen who was looking.',
        9,
      ],
    ] as const
  ).map(
    ([id, name, description, price]): Bait => ({
      id,
      name,
      description,
      soldIn: null,
      price,
      level: 1,
      draw: 100,
    }),
  ),
  // ---- One thing for another
  {
    id: 'bread-crust',
    name: 'Bread Crust',
    description: "Yesterday's loaf. Something always comes quickly, seldom anything fine.",
    soldIn: 'lanternquay',
    price: 1,
    level: 1,
    stats: { lure: 12, luck: -10 },
  },
  {
    id: 'dancing-midge',
    name: 'Dancing Midge',
    description: 'It never keeps still, so nothing waits long. Harder to hold a fish on.',
    soldIn: 'lanternquay',
    price: 6,
    level: 4,
    stats: { lure: 20, control: -6 },
  },
  {
    id: 'lead-dough',
    name: 'Lead Dough',
    description: 'Heavy and slow to be found. A fish full of it pulls less.',
    soldIn: 'lanternquay',
    price: 6,
    level: 6,
    stats: { calm: 18, lure: -15 },
  },
  {
    id: 'silver-minnow',
    name: 'Silver Minnow',
    description: 'Rarer fish have better eyes. Give them time to use them.',
    soldIn: 'lanternquay',
    price: 9,
    level: 7,
    stats: { luck: 30, lure: -12 },
  },
  // ---- For coats
  {
    id: 'peppered-prawn',
    name: 'Peppered Prawn',
    description: 'Rolled in cracked pepper. It gets everywhere.',
    soldIn: 'lanternquay',
    price: 4,
    level: 2,
    coat: { id: 'peppered', chance: 0.08 },
  },
  {
    id: 'sugared-fly',
    name: 'Sugared Fly',
    description: 'From the sweet stall, and not meant for fish.',
    soldIn: 'lanternquay',
    price: 6,
    level: 6,
    coat: { id: 'candied', chance: 0.06 },
  },
  {
    id: 'salted-roe',
    name: 'Salted Roe',
    description: 'Packed so hard that it grows crystals.',
    soldIn: 'lanternquay',
    price: 8,
    level: 8,
    coat: { id: 'saltcrusted', chance: 0.05 },
  },
  {
    id: 'changeling-grub',
    name: 'Changeling Grub',
    description:
      'No two are alike, and nor is what eats them. Every ordinary coat comes twice as often.',
    soldIn: 'lanternquay',
    price: 10,
    level: 11,
    coats: 2,
  },
  {
    id: 'glowpaste',
    name: 'Glowpaste',
    description: 'Nobody at the shop will say what is in it. It hums.',
    soldIn: 'lanternquay',
    price: 12,
    level: 12,
    coat: { id: 'neon', chance: 0.04 },
  },
  {
    id: 'goldleaf-minnow',
    name: 'Goldleaf Minnow',
    description: 'Wrapped by hand in real gold leaf. Somebody has to eat it.',
    soldIn: 'lanternquay',
    price: 18,
    level: 15,
    stats: { luck: 10 },
    coat: { id: 'gilded', chance: 0.025 },
  },
  {
    id: 'bloodmoon-leech',
    name: 'Bloodmoon Leech',
    description: 'Gathered on one night of the year. Fish are slow to go near it.',
    soldIn: 'lanternquay',
    price: 25,
    level: 18,
    stats: { lure: -10 },
    coat: { id: 'bloodmoon', chance: 0.02 },
  },
  ...ODD_BAITS,
  ...LOVED_BAITS,
  ...FROST_BAITS,
  ...SWELTER_BAITS,
  ...LASHINGS_BAITS,
  ...DAYLIGHT_BAITS,
  ...DANGLES_BAITS,
  ...STORM_BAITS,
  ...UNDERSOLD_BAITS,
  ...CITY_BAITS,
  ...LATE_BAITS,
  ...BAND_BAITS,
];
