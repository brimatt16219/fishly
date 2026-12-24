import type { Part, Recipe } from './gearTypes.ts';
import type { Bait, Bobber, Charm, Decor, Rod, Title } from './types.ts';

/**
 * The gear of Frostspire Reach (task 5.19). Halvard Brim sells four rods, each
 * with one job: a quick one whose hole never skins over, a steady one, a lucky
 * one that does not mind the hour, and the one on the main path, which freezes
 * what is on it. The fifth has lain in the ice of the lake for twenty years in
 * plain sight, and belongs to somebody. Names are placeholders.
 */
export const FROST_RODS: readonly Rod[] = [
  {
    id: 'sledge-runner-rod',
    name: 'Sledge Runner Rod',
    description: 'Polished by forty winters of being in a hurry. No hole closes under it.',
    path: 'sidegrade',
    soldIn: 'frostspire-reach',
    price: 350_000,
    level: 78,
    stats: { lure: 90, luck: 165, control: 18, calm: 16, strength: 8_000 },
    gives: { keepsHole: true },
    effect: { kind: 'drip', colors: [0xffffff, 0xb8dcea, 0x8fc4de], rate: 1.6, burst: 12 },
  },
  {
    // As steady as the Toothpick at the bar, and then the fish is too cold to begin.
    id: 'shinbone-rod',
    name: 'Shinbone Rod',
    description: 'What is on it stands still for a moment, as one does on a cold floor.',
    path: 'sidegrade',
    soldIn: 'frostspire-reach',
    price: 420_000,
    level: 82,
    stats: { lure: 46, luck: 160, control: 32, calm: 34, strength: 150_000 },
    gives: { nap: 3 },
    effect: { kind: 'petals', colors: [0xffffff, 0xe0d2ac, 0xb9a585], rate: 1.2, burst: 11 },
  },
  {
    // Every rarity is at its ceiling with it, so it is lucky in the other ways there are.
    id: 'clearpane-rod',
    name: 'Clearpane Rod',
    description: 'You can see through it to the next hour, and so can what is in it.',
    path: 'sidegrade',
    soldIn: 'frostspire-reach',
    price: 500_000,
    level: 88,
    stats: { lure: 58, luck: 300, control: 9, calm: 20, strength: 12_000 },
    gives: { outOfHours: 2, shiny: 1.6, blessed: 1.6 },
    effect: { kind: 'glint', colors: [0xffffff, 0xc8ecfa, 0x8fc4de], rate: 2, burst: 13 },
  },
  {
    id: 'slowfrost-rod',
    name: 'Slowfrost Rod',
    description: 'Hold a fish of the Reach long enough, and the frost takes it whole.',
    path: 'main',
    soldIn: 'frostspire-reach',
    price: 1_600_000,
    level: 126,
    needs: { by: 'page', area: 'frostspire-reach', share: 0.5 },
    stats: { lure: 78, luck: 230, control: 33, calm: 32, strength: 120_000 },
    coat: { id: 'rimeclad', chance: 0.1 },
    gives: {
      frost: { area: 'frostspire-reach', coat: 'rimeclad', seconds: 7, melts: 1.5, quick: 0.25 },
      heavier: 1.35,
    },
    effect: {
      kind: 'petals',
      colors: [0xffffff, 0x8ff2ff, 0x6a7fe0, 0x36437c],
      rate: 2.8,
      burst: 16,
    },
  },
  {
    // The old climber's. It was made for one fish, and the wait for it.
    id: 'fortieth-step-rod',
    name: 'Fortieth Step',
    description: 'Twenty years in the ice, and it has not forgotten what it came for.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 600_000,
    level: 88,
    stats: { lure: 40, luck: 190, control: 30, calm: 30, strength: 90_000 },
    gives: { giants: 2.2, heavier: 1.7, reel: { start: 0.12 } },
    effect: { kind: 'embers', colors: [0xfff8e2, 0xffd27a, 0xf2c14e], rate: 1.4, burst: 14 },
  },
];

const BOOT = ['hobnail-herring', 'lone-mitten', 'frostbeard-cod', 'left-ski', 'muffler-shark'];
const SHIN = ['splint-eel', 'longdrop-sculpin', 'crampon-ray', 'ropelength'];
const LAKE = [
  'sliver-smelt',
  'skateblade',
  'breath-char',
  'snowglobe-puffer',
  'undersnow-burbot',
  'icicle-pike',
  'slowthaw',
  'grandfather-rime',
];
const MARROW = [
  'marrowbone-goby',
  'honeycomb-shrimp',
  'bathhouse-newt',
  'tallowblind',
  'funny-bone',
];
/**
 * The fish of each part of him, which together give a small prize, long before
 * the page is full. The two rarest of all belong to none.
 */
