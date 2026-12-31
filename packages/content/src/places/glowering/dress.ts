import type { Row } from '../../maps/rows.ts';

/** What stands on Glowering. */
export const LAMPS: readonly Row[] = [];
export const THINGS: readonly Row[] = [];
export const STREWN: readonly Row[] = [];
export const AFLOAT: readonly Row[] = [];
export const GLOWERING_BLOCKING: Readonly<Record<string, number>> = { 'gl-pilot': 0.8 };
