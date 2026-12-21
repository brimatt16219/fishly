import {
  type CharacterLook,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  LOOKS,
  type LookCatalogue,
} from '@fishly/content';
import { pick } from '../util/random';

export type { CharacterLook };

/** The look shown before a player has chosen one. */
export const DEFAULT_LOOK: CharacterLook = LOOKS.starting;

/** A random look from the catalogue: every style and swatch is equally likely. */
export function randomLook(random: () => number, looks: LookCatalogue = LOOKS): CharacterLook {
  const look = { ...looks.starting };
  for (const part of LOOK_STYLE_PARTS) look[part] = pick(random, looks.styles[part]).id;
  for (const part of LOOK_COLOUR_PARTS) look[part] = pick(random, looks.swatches[part]);
  return look;
}
