import { ALTAR_LANTERN } from './altar.ts';
import { BAND_RECIPES } from './bandGear.ts';
import { BONE_RECIPES } from './boneGear.ts';
import { CLAMORNE_RECIPES } from './clamorneGear.ts';
import { PEARL_RECIPES } from './clams.ts';
import { FEN_OPEN, FEN_RECIPES } from './fenGear.ts';
import { FROST_RECIPES } from './frostGear.ts';
import type { BenchRules, KeyThing, Recipe } from './gearTypes.ts';
import { GEM_RECIPES } from './gemGear.ts';
import { GODSDEEP_RECIPES } from './godsdeepGear.ts';
import { GEAR_KEYS } from './hazards.ts';
import { at } from './maps/quayPlaces.ts';
import { ORROWEN_RECIPES } from './orrowenGear.ts';
import { onBoot } from './places/frostspireReach/at.ts';
import { PLUMMET } from './places/lookout.ts';
import { STILL_RECIPES } from './stillOnLineGear.ts';
import { WEATHERBACK_RECIPES } from './weatherbackGear.ts';

export const BENCH: BenchRules = {
  level: 10,
  again: ['decor', 'bait', 'relic'],
  benches: [
    // Under the roof of the workshop yard, beside the tackle shop.
    { area: 'lanternquay', ...at.yard(-0.9, 1.1), reach: 2 },
    // In the village on Coral Steps, past Corin's stall.
    { area: 'lanternquay', x: 124.4, z: 389.4, reach: 2 },
    // Linnet's own in Mistmere Fen, on the Kiln Bank.
    { area: 'lanternquay', x: -289.7, z: -244.5, reach: 2 },
    // Where the new lace is laid, on the upper of the Boot.
    { area: 'lanternquay', ...onBoot(-3.4, 12.8), reach: 2 },
  ],
};

/** Things made or bought once that open something. */
export const KEY_THINGS: readonly KeyThing[] = [ALTAR_LANTERN, ...GEAR_KEYS, PLUMMET];

/**
 * What the workbench makes. Parts are the price and the coins are a small fee, but
 * for relics, which are where coins go. A charm always has `needs`, because parts
 * can be traded and a charm must be earned.
 */
