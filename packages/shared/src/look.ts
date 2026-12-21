import {
  type CharacterLook,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  type LookCatalogue,
  type LookPart,
} from '@fishly/content';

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

/** The parts in which two looks differ. */
export function changedParts(from: CharacterLook, to: CharacterLook): LookPart[] {
  return [...LOOK_STYLE_PARTS, ...LOOK_COLOUR_PARTS].filter((part) => from[part] !== to[part]);
}

/**
 * Whether a wardrobe may turn one look into the other: only worn parts may
 * differ. The body is chosen once, at sign-up.
 */
export function onlyWornChanged(
  from: CharacterLook,
  to: CharacterLook,
  looks: LookCatalogue,
): boolean {
  return changedParts(from, to).every((part) => looks.worn.includes(part));
}

/** How far a player at (x, z) is from the nearest wardrobe in an area, in metres. */
export function wardrobeDistance(looks: LookCatalogue, area: string, x: number, z: number): number {
  let nearest = Number.POSITIVE_INFINITY;
  for (const wardrobe of looks.wardrobes) {
    if (wardrobe.area !== area) continue;
    nearest = Math.min(nearest, Math.hypot(wardrobe.x - x, wardrobe.z - z));
  }
  return nearest;
}
