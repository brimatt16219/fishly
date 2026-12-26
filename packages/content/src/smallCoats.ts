import type { AuraLayer, Coat, FishColors, VariantLook } from './types.ts';
import type { WornShape, WornThing } from './wornTypes.ts';

/**
 * A rare, strong coat for every small place (task 5.97): whatever is landed there may wear
 * it, whichever page the fish is on, and it comes nowhere else (`place` of its odds in
 * `secret/rules.ts`). Each is known by a thing it wears that belongs to the place, or by its
 * own shape. It is news, sells for 7 or 8 times, and nothing in the game asks for one.
 */
interface Local {
  id: string;
  name: string;
  price?: number;
  colors: Omit<FishColors, 'eye'>;
  blend?: number;
  wears?: readonly WornThing[];
  shape?: WornShape;
  /** What else the skin does. */
  skin?: Pick<VariantLook, 'patches' | 'shimmer'>;
  sparks: readonly [number, number, number];
  /** What goes about it, besides a haze and glints in the colours of its sparks. */
  about: AuraLayer;
}

const local = ({
  id,
  name,
  price = 7,
  colors,
  blend = 0.7,
  wears,
  shape,
  skin,
  sparks,
  about,
}: Local): Coat => ({
  id,
  name,
  price,
  announce: true,
  look: {
    colors,
    blend,
    ...skin,
    ...(wears && { wears }),
    ...(shape && { shape }),
    sparks,
    aura: [
      { kind: 'haze', colors: sparks },
      about,
      { kind: 'glints', colors: [sparks[0], sparks[1]], count: 3 },
    ],
  },
});

