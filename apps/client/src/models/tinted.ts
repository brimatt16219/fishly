import * as THREE from 'three/webgpu';

const colour = new THREE.Color();

/** The same colour for every corner of a shape. */
export function oneColour(corners: number, hex: number): THREE.BufferAttribute {
  colour.setHex(hex);
  const out = new Float32Array(corners * 3);
  for (let i = 0; i < corners; i++) colour.toArray(out, i * 3);
  return new THREE.BufferAttribute(out, 3);
}

/**
 * Gives the `tint` and `trim` surfaces of a spawned model a colour of its own.
 * Gives the shapes made for it, which are thrown away with it; all but their
 * colours is still the model's.
 */
export function paintTint(
  model: THREE.Object3D,
  colours: { tint?: number; trim?: number },
): THREE.BufferGeometry[] {
  const made: THREE.BufferGeometry[] = [];
  model.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const hex = part.name === 'tint' || part.name === 'trim' ? colours[part.name] : undefined;
    if (hex === undefined) return;
    const shared: THREE.BufferGeometry = part.geometry;
    const own = new THREE.BufferGeometry();
    own.setIndex(shared.index);
    for (const [name, attribute] of Object.entries(shared.attributes)) {
      own.setAttribute(name, attribute);
    }
    own.setAttribute('color', oneColour(shared.getAttribute('position').count, hex));
    part.geometry = own;
    made.push(own);
  });
  return made;
}