export const FROST_SETS = {
  boot: { name: 'under the floes', fish: BOOT },
  shin: { name: 'of the green deep', fish: SHIN },
  lake: { name: 'of the Rime Lake', fish: LAKE },
  marrow: { name: 'of the marrow', fish: MARROW },
} as const;

export const FROST_BAITS: readonly Bait[] = [
  {
    id: 'marrow-dab',
    name: 'Marrow Dab',
    description: 'For the big and slow, deep under ice. They have thought of nothing else.',
    soldIn: 'lanternquay',
    price: 22,
    level: 90,
    draw: 100,
  },
  {
    id: 'hot-crumb',
    name: 'Hot Crumb',
    description: 'Fish come for the warmth, and stay for the crumb.',
    soldIn: 'lanternquay',
    price: 24,
    level: 95,
    stats: { lure: 24, luck: 24, calm: -4 },
  },
];

export const FROST_BOBBERS: readonly Bobber[] = [
  {
    id: 'good-dog',
    name: 'Good Dog',
    description: 'He sits. He stays. At a bite he can do neither.',
    soldIn: 'frostspire-reach',
    price: 110_000,
    effect: { kind: 'petals', colors: [0xffffff, 0xd3dfec, 0xb3c7dd], rate: 0.8, burst: 12 },
  },
  {
    id: 'small-berg',
    name: 'Small Berg',
    description: 'What you see is a tenth of it. Mind your line on the rest.',
    soldIn: 'frostspire-reach',
    price: 190_000,
    effect: { kind: 'drip', colors: [0xffffff, 0xc8ecfa, 0x4a7eae], rate: 1.2, burst: 14 },
  },
  {
    id: 'candle-in-ice',
    name: 'Candle in Ice',
    description: 'One of them ought to have lost by now.',
    soldIn: 'frostspire-reach',
    price: 320_000,
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xffd27a, 0xff9a4a, 0x8fc4de],
      rate: 2,
      burst: 16,
    },
  },
  {
    // Out of a hatch that opens only in a blizzard (`frost.ts`).
    id: 'snow-globe',
    name: 'Snow Globe',
    description: 'There is a small hut in it, with a hatch, and somebody looking out.',
    soldIn: null,
    price: 0,
    earn: { by: 'whiteout' },
    effect: { kind: 'petals', colors: [0xffffff, 0xeaf3fb, 0xc8dcf0], rate: 2.4, burst: 16 },
  },
  {
    id: 'raised-hand',
    name: 'Raised Hand',
    description: 'It has a question, and a lantern.',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'frostspire-reach' },
    effect: {
      kind: 'embers',
      colors: [0xfff8e2, 0x8ff2c8, 0x8ff2ff, 0xb08cf0],
      rate: 2.6,
      burst: 16,
    },
  },
  {
    id: 'odd-mitten',
    name: 'Odd Mitten',
    description: 'It waves when something bites. It is looking for the other one.',
    soldIn: null,
    price: 0,
    earn: { by: 'fish', ...FROST_SETS.boot },
  },
  {
    id: 'whistling-kettle',
    name: 'Whistling Kettle',
    description: 'Hut to hut to hut. It has never once been let boil dry.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'three-kettles' },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xe6f0fa, 0xb3c7dd], rate: 1, burst: 10 },
  },
];

export const FROST_CHARMS: readonly Charm[] = [
  {
    id: 'unmelting-pane',
    name: 'Unmelting Pane',
    description: 'A window as large as a thumb. Something always swims by.',
    earn: { by: 'fish', ...FROST_SETS.lake },
    stats: { lure: 9, luck: 14 },
  },
  {
    id: 'knotted-lace',
    name: 'Knotted Lace',
    description: 'Ottmar says that a knot is a promise with a use.',
    earn: { by: 'made' },
    stats: { control: 4, calm: 4 },
  },
];

