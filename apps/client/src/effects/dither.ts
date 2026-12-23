import { abs, Fn, floor, mod, screenCoordinate } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/*
 * See-through by pattern, not by blending. A pixel of something fading out is
 * either drawn whole or not at all, by comparing how faded it is with a 4 by 4
 * ordered pattern fixed to the screen. Edges stay crisp, nothing has to be
 * sorted, and a fade reads as a thinning scatter of pixels, as pixel art does.
 */

/**
 * The 4 by 4 ordered (Bayer) pattern at a whole pixel, as a threshold from
 * 0 to 1: a pixel with less than this much left of it is not drawn. The
 * shader below gives the same numbers; this one is for tests.
 */
export function bayer4(x: number, y: number): number {
  const level = (a: number, b: number) => (a ^ b) * 2 + b;
  const fine = level(x & 1, y & 1);
  const coarse = level((x >> 1) & 1, (y >> 1) & 1);
  return (fine * 4 + coarse + 0.5) / 16;
}

/** `bayer4` for a whole pixel. */
export const bayerAt = (pixel: THREE.Node<'vec2'>): THREE.Node<'float'> => {
  const x = mod(pixel.x, 4);
  const y = mod(pixel.y, 4);
  // XOR of two 0-or-1 values is their difference, made positive.
  const level = (a: THREE.Node<'float'>, b: THREE.Node<'float'>) => abs(a.sub(b)).mul(2).add(b);
  const fine = level(mod(x, 2), mod(y, 2));
  const coarse = level(floor(x.div(2)), floor(y.div(2)));
  return fine.mul(4).add(coarse).add(0.5).div(16);
};

/** `bayer4` for the pixel being drawn, in the picture it is drawn into. */
export const bayerThreshold = Fn(() => bayerAt(floor(screenCoordinate.xy)));
