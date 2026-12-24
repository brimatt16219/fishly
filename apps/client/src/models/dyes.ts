import type { Dye } from '@fishly/content';
import * as THREE from 'three/webgpu';
import data from './dyes.json';
import { PALETTE, type Paint } from './palette';

/**
 * One model in many colourings. A model of the kits is in its file once, and a
 * dye says which palette colours stand for which others: the three colours all
 * clutter is painted in, a quarry's stone, the greens of a jungle at night. They
 * are exchanged as copies are joined together, so what is drawn costs the same
 * as if there were no dyes, and nothing more is fetched. The names are game data
 * (`packages/content/src/maps/dyes.ts`), and the Blender scripts read the same
 * file to show them.
 */
export const DYE_COLOURS = data as Record<Dye, Partial<Record<Paint, Paint>>>;

/** How far a colour may be from the palette's, as a file rounds it. */
const NEAR = 0.003;

const triple = (paint: Paint): [number, number, number] => {
  const { r, g, b } = new THREE.Color(PALETTE[paint]);
  return [r, g, b];
};

/** For each dye, which colours it exchanges, from and to, worked out once. */
const swaps = new Map<Dye, { from: readonly number[]; to: readonly number[] }[]>();
function swapsOf(dye: Dye): { from: readonly number[]; to: readonly number[] }[] {
  let list = swaps.get(dye);
  if (!list) {
    list = Object.entries(DYE_COLOURS[dye]).map(([from, to]) => ({
      from: triple(from as Paint),
      to: triple(to),
    }));
    swaps.set(dye, list);
  }
  return list;
}

/** The colours of shapes that have been dyed before. A shape that is let go takes its own along. */
const known = new WeakMap<THREE.BufferGeometry, Map<Dye, THREE.BufferAttribute>>();

/** The colours of a shape's corners after a dye. The shape itself stays as it is. */
export function dyed(geometry: THREE.BufferGeometry, dye: Dye): THREE.BufferAttribute {
  const before = known.get(geometry) ?? new Map<Dye, THREE.BufferAttribute>();
  known.set(geometry, before);
  const done = before.get(dye);
  if (done) return done;
  const source = geometry.getAttribute('color');
  const list = swapsOf(dye);
  const out = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    const own = [source.getX(i), source.getY(i), source.getZ(i)];
    const swap = list.find(({ from }) =>
      from.every((value, k) => Math.abs(value - (own[k] ?? 0)) < NEAR),
    );
    out.set(swap?.to ?? own, i * 3);
  }
  const attribute = new THREE.BufferAttribute(out, 3);
  before.set(dye, attribute);
  return attribute;
}
