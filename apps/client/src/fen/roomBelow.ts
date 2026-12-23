import { ROOM_BELOW } from '@fishly/content';
import type { PlaceLook } from './look';

/** Whether a spot is in the Room Below, where no sky is seen and no weather comes. */
export const isBelow = (x: number, z: number): boolean =>
  Math.hypot(x - ROOM_BELOW.x, z - ROOM_BELOW.z) < ROOM_BELOW.radius;

/** The hour its light is made from, whatever the clock says: deep night. */
export const HOUR_BELOW = 1;

/** Its look at every hour: ten warm lamps, a little cold light on the stairs, and nothing beyond. */
export const LOOK_BELOW: PlaceLook = {
  light: 0.5,
  ambient: 0.8,
  saturation: 1.05,
  tint: [1, 0.99, 1.02],
  sun: [0.5, 0.62, 0.85],
  sunShare: 0.8,
  sky: [0.2, 0.26, 0.42],
  skyShare: 0.7,
  shafts: 0,
  mist: 0,
  mistTop: 1.5,
  mistColor: [0.2, 0.24, 0.36],
  glow: [0.14, 0.24, 0.34],
  glowShare: 0.9,
  lanterns: 1,
  houses: 0,
  bell: 0,
};
