import { diffuseColor, normalView, step } from 'three/tsl';
import * as THREE from 'three/webgpu';

/**
 * How bright a surface is for how squarely it faces a light. Each entry is
 * "facing at least this much" and the brightness that adds. A surface facing
 * away gets nothing; one facing the light head-on gets all three.
 */
const LIGHT_BANDS = [
  { facing: 0, adds: 0.42 },
  { facing: 0.25, adds: 0.3 },
  { facing: 0.5, adds: 0.28 },
] as const;

type Vec3Node = THREE.Node<'vec3'>;

/** The parts of Three.js's lighting state used here, which its types leave loose. */
interface LightTotals {
  directDiffuse: Vec3Node;
  indirectDiffuse: Vec3Node;
}
interface DirectLight {
  lightDirection: Vec3Node;
  lightColor: Vec3Node;
  reflectedLight: LightTotals;
}
interface AmbientLight {
  ambientOcclusion: THREE.Node<'float'>;
  irradiance: Vec3Node;
  reflectedLight: LightTotals;
}

/**
 * Stepped lighting. Instead of a smooth fade from light to dark, a surface is
 * in one of a few flat bands, which is what gives the hand-drawn look.
 *
 * Three.js has its own version driven by a small texture. The bands are worked
 * out here instead so that land and water share one set, written as plain
 * numbers above.
 */
class BandedLightingModel extends THREE.LightingModel {
  override direct(input: THREE.LightingModelDirectInput): void {
    const { lightDirection, lightColor, reflectedLight } = input as unknown as DirectLight;
    const facing = normalView.dot(lightDirection);
    let band: THREE.Node<'float'> = step(LIGHT_BANDS[0].facing, facing).mul(LIGHT_BANDS[0].adds);
    for (const { facing: threshold, adds } of LIGHT_BANDS.slice(1)) {
      band = band.add(step(threshold, facing).mul(adds));
    }
    reflectedLight.directDiffuse.addAssign(
      lightColor.mul(band).mul(diffuseColor.rgb.mul(1 / Math.PI)),
    );
  }

  /** Soft light from the sky and ground, which has no direction to step by. */
  override indirect(builder: THREE.NodeBuilder): void {
    const { ambientOcclusion, irradiance, reflectedLight } =
      builder.context as unknown as AmbientLight;
    reflectedLight.indirectDiffuse.addAssign(irradiance.mul(diffuseColor.rgb.mul(1 / Math.PI)));
    reflectedLight.indirectDiffuse.mulAssign(ambientOcclusion);
  }
}

/** The material every lit surface in the game uses. */
export class ToonMaterial extends THREE.MeshToonNodeMaterial {
  override setupLightingModel(): THREE.LightingModel {
    return new BandedLightingModel();
  }
}

const cache = new Map<number, ToonMaterial>();

/**
 * Gives every face its own flat surface direction, so low-poly shapes show
 * crisp facets and the edge pass can find their edges.
 */
export function faceted(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.computeVertexNormals();
  return flat;
}

/** A toon material of one colour. Materials are shared per colour. */
export function toon(color: number): ToonMaterial {
  let material = cache.get(color);
  if (!material) {
    material = new ToonMaterial({ color });
    cache.set(color, material);
  }
  return material;
}
