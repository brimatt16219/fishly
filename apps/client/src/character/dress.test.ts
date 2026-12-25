import { LOOKS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import type { Piece, Slot } from '../models/ModelLibrary';
import { dress, matters, type WornLibrary } from './dress';
import type { CharacterLook } from './look';

/** A library where each named model is one box with these surfaces, painted white in Blender. */
function library(models: Record<string, readonly Slot[]>): WornLibrary {
  const pieces = new Map<string, Piece[]>();
  for (const [name, slots] of Object.entries(models)) {
    pieces.set(
      name,
      slots.map((slot) => {
        const geometry = new THREE.BoxGeometry(0.6, 0.6, 0.34);
        const corners = geometry.getAttribute('position').count;
        geometry.setAttribute(
          'color',
          new THREE.BufferAttribute(new Float32Array(corners * 3).fill(1), 3),
        );
        return { slot, geometry };
      }),
    );
  }
  return { has: (name) => pieces.has(name), partsOf: (name) => pieces.get(name) ?? [] };
}

const BOX_CORNERS = 24;
const WORN = library({
  'topStyle-shirt-torso': ['tint', 'solid'],
  'topStyle-tee-torso': ['tint'],
  'topStyle-dress-torso': ['tint'],
  'topStyle-dress-hips': ['tint', 'trim'],
  'bottomStyle-skirt-waist': ['trim'],
  'bottomStyle-skirt-hips': ['tint'],
  'shoeStyle-shoes-shin': ['tint'],
  'shoeStyle-barefoot-shin': ['skin'],
  'hairStyle-short': ['hair', 'crown'],
  'hat-cap': ['tint'],
  'hat-flowers': ['tint', 'trim'],
  'hat-kettle': ['tint'],
  'costume-haystack-torso': ['tint'],
  'costume-haystack-hips': ['tint'],
});
const PLAIN: CharacterLook = {
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  bottomStyle: 'skirt',
};

/** How many boxes went into a limb. The head's own box has no shared corners: 36. */
function boxes(look: CharacterLook, limb: 'torso' | 'hips' | 'head'): number {
  const shape = dress(look, WORN).get(limb);
  const corners = shape?.getAttribute('position').count ?? 0;
  return (corners - (limb === 'head' ? 36 : 0)) / BOX_CORNERS;
}

function colours(look: CharacterLook, limb: 'torso' | 'shin'): Set<string> {
  const paint = dress(look, WORN).get(limb)?.getAttribute('color');
  if (!paint) throw new Error(`Nothing on the ${limb}`);
  const seen = new Set<string>();
  for (let i = 0; i < paint.count; i++) {
    seen.add(new THREE.Color(paint.getX(i), paint.getY(i), paint.getZ(i)).getHexString());
  }
  return seen;
}

describe('a dressed character', () => {
  it('is one shape for each limb, in the chosen colours', () => {
    const look = { ...PLAIN, top: 0xb5483a, bottomTrim: 0x3f6fb5 };
    expect(colours(look, 'torso')).toEqual(new Set(['b5483a', 'ffffff', '3f6fb5']));
    expect(colours({ ...PLAIN, shoeStyle: 'barefoot', skin: 0x5e3c28 }, 'shin')).toEqual(
      new Set(['5e3c28']),
    );
  });

  it('leaves off the belt under a top that hangs outside', () => {
    expect(boxes(PLAIN, 'torso')).toBe(3);
    expect(boxes({ ...PLAIN, topStyle: 'tee' }, 'torso')).toBe(1);
  });

  it('wears a dress in place of a skirt', () => {
    expect(boxes(PLAIN, 'hips')).toBe(1);
    // The dress's own two surfaces, and not the skirt's one.
    expect(boxes({ ...PLAIN, topStyle: 'dress' }, 'hips')).toBe(2);
  });

  it('hides the top of the hair under a hat, unless the hat sits in it', () => {
    expect(boxes(PLAIN, 'head')).toBe(2);
    expect(boxes({ ...PLAIN, hat: 'cap' }, 'head')).toBe(2);
    expect(boxes({ ...PLAIN, hat: 'flowers' }, 'head')).toBe(4);
  });

  it('puts a mask over the whole head, hair and all', () => {
    expect(boxes({ ...PLAIN, hat: 'kettle' }, 'head')).toBe(1);
  });

  it('wears a costume in place of clothes', () => {
    const look = { ...PLAIN, costume: 'haystack' };
    expect(boxes(look, 'torso')).toBe(1);
    expect(boxes(look, 'hips')).toBe(1);
  });

  it('is stretched to its build', () => {
    const wide = (build: string): number => {
      const shape = dress({ ...PLAIN, build }, WORN).get('torso');
      shape?.computeBoundingBox();
      return (shape?.boundingBox?.max.x ?? 0) * 2;
    };
    expect(wide('sturdy')).toBeCloseTo(0.6);
    expect(wide('slim')).toBeCloseTo(0.5);
    expect(wide('broad')).toBeCloseTo(0.72);
  });
});

describe('the colours the creator offers', () => {
  it('are those that something worn would take', () => {
    expect(matters('hatTrim', PLAIN, WORN)).toBe(false);
    expect(matters('hatTrim', { ...PLAIN, hat: 'cap' }, WORN)).toBe(false);
    expect(matters('hatTrim', { ...PLAIN, hat: 'flowers' }, WORN)).toBe(true);
    expect(matters('shoes', PLAIN, WORN)).toBe(true);
    expect(matters('shoes', { ...PLAIN, shoeStyle: 'barefoot' }, WORN)).toBe(false);
    expect(matters('bottomTrim', PLAIN, WORN)).toBe(true);
    expect(matters('skin', PLAIN, WORN)).toBe(true);
  });
});
