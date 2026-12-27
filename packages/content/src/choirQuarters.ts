import { HIGH, LOW } from './insides/choirInsides.ts';

/**
 * The five lamps that somebody has put out, one in each quarter of the Streets, in the
 * order in which *Who Put Out the Lamps* comes to them (`choirErrands.ts`). The lanes on
 * either side are dry only by turns. By the middle of the Streets,
 * with where each is, as one would say it.
 */
export const DARK_LAMPS = [
  { id: 'high-street', x: 0.6, z: 22.6, y: HIGH, where: 'in the high street' },
  { id: 'cistern', x: 9.4, z: -17.2, y: LOW, where: 'by the cistern' },
  { id: 'bakers-row', x: 32.6, z: 5.4, y: LOW, where: "in Bakers' Row" },
  { id: 'washing-end', x: -32.6, z: 5.4, y: LOW, where: 'at the Washing End' },
  { id: 'back-door', x: -41, z: -8.6, y: LOW, where: 'by the back door of the Foundry' },
] as const;
