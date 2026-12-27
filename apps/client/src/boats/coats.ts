import { VARIANTS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';

/**
 * A sail in the colours of a fish (task 5.50). The cloth of every sail is painted in a few
 * colours of the palette; those are exchanged for the ones of a coat, and the spars, the
 * ropes and the hull stay as they are. The most of a sail takes the colour of the fish's
 * side, and its panels and stripes that of the back.
 */
const CLOTHS: Partial<Record<Paint, 'side' | 'back' | 'belly'>> = {
  canvas: 'side',
  moonWhite: 'side',
  canvasRed: 'back',
  canvasBlue: 'back',
};
const NEAR = 0.003;

const triple = (color: THREE.ColorRepresentation): [number, number, number] => {
  const { r, g, b } = new THREE.Color(color);
  return [r, g, b];
};
const FROM = Object.entries(CLOTHS).map(([paint, part]) => ({
  from: triple(PALETTE[paint as Paint]),
  part,
}));

const known = new WeakMap<THREE.BufferGeometry, Map<string, THREE.BufferGeometry>>();

function inCoat(geometry: THREE.BufferGeometry, coatId: string): THREE.BufferGeometry {
  const colors = VARIANTS.coats.find(({ id }) => id === coatId)?.look.colors;
  const source = geometry.getAttribute('color');
  if (!colors || !source) return geometry;
  const before = known.get(geometry) ?? new Map<string, THREE.BufferGeometry>();
  known.set(geometry, before);
  const done = before.get(coatId);
  if (done) return done;
  const to = {
    side: triple(colors.side),
    back: triple(colors.back),
    belly: triple(colors.belly),
  };
  const out = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    const own = [source.getX(i), source.getY(i), source.getZ(i)];
    const swap = FROM.find(({ from }) =>
      from.every((value, k) => Math.abs(value - (own[k] ?? 0)) < NEAR),
    );
    out.set(swap ? to[swap.part] : own, i * 3);
  }
  const made = geometry.clone();
  made.setAttribute('color', new THREE.BufferAttribute(out, 3));
  before.set(coatId, made);
  return made;
}

/** The geometry a mesh came with, before any coat. */
const plain = new WeakMap<THREE.Mesh, THREE.BufferGeometry>();

/** Puts the cloth of an object into a coat, or back into its own colours with none. */
export function wearCoat(object: THREE.Object3D, coatId: string): void {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const mesh = child as THREE.Mesh;
    const own = plain.get(mesh) ?? mesh.geometry;
    plain.set(mesh, own);
    mesh.geometry = coatId ? inCoat(own, coatId) : own;
  });
}

/** What a boat without a sail flies in its stead. */
export function coatPennant(models: ModelLibrary, coatId: string): THREE.Object3D {
  const pennant = models.spawn('coat-pennant');
  wearCoat(pennant, coatId);
  return pennant;
}
