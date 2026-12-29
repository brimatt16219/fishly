import type { Wardrobe } from '@fishly/content';
import {
  type CharacterLook,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  type LookCatalogue,
  type LookPart,
  type LookStylePart,
} from '@fishly/content';
import type { BookRecord } from './book.ts';
import { type Deeds, type EarnRules, isEarned } from './loadout.ts';

export type { CharacterLook };

const PARTS = LOOK_STYLE_PARTS.length + LOOK_COLOUR_PARTS.length;

/**
 * Reads a look sent by a browser, or gives nothing if it is not exactly a
 * look from the catalogue: every part named, nothing extra, each style one
 * the catalogue lists and each colour one of its part's swatches.
 */
export function readLook(value: unknown, looks: LookCatalogue): CharacterLook | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const look = value as Record<string, unknown>;
  if (Object.keys(look).length !== PARTS) return undefined;
  for (const part of LOOK_STYLE_PARTS) {
    if (!looks.styles[part].some((style) => style.id === look[part])) return undefined;
  }
  for (const part of LOOK_COLOUR_PARTS) {
    const colour = look[part];
    if (typeof colour !== 'number' || !looks.swatches[part].includes(colour)) return undefined;
  }
  return look as CharacterLook;
}

/**
 * Reads a look kept in the database. One saved before some part existed is
 * given the starting look's for it, so that nobody has to begin again.
 */
export function savedLook(value: unknown, looks: LookCatalogue): CharacterLook | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  if (Object.keys(value).length === 0) return undefined;
  return readLook({ ...looks.starting, ...value }, looks);
}

/** The parts of a look in a style that has to be earned, and has not been. */
export function unearnedParts(
  look: CharacterLook,
  looks: LookCatalogue,
  rules: EarnRules,
  book: Iterable<BookRecord>,
  deeds: Deeds = {},
): LookStylePart[] {
  const records = [...book];
  return LOOK_STYLE_PARTS.filter((part) => {
    const earn = looks.styles[part].find((style) => style.id === look[part])?.earn;
    return earn !== undefined && !isEarned(earn, rules, records, deeds);
  });
}

/** The parts in which two looks differ. */
export function changedParts(from: CharacterLook, to: CharacterLook): LookPart[] {
  return [...LOOK_STYLE_PARTS, ...LOOK_COLOUR_PARTS].filter((part) => from[part] !== to[part]);
}

/**
 * Whether a wardrobe may turn one look into the other: only worn parts may
 * differ. The body is chosen at sign-up.
 */
export function onlyWornChanged(
  from: CharacterLook,
  to: CharacterLook,
  looks: LookCatalogue,
): boolean {
  return changedParts(from, to).every((part) => looks.worn.includes(part));
}

/** The wardrobe nearest to (x, z). */
export const wardrobeBy = (looks: LookCatalogue, x: number, z: number): Wardrobe | undefined =>
  [...looks.wardrobes].sort(
    (a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z),
  )[0];

/** How far a player at (x, z) is from the nearest wardrobe in an area, in metres: with `of`, from that person's. */
export function wardrobeDistance(
  looks: LookCatalogue,
  area: string,
  x: number,
  z: number,
  of?: string,
): number {
  let nearest = Number.POSITIVE_INFINITY;
  for (const wardrobe of looks.wardrobes) {
    if (wardrobe.area !== area || (of !== undefined && wardrobe.of !== of)) continue;
    nearest = Math.min(nearest, Math.hypot(wardrobe.x - x, wardrobe.z - z));
  }
  return nearest;
}
