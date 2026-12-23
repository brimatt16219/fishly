import { type Blown, KILN } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { ToonMaterial } from '../render/toon';

/**
 * A bobber blown at the kiln of Glasswrack, put together from its shape and
 * the thing in its bubble, in its own colours. The shapes are
 * `bobber-blown-<shape>` and the hearts versions of `blown-heart`
 * (tools/models/ember_blown.py).
 */

const painted = new ToonMaterial({ vertexColors: true });
/** From a bite on the bubble is lit. It never glows, so that a portrait of it can be drawn too. */
const lit = new THREE.MeshBasicNodeMaterial({ vertexColors: true });
const colour = new THREE.Color();
/** Shapes painted before: one for each surface of each model in each colour, however many float about. */
const kept = new Map<string, THREE.BufferGeometry>();

function inColour(key: string, shape: THREE.BufferGeometry, color: number): THREE.BufferGeometry {
  const name = `${key} ${color}`;
  let own = kept.get(name);
  if (!own) {
    own = shape.clone();
    const { count } = own.getAttribute('position');
    const colors = new Float32Array(count * 3);
    colour.setHex(color);
    for (let at = 0; at < count; at++) colour.toArray(colors, at * 3);
    own.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    kept.set(name, own);
  }
  return own;
}

export const blownModel = ({ shape }: Blown): string => `bobber-blown-${shape}`;

/** One of its two looks: 0 at rest, 1 from a bite on. */
export function blownGlass(models: ModelLibrary, blown: Blown, version: number): THREE.Group {
  const name = blownModel(blown);
  const color = KILN.colors.find(({ id }) => id === blown.color) ?? KILN.colors[0];
  const shape = KILN.shapes.find(({ id }) => id === blown.shape) ?? KILN.shapes[0];
  const group = models.spawn(name, version);
  models.partsOf(name, version).forEach(({ slot, geometry }, i) => {
    const mesh = group.children[i];
    if (!(mesh instanceof THREE.Mesh) || !color) return;
    if (slot !== 'tint' && slot !== 'trim' && slot !== 'flame') return;
    const key = `${name} ${version} ${slot}`;
    mesh.geometry = inColour(key, geometry, slot === 'tint' ? color.glass : color.pale);
    mesh.material = slot === 'flame' ? lit : painted;
  });
  const heart = models.spawn(
    'blown-heart',
    Math.max(
      0,
      KILN.hearts.findIndex(({ id }) => id === blown.heart),
    ),
  );
  heart.position.set(0, shape?.bubble.y ?? 0, shape?.bubble.z ?? 0.2);
  group.add(heart);
  return group;
}
