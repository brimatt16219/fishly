import type { Row } from '../../maps/rows.ts';
import { MOTHWICK_WOOD } from '../mothwickWood.ts';
import { OVERNIGHT_WOOD } from '../overnightWood.ts';
import { TOADSTOOLS } from '../toadstools.ts';
import { WINDFALL_ORCHARD } from '../windfallOrchard.ts';
import { placed } from './at.ts';

/**
 * The four places that Owlight grew out of, as they always were, each round its own middle and
 * put here: the orchard, the wood that everybody grows, the birches with lamps in them, and the
 * bog whose caps sink. Their files are beside this folder.
 */
export const OLD_LAMPS: readonly Row[] = [
  ...placed('orchard', WINDFALL_ORCHARD.lamps),
  ...placed('mothwick', MOTHWICK_WOOD.lamps),
  ...placed('toads', TOADSTOOLS.lamps),
];
export const OLD_THINGS: readonly Row[] = [
  ...placed('orchard', WINDFALL_ORCHARD.things),
  ...placed('wood', OVERNIGHT_WOOD.things),
  ...placed('mothwick', MOTHWICK_WOOD.things),
  ...placed('toads', TOADSTOOLS.things),
];
export const OLD_BLOCKING: Readonly<Record<string, number>> = {
  ...WINDFALL_ORCHARD.blocking,
  ...OVERNIGHT_WOOD.blocking,
  ...MOTHWICK_WOOD.blocking,
  ...TOADSTOOLS.blocking,
};
