import { pick } from '../util/random';

/**
 * What a character looks like. Every character has the same joints, so any
 * mix of these parts moves the same way.
 */
export interface CharacterLook {
  build: 'slim' | 'sturdy';
  skin: number;
  hairStyle: 'none' | 'short' | 'long' | 'bun';
  hair: number;
  hat: 'none' | 'straw' | 'cap';
  hatColor: number;
  top: number;
  bottom: number;
  shoes: number;
  back: 'none' | 'pack' | 'basket';
  backColor: number;
}

export const DEFAULT_LOOK: CharacterLook = {
  build: 'sturdy',
  skin: 0xf0c8a0,
  hairStyle: 'short',
  hair: 0x5a3a26,
  hat: 'straw',
  hatColor: 0xe2c878,
  top: 0x3f6fb5,
  bottom: 0x4a4038,
  shoes: 0x3a2c24,
  back: 'basket',
  backColor: 0xb98a4e,
};

const SKIN = [0xf6d6b8, 0xf0c8a0, 0xd9a878, 0xb07a50, 0x8a5a3a, 0x5e3c28] as const;
const HAIR = [0x2a2018, 0x5a3a26, 0x8a5a2e, 0xc89a48, 0xb8482e, 0xd8d4cc, 0x4a6aa0] as const;
const CLOTH = [
  0x3f6fb5, 0xb5483a, 0x4f8f45, 0xd8a838, 0x7a4f9a, 0x2f8f8a, 0xe6d8b8, 0x4a4038, 0xc86a8a,
] as const;
const DARK_CLOTH = [0x4a4038, 0x2f3a52, 0x5e4230, 0x3a4a3a, 0x6a3a3a] as const;
const STRAW = [0xe2c878, 0xc8a85a, 0xb98a4e] as const;

/** A random look from the starting wardrobe. */
export function randomLook(random: () => number): CharacterLook {
  const hat = pick(random, ['none', 'none', 'straw', 'cap'] as const);
  return {
    build: pick(random, ['slim', 'sturdy'] as const),
    skin: pick(random, SKIN),
    hairStyle: pick(random, ['none', 'short', 'short', 'long', 'bun'] as const),
    hair: pick(random, HAIR),
    hat,
    hatColor: hat === 'straw' ? pick(random, STRAW) : pick(random, CLOTH),
    top: pick(random, CLOTH),
    bottom: pick(random, DARK_CLOTH),
    shoes: pick(random, DARK_CLOTH),
    back: pick(random, ['none', 'pack', 'basket'] as const),
    backColor: pick(random, [...STRAW, ...DARK_CLOTH]),
  };
}
