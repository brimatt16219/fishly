import { FAMOUS } from './famous.ts';
import { SMALL_COATS } from './smallCoats.ts';
import type { VariantRules } from './types.ts';

/**
 * What can be special about one fish, besides its weight (design bible,
 * "Weight and variants"). A fish can be Shiny, can be Blessed, and can wear
 * one coat, all at once. Names, looks and prices are here; the odds of
 * Blessed and of each coat are the server's (`secret/rules.ts`). Shiny's
 * chance is here because the book always shows the odds behind a guarantee.
 *
 * A new coat needs an entry here and its odds, or a bait that gives it. Its look is made of the parts
 * in `VariantLook` and its aura of the kinds in `AURA_KINDS`, so it needs no
 * new code. An aura reaches further the more the variant sells for.
 */
export const VARIANTS: VariantRules = {
  shiny: {
    name: 'Shiny',
    price: 5,
    chance: 0.01,
    guarantee: 300,
    aura: [
      { kind: 'haze', colors: [0xfff6c8, 0xffcf3a, 0xe08a1a] },
      { kind: 'glints', colors: [0xffffff, 0xfff2b0, 0xffd84a], count: 5 },
      { kind: 'motes', colors: [0xffffff, 0xfff2b0, 0xffd84a], shape: 'star', count: 5 },
    ],
  },
  blessed: {
    name: 'Blessed',
    price: 8,
    // The touch of the sleeping gods, the same wherever the fish lives: darkened scales
    // with warm light showing between them, and embers drifting off.
    look: {
      colors: { back: 0x1f1a1c, side: 0x3a2a20, belly: 0x5a3a1e, fin: 0x2a1c18 },
      blend: 0.72,
      patches: {
        colors: [0xe8771a, 0xf0982c, 0xc9540f],
        amount: 0.36,
        where: 'all',
        glows: true,
      },
      sparks: [0xfff0c0, 0xffb347, 0xd9622a],
      aura: [
        { kind: 'rays', colors: [0xffc860, 0xe8872a], count: 8 },
        { kind: 'haze', colors: [0xffe08a, 0xf09030, 0xa84818] },
        { kind: 'orbit', colors: [0xfff6d0, 0xffb347, 0xd9622a], shape: 'wisp', count: 3 },
        { kind: 'motes', colors: [0xfff0c0, 0xffb347, 0xd9622a], shape: 'plus', count: 8 },
      ],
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
        wears: [{ thing: 'posy', count: 4, colors: [0xc8b07a, 0xa07850], second: 0xf0e0b0 }],
        sparks: [0xd6f0a0, 0x86b84f, 0x4f7a3a],
        aura: [
          { kind: 'haze', colors: [0xa8d468, 0x6fa040, 0x3f6330] },
          { kind: 'motes', colors: [0xe6f8b0, 0xa8d468, 0x6fa040], shape: 'dot', count: 5 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xe08a3c, 0xa8552c, 0x6b3a26] },
          {
            kind: 'motes',
            colors: [0xffc070, 0xe08a3c, 0x98593a],
            shape: 'dot',
            drift: 'down',
            count: 6,
          },
        ],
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
        aura: [
          { kind: 'haze', colors: [0x4a567e, 0x2f3752, 0x1b2136] },
          { kind: 'smoke', colors: [0x3a4468, 0x2a3350, 0x1b2136], drift: 'down', count: 6 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xffffff, 0xa9c6f0, 0x4f7fc4] },
          { kind: 'glints', colors: [0xffffff, 0xcfe0fa], count: 2 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xffe08a, 0xe8785a, 0x7a5fa8] },
          { kind: 'motes', colors: [0xe8c25a, 0xd9534f, 0x4f9fb0], shape: 'plus', count: 6 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xe6fbfc, 0x9fdce6, 0x5fb0c4] },
          { kind: 'glints', colors: [0xffffff, 0xc9f0f4], count: 5 },
          { kind: 'motes', colors: [0xffffff, 0xc9f0f4], shape: 'shard', count: 3 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xffd0e4, 0xc8c0ff, 0x9fd0ff] },
          { kind: 'motes', colors: [0xffffff, 0xffd0e4, 0xb8d8ff], shape: 'bubble', count: 6 },
          { kind: 'glints', colors: [0xffffff, 0xffe4f0], count: 3 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xffc060, 0xe8803a, 0xb5532a] },
          { kind: 'motes', colors: [0xfff0c0, 0xf3b45a, 0xc4622f], shape: 'dot', count: 6 },
        ],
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
        aura: [
          { kind: 'rays', colors: [0xffd9a0, 0xff9f9a], count: 7 },
          { kind: 'haze', colors: [0xfff0c0, 0xffb48a, 0xf07a94] },
          { kind: 'motes', colors: [0xffffff, 0xffd9a0, 0xff8f9a], shape: 'plus', count: 6 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xb08ae0, 0x7a52b8, 0x4b3480] },
          { kind: 'smoke', colors: [0x8a5fae, 0x5c3f94, 0x35266a], drift: 'down', count: 7 },
          { kind: 'motes', colors: [0xfff6d8, 0xffe9b0, 0xb08ae0], shape: 'star', count: 5 },
        ],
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
        aura: [
          { kind: 'haze', colors: [0xf2f7ff, 0x9fc4ff, 0x5f7fc8] },
          { kind: 'orbit', colors: [0xffffff, 0xc4d8f4, 0x6f8fc8], shape: 'star', count: 4 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xc4d8f4, 0x6f8fc8],
            shape: 'dot',
            drift: 'down',
            count: 6,
          },
        ],
      },
    },
    // ---- Elements
    {
      id: 'electric',
      name: 'Electric',
      price: 5,
      look: {
        colors: { back: 0x2a4f9a, side: 0x4f8ae0, belly: 0xc8ecff, fin: 0xffe45a },
        blend: 0.9,
        mark: 0xfff6a0,
        glow: { color: 0x5fb0ff, strength: 0.2 },
        eye: 0xffffff,
        sparks: [0xffffff, 0xa8e4ff, 0x4f9aff],
        aura: [
          { kind: 'haze', colors: [0xa8e4ff, 0x4f9aff, 0x2a4fc0] },
          { kind: 'bolts', colors: [0xffffff, 0x7fd0ff], count: 5 },
          { kind: 'glints', colors: [0xffffff, 0xfff6a0], count: 3 },
        ],
      },
    },
    {
      id: 'ember',
      name: 'Ember',
      price: 5,
      look: {
        colors: { back: 0x2a1412, side: 0x5a2018, belly: 0xa83a1c, fin: 0xff7a2a },
        blend: 0.92,
        mark: 0xff9a3a,
        patches: { colors: [0xff6a1e, 0xffa03a, 0xe0401a], amount: 0.3, where: 'all', glows: true },
        eye: 0xffd05a,
        sparks: [0xfff0b0, 0xff9a3a, 0xd93a1a],
        aura: [
          { kind: 'haze', colors: [0xffa03a, 0xe0501e, 0x8a2414] },
          { kind: 'flames', colors: [0xfff0a0, 0xffb03a, 0xf0641e, 0xa82a18] },
          { kind: 'motes', colors: [0xfff0a0, 0xff9a3a, 0xd93a1a], shape: 'dot', count: 10 },
        ],
      },
    },
    {
      id: 'frozen',
      name: 'Frozen',
      price: 4,
      look: {
        colors: { back: 0x5fa8dc, side: 0xa8dcf4, belly: 0xeefaff, fin: 0xc8ecfa },
        blend: 0.9,
        mark: 0xffffff,
        patches: { colors: [0xffffff, 0xd8f4ff, 0x7fc4ec], amount: 0.36, where: 'all' },
        glow: { color: 0x7fc8ff, strength: 0.12 },
        wears: [{ thing: 'block', from: 0.5, color: 0x9ad4f4, second: 0xe8faff }],
        sparks: [0xffffff, 0xc8ecfa, 0x6fb8e8],
        aura: [
          { kind: 'haze', colors: [0xe8faff, 0x9fdcf8, 0x4f9ad8] },
          { kind: 'smoke', colors: [0xf4fcff, 0xc8e8f8, 0x8fc4e4], drift: 'down', count: 9 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xe0f6ff, 0xa8dcf4],
            shape: 'flake',
            drift: 'down',
            count: 6,
          },
          { kind: 'glints', colors: [0xffffff], count: 2 },
        ],
      },
    },
    {
      id: 'toxic',
      name: 'Toxic',
      price: 4,
      look: {
        colors: { back: 0x2f5a1a, side: 0x5fae1e, belly: 0xc8f04a, fin: 0x7ad01e },
        blend: 0.9,
        patches: { colors: [0xb8ff3a, 0x8ae81e], amount: 0.28, where: 'all', glows: true },
        eye: 0xe8ff6a,
        sparks: [0xf0ffb0, 0xa8f02a, 0x4f9a1a],
        aura: [
          { kind: 'haze', colors: [0xc8ff4a, 0x7ad01e, 0x3a7a1a] },
          { kind: 'smoke', colors: [0x9ae83a, 0x5fae1e, 0x3a6a1a], count: 6 },
          {
            kind: 'motes',
            colors: [0xd8ff6a, 0xa8f02a, 0x6fc01e],
            shape: 'drip',
            drift: 'down',
            count: 6,
          },
          { kind: 'motes', colors: [0xe8ffa0, 0xb8f83a], shape: 'bubble', count: 5 },
        ],
      },
    },
    // ---- Sky and light
    {
      id: 'galaxy',
      name: 'Galaxy',
      price: 8,
      announce: true,
      look: {
        colors: { back: 0x120c2e, side: 0x24164f, belly: 0x4a2a80, fin: 0x6a3fb0 },
        blend: 0.97,
        mark: 0x5a34a0,
        glow: { color: 0x6a3fd0, strength: 0.14 },
        eye: 0xffffff,
        sparks: [0xffffff, 0xd0a0ff, 0x6a4fe0],
        aura: [
          { kind: 'haze', colors: [0xc08aff, 0x6a3fd0, 0x2f1f80] },
          { kind: 'stars', colors: [0xb04fd8, 0xffffff, 0xa8d8ff, 0xffd8f4], count: 12 },
          { kind: 'orbit', colors: [0xffffff, 0xa8d8ff, 0xd070e8], shape: 'star', count: 8 },
          { kind: 'motes', colors: [0xffffff, 0xd0a0ff, 0x6a4fe0], shape: 'dot', count: 6 },
        ],
      },
    },
    {
      id: 'aurora',
      name: 'Aurora',
      price: 6,
      look: {
        colors: { back: 0x14384a, side: 0x1f7a70, belly: 0x8af0c0, fin: 0x9a6ae0 },
        blend: 0.9,
        shimmer: [0x6fffb8, 0x5fd0ff, 0xd08aff],
        glow: { color: 0x4fe0a8, strength: 0.16 },
        sparks: [0xe8fff4, 0x6fffb8, 0xb07aff],
        aura: [
          { kind: 'curtain', colors: [0x7affc0, 0x4fd8d0, 0x8a7af0, 0xe07ad8] },
          { kind: 'haze', colors: [0xa8ffd8, 0x4fc8b0, 0x5a4fb0] },
          { kind: 'motes', colors: [0xffffff, 0x8affd0, 0xb07aff], shape: 'plus', count: 6 },
        ],
      },
    },
    {
      id: 'struckglass',
      name: 'Struckglass',
      price: 6.5,
      announce: true,
      look: {
        colors: { back: 0x4fb79c, side: 0x9cf0d8, belly: 0xffe4f0, fin: 0xff9cc0 },
        blend: 0.92,
        mark: 0xffffff,
        patches: { colors: [0xffffff, 0xc8b0ff], amount: 0.26, where: 'back', glows: true },
        glow: { color: 0x9cf0d8, strength: 0.32 },
        eye: 0xffffff,
        sparks: [0xffffff, 0x9cf0d8, 0xff9cc0],
        aura: [
          { kind: 'haze', colors: [0xe8fff8, 0x74dcbc, 0x7c50d0] },
          { kind: 'motes', colors: [0xffffff, 0x9cf0d8, 0xff9cc0], shape: 'plus', count: 7 },
        ],
      },
    },
    {
      id: 'solar',
      name: 'Solar',
      price: 7,
      announce: true,
      look: {
        colors: { back: 0xf08a1e, side: 0xffc03a, belly: 0xfff4b0, fin: 0xff6a1e },
        blend: 0.94,
        mark: 0xffffff,
        patches: { colors: [0xfff8c8, 0xffe070], amount: 0.34, where: 'all', glows: true },
        glow: { color: 0xffa020, strength: 0.35 },
        eye: 0xffffff,
        sparks: [0xffffff, 0xffe070, 0xff8a1e],
        aura: [
          { kind: 'rays', colors: [0xffe88a, 0xffa83a], count: 11 },
          { kind: 'haze', colors: [0xfff4b0, 0xffc03a, 0xf0701e] },
          { kind: 'flares', colors: [0xfff4b0, 0xffb03a, 0xf0641e], count: 5 },
          { kind: 'motes', colors: [0xffffff, 0xffe070, 0xff8a1e], shape: 'plus', count: 7 },
        ],
      },
    },
    {
      id: 'angelic',
      name: 'Angelic',
      price: 10,
      announce: true,
      look: {
        colors: { back: 0xffe9a8, side: 0xfff4d8, belly: 0xffffff, fin: 0xffd45a },
        blend: 0.94,
        mark: 0xffd45a,
        glow: { color: 0xfff0c0, strength: 0.3 },
        sparks: [0xffffff, 0xfff0b8, 0xffcf4a],
        aura: [
          { kind: 'rays', colors: [0xffffff, 0xffe9a0], count: 9 },
          { kind: 'haze', colors: [0xffffff, 0xffe9a0, 0xf0b840] },
          { kind: 'halo', colors: [0xfff8d0, 0xffcf4a] },
          {
            kind: 'motes',
            colors: [0xffffff, 0xfff8e8, 0xf0e4c8],
            shape: 'feather',
            drift: 'down',
            count: 7,
          },
          { kind: 'glints', colors: [0xffffff, 0xffe070], count: 3 },
        ],
      },
    },
    // ---- Dark and deep
    {
      id: 'abyssal',
      name: 'Abyssal',
      price: 6,
      look: {
        colors: { back: 0x060a18, side: 0x0c1830, belly: 0x16305a, fin: 0x0a1428 },
        blend: 0.97,
        mark: 0x1a3a6a,
        eye: 0x7af0ff,
        sparks: [0xc8ffff, 0x3fb8e0, 0x16407a],
        aura: [
          { kind: 'haze', colors: [0x2a6ab0, 0x16407a, 0x0a1e44] },
          { kind: 'tendrils', colors: [0x0a1630, 0x3f8ad0], count: 7 },
          { kind: 'lights', colors: [0xe0ffff, 0x5fe8ff, 0x2a8ac0], count: 6 },
          { kind: 'motes', colors: [0xa8f4ff, 0x4fb8e0], shape: 'bubble', count: 5 },
        ],
      },
    },
    {
      id: 'spectral',
      name: 'Spectral',
      price: 7,
      announce: true,
      look: {
        colors: { back: 0x9ab8d8, side: 0xd0e4f4, belly: 0xf4faff, fin: 0xb0c8e8 },
        blend: 0.95,
        glow: { color: 0xa0c8ff, strength: 0.3 },
        seeThrough: 0.4,
        eye: 0xffffff,
        sparks: [0xffffff, 0xc0dcff, 0x7a9ad8],
        aura: [
          { kind: 'echo', colors: [0xc0dcff, 0x8aaee8, 0x5a7ac8] },
          { kind: 'haze', colors: [0xe8f4ff, 0x9ac0f0, 0x5a7ac8] },
          { kind: 'orbit', colors: [0xffffff, 0xc0dcff, 0x7a9ad8], shape: 'wisp', count: 5 },
          { kind: 'smoke', colors: [0xd8e8fa, 0xa0bce8, 0x6a86c8], drift: 'down', count: 6 },
        ],
      },
    },
    {
      id: 'cursed',
      name: 'Cursed',
      price: 6,
      look: {
        colors: { back: 0x1a0c24, side: 0x34184a, belly: 0x5a2a74, fin: 0x240f34 },
        blend: 0.95,
        mark: 0xc03ae0,
        patches: { colors: [0xd04af0, 0xa02ad0], amount: 0.12, where: 'all', glows: true },
        eye: 0xff4a6a,
        sparks: [0xffb0f4, 0xc83ae8, 0x5a1f80],
        aura: [
          { kind: 'haze', colors: [0xc04ae8, 0x7a24a8, 0x3a1258] },
          { kind: 'smoke', colors: [0x6a2a90, 0x40185c, 0x240f34], count: 11 },
          { kind: 'orbit', colors: [0xffa8ff, 0xe04af0, 0x8a24b0], shape: 'rune', count: 6 },
        ],
      },
    },
    {
      id: 'crystalline',
      name: 'Crystalline',
      price: 5,
      look: {
        colors: { back: 0x7a5ae0, side: 0xc09aff, belly: 0xf4e4ff, fin: 0x9adcff },
        blend: 0.9,
        mark: 0xffffff,
        patches: { colors: [0xe0c8ff, 0x9a7af0, 0xb0ecff, 0xffc0f0], amount: 0.6, where: 'all' },
        shimmer: [0xffb0e8, 0xa8f0ff, 0xd8b0ff],
        wears: [{ thing: 'shards', shape: 'sharp', count: 6, color: 0xc09aff, second: 0x9adcff }],
        sparks: [0xffffff, 0xe0b8ff, 0x8ad8ff],
        aura: [
          { kind: 'haze', colors: [0xf0d8ff, 0xb08af8, 0x5f6ad8] },
          { kind: 'orbit', colors: [0xf4e8ff, 0xc09aff, 0x9adcff], shape: 'shard', count: 6 },
          { kind: 'glints', colors: [0xffffff, 0xffa8d8, 0xa8f4ff, 0xfff4a0], count: 6 },
        ],
      },
    },
    // ---- The rarest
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
        aura: [
          { kind: 'haze', colors: [0x6fffe0, 0x1f9f90, 0x0f4a50] },
          { kind: 'echo', colors: [0x3fc8b4, 0x1f7f78, 0x12464c] },
          { kind: 'smoke', colors: [0x1f7f78, 0x12464c, 0x0b2a30], count: 8 },
          { kind: 'orbit', colors: [0xe0fff8, 0x6fffe0, 0x1f7f78], shape: 'wisp', count: 4 },
        ],
      },
    },
    // ---- Weathers
    {
      id: 'rainglazed',
      name: 'Rainglazed',
      price: 2,
      look: {
        colors: { back: 0x2f5a78, side: 0x5f94ae, belly: 0xbfe0ea, fin: 0x3f7490 },
        blend: 0.72,
        patches: { colors: [0xe8faff, 0x9ad4ea], amount: 0.22, where: 'back' },
        sparks: [0xffffff, 0xa8e0f4, 0x4f8cae],
        aura: [
          { kind: 'haze', colors: [0xc8ecf8, 0x6fb0cc, 0x35607c] },
          { kind: 'motes', colors: [0xf0fcff, 0xa8dcf0], shape: 'drip', count: 9, drift: 'down' },
          { kind: 'glints', colors: [0xffffff, 0xd0f4ff], count: 3 },
        ],
      },
    },
    {
      id: 'windcombed',
      name: 'Windcombed',
      price: 2,
      look: {
        colors: { back: 0x5f8f78, side: 0xa4c8a8, belly: 0xf0f6dc, fin: 0x7fae8c },
        blend: 0.74,
        mark: 0xf8fff0,
        shimmer: [0xb8dcb4, 0xe4f4d0, 0x8abc9c],
        sparks: [0xffffff, 0xd4f0cc, 0x7fae8c],
        aura: [
          { kind: 'haze', colors: [0xe8f8e0, 0xa8d0b0, 0x5f8f78] },
          { kind: 'orbit', colors: [0xffffff, 0xd8f0d0, 0x9acaa0], shape: 'feather', count: 5 },
          { kind: 'motes', colors: [0xf4fff0, 0xb8dcb4], shape: 'wisp', count: 5 },
        ],
      },
    },
    {
      id: 'fogwoven',
      name: 'Fogwoven',
      price: 2.5,
      look: {
        colors: { back: 0x8a949e, side: 0xb4bec4, belly: 0xe8eef0, fin: 0x9aa6ae },
        blend: 0.86,
        seeThrough: 0.18,
        sparks: [0xffffff, 0xd0dade, 0x8a98a2],
        aura: [
          { kind: 'haze', colors: [0xf0f6f8, 0xbccace, 0x7f8f9a] },
          { kind: 'smoke', colors: [0xe4ecee, 0xb8c6cc, 0x8a9aa4], count: 10 },
          { kind: 'motes', colors: [0xffffff, 0xd8e4e8], shape: 'wisp', count: 3 },
        ],
      },
    },
    {
      id: 'stormglass',
      name: 'Stormglass',
      price: 4,
      look: {
        colors: { back: 0x1a2438, side: 0x34486a, belly: 0x7a94b8, fin: 0x243452 },
        blend: 0.9,
        mark: 0xd8f0ff,
        patches: { colors: [0x9ac8f0, 0x5a7cb0], amount: 0.24, where: 'all', glows: true },
        seeThrough: 0.14,
        sparks: [0xffffff, 0x9ac8f0, 0x3a5488],
        aura: [
          { kind: 'haze', colors: [0xb0d4f4, 0x4f74a8, 0x1f2c48] },
          { kind: 'smoke', colors: [0x5a6c88, 0x3a4a66, 0x242f46], count: 7 },
          { kind: 'bolts', colors: [0xffffff, 0x9ac8f0], count: 1 },
          { kind: 'orbit', colors: [0xf0faff, 0x9ac8f0, 0x5a7cb0], shape: 'shard', count: 5 },
        ],
      },
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      price: 8,
      announce: true,
      look: {
        colors: { back: 0xf05a6a, side: 0xf8d060, belly: 0xfffaf0, fin: 0x5aa8f0 },
        blend: 0.9,
        shimmer: [0xff6a6a, 0x6ae08a, 0x7a8aff],
        glow: { color: 0xfff0d0, strength: 0.15 },
        sparks: [0xffffff, 0xffd84a, 0x5ac8ff],
        aura: [
          { kind: 'rays', colors: [0xff8a7a, 0xffd84a, 0x6ae08a, 0x6aa8ff], count: 9 },
          { kind: 'haze', colors: [0xfff4e0, 0xffa8c8, 0x7a9af0] },
          {
            kind: 'orbit',
            colors: [0xff7a6a, 0xffd84a, 0x6ae08a, 0x6ab0ff, 0xb88aff],
            shape: 'plus',
            count: 6,
          },
          { kind: 'motes', colors: [0xffffff, 0xffe890, 0xa8e8ff], shape: 'drip', count: 5 },
          { kind: 'glints', colors: [0xffffff, 0xfff4c0], count: 6 },
        ],
      },
    },
    {
      id: 'stardust',
      name: 'Stardust',
      price: 8,
      announce: true,
      look: {
        colors: { back: 0x1c2050, side: 0x3a4488, belly: 0xa8b4f0, fin: 0x2a3068 },
        blend: 0.93,
        mark: 0xfff4c0,
        patches: { colors: [0xfff8d8, 0xffe08a], amount: 0.16, where: 'all', glows: true },
        eye: 0xfff4c0,
        sparks: [0xffffff, 0xffe8a0, 0x8a9af8],
        aura: [
          { kind: 'rays', colors: [0xfff0b0, 0x8a9af0], count: 5 },
          { kind: 'haze', colors: [0xfff4d0, 0x8a94e8, 0x2a3070] },
          { kind: 'stars', colors: [0xffffff, 0xffe8a0], count: 8 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xffe890, 0xa8b4ff],
            shape: 'star',
            count: 9,
            drift: 'down',
          },
        ],
      },
    },
    // ---- One area's own
    {
      id: 'reefgrown',
      name: 'Reefgrown',
      price: 2,
      look: {
        colors: { back: 0xd9596a, side: 0xf4998a, belly: 0xfbe6d0, fin: 0x37a7a4 },
        blend: 0.76,
        mark: 0xffd98a,
        patches: { colors: [0xffb454, 0x4fc7bd, 0xfff1dc], amount: 0.34, where: 'back' },
        sparks: [0xfff1dc, 0xff8f86, 0x37a7a4],
        aura: [
          { kind: 'haze', colors: [0xffe2c4, 0xff8f86, 0x2f8f92] },
          { kind: 'motes', colors: [0xf0fffb, 0x9fe6de, 0x4fc7bd], shape: 'bubble', count: 7 },
        ],
      },
    },
    {
      // Not mud, but water lilies on dark water.
      id: 'bogwrapped',
      name: 'Bogwrapped',
      price: 2.5,
      look: {
        colors: { back: 0x2c4a44, side: 0x4e8a78, belly: 0xf2e6c4, fin: 0xb98ae0 },
        blend: 0.82,
        mark: 0xf6f0ff,
        patches: { colors: [0xf4b8e4, 0xfff6fb, 0x9ad06a], amount: 0.34, where: 'back' },
        sparks: [0xfff3b0, 0xf4b8e4, 0x9fe0c8],
        aura: [
          { kind: 'haze', colors: [0xd8f4e4, 0x7ac0ac, 0x5a4a8a] },
          { kind: 'lights', colors: [0xfff3a0, 0xd8ff8a], count: 7 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xf4b8e4, 0xb98ae0],
            shape: 'feather',
            count: 5,
            drift: 'down',
          },
        ],
      },
    },
    {
      // Hot steel put in the sea: straw, plum and blue run over it as it cools, and it hisses.
      // Cool where Ember and Blessed burn.
      id: 'quenched',
      name: 'Quenched',
      price: 3,
      look: {
        colors: { back: 0x34509c, side: 0x6a78c4, belly: 0xdcb870, fin: 0x4a7cc8 },
        blend: 0.88,
        mark: 0xb8d8f0,
        patches: { colors: [0x9a50a0, 0xd8a452, 0x7a58b0], amount: 0.24, where: 'all' },
        sparks: [0xffffff, 0xa8e0ff, 0x8a6ae0],
        aura: [
          { kind: 'haze', colors: [0xc8e8ff, 0x7a9ae8, 0x5a4ab0] },
          { kind: 'smoke', colors: [0xffffff, 0xd8ecf8, 0xa8c4e0], drift: 'up', count: 7 },
          { kind: 'motes', colors: [0xffffff, 0xf2c878, 0x9a7ae8], shape: 'dot', count: 6 },
        ],
      },
    },
    {
      // Frozen over in the fight: windows of clear ice with the fish dark behind them, and lights
      // from the lantern running along their edges. Deep where Frozen is white.
      id: 'rimeclad',
      name: 'Rimeclad',
      price: 5,
      look: {
        colors: { back: 0x1f3f7c, side: 0x3f8ed0, belly: 0xb4f0ff, fin: 0x8fd8ff },
        blend: 0.86,
        mark: 0xf0fcff,
        patches: { colors: [0x8ff2ff, 0x5668ac, 0xe8f8ff], amount: 0.34, where: 'all' },
        sparks: [0xffffff, 0x8ff2ff, 0x6a7fe0],
        aura: [
          { kind: 'haze', colors: [0xd8f8ff, 0x5fb8f0, 0x3448a0] },
          { kind: 'motes', colors: [0xffffff, 0x8ff2ff, 0xb08cf0], shape: 'flake', count: 7 },
          { kind: 'motes', colors: [0xffffff, 0x8ff2c8, 0x6a7fe0], shape: 'dot', count: 6 },
        ],
      },
    },
    {
      // It has set: clear honey over a dark fish, and small things in it that never landed.
      id: 'ambered',
      name: 'Ambered',
      price: 7,
      look: {
        colors: { back: 0x8a4412, side: 0xe08c28, belly: 0xffd880, fin: 0xb8601c },
        blend: 0.88,
        mark: 0x4a2408,
        patches: { colors: [0xffc858, 0xfff0b8], amount: 0.3, where: 'all', glows: true },
        sparks: [0xfffbe8, 0xffd070, 0xe08c28],
        aura: [
          { kind: 'haze', colors: [0xfff0b8, 0xf0a030, 0x7c3c10] },
          { kind: 'lights', colors: [0xffe49c, 0xffb848], count: 6 },
          { kind: 'motes', colors: [0xffffff, 0xffe49c, 0xd98a2b], shape: 'dot', count: 7 },
        ],
      },
    },
    {
      // It has lain under Lashings for a hundred years and has tenants: tar, chalk, and a little brass.
      id: 'barnacled',
      name: 'Barnacled',
      price: 3,
      look: {
        colors: { back: 0x2c3a3c, side: 0x5a7068, belly: 0xc8c0a8, fin: 0x8a4a34 },
        blend: 0.86,
        mark: 0xf0e8d0,
        patches: { colors: [0xf4ecd8, 0xa8a088], amount: 0.42, where: 'all' },
        sparks: [0xfffbe8, 0xd8c890, 0x5a8a80],
        aura: [
          { kind: 'shade', colors: [0x9ab0a4, 0x5a7068, 0x2c3a3c] },
          { kind: 'orbit', colors: [0xf4ecd8, 0xd8a038], shape: 'dot', count: 6 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xc8e0d8, 0x7aa498],
            shape: 'bubble',
            count: 7,
            drift: 'up',
          },
        ],
      },
    },
    {
      // Filled to the lip with lit water: lime outside, crimson at the rim, and a lamp of mint within.
      id: 'pitcherlit',
      name: 'Pitcherlit',
      price: 3,
      look: {
        colors: { back: 0x5a8a24, side: 0xa8cc3c, belly: 0x9cf4dc, fin: 0xc8304a },
        blend: 0.86,
        mark: 0xf0788a,
        patches: { colors: [0x7af0d4, 0xd8fff0], amount: 0.3, where: 'all', glows: true },
        sparks: [0xf0fffa, 0x7af0d4, 0xe85a70],
        aura: [
          { kind: 'haze', colors: [0xd8fff0, 0x7af0d4, 0x5a8a24] },
          { kind: 'lights', colors: [0xb8ffe8, 0xe8ff9a], count: 6 },
          {
            kind: 'motes',
            colors: [0xffffff, 0x9cf4dc, 0xe85a70],
            shape: 'drip',
            count: 6,
            drift: 'down',
          },
        ],
      },
    },
    {
      // Struck once, and pleased about it: slate, with a yellow that will not go out.
      id: 'thundermarked',
      name: 'Thunderlit',
      price: 8,
      look: {
        colors: { back: 0x1e2440, side: 0x4a5a90, belly: 0xcfd8f0, fin: 0xffc83d },
        blend: 0.86,
        mark: 0xfff0a0,
        patches: { colors: [0xffe45a, 0xfffbe0], amount: 0.26, where: 'all', glows: true },
        sparks: [0xfffbe0, 0xffe45a, 0x6a7cc0],
        aura: [
          { kind: 'haze', colors: [0xfff0a0, 0x6a7cc0, 0x1e2440] },
          { kind: 'bolts', colors: [0xffffff, 0xffe45a, 0x8fa4f0], count: 4 },
          {
            kind: 'motes',
            colors: [0xffffff, 0xffe45a, 0x8fa4f0],
            shape: 'plus',
            count: 6,
            drift: 'up',
          },
        ],
      },
    },
    // ---- Only from an enchant
    {
      id: 'ropebound',
      name: 'Ropebound',
      price: 2,
      look: {
        colors: { back: 0x6e4b33, side: 0xc8b07a, belly: 0xeadfb8, fin: 0x8a5f3a },
        blend: 0.8,
        mark: 0x5a3a26,
        patches: { colors: [0xeadfb8, 0x8a6a3e], amount: 0.36, where: 'all' },
        wears: [
          {
            thing: 'wound',
            from: 0.26,
            to: 0.84,
            turns: 5,
            wide: 0.42,
            color: 0xe0c890,
            second: 0x9a7a48,
            slant: 0.07,
          },
        ],
        sparks: [0xfff3cf, 0xc8b07a, 0x6e4b33],
        aura: [
          { kind: 'haze', colors: [0xeadfb8, 0xc8b07a, 0x6e4b33] },
          {
            kind: 'motes',
            colors: [0xfff3cf, 0xeadfb8, 0xc8b07a],
            shape: 'dot',
            count: 5,
            drift: 'down',
          },
        ],
      },
    },
    {
      id: 'forgemarked',
      name: 'Forgemarked',
      price: 4,
      look: {
        colors: { back: 0x343a46, side: 0x67707e, belly: 0xa9adb4, fin: 0x4a505c },
        blend: 0.88,
        mark: 0xff9a3a,
        patches: { colors: [0xff8a2a, 0xffd27a], amount: 0.16, where: 'all', glows: true },
        sparks: [0xffffff, 0xffc060, 0xe0501e],
        aura: [
          { kind: 'haze', colors: [0xffb45a, 0xb0563a, 0x4a505c] },
          { kind: 'flares', colors: [0xfff0b0, 0xff9a3a, 0xc8462a], count: 4 },
          { kind: 'motes', colors: [0xfff0b0, 0xff9a3a, 0xd93a1a], shape: 'dot', count: 8 },
        ],
      },
    },
    // ---- Seasons
    {
      id: 'petalfall',
      name: 'Petalfall',
      price: 2.5,
      look: {
        colors: { back: 0xd87a9a, side: 0xf4b4c4, belly: 0xfff4ee, fin: 0xe894ac },
        blend: 0.78,
        patches: { colors: [0xfff0f4, 0xe05a86, 0x9ac46a], amount: 0.28, where: 'back' },
        wears: [{ thing: 'garland', colors: [0xffc8d8, 0xf08aa8, 0xffffff] }],
        sparks: [0xffffff, 0xffc4d4, 0xe05a86],
        aura: [
          { kind: 'haze', colors: [0xffe8ee, 0xf4a4bc, 0xb05a80] },
          {
            kind: 'motes',
            colors: [0xfff0f4, 0xffb4c8, 0xf07a9c],
            shape: 'feather',
            count: 9,
            drift: 'down',
          },
          { kind: 'orbit', colors: [0xffffff, 0xffb4c8, 0xc8e08a], shape: 'dot', count: 4 },
        ],
      },
    },
    {
      id: 'highsummer',
      name: 'Highsummer',
      price: 2.5,
      look: {
        colors: { back: 0x1f8a8a, side: 0x5ac8a8, belly: 0xfff0b8, fin: 0xf0a83a },
        blend: 0.8,
        mark: 0xfff4c8,
        patches: { colors: [0xffd84a, 0xf4883a], amount: 0.24, where: 'back' },
        wears: [{ thing: 'hat', shape: 'straw', color: 0xf0d080, second: 0xd8503a }],
        sparks: [0xffffff, 0xffe06a, 0x3ac0a8],
        aura: [
          { kind: 'haze', colors: [0xfff4c0, 0xffc84a, 0x2f9a90] },
          { kind: 'glints', colors: [0xffffff, 0xfff0a0], count: 5 },
          { kind: 'motes', colors: [0xfff8d0, 0xffd84a, 0x6ad8b8], shape: 'plus', count: 6 },
        ],
      },
    },
    {
      id: 'harvestgilt',
      name: 'Harvestgilt',
      price: 3,
      look: {
        colors: { back: 0x8a3a1a, side: 0xd07a2a, belly: 0xf4d08a, fin: 0xa84a1e },
        blend: 0.84,
        patches: { colors: [0xf0b030, 0xc0401c, 0x7a5a20], amount: 0.36, where: 'all' },
        wears: [{ thing: 'garland', colors: [0xd87a2a, 0xe8b040, 0xa83a1e] }],
        sparks: [0xfff0b0, 0xf0a030, 0xb0401c],
        aura: [
          { kind: 'haze', colors: [0xffe0a0, 0xe08a2a, 0x7a3014] },
          {
            kind: 'motes',
            colors: [0xffc84a, 0xe0702a, 0xb0381c],
            shape: 'feather',
            count: 8,
            drift: 'down',
          },
          { kind: 'orbit', colors: [0xffe08a, 0xe08a2a, 0xb0481c], shape: 'dot', count: 5 },
          { kind: 'glints', colors: [0xfff8d8, 0xffd060], count: 3 },
        ],
      },
    },
    {
      id: 'snowdusted',
      name: 'Snowdusted',
      price: 3,
      look: {
        colors: { back: 0x6a86a8, side: 0xa8c0d8, belly: 0xf4faff, fin: 0x86a2c0 },
        blend: 0.78,
        patches: { colors: [0xffffff, 0xe8f4ff], amount: 0.62, where: 'back' },
        wears: [{ thing: 'scarf', color: 0xc83a3a, second: 0xf4f0e8 }],
        sparks: [0xffffff, 0xd8ecff, 0x8ab0d8],
        aura: [
          { kind: 'haze', colors: [0xffffff, 0xc4dcf0, 0x7a98bc] },
          { kind: 'motes', colors: [0xffffff, 0xe0f0ff], shape: 'flake', count: 10, drift: 'down' },
          { kind: 'glints', colors: [0xffffff, 0xd8f0ff], count: 3 },
        ],
      },
    },
    // ---- Only on a bait (`baits.ts` gives the chance)
    {
      id: 'peppered',
      name: 'Peppered',
      price: 2,
      look: {
        colors: { back: 0x8f8472, side: 0xc4b89c, belly: 0xefe6cc, fin: 0xa39678 },
        blend: 0.7,
        patches: { colors: [0x2a2420, 0x4a3a30, 0x7a2f22], amount: 0.34, where: 'all' },
        sparks: [0xf4ead0, 0x9a8a70, 0x3a302a],
        aura: [
          { kind: 'haze', colors: [0xe8d8b0, 0xa88f68, 0x5a4a3a] },
          { kind: 'motes', colors: [0x3a302a, 0x6a5a48], shape: 'dot', count: 10, drift: 'down' },
          { kind: 'motes', colors: [0xff7a3a, 0xc0482a], shape: 'dot', count: 3 },
        ],
      },
    },
    {
      id: 'candied',
      name: 'Candied',
      price: 2.5,
      look: {
        colors: { back: 0xff5f9a, side: 0xffa8cc, belly: 0xfff0f6, fin: 0xff7ab4 },
        blend: 0.88,
        mark: 0xffffff,
        patches: { colors: [0xffffff, 0x8ae8e0, 0xffd86a], amount: 0.3, where: 'all' },
        wears: [{ thing: 'bow', at: 0.42, color: 0xffffff }],
        sparks: [0xffffff, 0xffa8cc, 0x8ae8e0],
        aura: [
          { kind: 'haze', colors: [0xffe4f0, 0xff9ac8, 0x9a7ae0] },
          { kind: 'motes', colors: [0xffffff, 0xffd86a, 0xff7ab4], shape: 'plus', count: 6 },
          { kind: 'orbit', colors: [0xffffff, 0xff7ab4, 0x8ae8e0], shape: 'dot', count: 6 },
        ],
      },
    },
    {
      id: 'saltcrusted',
      name: 'Saltcrusted',
      price: 3,
      look: {
        colors: { back: 0x9ab0b8, side: 0xc8d8dc, belly: 0xf4faf8, fin: 0xaac4cc },
        blend: 0.75,
        patches: { colors: [0xffffff, 0xe4f0f0, 0xf4d8d0], amount: 0.6, where: 'back' },
        sparks: [0xffffff, 0xd8ecf0, 0x9ab8c4],
        aura: [
          { kind: 'haze', colors: [0xf4fcff, 0xb8d4dc, 0x6a8a98] },
          { kind: 'orbit', colors: [0xffffff, 0xe0eef0, 0xf4c8bc], shape: 'shard', count: 5 },
          { kind: 'motes', colors: [0xffffff, 0xd8ecf0], shape: 'dot', count: 8, drift: 'down' },
          { kind: 'glints', colors: [0xffffff, 0xd8f4ff], count: 4 },
        ],
      },
    },
    {
      id: 'neon',
      name: 'Neon',
      price: 4,
      look: {
        colors: { back: 0x120a2a, side: 0x1c1040, belly: 0x2a1658, fin: 0x1a0c38 },
        blend: 0.95,
        mark: 0x3affe0,
        patches: { colors: [0xff2ab0, 0x3affe0, 0xd8ff3a], amount: 0.4, where: 'all', glows: true },
        eye: 0xd8ff3a,
        sparks: [0xffffff, 0xff2ab0, 0x3affe0],
        aura: [
          { kind: 'haze', colors: [0xff6ad0, 0xc01ae0, 0x3a1a9a] },
          { kind: 'bolts', colors: [0xffffff, 0x3affe0], count: 2 },
          { kind: 'orbit', colors: [0xffffff, 0x3affe0, 0xff2ab0], shape: 'wisp', count: 4 },
          { kind: 'motes', colors: [0xd8ff3a, 0x3affe0, 0xff2ab0], shape: 'plus', count: 6 },
        ],
      },
    },
    {
      id: 'gilded',
      name: 'Gilded',
      price: 6,
      look: {
        colors: { back: 0xb87a14, side: 0xf0b830, belly: 0xffe890, fin: 0xd89a20 },
        blend: 1,
        mark: 0xfff6c8,
        shimmer: [0xffe27a, 0xd8901a, 0xfff8d0],
        glow: { color: 0xffc840, strength: 0.25 },
        wears: [{ thing: 'hat', shape: 'crown', color: 0xffd850, second: 0xe03a50 }],
        sparks: [0xffffff, 0xffe27a, 0xe0a020],
        aura: [
          { kind: 'rays', colors: [0xffe890, 0xe0a020], count: 10 },
          { kind: 'haze', colors: [0xfff6c0, 0xffc832, 0xa86410] },
          {
            kind: 'motes',
            colors: [0xfff8d0, 0xffd84a, 0xd89a20],
            shape: 'dot',
            count: 8,
            drift: 'down',
          },
          { kind: 'glints', colors: [0xffffff, 0xfff0a0], count: 8 },
        ],
      },
    },
    {
      id: 'bloodmoon',
      name: 'Bloodmoon',
      // Not told to the island: anyone with coins for the bait meets one soon.
      price: 8,
      look: {
        colors: { back: 0x180408, side: 0x3a0a12, belly: 0x7a1420, fin: 0x240608 },
        blend: 0.96,
        mark: 0xff3a3a,
        patches: { colors: [0xff2a2a, 0xc01020], amount: 0.2, where: 'all', glows: true },
        glow: { color: 0xc01020, strength: 0.2 },
        eye: 0xffe0a0,
        sparks: [0xffd8c0, 0xff3a3a, 0x7a0c18],
        aura: [
          { kind: 'rays', colors: [0xff4a3a, 0x8a0c1c], count: 6 },
          { kind: 'haze', colors: [0xff6a4a, 0xc01424, 0x4a0814] },
          { kind: 'smoke', colors: [0x7a1420, 0x4a0a14, 0x240608], count: 9 },
          { kind: 'orbit', colors: [0xffe8c0, 0xff5a3a, 0xa01020], shape: 'wisp', count: 5 },
          {
            kind: 'motes',
            colors: [0xffb090, 0xff3a3a, 0x8a0c1c],
            shape: 'drip',
            count: 4,
            drift: 'down',
          },
        ],
      },
    },
    {
      // Only Ithmere gives it: on one fish for each win, and now and then by the rod made of its masks.
      id: 'moonmasked',
      name: 'Moonmasked',
      // Not told to the island: whoever has the rod lands one in twenty.
      price: 5,
      look: {
        colors: { back: 0x131c30, side: 0x2a3f68, belly: 0xf4f0e7, fin: 0x4b4f96 },
        blend: 0.94,
        mark: 0xe0b650,
        patches: { colors: [0xf4f0e7, 0xcfdcf6], amount: 0.3, where: 'all' },
        glow: { color: 0x7fa8e0, strength: 0.16 },
        eye: 0xffe39a,
        sparks: [0xffffff, 0xcfdcf6, 0xe0b650],
        aura: [
          { kind: 'halo', colors: [0xffffff, 0xcfdcf6, 0x6f86b8] },
          { kind: 'haze', colors: [0xcfdcf6, 0x4b4f96, 0x131c30] },
          { kind: 'orbit', colors: [0xffffff, 0xf4f0e7, 0xe0b650], shape: 'shard', count: 3 },
          { kind: 'glints', colors: [0xffffff, 0xffe39a], count: 4 },
        ],
      },
    },
    {
      // Only the Weatherback gives it: on one fish for each win, and now and then by the rod of its scales.
      id: 'overcast',
      name: 'Overcast',
      price: 6,
      look: {
        colors: { back: 0x3a4664, side: 0x7a8cae, belly: 0xe8eef8, fin: 0x56658c },
        blend: 0.92,
        mark: 0xffe070,
        patches: { colors: [0xffffff, 0xb8c6de], amount: 0.34, where: 'all' },
        glow: { color: 0xc8dcf0, strength: 0.12 },
        eye: 0xffe070,
        sparks: [0xffffff, 0xc8dcf0, 0xffe070],
        aura: [
          { kind: 'haze', colors: [0xffffff, 0xc8d4e8, 0x7a8cae] },
          { kind: 'orbit', colors: [0xffffff, 0xe8eef8, 0xb8c6de], shape: 'shard', count: 3 },
          { kind: 'glints', colors: [0xffffff, 0xffe070], count: 3 },
        ],
      },
    },
    {
      // Only Clamorne gives it: on one fish for each win, and now and then by the rod of its shards.
      id: 'bellcast',
      name: 'Bellcast',
      price: 6,
      look: {
        colors: { back: 0x5a4024, side: 0xc89a3c, belly: 0xffe49c, fin: 0x4c8c74 },
        blend: 0.94,
        mark: 0x8ac4a4,
        patches: { colors: [0x4c8c74, 0x8ac4a4], amount: 0.26, where: 'back' },
        glow: { color: 0xffd890, strength: 0.14 },
        eye: 0xff9aa8,
        wears: [{ thing: 'hung', shape: 'bell', color: 0xe0b050, second: 0x6a4a20 }],
        sparks: [0xffffff, 0xffe49c, 0xc89a3c],
        aura: [
          { kind: 'halo', colors: [0xffe49c, 0xc89a3c, 0x5a4024] },
          { kind: 'haze', colors: [0xffe49c, 0xc89a3c, 0x4c8c74] },
          { kind: 'glints', colors: [0xffffff, 0xffe49c], count: 4 },
        ],
      },
    },
    {
      // Light came through it once from the far side, and stayed.
      id: 'choirglass',
      name: 'Choirglass',
      price: 8,
      look: {
        colors: { back: 0x4c5cd0, side: 0xff86a4, belly: 0xffdc7c, fin: 0x58c8b0 },
        blend: 0.88,
        mark: 0x2c2448,
        patches: { colors: [0x58c8b0, 0xffd05c], amount: 0.34, where: 'all', glows: true },
        sparks: [0xffffff, 0xff9cb4, 0x7c8cf0],
        aura: [
          { kind: 'haze', colors: [0xffe8f0, 0xff9cb4, 0x4c5cd0] },
          { kind: 'orbit', colors: [0xffd05c, 0xff9cb4, 0x58c8b0], shape: 'shard', count: 5 },
          { kind: 'glints', colors: [0xffffff, 0xffe49c], count: 4 },
        ],
      },
    },
    {
      // It has been through a cloud and has not come out of all of it: white over a pale sky, with a warm edge.
      id: 'cloudlit',
      name: 'Cloudlit',
      price: 8,
      look: {
        colors: { back: 0x9cc8f4, side: 0xf0f8ff, belly: 0xffd4dc, fin: 0xffe49c },
        blend: 0.88,
        mark: 0x6c94d0,
        patches: { colors: [0xffffff, 0xffe8c4], amount: 0.34, where: 'all', glows: true },
        sparks: [0xffffff, 0xd4ecff, 0xffc8d4],
        aura: [
          { kind: 'haze', colors: [0xffffff, 0xd4ecff, 0x8cb4e8] },
          { kind: 'lights', colors: [0xffffff, 0xffe49c], count: 5 },
          { kind: 'motes', colors: [0xffffff, 0xd4ecff, 0xffc8d4], shape: 'dot', count: 8 },
        ],
      },
    },
    {
      // It was left on for them, down there, and they have kept a little of it.
      id: 'nightlit',
      name: 'Nightlit',
      price: 9,
      look: {
        colors: { back: 0x2c3478, side: 0x5c64b8, belly: 0xffe8c0, fin: 0x7c84d8 },
        blend: 0.9,
        mark: 0xffd88c,
        patches: { colors: [0xffd88c, 0xffa86c], amount: 0.24, where: 'all', glows: true },
        glow: { color: 0xffd88c, strength: 0.2 },
        eye: 0xfff4d0,
        sparks: [0xffffff, 0xffe0a0, 0x7c84d8],
        aura: [
          { kind: 'haze', colors: [0xfff4d0, 0xffd88c, 0x5c64b8] },
          { kind: 'orbit', colors: [0xffffff, 0xffe0a0, 0xffa86c], shape: 'shard', count: 4 },
          { kind: 'glints', colors: [0xffffff, 0xffe0a0], count: 5 },
        ],
      },
    },
    {
      // Only the One Still on the Line gives it: dark as it is down there, and one old hook in it.
      id: 'lampless',
      name: 'Lampless',
      price: 9,
      look: {
        colors: { back: 0x141a30, side: 0x2a3458, belly: 0x4a7c98, fin: 0x1c2440 },
        blend: 0.94,
        mark: 0x9cd8e0,
        patches: { colors: [0x9cd8e0, 0x4a7c98], amount: 0.12, where: 'back', glows: true },
        glow: { color: 0x9cd8e0, strength: 0.12 },
        eye: 0xf4ffff,
        sparks: [0xffffff, 0x9cd8e0, 0x4a7c98],
        aura: [
          { kind: 'haze', colors: [0x4a7c98, 0x2a3458, 0x141a30] },
          { kind: 'glints', colors: [0xffffff, 0x9cd8e0], count: 3 },
          { kind: 'motes', colors: [0x9cd8e0, 0x4a7c98], shape: 'bubble', count: 4 },
        ],
      },
    },
    {
      // Out of For Better or Worse alone: a dull stone until one turns it over.
      id: 'geodine',
      name: 'Geodine',
      price: 6.5,
      announce: true,
      look: {
        colors: { back: 0x4a4458, side: 0x8a4ce0, belly: 0xf0b0ff, fin: 0x5a5068 },
        blend: 0.92,
        mark: 0xffffff,
        patches: { colors: [0xf0b0ff, 0x7cf0d8], amount: 0.24, where: 'back', glows: true },
        glow: { color: 0xb07cf8, strength: 0.32 },
        eye: 0xffffff,
        sparks: [0xffffff, 0xf0b0ff, 0x7cf0d8],
        aura: [
          { kind: 'haze', colors: [0xf0d0ff, 0x9c6cf0, 0x4a3478] },
          { kind: 'motes', colors: [0xffffff, 0xf0b0ff, 0x7cf0d8], shape: 'shard', count: 7 },
        ],
      },
    },
    // ---- One small place's own each
    ...Object.values(SMALL_COATS),
    // The ten fish with a name of their own, which are no coats.
    ...FAMOUS,
  ],
};
