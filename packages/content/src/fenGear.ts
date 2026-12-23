import type { KeyThing, NetKind, Part, Recipe, TrapKind } from './gearTypes.ts';
import type { Bobber, Charm, Decor, Rod } from './types.ts';

/**
 * The gear of Mistmere Fen: its parts, and what the bench there makes of them. Each list
 * goes into the game's own list by a switch here and nothing else has to change.
 *
 * READY, AND WAITING. `BOSS_OPEN` waits for Ithmere (tasks 3.6 and 3.7), who gives the
 * Mask Shards. `LAVA_OPEN` waits for the first water of fire: until then the Cinderproof
 * Line would be 20,000 coins for nothing. A test keeps what waits sound.
 */
export const FEN_OPEN: boolean = true;
export const BOSS_OPEN: boolean = false;
export const LAVA_OPEN: boolean = false;

export const BOSS_PARTS: readonly Part[] = [
  {
    id: 'mask-shard',
    name: 'Mask Shard',
    description: 'A piece of a painted face. The eye still follows you.',
    area: 'mistmere-fen',
    worth: 0,
    from: { by: 'boss', boss: 'ithmere', count: 2 },
  },
];

export const BOSS_RECIPES: readonly Recipe[] = [
  {
    id: 'two-faced-relic',
    makes: { kind: 'relic', id: 'two-faced-relic' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'mask-shard', count: 4 },
      { id: 'clay-relic', count: 1 },
      { id: 'spirit-wax', count: 1 },
    ],
    coins: 5_000,
  },
  {
    id: 'quiet-mask',
    makes: { kind: 'decor', id: 'quiet-mask' },
    level: 50,
    area: 'mistmere-fen',
    parts: [
      { id: 'mask-shard', count: 3 },
      { id: 'stair-chip', count: 4 },
    ],
    coins: 8_000,
  },
  // His own rod. Its name, numbers and look are written with him (task 3.7), and a row of
  // that id must be in `rods.ts` before this may come out of its comment:
  // {
  //   id: 'ithmere-rod',
  //   makes: { kind: 'rod', id: 'ithmere-rod' },
  //   level: 45,
  //   area: 'mistmere-fen',
  //   parts: [
  //     { id: 'mask-shard', count: 12 },
  //     { id: 'singing-reed', count: 8 },
  //     { id: 'lamp-paper', count: 8 },
  //   ],
  //   coins: 10_000,
  // },
];

export const BOSS_DECOR: readonly Decor[] = [
  { id: 'quiet-mask', name: 'Quiet Mask', kind: 'ornament', price: 0, earn: { by: 'made' } },
];

export const FEN_PARTS: readonly Part[] = [
  {
    id: 'singing-reed',
    name: 'Singing Reed',
    description: 'It hums one note, the same one, for ever.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'lamp-paper',
    name: 'Lamp Paper',
    description: 'Wet for a hundred years and not yet torn.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'rusted-latch',
    name: 'Rusted Latch',
    description: 'From the door of a house that is under the water now.',
    area: 'mistmere-fen',
    worth: 200,
    from: { by: 'species', fish: ['latchkey-tadpole', 'knockernose', 'doormat-sole'], every: 4 },
  },
  {
    id: 'spirit-wax',
    name: 'Spirit Wax',
    description: 'It drips upward. Keep the lid on.',
    area: 'mistmere-fen',
    worth: 130,
    from: { by: 'species', fish: ['hushabye', 'bellpull-gourami', 'staybehind'], every: 2 },
  },
  {
    id: 'drowned-silver',
    name: 'Drowned Silver',
    description: 'Spoons, mostly. The spirits do not need them.',
    area: 'mistmere-fen',
    worth: 2_700,
    from: { by: 'area', every: 150 },
  },
  ...(BOSS_OPEN ? BOSS_PARTS : []),
];

export const LAVA_RECIPES: readonly Recipe[] = [
  {
    id: 'cinderproof-line',
    makes: { kind: 'key', id: 'cinderproof-line' },
    level: 10,
    area: 'mistmere-fen',
    parts: [
      { id: 'tarred-twine', count: 5 },
      { id: 'coral-twig', count: 5 },
      { id: 'torn-sailcloth', count: 5 },
      { id: 'singing-reed', count: 5 },
    ],
    coins: 20_000,
    xp: 5_000,
  },
];

