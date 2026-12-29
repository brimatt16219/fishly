import type { Blown, KilnRules } from './emberTypes.ts';
import { GLASSWRACK_AT, KILN_MOUTH } from './places/glasswrack.ts';
import type { Bobber } from './types.ts';

/**
 * The kiln of Glasswrack, where players blow a bobber of their own. A fish
 * gives the glass its colour, a crafting part its shape, and a bait the thing
 * in the bubble inside. Nothing about it is luck: what goes in decides what
 * comes out, the page shows it before anything is paid, and the room works it
 * out again by the same rule (`packages/shared/src/kiln.ts`). For looks only.
 *
 * A new crafting part or bait has to be put under a shape or a heart here: the
 * checker says so. Never rename or take out an id: players own these.
 */
export const KILN: KilnRules = {
  spot: {
    x: GLASSWRACK_AT.x + KILN_MOUTH.x,
    z: GLASSWRACK_AT.z + KILN_MOUTH.z,
    reach: KILN_MOUTH.reach,
  },
  price: 2400,
  coal: { quest: 'a-coal-that-kept', price: 800 },
  colors: [
    { id: 'seafoam', name: 'Seafoam', glass: 0x6fd0aa, pale: 0xe4fff2 },
    { id: 'bottle', name: 'Bottle', glass: 0x3c8a58, pale: 0xcdeec4 },
    { id: 'sky', name: 'Sky', glass: 0x74bcea, pale: 0xe6f6ff },
    { id: 'ink', name: 'Ink', glass: 0x34549e, pale: 0xc4d8ff },
    { id: 'violet', name: 'Violet', glass: 0x8a62c4, pale: 0xe8d8ff },
    { id: 'rose', name: 'Rose', glass: 0xf08cac, pale: 0xffe4ec },
    { id: 'ruby', name: 'Ruby', glass: 0xcc3c48, pale: 0xffcfc4 },
    { id: 'amber', name: 'Amber', glass: 0xd9853a, pale: 0xffe6b8 },
    { id: 'honey', name: 'Honey', glass: 0xf2cc4e, pale: 0xfff6cc },
    { id: 'milk', name: 'Milk', glass: 0xe6e2d6, pale: 0xffffff },
    { id: 'smoke', name: 'Smoke', glass: 0x8c94a4, pale: 0xe8ecf4 },
    { id: 'coal', name: 'Coal', glass: 0x3a3a4c, pale: 0xb8bcd4 },
  ],
  shapes: [
    {
      id: 'float',
      name: 'Float',
      parts: ['tarred-twine', 'torn-sailcloth', 'tuft-of-down'],
      bubble: { y: 0.07, z: 0.24 },
    },
    {
      id: 'drop',
      name: 'Drop',
      parts: [
        'harbour-amber',
        'dream-down',
        'spirit-wax',
        'warm-marrow',
        'honey-agate',
        'milk-pearl',
        'dusk-pearl',
        'rain-pearl',
      ],
      bubble: { y: 0.045, z: 0.24 },
    },
    {
      id: 'bell',
      name: 'Bell',
      parts: ['brass-scale', 'copper-nail', 'rusted-latch'],
      bubble: { y: 0.1, z: 0.225 },
    },
    {
      id: 'bottle',
      name: 'Bottle',
      parts: ['lamp-glass', 'noon-glass', 'lamp-paper', 'old-ice', 'kelp-pearl', 'ink-pearl'],
      bubble: { y: 0.03, z: 0.23 },
    },
    {
      id: 'hourglass',
      name: 'Hourglass',
      parts: ['stair-chip', 'mosaic-tile', 'odd-boot', 'sand-pearl'],
      bubble: { y: 0, z: 0.22 },
    },
    {
      id: 'horn',
      name: 'Horn',
      parts: [
        'coral-twig',
        'sabre-tooth',
        'singing-reed',
        'mask-shard',
        'hart-tine',
        'weather-scale',
        'bell-shard',
        'rod-splinter',
        'old-tooth',
        'old-knuckle',
      ],
      bubble: { y: -0.02, z: 0.24 },
    },
    {
      id: 'star',
      name: 'Star',
      parts: [
        'star-iron',
        'drowned-silver',
        'star-rime',
        'plum-quartz',
        'pond-beryl',
        'moon-pearl',
      ],
      bubble: { y: 0.1, z: 0.18 },
    },
    {
      id: 'fish',
      name: 'Fish',
      parts: ['long-sinew', 'sea-oak', 'bone-splinter', 'bent-hook', 'old-rib'],
      bubble: { y: 0.05, z: 0.2 },
    },
  ],
  hearts: [
    {
      id: 'beads',
      name: 'Bubble',
      says: 'Four small bubbles keep each other company in it.',
      baits: [
        'lugworm',
        'bread-crust',
        'dancing-midge',
        'paper-moth',
        'lead-dough',
        'used-worm',
        'fizzing-lozenge',
        'cold-porridge',
        'hush-crumb',
        'good-excuse',
        'fog-dumpling',
        'road-crumb',
        'treacle-toffee',
      ],
    },
    {
      id: 'flame',
      name: 'Flame',
      says: 'There is a flame in it that nothing puts out.',
      baits: [
        'peppered-prawn',
        'eel-strip',
        'marrow-dab',
        'candle-moth',
        'cinder-moth',
        'suet-pudding',
        'second-helping',
        'end-of-wool',
      ],
    },
    {
      id: 'spark',
      name: 'Spark',
      says: 'A spark got in, and has decided to stay.',
      baits: [
        'glow-grub',
        'hot-crumb',
        'glowpaste',
        'goldleaf-minnow',
        'warm-rumour',
        'loaded-question',
        'bookworm',
        'daylight-button',
        'blink-shrimp',
      ],
    },
    {
      id: 'flower',
      name: 'Flower',
      says: 'A flower is open in it, whatever the season.',
      baits: [
        'sugared-fly',
        'changeling-grub',
        'forged-fly',
        'fern-moth',
        'nectar-drop',
        'amber-fly',
        'thunder-shrimp',
        'old-joke',
        'raw-onion',
        'hour-biscuit',
        'ships-biscuit',
      ],
    },
    {
      id: 'pearl',
      name: 'Pearl',
      says: 'Something round and white rolls about in it.',
      baits: [
        'salted-roe',
        'secondhand-moon',
        'peeler-crab',
        'loud-cheese',
        'saucer-crumb',
        'round-pebble',
        'dinner-gong',
      ],
    },
    {
      id: 'minnow',
      name: 'Minnow',
      says: 'A minnow is in it. Do not ask how.',
      baits: ['silver-minnow', 'shore-shrimp', 'squeaky-duck', 'long-noodle', 'cloudberry'],
    },
    {
      id: 'moon',
      name: 'Moon',
      says: 'It has a moon of its own, a little past the half.',
      baits: ['bloodmoon-leech', 'dusk-moth', 'ink-drop'],
    },
  ],
};

/** The id a blown bobber is kept under. It says all there is to say about it, for good. */
export const blownId = ({ color, shape, heart }: Blown): string =>
  `blown-${color}-${heart}-${shape}`;

/** Every bobber that can come out of the kiln. */
export const BLOWN_BOBBERS: readonly Bobber[] = KILN.colors.flatMap((color) =>
  KILN.hearts.flatMap((heart) =>
    KILN.shapes.map((shape): Bobber => {
      const blown = { color: color.id, shape: shape.id, heart: heart.id };
      return {
        id: blownId(blown),
        name: `${color.name} ${heart.name} ${shape.name}`,
        description: `You blew this yourself. ${heart.says}`,
        soldIn: null,
        price: 0,
        earn: { by: 'blown' },
        blown,
        effect: {
          kind: 'glint',
          colors: [0xffffff, color.pale, color.glass],
          rate: 0.45,
          burst: 6,
        },
      };
    }),
  ),
);
