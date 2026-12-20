import type { Rarity } from './types.ts';

/** From most to least common. Common and Uncommon fish cannot get away. */
export const RARITIES: readonly Rarity[] = [
  { id: 'common', name: 'Common', canEscape: false, xp: 1 },
  { id: 'uncommon', name: 'Uncommon', canEscape: false, xp: 1.5 },
  { id: 'rare', name: 'Rare', canEscape: true, xp: 3 },
  { id: 'epic', name: 'Epic', canEscape: true, xp: 6 },
  { id: 'legendary', name: 'Legendary', canEscape: true, xp: 15 },
  { id: 'mythic', name: 'Mythic', canEscape: true, xp: 40 },
];
