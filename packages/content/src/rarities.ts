import type { Rarity } from './types.ts';

/** From most to least common. Common and Uncommon fish cannot get away. */
export const RARITIES: readonly Rarity[] = [
  { id: 'common', name: 'Common', xp: 1 },
  { id: 'uncommon', name: 'Uncommon', xp: 1.5 },
  { id: 'rare', name: 'Rare', xp: 3 },
  { id: 'epic', name: 'Epic', xp: 6 },
  { id: 'legendary', name: 'Legendary', xp: 15 },
  { id: 'mythic', name: 'Mythic', xp: 40 },
];
