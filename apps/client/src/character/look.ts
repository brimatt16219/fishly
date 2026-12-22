import {
  type CharacterLook,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  LOOKS,
  type LookCatalogue,
  type LookStylePart,
} from '@fishly/content';
import { pick } from '../util/random';

export type { CharacterLook };

/** The look shown before a player has chosen one. */
export const DEFAULT_LOOK: CharacterLook = LOOKS.starting;

/** Parts that most people in a random look go without, as someone wearing everything looks like nobody. */
const SELDOM: readonly LookStylePart[] = ['beard', 'glasses', 'ears', 'neck', 'hands'];

/** A random look from the catalogue, in nothing that has to be earned. */
export function randomLook(random: () => number, looks: LookCatalogue = LOOKS): CharacterLook {
  const look = { ...looks.starting };
  for (const part of LOOK_STYLE_PARTS) {
    const free = looks.styles[part].filter((style) => !style.earn);
    look[part] = pick(random, free).id;
    if (SELDOM.includes(part) && random() < 0.7) look[part] = 'none';
  }
  for (const part of LOOK_COLOUR_PARTS) look[part] = pick(random, looks.swatches[part]);
  return look;
}
