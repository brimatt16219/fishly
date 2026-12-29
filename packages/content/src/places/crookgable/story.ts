import type { PlacePart } from '../types.ts';
import { LEVEL, SPOTS } from './at.ts';
import { clearOf, housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, type Row, rowsIn, terracesOf } from './shape.ts';

/**
 * The Tall Story, the landmark: nine houses, each built on the roof of the last by somebody who
 * had been told that there was no room. In the top window a red lamp burns. Nobody lights it,
 * the top house has no door, and that is all that will ever be said about it.
 */
const { crown: Y } = LEVEL;
const { lit, dark, chimneys } = rowsIn('story');
/** Its foot on the ground, and the lamp, over the sea. */
export const TOWER = { ...SPOTS.story, half: { x: 7.4, z: 6 }, lamp: 38 } as const;

const LAMPS: readonly Row[] = [
  ...lit,
  ['gable-tall-story', TOWER.x, Y, TOWER.z, 0],
  ['gable-lamp', -14.6, Y, -58.4, 0, 1],
  ['gable-lamp', 8.4, Y, -58.4, 0, 1],
];
const THINGS: readonly Row[] = [
  ...dark,
  ...housesIn('story'),
  ...clearOf(chimneys, 'story'),
  ['bench', -11, Y, -60, 20],
  ['bench', 4.6, Y, -60, -20],
  ['gable-washing', 12.4, Y, -59.4, 0],
];

export const STORY: PlacePart = {
  id: 'story',
  box: boxOf('story'),
  shore: [['isle-crookgable-story', 0, 0, 0]],
  lamps: LAMPS,
  things: THINGS,
  land: landOf('story'),
  walls: edgesIn('story'),
  waters: [],
  terraces: terracesOf('story'),
  givesWay: true,
  blocking: { 'gable-house': 0.96, 'gable-slim': 0.96, 'gable-tall-story': 1 },
};
