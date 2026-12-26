import { inRoom } from './insides/index.ts';
import {
  CHAIR,
  FRAMES,
  LISTENERS,
  UNLANDED_FLOOR,
  UNLANDED_QUEST,
} from './insides/unlandedInsides.ts';
import type { Bobber, LookStyle } from './types.ts';
import type { UnlandedRules } from './unlandedTypes.ts';

/**
 * The Unlanded: an order of all who ever lost a great fish. What is lost is kept by the
 * room (`apps/server/src/room/Unlanded.ts`), can be told once in the chair, and then waits
 * in the pool of the Other Shore, for whoever lost it alone, until it is landed.
 *
 * Nobody gains by losing one. Out of the pool it weighs what it weighed, whatever was said
 * of it, wears no coat, brings nothing with it and has no luck to thank, so it is worth at
 * most what it was worth on the first line, and has cost a second one. Only the outline on
 * the wall grows.
 */
export const UNLANDED: UnlandedRules = {
  area: 'hearsay',
  pool: 'other-shore',
  quest: UNLANDED_QUEST,
  least: 'rare',
  keeps: 12,
  landed: 12,
  grows: 0.1,
  most: 3,
  back: { least: 'epic', casts: [5, 30] },
  phrases: [
    { id: 'looked', words: 'It looked at me' },
    { id: 'boat', words: 'The boat leaned' },
    { id: 'knew', words: 'It knew my name' },
    { id: 'twice', words: 'It went round twice' },
    { id: 'arms', words: 'My arms are too short' },
    { id: 'sighed', words: 'I heard it sigh' },
    { id: 'shade', words: 'It had its own shade' },
    { id: 'polite', words: 'It was polite about it' },
    { id: 'gulls', words: 'The gulls went quiet' },
  ],
  chair: { ...inRoom('the-telling', CHAIR.x, CHAIR.z), reach: 1.4 },
  frames: FRAMES.map(({ x, y, z }) => ({ ...inRoom('hall-of-measures', x, z), y })),
  listeners: LISTENERS.map(({ x, z, turn }) => ({
    ...inRoom('the-telling', x, z),
    y: UNLANDED_FLOOR,
    turn,
  })),
};

/** What the order gives, all of it for the eye: nothing in the halls is needed anywhere else. */
export const UNLANDED_BOBBERS: readonly Bobber[] = [
  {
    id: 'held-apart',
    name: 'Held Apart',
    description: 'Two small brass hands. They come a little farther apart each time you look.',
    soldIn: null,
    price: 0,
    earn: { by: 'unlanded', did: 'landed', count: 1 },
  },
];

export const UNLANDED_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    {
      id: 'hoodhat',
      name: 'Hatted hood',
      earn: { by: 'unlanded', did: 'told', count: 3 },
    },
  ],
  back: [{ id: 'orderrobe', name: 'Order robe', earn: { by: 'quest', quest: UNLANDED_QUEST } }],
};
