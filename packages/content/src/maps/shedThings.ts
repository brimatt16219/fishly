import { LIE_DOWN_AT } from '../insides/lieDown.ts';
import { LAWN, type Row } from './rows.ts';

/** The Lie-Down in the west wood of Lanternquay (task 5.52), between the trees and the stream. */
export const SHED_THINGS: readonly Row[] = [
  ['lie-down-shed', LIE_DOWN_AT.x, LAWN, LIE_DOWN_AT.z, LIE_DOWN_AT.turn],
];

export const SHED_BLOCKING: Readonly<Record<string, number>> = { 'lie-down-shed': 1 };
