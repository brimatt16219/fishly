/**
 * What a character looks like, as players show it to each other. Every
 * character has the same joints, so any mix of these parts moves the same way.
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

/** The look of a player who has not chosen one. */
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

const BUILDS = ['slim', 'sturdy'] as const;
const HAIR_STYLES = ['none', 'short', 'long', 'bun'] as const;
const HATS = ['none', 'straw', 'cap'] as const;
const BACKS = ['none', 'pack', 'basket'] as const;
const COLOURS = ['skin', 'hair', 'hatColor', 'top', 'bottom', 'shoes', 'backColor'] as const;
const PARTS = 11;

/**
 * Reads a look sent by another player, or gives nothing if it is not exactly
 * a look: every part named, nothing extra, colours as whole numbers.
 *
 * Until the character creator (task 1.9) any colour is allowed. Looks are
 * only ever drawn, so a strange one does no harm.
 */
export function readLook(value: unknown): CharacterLook | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const look = value as Record<string, unknown>;
  if (Object.keys(look).length !== PARTS) return undefined;
  const oneOf = <T extends string>(choices: readonly T[], part: unknown): part is T =>
    typeof part === 'string' && (choices as readonly string[]).includes(part);
  if (
    !oneOf(BUILDS, look.build) ||
    !oneOf(HAIR_STYLES, look.hairStyle) ||
    !oneOf(HATS, look.hat) ||
    !oneOf(BACKS, look.back)
  ) {
    return undefined;
  }
  for (const part of COLOURS) {
    const colour = look[part];
    if (!Number.isInteger(colour) || (colour as number) < 0 || (colour as number) > 0xffffff) {
      return undefined;
    }
  }
  return look as unknown as CharacterLook;
}