export const FROST_DECOR: readonly Decor[] = [
  {
    id: 'rope-ladder',
    name: 'Long Rope Ladder',
    kind: 'ornament',
    price: 0,
    earn: { by: 'fish', ...FROST_SETS.shin },
  },
  {
    id: 'marrow-lamp',
    name: 'Marrow Lamp',
    kind: 'light',
    price: 0,
    tint: 0x8ff2ff,
    earn: { by: 'fish', ...FROST_SETS.marrow },
  },
  { id: 'warm-hut', name: 'Warm Hut', kind: 'ornament', price: 0, earn: { by: 'made' } },
  {
    id: 'ice-chandelier',
    name: 'Ice Chandelier',
    kind: 'light',
    price: 0,
    tint: 0xc8ecfa,
    earn: { by: 'made' },
  },
];

export const FROST_PARTS: readonly Part[] = [
  {
    id: 'tuft-of-down',
    name: 'Tuft of Down',
    description: 'It drifts out from under the floes. Something down there is moulting.',
    area: 'frostspire-reach',
    worth: 60,
    from: { by: 'species', fish: BOOT, every: 2 },
  },
  {
    id: 'bone-splinter',
    name: 'Bone Splinter',
    description: 'He will not miss it. It is from a very large elbow.',
    area: 'frostspire-reach',
    worth: 420,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'old-ice',
    name: 'Old Ice',
    description: 'It has not melted yet, and does not see why it should begin with you.',
    area: 'frostspire-reach',
    worth: 420,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'warm-marrow',
    name: 'Warm Marrow',
    description: 'In a jar. It lights the inside of a pocket.',
    area: 'frostspire-reach',
    worth: 180,
    from: { by: 'species', fish: MARROW, every: 4 },
  },
  {
    id: 'star-rime',
    name: 'Star Rime',
    description: 'Frost from the top of things. It is still falling, very slowly.',
    area: 'frostspire-reach',
    worth: 3_800,
    from: { by: 'area', every: 150 },
  },
];

export const FROST_RECIPES: readonly Recipe[] = [
  {
    // The slower way to the first coat, for whoever would rather fish than pay.
    id: 'felted-coat',
    makes: { kind: 'key', id: 'felted-coat' },
    level: 10,
    area: 'frostspire-reach',
    parts: [
      { id: 'tuft-of-down', count: 40 },
      { id: 'tarred-twine', count: 6 },
    ],
    coins: 5_000,
    xp: 4_000,
  },
  {
    id: 'marrow-bundle',
    makes: { kind: 'bait', id: 'marrow-dab', count: 30 },
    level: 95,
    area: 'frostspire-reach',
    parts: [
      { id: 'bone-splinter', count: 1 },
      { id: 'warm-marrow', count: 1 },
    ],
    coins: 0,
  },
  {
    id: 'warm-hut',
    makes: { kind: 'decor', id: 'warm-hut' },
    level: 95,
    area: 'frostspire-reach',
    parts: [
      { id: 'tuft-of-down', count: 6 },
      { id: 'bone-splinter', count: 5 },
      { id: 'old-ice', count: 5 },
    ],
    coins: 12_000,
  },
  {
    id: 'ice-chandelier',
    makes: { kind: 'decor', id: 'ice-chandelier' },
    level: 105,
    area: 'frostspire-reach',
    parts: [
      { id: 'old-ice', count: 10 },
      { id: 'warm-marrow', count: 4 },
      { id: 'star-rime', count: 1 },
    ],
    coins: 40_000,
  },
  {
    id: 'rime-star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 110,
    area: 'frostspire-reach',
    parts: [
      { id: 'silver-relic', count: 3 },
      { id: 'star-rime', count: 3 },
      { id: 'old-ice', count: 8 },
    ],
    coins: 260_000,
  },
  {
    id: 'knotted-lace',
    makes: { kind: 'charm', id: 'knotted-lace' },
    level: 100,
    area: 'frostspire-reach',
    parts: [
      { id: 'tuft-of-down', count: 8 },
      { id: 'warm-marrow', count: 4 },
      { id: 'bone-splinter', count: 6 },
      { id: 'star-rime', count: 1 },
    ],
    coins: 25_000,
    xp: 8_000,
    needs: { by: 'page', area: 'frostspire-reach', share: 0.5 },
  },
];

export const FROST_TITLES: readonly Title[] = [
  {
    id: 'lamplighter-in-chief',
    name: 'Lit the Lantern',
    earn: { by: 'quest', quest: 'the-last-forty-steps' },
  },
  {
    id: 'colder-than-you',
    name: 'Colder Than You',
    earn: { by: 'page', area: 'frostspire-reach' },
  },
];