export const FEN_RECIPES: readonly Recipe[] = [
  {
    id: 'reed-cage',
    makes: { kind: 'trap', id: 'reed-cage' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'singing-reed', count: 8 },
      { id: 'rusted-latch', count: 3 },
      { id: 'copper-nail', count: 8 },
      { id: 'coral-twig', count: 6 },
    ],
    coins: 1_200,
    xp: 2_500,
  },
  {
    id: 'paper-lantern',
    makes: { kind: 'bobber', id: 'paper-lantern' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'lamp-paper', count: 6 },
      { id: 'spirit-wax', count: 1 },
    ],
    coins: 3_000,
    xp: 1_500,
  },
  {
    id: 'glow-bundle',
    makes: { kind: 'bait', id: 'glowpaste', count: 25 },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'lamp-paper', count: 2 },
      { id: 'lamp-glass', count: 1 },
    ],
    coins: 0,
  },
  {
    id: 'lost-doorstep',
    makes: { kind: 'decor', id: 'lost-doorstep' },
    level: 45,
    area: 'mistmere-fen',
    parts: [
      { id: 'rusted-latch', count: 2 },
      { id: 'singing-reed', count: 4 },
      { id: 'stair-chip', count: 4 },
    ],
    coins: 5_000,
  },
  {
    id: 'wax-earplugs',
    makes: { kind: 'charm', id: 'wax-earplugs' },
    level: 48,
    area: 'mistmere-fen',
    parts: [
      { id: 'spirit-wax', count: 3 },
      { id: 'lamp-paper', count: 4 },
    ],
    coins: 5_000,
    xp: 2_000,
    needs: { by: 'page', area: 'mistmere-fen', share: 0.5 },
  },
  {
    id: 'silver-relic',
    makes: { kind: 'relic', id: 'silver-relic' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'clay-relic', count: 4 },
      { id: 'drowned-silver', count: 1 },
    ],
    coins: 25_000,
  },
  {
    id: 'ironbound-cage',
    makes: { kind: 'trap', id: 'ironbound-cage' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'star-iron', count: 1 },
      { id: 'sabre-tooth', count: 2 },
      { id: 'rusted-latch', count: 4 },
      { id: 'sea-oak', count: 12 },
    ],
    coins: 3_000,
    xp: 4_000,
  },
  {
    id: 'great-net',
    makes: { kind: 'net', id: 'great-net' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'torn-sailcloth', count: 12 },
      { id: 'long-sinew', count: 6 },
      { id: 'singing-reed', count: 10 },
      { id: 'sabre-tooth', count: 2 },
    ],
    coins: 2_000,
    xp: 4_000,
  },
  {
    id: 'fourwater-rod',
    makes: { kind: 'rod', id: 'fourwater-rod' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'harbour-amber', count: 1 },
      { id: 'dream-down', count: 1 },
      { id: 'star-iron', count: 1 },
      { id: 'drowned-silver', count: 1 },
      { id: 'long-sinew', count: 4 },
      { id: 'spirit-wax', count: 4 },
    ],
    coins: 45_000,
    xp: 8_000,
  },
  {
    id: 'little-moon',
    makes: { kind: 'bobber', id: 'little-moon' },
    level: 60,
    area: 'mistmere-fen',
    parts: [
      { id: 'drowned-silver', count: 1 },
      { id: 'lamp-paper', count: 4 },
      { id: 'noon-glass', count: 2 },
    ],
    coins: 12_000,
    xp: 3_000,
  },
  {
    id: 'star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 100,
    area: 'mistmere-fen',
    parts: [
      { id: 'silver-relic', count: 3 },
      { id: 'harbour-amber', count: 2 },
      { id: 'dream-down', count: 2 },
      { id: 'star-iron', count: 2 },
      { id: 'drowned-silver', count: 2 },
    ],
    coins: 300_000,
  },
  ...(LAVA_OPEN ? LAVA_RECIPES : []),
  ...(BOSS_OPEN ? BOSS_RECIPES : []),
];

export const LAVA_KEYS: readonly KeyThing[] = [
  {
    id: 'cinderproof-line',
    name: 'Cinderproof Line',
    description: 'Twine, coral, sail and reed in one cord. It will hold over fire.',
  },
];

export const FEN_RODS: readonly Rod[] = [
  {
    id: 'fourwater-rod',
    name: 'Fourwater Rod',
    description: 'Amber, down, star iron and silver, and not one of them gets along.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 110_000,
    level: 60,
    stats: { lure: 50, luck: 105, control: 24, calm: 24, strength: 6_000 },
    gives: { strike: { chance: 0.25, seconds: 0.8 } },
    effect: { kind: 'glint', colors: [0xfff8e2, 0xf0a63c, 0x8ff0ff], rate: 1.4 },
  },
];

export const FEN_CHARMS: readonly Charm[] = [
  {
    id: 'wax-earplugs',
    name: 'Wax Earplugs',
    description: 'The bells can ring for somebody else.',
    earn: { by: 'made' },
    stats: { calm: 8 },
  },
];

export const FEN_BOBBERS: readonly Bobber[] = [
  {
    id: 'paper-lantern',
    name: 'Paper Lantern',
    description: 'The light in it is wax and patience.',
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
    effect: { kind: 'embers', colors: [0xfff1b0, 0xffc060, 0xb5483a], rate: 0.8, burst: 10 },
  },
  {
    id: 'little-moon',
    name: 'Little Moon',
    description: 'It keeps the big one company on clear nights.',
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8e4f0, 0x8f9ac8], rate: 1.2, burst: 12 },
  },
];

export const FEN_DECOR: readonly Decor[] = [
  { id: 'lost-doorstep', name: 'Lost Doorstep', kind: 'ornament', price: 0, earn: { by: 'made' } },
  ...(BOSS_OPEN ? BOSS_DECOR : []),
];

export const FEN_TRAPS: readonly TrapKind[] = [
  {
    id: 'reed-cage',
    name: 'Reed Cage',
    description: 'It hums. Fish come in to hear what it is.',
    minutes: 8,
    holds: 3,
    heaviest: 1_000,
  },
  {
    id: 'ironbound-cage',
    name: 'Ironbound Cage',
    description: 'Nothing that went in has ever argued its way out.',
    minutes: 7,
    holds: 4,
    heaviest: 100_000,
  },
];

export const FEN_NETS: readonly NetKind[] = [
  {
    id: 'great-net',
    name: 'Great Net',
    description: 'Two people should carry it. It holds eight.',
    holds: 8,
  },
];