export const RECIPES: readonly Recipe[] = [
  // ---- Lanternquay's page, from level 10
  {
    id: 'wicker-pot',
    makes: { kind: 'trap', id: 'wicker-pot' },
    level: 10,
    area: 'lanternquay',
    parts: [
      { id: 'tarred-twine', count: 3 },
      { id: 'sea-oak', count: 3 },
    ],
    coins: 100,
    xp: 300,
  },
  {
    id: 'glass-float',
    makes: { kind: 'bobber', id: 'glass-float' },
    level: 10,
    area: 'lanternquay',
    parts: [
      { id: 'lamp-glass', count: 2 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 100,
    xp: 200,
  },
  {
    id: 'twist-of-bait',
    makes: { kind: 'bait', id: 'changeling-grub', count: 10 },
    level: 11,
    area: 'lanternquay',
    parts: [
      { id: 'tarred-twine', count: 2 },
      { id: 'sea-oak', count: 2 },
    ],
    coins: 0,
  },
  {
    id: 'brass-thimble',
    makes: { kind: 'charm', id: 'brass-thimble' },
    level: 12,
    area: 'lanternquay',
    parts: [
      { id: 'brass-scale', count: 3 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 200,
    xp: 400,
    needs: { by: 'catches', catches: 200 },
  },
  {
    id: 'pot-buoy',
    makes: { kind: 'decor', id: 'pot-buoy' },
    level: 12,
    area: 'lanternquay',
    parts: [
      { id: 'sea-oak', count: 3 },
      { id: 'tarred-twine', count: 3 },
    ],
    coins: 100,
  },
  {
    id: 'bollard-rod',
    makes: { kind: 'rod', id: 'bollard-rod' },
    level: 14,
    area: 'lanternquay',
    parts: [
      { id: 'sea-oak', count: 8 },
      { id: 'tarred-twine', count: 6 },
      { id: 'brass-scale', count: 4 },
    ],
    coins: 900,
    xp: 1_000,
  },
  // Made with fish out of the bag as well: a use for a coat besides its price.
  {
    id: 'cut-bait',
    makes: { kind: 'bait', id: 'eel-strip', count: 6 },
    level: 12,
    area: 'lanternquay',
    parts: [{ id: 'tarred-twine', count: 1 }],
    fish: { species: 'reed-lancer', count: 1 },
    coins: 0,
  },
  {
    id: 'glass-minnow',
    makes: { kind: 'bobber', id: 'glass-minnow' },
    level: 16,
    area: 'lanternquay',
    parts: [
      { id: 'lamp-glass', count: 3 },
      { id: 'tarred-twine', count: 2 },
    ],
    fish: { coat: 'glass', count: 1 },
    coins: 400,
    xp: 400,
  },
  {
    id: 'moss-perch',
    makes: { kind: 'decor', id: 'moss-perch' },
    level: 18,
    area: 'lanternquay',
    parts: [{ id: 'sea-oak', count: 3 }],
    fish: { coat: 'mossback', count: 1 },
    coins: 300,
  },
  // ---- The open sea's page, from level 22
  {
    id: 'hand-net',
    makes: { kind: 'net', id: 'hand-net' },
    level: 22,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 5 },
      { id: 'copper-nail', count: 4 },
      { id: 'tarred-twine', count: 6 },
    ],
    coins: 500,
    xp: 800,
  },
  {
    id: 'pocket-barometer',
    makes: { kind: 'charm', id: 'pocket-barometer' },
    level: 22,
    area: 'open-sea',
    parts: [
      { id: 'lamp-glass', count: 2 },
      { id: 'brass-scale', count: 2 },
      { id: 'copper-nail', count: 4 },
      { id: 'mosaic-tile', count: 1 },
    ],
    coins: 1_000,
    xp: 800,
    needs: { by: 'catches', catches: 600 },
  },
  {
    id: 'gullwake-rod',
    makes: { kind: 'rod', id: 'gullwake-rod' },
    level: 33,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 8 },
      { id: 'long-sinew', count: 4 },
      { id: 'sabre-tooth', count: 2 },
      { id: 'star-iron', count: 1 },
    ],
    coins: 4_000,
    xp: 2_500,
  },
  {
    id: 'drift-net',
    makes: { kind: 'net', id: 'drift-net' },
    level: 35,
    area: 'open-sea',
    parts: [
      { id: 'torn-sailcloth', count: 10 },
      { id: 'copper-nail', count: 8 },
      { id: 'long-sinew', count: 3 },
      { id: 'sea-oak', count: 6 },
    ],
    coins: 800,
    xp: 1_500,
  },
  // ---- Coral Steps' page, from level 30
  {
    id: 'slatted-pot',
    makes: { kind: 'trap', id: 'slatted-pot' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'sea-oak', count: 8 },
      { id: 'copper-nail', count: 6 },
      { id: 'coral-twig', count: 5 },
    ],
    coins: 600,
    xp: 1_500,
  },
  {
    id: 'clay-relic',
    makes: { kind: 'relic', id: 'clay-relic' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 5 },
      { id: 'coral-twig', count: 5 },
      { id: 'tarred-twine', count: 5 },
    ],
    coins: 500,
  },
  {
    id: 'mosaic-rod',
    makes: { kind: 'rod', id: 'mosaic-rod' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 8 },
      { id: 'mosaic-tile', count: 6 },
      { id: 'noon-glass', count: 2 },
      { id: 'harbour-amber', count: 1 },
    ],
    coins: 3_000,
    xp: 2_500,
  },
  {
    id: 'dream-feather',
    makes: { kind: 'charm', id: 'dream-feather' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'dream-down', count: 1 },
      { id: 'coral-twig', count: 6 },
    ],
    coins: 1_500,
    xp: 1_500,
    needs: { by: 'page', area: 'coral-steps', share: 0.5 },
  },
  {
    id: 'little-stair',
    makes: { kind: 'decor', id: 'little-stair' },
    level: 30,
    area: 'coral-steps',
    parts: [
      { id: 'stair-chip', count: 5 },
      { id: 'mosaic-tile', count: 2 },
    ],
    coins: 600,
  },
  {
    id: 'amber-bead',
    makes: { kind: 'charm', id: 'amber-bead' },
    level: 35,
    area: 'coral-steps',
    parts: [
      { id: 'harbour-amber', count: 1 },
      { id: 'noon-glass', count: 2 },
      { id: 'tarred-twine', count: 4 },
    ],
    coins: 1_500,
    xp: 1_500,
    needs: { by: 'coats', coats: 12 },
  },
  // ---- What the sea did not want either
  {
    id: 'hooks-put-straight',
    makes: { kind: 'bait', id: 'silver-minnow', count: 5 },
    level: 10,
    area: 'lanternquay',
    parts: [{ id: 'bent-hook', count: 4 }],
    coins: 0,
  },
  {
    id: 'worms-out-of-a-boot',
    makes: { kind: 'bait', id: 'lugworm', count: 20 },
    level: 10,
    area: 'open-sea',
    parts: [{ id: 'odd-boot', count: 3 }],
    coins: 0,
  },
  ...(FEN_OPEN ? FEN_RECIPES : []),
  ...FROST_RECIPES,
  ...ORROWEN_RECIPES,
  ...BAND_RECIPES,
  ...WEATHERBACK_RECIPES,
  ...CLAMORNE_RECIPES,
  ...STILL_RECIPES,
  ...GODSDEEP_RECIPES,
  ...GEM_RECIPES,
  ...PEARL_RECIPES,
  ...BONE_RECIPES,
];
