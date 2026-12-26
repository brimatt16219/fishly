import type { Row } from './maps/rows.ts';

/**
 * What tells of the last three of the eight (`quietStory.ts`): the marks on a stone of the
 * green isle in the Eye, the verse in the crypt, and the cap at the Bedside. All three are
 * given from the middle of their place or room. In a file of its own, for the maps to read.
 */
export const MARKS = { x: 9.6, y: 1.8, z: -23.4 } as const;
export const VERSE = { x: -2.4, y: 1, z: -4.5 } as const;
export const CAP = { x: -28, y: 2.05, z: -14.4 } as const;

export const EIGHT_MARKS: Row = ['eight-marks', MARKS.x, MARKS.y, MARKS.z, 10];
export const LULLABY_STONE: Row = ['lullaby-stone', VERSE.x, VERSE.y, VERSE.z, 0];
export const LAST_NIGHTCAP: Row = ['last-nightcap', CAP.x, CAP.y, CAP.z, 0];
