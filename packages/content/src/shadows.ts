import type { ShadowRules } from './farTypes.ts';
import { SKYGLASS_FLATS } from './places/skyglassFlats.ts';

/**
 * The shadows over Skyglass Flats. A page may know all of this: it is what one
 * sees. A shadow says how big a fish is and how it swims, and several fish share
 * each. How many there are is in `secret/shadows.ts`.
 */
export const SHADOWS: ShadowRules = {
  place: SKYGLASS_FLATS.sea.id,
  area: SKYGLASS_FLATS.area,
  habitat: 'skyglass',
  within: 25,
  avoid: [
    { x: -9.5, z: 19.3, radius: 3.4 },
    { x: -14.8, z: 16.4, radius: 1.8 },
    { x: 14.9, z: 13.3, radius: 3 },
    { x: 4.2, z: -17.9, radius: 3 },
    { x: 15.6, z: -12.8, radius: 1.8 },
    { x: -4.9, z: 13.8, radius: 1.8 },
    { x: -14.2, z: -14.8, radius: 1.2 },
  ],
  kinds: [
    {
      id: 'dart',
      habitat: 'dart-shadow',
      length: 1.05,
      width: 0.7,
      speed: 1.5,
      leg: { least: 2, most: 4 },
      rests: { least: 0.3, most: 1 },
      sees: 3,
      half: 75,
      spooked: 0.6,
      wary: 2.2,
      bolts: 5,
    },
    {
      id: 'leaf',
      habitat: 'leaf-shadow',
      length: 1.25,
      width: 0.62,
      speed: 0.8,
      leg: { least: 4, most: 8 },
      rests: { least: 0.5, most: 2.5 },
      sees: 3.4,
      half: 65,
      spooked: 0.85,
      wary: 2.6,
      bolts: 6,
    },
    {
      id: 'kite',
      habitat: 'kite-shadow',
      length: 1.9,
      width: 1.9,
      speed: 0.55,
      leg: { least: 6, most: 12 },
      rests: { least: 0, most: 1.5 },
      sees: 3.8,
      half: 55,
      spooked: 1.3,
      wary: 3.4,
      bolts: 8,
    },
  ],
  running: 2,
  flees: { speed: 4.5, far: 7 },
};
