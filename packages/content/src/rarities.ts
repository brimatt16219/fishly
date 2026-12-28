import type { FishSpecies, Rarity, RarityId } from './types.ts';

/**
 * From most to least common. Common and Uncommon fish cannot get away.
 *
 * The four past Mythic are wonders: each has an aura of its own whatever variant it is,
 * and nobody needs one for anything.
 */
export const RARITIES: readonly Rarity[] = [
  { id: 'common', name: 'Common', xp: 1 },
  { id: 'uncommon', name: 'Uncommon', xp: 1.5 },
  { id: 'rare', name: 'Rare', xp: 3 },
  { id: 'epic', name: 'Epic', xp: 6 },
  { id: 'legendary', name: 'Legendary', xp: 15 },
  { id: 'mythic', name: 'Mythic', xp: 40 },
  {
    id: 'exotic',
    name: 'Exotic',
    xp: 60,
    wonder: {
      // As black as it comes, with a cold rim that shows on a night sea.
      aura: [
        { kind: 'shade', colors: [0x050409, 0x140d20, 0x3fe6cf] },
        { kind: 'smoke', colors: [0x08060e, 0x181026, 0x2c1c46], count: 4 },
        { kind: 'motes', colors: [0xbafff2, 0x3fe6cf, 0x1c7d78], count: 4 },
      ],
      power: 2,
      sparks: [0x3fe6cf, 0x7a4fd0, 0x2c1c46],
      held: 8,
      alone: 2,
    },
  },
  {
    id: 'prismatic',
    name: 'Prismatic',
    xp: 80,
    wonder: {
      aura: [
        {
          kind: 'spectrum',
          colors: [0xff6b6b, 0xffa94d, 0xffe066, 0x69db7c, 0x4dc9f6, 0x748ffc, 0xda77f2],
        },
        { kind: 'orbit', colors: [0xffffff, 0xffe066, 0x4dc9f6], shape: 'plus', count: 5 },
        { kind: 'glints', colors: [0xffffff, 0xffd6f5, 0xd6f4ff], count: 5 },
      ],
      power: 3,
      sparks: [0xff6b6b, 0xffe066, 0x4dc9f6],
      held: 9,
      alone: 2.2,
    },
  },
  {
    id: 'secret',
    name: 'Secret',
    xp: 100,
    wonder: {
      // Half here: moonlight, signs that nobody can read, and what it was a moment ago.
      aura: [
        { kind: 'haze', colors: [0xb8c8f4, 0x7e94da, 0x465a9e] },
        { kind: 'echo', colors: [0xdfe8ff, 0x9fb4ea, 0x6a80c4] },
        { kind: 'orbit', colors: [0xffffff, 0x9fb4ea, 0x5468a8], shape: 'rune', count: 5 },
      ],
      power: 3,
      sparks: [0xffffff, 0xc4d2f6, 0x6a80c4],
      held: 10,
      alone: 2.6,
      banner: true,
    },
  },
  {
    id: 'divine',
    name: 'Divine',
    xp: 150,
    wonder: {
      aura: [
        { kind: 'rays', colors: [0xffffff, 0xfff0a0, 0xffc23d], count: 12 },
        { kind: 'haze', colors: [0xfff3b0, 0xffd257, 0xf58a5a] },
        { kind: 'curtain', colors: [0xfffbe0, 0xffd84a, 0xff9fb0, 0xc78af0] },
        { kind: 'orbit', colors: [0xffffff, 0xffe97a, 0xffb347], shape: 'star', count: 4 },
      ],
      power: 3,
      sparks: [0xfff0a0, 0xffc23d, 0xff9fb0],
      held: 12,
      alone: 3,
      banner: true,
    },
  },
];

const WONDERS: ReadonlySet<string> = new Set(
  RARITIES.flatMap(({ id, wonder }) => (wonder ? [id] : [])),
);

/** Whether a fish of this rarity is one of the few that nobody needs (`Rarity.wonder`). */
export const isWonder = (rarity: RarityId): boolean => WONDERS.has(rarity);

/** The fish that make up an area's page: all of them but its wonders, which stand beside it. */
export const pageOf = (fish: readonly FishSpecies[], area: string): FishSpecies[] =>
  fish.filter((species) => species.area === area && !isWonder(species.rarity) && !species.later);
