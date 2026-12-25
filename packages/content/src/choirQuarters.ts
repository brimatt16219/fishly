import { HIGH, LOW } from './insides/choirInsides.ts';

/**
 * The five lamps that somebody has put out, one in each quarter of the Streets, in the
 * order in which *Who Put Out the Lamps* comes to them (`choirErrands.ts`). The lanes on
 * either side are dry only by turns. By the middle of the Streets.
 */
export const DARK_LAMPS = [
  { id: 'high-street', x: 0.6, z: 22.6, y: HIGH },
  { id: 'cistern', x: 9.4, z: -17.2, y: LOW },
  { id: 'bakers-row', x: 32.6, z: 5.4, y: LOW },
  { id: 'washing-end', x: -32.6, z: 5.4, y: LOW },
  { id: 'back-door', x: -41, z: -8.6, y: LOW },
] as const;
