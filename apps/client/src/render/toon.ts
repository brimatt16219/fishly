import * as THREE from 'three/webgpu';

/**
 * Stepped lighting. Instead of a smooth fade from light to dark, a surface is
 * in one of a few flat bands, which is what gives the hand-drawn look.
 *
 * The texture is read by how directly a surface faces the light:
 * left edge = facing away, right edge = facing it squarely.
 */
function createLightBands(): THREE.DataTexture {
  const bands = [0, 0, 0, 0, 0.42, 0.72, 1, 1];
  const data = new Uint8Array(bands.map((band) => Math.round(band * 255)));
  const texture = new THREE.DataTexture(data, bands.length, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

const lightBands = createLightBands();
const cache = new Map<number, THREE.MeshToonNodeMaterial>();

/** A toon material of one colour. Materials are shared per colour. */
/**
 * Gives every face its own flat surface direction, so low-poly shapes show
 * crisp facets and the edge pass can find their edges.
 */
export function faceted(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.computeVertexNormals();
  return flat;
}

export function toon(color: number): THREE.MeshToonNodeMaterial {
  let material = cache.get(color);
  if (!material) {
    material = new THREE.MeshToonNodeMaterial({ color, gradientMap: lightBands });
    cache.set(color, material);
  }
  return material;
}
