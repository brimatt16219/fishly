import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from './palette';

/**
 * The gilding of a rod whose three small jobs are done: every colour of it gives way to the gold
 * that is as light. So it keeps its shape and its shading, costs what it cost, and no rod needs
 * a second model.
 */
const LEAF: readonly Paint[] = [
  'crownGoldDark',
  'crownGold',
  'crownGoldPale',
  'crownGoldLight',
  'choirGoldPale',
  'oddGold',
];
/** From how light a colour each of them is used, but for the first, on a scale from 0 to 1. */
const FROM = [0.12, 0.28, 0.45, 0.65, 0.85];

/** How light a colour looks, by its parts as a screen has them. */
export function lightness(red: number, green: number, blue: number): number {
  const { r, g, b } = new THREE.Color(red, green, blue).convertLinearToSRGB();
  return 0.3 * r + 0.59 * g + 0.11 * b;
}

/** Worked out once for each shape, and gone with it. */
const known = new WeakMap<THREE.BufferGeometry, THREE.BufferAttribute>();

/** The colours of a shape's corners in gold leaf. The shape itself stays as it is. */
export function gilt(geometry: THREE.BufferGeometry): THREE.BufferAttribute {
  const before = known.get(geometry);
  if (before) return before;
  const leaf = LEAF.map((paint) => new THREE.Color(PALETTE[paint]));
  const source = geometry.getAttribute('color');
  const out = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    const light = lightness(source.getX(i), source.getY(i), source.getZ(i));
    leaf[FROM.filter((from) => light >= from).length]?.toArray(out, i * 3);
  }
  const attribute = new THREE.BufferAttribute(out, 3);
  known.set(geometry, attribute);
  return attribute;
}

/** What shines of itself keeps its colour: it is what the rod is known by at night. */
const SHINING: ReadonlySet<string> = new Set(['glow', 'lamp', 'flame']);

/** Gilds a model just spawned. Its shapes are shared with others of its kind, so it gets its own. */
export function gild(model: THREE.Object3D): void {
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || SHINING.has(child.name)) return;
    const own: THREE.BufferGeometry = child.geometry;
    const shared = new THREE.BufferGeometry();
    shared.setIndex(own.index);
    for (const [name, attribute] of Object.entries(own.attributes)) {
      shared.setAttribute(name, attribute);
    }
    shared.setAttribute('color', gilt(own));
    child.geometry = shared;
  });
}
