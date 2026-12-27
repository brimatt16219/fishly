import { BONE_PARTS } from './boneGear.ts';
import { CLAMORNE_PARTS } from './clamorneGear.ts';
import { PEARL_PARTS } from './clams.ts';
import { FEN_OPEN, FEN_PARTS } from './fenGear.ts';
import { FROST_PARTS } from './frostGear.ts';
import type { Part, StockRules } from './gearTypes.ts';
import { GEM_PARTS } from './gemGear.ts';
import { ORROWEN_PARTS } from './orrowenGear.ts';
import { STILL_PARTS } from './stillOnLineGear.ts';
import { WEATHERBACK_PARTS } from './weatherbackGear.ts';

export const STOCK: StockRules = {
  level: 7,
  sureAfter: 3,
  most: 999,
  rare: 100,
  chestRelic: { chests: 10, relic: 'clay-relic' },
  chestParts: { count: 2, area: 'open-sea' },
};

/**
 * What comes up beside a fish, five to an area: two from anything caught there, two
 * from fish the book names, and one rare one. Every part is used by at least three
 * recipes, so that none is ever useless. `worth` is a fifth of the coins that fishing
 * for one brings, in the water that suits it.
 *
 * What is marked as `junk` comes besides those: a boot, a bent hook. It is Trash by its
 * tier, one recipe has a use for it, and nothing that players already own ever became it.
 */
export const PARTS: readonly Part[] = [
  // ---- Lanternquay
  {
    id: 'tarred-twine',
    name: 'Tarred Twine',
    description: 'It has held a hundred knots and remembers most of them.',
    area: 'lanternquay',
    worth: 90,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'sea-oak',
    name: 'Sea Oak',
    description: 'A rib of some old boat, hard as horn.',
    area: 'lanternquay',
    worth: 90,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'lamp-glass',
    name: 'Lamp Glass',
    description: 'Fish that glow keep it. Nobody has asked them why.',
    area: 'lanternquay',
    worth: 75,
    from: {
      by: 'species',
      fish: ['lantern-bream', 'lampshade-jelly', 'wickfish', 'harbourlight'],
      every: 3,
    },
  },
  {
    id: 'brass-scale',
    name: 'Brass Scale',
    description: 'It rings if you flick it.',
    area: 'lanternquay',
    worth: 190,
    from: { by: 'species', fish: ['brass-gurnard', 'moonscale-gar', 'bellback-turtle'], every: 3 },
  },
  {
    id: 'harbour-amber',
    name: 'Harbour Amber',
    description: 'Old resin from the sea bed. Something small still glows in it.',
    area: 'lanternquay',
    worth: 750,
    from: { by: 'area', every: 150 },
  },
  {
    id: 'bent-hook',
    name: 'Bent Hook',
    description: 'Whatever bent it is still down there, and very pleased.',
    area: 'lanternquay',
    worth: 5,
    junk: true,
    from: { by: 'area', every: 30 },
  },
  // ---- Coral Steps
  {
    id: 'stair-chip',
    name: 'Stair Chip',
    description: 'A crumb of the giant stair, pale as bread.',
    area: 'coral-steps',
    worth: 100,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'coral-twig',
    name: 'Coral Twig',
    description: 'It broke off by itself. Coral is generous like that.',
    area: 'coral-steps',
    worth: 100,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'mosaic-tile',
    name: 'Mosaic Tile',
    description: 'Part of a picture that nobody has seen whole.',
    area: 'coral-steps',
    worth: 60,
    from: { by: 'species', fish: ['tessera-dragonet', 'masonbeak', 'keystone-trigger'], every: 4 },
  },
  {
    id: 'noon-glass',
    name: 'Noon Glass',
    description: 'Yellow, and warm in the hand even at night.',
    area: 'coral-steps',
    worth: 90,
    from: { by: 'species', fish: ['sunbrick', 'sunspoke', 'noonshadow-ray'], every: 4 },
  },
  {
    id: 'dream-down',
    name: 'Dream Down',
    description: 'A feather from a very large pillow. Do not breathe too near it.',
    area: 'coral-steps',
    worth: 850,
    from: { by: 'area', every: 150 },
  },
  // ---- The open sea
  {
    id: 'torn-sailcloth',
    name: 'Torn Sailcloth',
    description: 'Still salty, still stubborn.',
    area: 'open-sea',
    worth: 110,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'copper-nail',
    name: 'Copper Nail',
    description: 'Green all over, straight as the day it was made.',
    area: 'open-sea',
    worth: 110,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'long-sinew',
    name: 'Long Sinew',
    description: 'What a fish swims half an ocean with.',
    area: 'open-sea',
    worth: 50,
    from: { by: 'species', fish: ['longhaul-tuna', 'sailmaker-marlin', 'fathom-eel'], every: 3 },
  },
  {
    id: 'sabre-tooth',
    name: 'Sabre Tooth',
    description: 'The fish has more. It will not miss this one.',
    area: 'open-sea',
    worth: 180,
    from: { by: 'species', fish: ['sabrejaw-barracuda', 'nightwake-shark'], every: 2 },
  },
  {
    id: 'star-iron',
    name: 'Star Iron',
    description: 'It came down hissing, long before there were boats.',
    area: 'open-sea',
    worth: 900,
    from: { by: 'area', every: 150 },
  },
  {
    id: 'odd-boot',
    name: 'Odd Boot',
    description: 'A left one. It is always a left one.',
    area: 'open-sea',
    worth: 5,
    junk: true,
    from: { by: 'area', every: 30 },
  },
  ...(FEN_OPEN ? FEN_PARTS : []),
  ...FROST_PARTS,
  ...ORROWEN_PARTS,
  ...WEATHERBACK_PARTS,
  ...CLAMORNE_PARTS,
  ...STILL_PARTS,
  ...GEM_PARTS,
  ...PEARL_PARTS,
  ...BONE_PARTS,
];