/** By the place each belongs to. */
export const SMALL_COATS: Readonly<Record<string, Coat>> = {
  'drizzle-end': local({
    id: 'brollied',
    name: 'Brollied',
    colors: { back: 0x3e5a78, side: 0x86a4bc, belly: 0xdce8f0, fin: 0xd8a838 },
    wears: [{ thing: 'umbrella', color: 0xe0a828, second: 0xfff0b8 }],
    sparks: [0xffffff, 0xa8ccec, 0x5a86b0],
    about: { kind: 'motes', colors: [0xd8ecff, 0x8cb8dc], shape: 'drip', drift: 'down', count: 9 },
  }),
  'kettle-rock': local({
    id: 'overboiled',
    name: 'Overboiled',
    colors: { back: 0xb03a2a, side: 0xe8785a, belly: 0xffd8c0, fin: 0xc8502e },
    wears: [{ thing: 'hat', shape: 'lid', color: 0xb8c0c8, second: 0x3a3e48 }],
    sparks: [0xffffff, 0xffd8c0, 0xe8785a],
    about: { kind: 'smoke', colors: [0xffffff, 0xe4ecf0, 0xc0ccd4], drift: 'up', count: 9 },
  }),
  'snuffed-light': local({
    id: 'relit',
    name: 'Relit',
    colors: { back: 0x2a2c3c, side: 0x4a4c60, belly: 0x9a94a0, fin: 0x34364a },
    wears: [{ thing: 'candle', color: 0xf4ead0, second: 0xffc040 }],
    sparks: [0xfff6d0, 0xffc040, 0xd86a20],
    about: { kind: 'orbit', colors: [0xfff6d0, 0xffc040, 0xe88a2a], shape: 'wisp', count: 3 },
  }),
  // Four stone fingers and a thumb have hold of it.
  'open-palm': local({
    id: 'palmed',
    name: 'Palmed',
    colors: { back: 0x5a6e4e, side: 0x8aa070, belly: 0xd8dcc0, fin: 0x6a8058 },
    wears: [
      {
        thing: 'wound',
        from: 0.28,
        to: 0.84,
        turns: 4,
        wide: 0.7,
        color: 0xc4c2b0,
        second: 0x94927f,
        slant: 0.04,
      },
    ],
    sparks: [0xf0f0e0, 0xb4b2a0, 0x6f9a4a],
    about: {
      kind: 'motes',
      colors: [0xb4d07a, 0x6f9a4a],
      shape: 'feather',
      drift: 'down',
      count: 6,
    },
  }),
  'skyglass-flats': local({
    id: 'skysalted',
    name: 'Skysalted',
    colors: { back: 0x7ab4e4, side: 0xbcdcf4, belly: 0xffffff, fin: 0xf0c8d8 },
    wears: [{ thing: 'shards', shape: 'cube', count: 6, color: 0xffffff, second: 0xd0dcec }],
    skin: { shimmer: [0xffd8e4, 0xbfe0ff, 0xffffff] },
    sparks: [0xffffff, 0xbfe0ff, 0xf0b8cc],
    about: { kind: 'motes', colors: [0xffffff, 0xd0e8fc], shape: 'shard', count: 7 },
  }),
  'whistling-arches': local({
    id: 'windpiped',
    name: 'Windpiped',
    colors: { back: 0x8a6a4a, side: 0xc8a878, belly: 0xf0e2c0, fin: 0x6fb0a8 },
    wears: [{ thing: 'pipes', color: 0xe0b860, second: 0x9a7030 }],
    sparks: [0xffffff, 0xc8ecdc, 0x6fb0a8],
    about: { kind: 'motes', colors: [0xffffff, 0xa8dccc], shape: 'bubble', count: 7 },
  }),
  'windfall-orchard': local({
    id: 'grafted',
    name: 'Grafted',
    colors: { back: 0x6b4a30, side: 0xa07a50, belly: 0xd8c08c, fin: 0x6aa040 },
    wears: [{ thing: 'twig', wood: 0x5a3c26, leaf: 0x7ab83e, fruit: 0xe03a30 }],
    sparks: [0xf0ffc0, 0x9cd050, 0xe03a30],
    about: {
      kind: 'motes',
      colors: [0xc8f080, 0x7ab83e],
      shape: 'feather',
      drift: 'down',
      count: 7,
    },
  }),
  'long-legs': local({
    id: 'stilted',
    name: 'Stilted',
    colors: { back: 0x7a3a5a, side: 0xd88a9c, belly: 0xffe0dc, fin: 0xf0a060 },
    wears: [{ thing: 'stilts', color: 0xd8b070, second: 0xb5483a }],
    sparks: [0xffffff, 0xffc8b0, 0xd87a80],
    about: { kind: 'motes', colors: [0xffe4d0, 0xf0a060], shape: 'dot', count: 6 },
  }),
  'mothwick-wood': local({
    id: 'mothlit',
    name: 'Mothlit',
    colors: { back: 0x4a4258, side: 0x857a90, belly: 0xd8ccc0, fin: 0xb0a088 },
    wears: [{ thing: 'lantern', color: 0x3a3430, second: 0xffd060 }],
    sparks: [0xfff4c0, 0xffd060, 0xa08858],
    about: { kind: 'orbit', colors: [0xfff4e0, 0xd8c8a8, 0x9a8870], shape: 'wisp', count: 5 },
  }),
  'slagwater-cut': local({
    id: 'chained',
    name: 'Chained',
    colors: { back: 0x2c3038, side: 0x525862, belly: 0x9aa0a8, fin: 0x3c4048 },
    wears: [
      {
        thing: 'wound',
        from: 0.24,
        to: 0.86,
        turns: 5,
        wide: 0.42,
        color: 0xc4cad4,
        second: 0x747a88,
        slant: 0.09,
      },
      { thing: 'hung', shape: 'lock', color: 0xd8a838, second: 0x3a2c18 },
    ],
    sparks: [0xffe0a0, 0xe87a28, 0x6a707c],
    about: { kind: 'motes', colors: [0xffc070, 0xe87a28], shape: 'dot', drift: 'down', count: 7 },
  }),
  glasswrack: local({
    id: 'bottled',
    name: 'Bottled',
    colors: { back: 0x7a5a3a, side: 0xc8a070, belly: 0xf4e4c0, fin: 0x9a7448 },
    wears: [{ thing: 'bottle', from: 0.36, color: 0x3f9a78, second: 0xa8f0d0, cork: 0xc8a070 }],
    sparks: [0xffffff, 0xa8f0d0, 0x3f9a78],
    about: { kind: 'motes', colors: [0xe0fff4, 0x8adcb8], shape: 'bubble', count: 7 },
  }),
  'cinderbloom-beds': local({
    id: 'flowerbed',
    name: 'Flowerbed',
    colors: { back: 0x2c2428, side: 0x4c3c3c, belly: 0x8a7468, fin: 0x3c3034 },
    wears: [
      {
        thing: 'posy',
        count: 6,
        colors: [0xff6a3a, 0xffb03a, 0xf04a6a],
        second: 0xfff0a0,
        glows: true,
      },
    ],
    sparks: [0xfff0a0, 0xffa040, 0xf04a3a],
    about: { kind: 'motes', colors: [0xffd080, 0xf06a3a], shape: 'feather', count: 8 },
  }),
  'kitehook-bluff': local({
    id: 'kitetailed',
    name: 'Kitetailed',
    colors: { back: 0x3a6ac0, side: 0x7ab0ec, belly: 0xf4f8ff, fin: 0xe84a3a },
    wears: [{ thing: 'streamer', colors: [0xe84a3a, 0xf8d048, 0x58c070] }],
    sparks: [0xffffff, 0xa8d0ff, 0xe84a3a],
    about: { kind: 'motes', colors: [0xffffff, 0xc0e0ff], shape: 'feather', count: 6 },
  }),
  quarterholm: local({
    id: 'yearlong',
    name: 'Yearlong',
    colors: { back: 0x5f8f4a, side: 0xc8c88a, belly: 0xf4f0dc, fin: 0xc87838 },
    blend: 0.6,
    skin: {
      patches: { colors: [0xf0a8c0, 0x6ab84a, 0xd87a2a, 0xe8f4fc], amount: 0.5, where: 'all' },
    },
    wears: [{ thing: 'garland', colors: [0xf0a8c0, 0x6ab84a, 0xd87a2a, 0xf4faff] }],
    sparks: [0xffffff, 0xf0c060, 0x6ab84a],
    about: { kind: 'motes', colors: [0xf0a8c0, 0x6ab84a, 0xd87a2a], shape: 'feather', count: 8 },
  }),
  stopclock: local({
    id: 'wound-up',
    name: 'Wound-Up',
    colors: { back: 0x8a6428, side: 0xc89a48, belly: 0xf0dca0, fin: 0xa87830 },
    wears: [{ thing: 'key', color: 0xf0ece0 }],
    skin: { patches: { colors: [0x6a4a1c, 0xe8c878], amount: 0.24, where: 'all' } },
    sparks: [0xfff4d0, 0xe8c060, 0x8a6428],
    about: { kind: 'orbit', colors: [0xfff4d0, 0xe8c060, 0x9a7030], shape: 'dot', count: 6 },
  }),
  // Pressed flat as a pancake, by the weight that it still carries.
  weighhouse: local({
    id: 'flatweighed',
    name: 'Flatweighed',
    colors: { back: 0x5a6a7a, side: 0x9ab0bc, belly: 0xe4ecec, fin: 0x6c8090 },
    shape: { deep: 0.5, wide: 1.5 },
    wears: [{ thing: 'hung', shape: 'weight', color: 0xe0b040, second: 0x8a6420 }],
    sparks: [0xffffff, 0xe0c070, 0x9ab0bc],
    about: { kind: 'motes', colors: [0xf8e0a0, 0xc89a38], shape: 'dot', drift: 'down', count: 6 },
  }),
  'seven-alone': local({
    id: 'homebound',
    name: 'Homebound',
    colors: { back: 0x5a7a48, side: 0x9cb880, belly: 0xe4e8c8, fin: 0x6c8a58 },
    wears: [{ thing: 'hut', wall: 0xe8dcc0, roof: 0xb5483a, light: 0xffd870 }],
    sparks: [0xfff4c8, 0xffd870, 0xb5483a],
    about: { kind: 'smoke', colors: [0xf4f0e8, 0xd4d0c8, 0xb0aca8], drift: 'up', count: 5 },
  }),
  toadstools: local({
    id: 'toadcapped',
    name: 'Toadcapped',
    colors: { back: 0x7a5a70, side: 0xc0a0b0, belly: 0xf4e8e0, fin: 0x9a7088 },
    wears: [{ thing: 'hat', shape: 'cap', color: 0xd83a34, second: 0xfff4e8 }],
    sparks: [0xfff4e8, 0xf0a0a0, 0xd83a34],
    about: { kind: 'motes', colors: [0xfff0d8, 0xd8b0c8], shape: 'dot', count: 9 },
  }),
  turnturtle: local({
    id: 'turned-over',
    name: 'Turned Over',
    colors: { back: 0xe8dca8, side: 0x8ab078, belly: 0x3f7048, fin: 0x5a9068 },
    shape: { upsideDown: true },
    sparks: [0xffffff, 0xc0e0a0, 0x5a9068],
    about: { kind: 'motes', colors: [0xffffff, 0xb0e0d0], shape: 'bubble', count: 8 },
  }),
  hush: local({
    id: 'muffled',
    name: 'Muffled',
    colors: { back: 0x6a6e80, side: 0xa0a4b4, belly: 0xe8e8ee, fin: 0x84889a },
    wears: [{ thing: 'scarf', color: 0x7a4aa8, second: 0xd8c0f4 }],
    sparks: [0xffffff, 0xd8d8e8, 0x9a90b0],
    about: { kind: 'smoke', colors: [0xf0f0f6, 0xd0d0dc, 0xb0b0c0], drift: 'down', count: 8 },
  }),
  'moon-basin': local({
    id: 'moonhorned',
    name: 'Moonhorned',
    price: 8,
    colors: { back: 0x1c2244, side: 0x4a5488, belly: 0xc8d0ec, fin: 0x343c6c },
    wears: [{ thing: 'hat', shape: 'moon', color: 0xfff4c8, second: 0xe8d890, glows: true }],
    sparks: [0xffffff, 0xfff4c8, 0x8a94d0],
    about: { kind: 'orbit', colors: [0xffffff, 0xe0e4ff, 0x8a94d0], shape: 'star', count: 5 },
  }),
  'toll-rock': local({
    id: 'tollpaid',
    name: 'Tollpaid',
    price: 8,
    colors: { back: 0x8a2a3a, side: 0xd0a848, belly: 0xfff0c0, fin: 0x2a6a9a },
    skin: {
      patches: { colors: [0xffd850, 0x3a7ab8, 0xc83a3a, 0x4a9a5a], amount: 0.32, where: 'all' },
    },
    wears: [
      {
        thing: 'wound',
        from: 0.24,
        to: 0.36,
        turns: 1,
        wide: 0.9,
        color: 0xffe070,
        second: 0xc89020,
      },
      { thing: 'hung', shape: 'lock', color: 0xffd850, second: 0x5a3c10 },
    ],
    sparks: [0xfff8d0, 0xffd850, 0xc83a3a],
    about: { kind: 'orbit', colors: [0xfff8d0, 0xffd850, 0xc89020], shape: 'dot', count: 7 },
  }),
  'half-pint-yard': local({
    id: 'riveted',
    name: 'Riveted',
    colors: { back: 0x8a5a28, side: 0xc8903c, belly: 0xf0d088, fin: 0xa87030 },
    wears: [{ thing: 'hung', shape: 'weight', color: 0xf0d088, second: 0x5a3c10 }],
    sparks: [0xfff4c8, 0xf0d088, 0xa87030],
    about: { kind: 'motes', colors: [0xffffff, 0xb0e0f0], shape: 'bubble', drift: 'up', count: 8 },
  }),
  'the-toe': local({
    id: 'socked',
    name: 'Socked',
    price: 8,
    colors: { back: 0xb07a6a, side: 0xe8b8a0, belly: 0xfff0e4, fin: 0xd09080 },
    wears: [{ thing: 'sock', from: 0.5, color: 0xc83a3a, second: 0xf4ece0 }],
    sparks: [0xffffff, 0xf0c8b0, 0xc83a3a],
    about: {
      kind: 'motes',
      colors: [0xf4ece0, 0xc83a3a],
      shape: 'feather',
      drift: 'down',
      count: 6,
    },
  }),
  raftmarket: local({
    id: 'parcelled',
    name: 'Parcelled',
    colors: { back: 0xb08850, side: 0xd0a870, belly: 0xe8cc98, fin: 0xa07840 },
    blend: 0.9,
    wears: [
      {
        thing: 'wound',
        from: 0.3,
        to: 0.8,
        turns: 3,
        wide: 0.24,
        color: 0xc83a3a,
        second: 0xe06a5a,
      },
      { thing: 'bow', at: 0.5, color: 0xc83a3a },
    ],
    sparks: [0xfff0d0, 0xe8b070, 0xc83a3a],
    about: { kind: 'motes', colors: [0xfff0d0, 0xc83a3a], shape: 'plus', count: 6 },
  }),
};
