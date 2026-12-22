import type { VariantRules } from './types.ts';

/**
 * What can be special about one fish, besides its weight (design bible,
 * "Weight and variants"). A fish can be Shiny, can be Blessed, and can wear
 * one coat, all at once. Names, looks and prices are here; the odds of
 * Blessed and of each coat are the server's (`secret/rules.ts`). Shiny's
 * chance is here because the book always shows the odds behind a guarantee.
 *
 * A new coat needs an entry here and its odds. Its look is made of the parts
 * in `VariantLook`, so it needs no new code.
 */
export const VARIANTS: VariantRules = {
  shiny: { name: 'Shiny', price: 5, chance: 0.01, guarantee: 300 },
  blessed: {
    name: 'Blessed',
    price: 8,
    // The touch of the sleeping god of each area. An area with none has no Blessed fish.
    looks: {
      // Lantern-lit: darkened scales with lamplight showing between them, and embers drifting off.
      lanternquay: {
        colors: { back: 0x1f1a1c, side: 0x3a2a20, belly: 0x5a3a1e, fin: 0x2a1c18 },
        blend: 0.72,
        patches: {
          colors: [0xe8771a, 0xf0982c, 0xc9540f],
          amount: 0.36,
          where: 'all',
          glows: true,
        },
        sparks: [0xfff0c0, 0xffb347, 0xd9622a],
      },
    },
  },
  coats: [
    // ---- At any hour
    {
      id: 'mossback',
      name: 'Mossback',
      price: 1.5,
      look: {
        colors: { back: 0x4f7a3a, side: 0x7d8f5e, belly: 0xb9b98c, fin: 0x5f7f42 },
        blend: 0.7,
        patches: { colors: [0x86b84f, 0x3f6330], amount: 0.5, where: 'back' },
        sparks: [0xd6f0a0, 0x86b84f, 0x4f7a3a],
      },
    },
    {
      id: 'rustbitten',
      name: 'Rustbitten',
      price: 1.5,
      look: {
        colors: { back: 0x6b3a26, side: 0x98593a, belly: 0xc49a76, fin: 0x7d4128 },
        blend: 0.75,
        patches: { colors: [0xe08a3c, 0x4a2a20], amount: 0.34, where: 'all' },
        sparks: [0xffd9a0, 0xe08a3c, 0x98593a],
      },
    },
    {
      id: 'inkdipped',
      name: 'Inkdipped',
      price: 2,
      look: {
        colors: { back: 0x0e1220, side: 0x1b2136, belly: 0x2f3752, fin: 0x0b0e18 },
        blend: 0.95,
        mark: 0x4a567e,
        sparks: [0xb8c2e8, 0x4a567e, 0x1b2136],
      },
    },
    {
      id: 'porcelain',
      name: 'Porcelain',
      price: 2,
      look: {
        colors: { back: 0xeef2f6, side: 0xffffff, belly: 0xffffff, fin: 0x4f7fc4 },
        blend: 0.94,
        mark: 0x2f5fb3,
        patches: { colors: [0x2f5fb3], amount: 0.14, where: 'all' },
        sparks: [0xffffff, 0xa9c6f0, 0x4f7fc4],
      },
    },
    {
      id: 'patchwork',
      name: 'Patchwork',
      price: 2,
      look: {
        colors: { back: 0xd9b48a, side: 0xe8d2ac, belly: 0xf0e4c8, fin: 0xb5714a },
        blend: 0.6,
        patches: {
          colors: [0xd9534f, 0xe8c25a, 0x4f9fb0, 0x7a5fa8, 0x6fae4f],
          amount: 0.7,
          where: 'all',
        },
        sparks: [0xfff0c0, 0xe8c25a, 0xd9534f],
      },
    },
    {
      id: 'glass',
      name: 'Glass',
      price: 3,
      look: {
        colors: { back: 0x9fdce6, side: 0xc9f0f4, belly: 0xe6fbfc, fin: 0xb0e6ee },
        blend: 0.88,
        mark: 0xffffff,
        seeThrough: 0.45,
        sparks: [0xffffff, 0xc9f0f4, 0x7fc8d8],
      },
    },
    {
      id: 'pearlwash',
      name: 'Pearlwash',
      price: 3,
      look: {
        colors: { back: 0xd9ccd9, side: 0xeee4ea, belly: 0xfaf4f0, fin: 0xdcd0e2 },
        blend: 0.85,
        shimmer: [0xff9fc8, 0x9fd0ff, 0xb8f0b0],
        sparks: [0xffffff, 0xffd0e4, 0xb8d8ff],
      },
    },
    // ---- Each in its own part of the day
    {
      id: 'sunbaked',
      name: 'Sunbaked',
      price: 2,
      look: {
        colors: { back: 0xb5532a, side: 0xe08a4a, belly: 0xf3c98a, fin: 0xc4622f },
        blend: 0.8,
        patches: { colors: [0x7a3018], amount: 0.2, where: 'all' },
        sparks: [0xfff0c0, 0xf3b45a, 0xc4622f],
      },
    },
    {
      id: 'dawnstruck',
      name: 'Dawnstruck',
      price: 3,
      look: {
        colors: { back: 0xf07a94, side: 0xffb48a, belly: 0xffedc0, fin: 0xff8f9a },
        blend: 0.88,
        glow: { color: 0xffa070, strength: 0.18 },
        sparks: [0xffffff, 0xffd9a0, 0xff8f9a],
      },
    },
    {
      id: 'duskveil',
      name: 'Duskveil',
      price: 3,
      look: {
        colors: { back: 0x2a1f4f, side: 0x4b3480, belly: 0x8a5fae, fin: 0x35266a },
        blend: 0.92,
        patches: { colors: [0xffe9b0], amount: 0.1, where: 'all', glows: true },
        sparks: [0xffe9b0, 0xb08ae0, 0x4b3480],
      },
    },
    {
      id: 'nightsilver',
      name: 'Nightsilver',
      price: 3,
      look: {
        colors: { back: 0x6f8fc8, side: 0xc4d8f4, belly: 0xf2f7ff, fin: 0x9ab6e6 },
        blend: 0.88,
        glow: { color: 0x9fc4ff, strength: 0.3 },
        sparks: [0xffffff, 0xc4d8f4, 0x6f8fc8],
      },
    },
    // ---- The rare one
    {
      id: 'hollow',
      name: 'Hollow',
      price: 10,
      announce: true,
      look: {
        colors: { back: 0x0b1a20, side: 0x12303a, belly: 0x1c4650, fin: 0x0f262e },
        blend: 0.97,
        mark: 0x6fffe0,
        patches: { colors: [0x6fffe0], amount: 0.14, where: 'all', glows: true },
        seeThrough: 0.3,
        sparks: [0xe0fff8, 0x6fffe0, 0x1f7f78],
      },
    },
  ],
};
