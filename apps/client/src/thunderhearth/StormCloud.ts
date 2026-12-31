import { attribute, uniform, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { faceted, ToonMaterial } from '../render/toon';

type FloatNode = THREE.Node<'float'>;

/** One layer of it: how high it hangs, how far it goes, how many billows, how large, and what it is painted. */
interface Layer {
  y: number;
  wide: number;
  count: number;
  size: number;
  paints: readonly [Paint, Paint, Paint];
  /** How much of the light within it shows, 0 to 1. */
  lit: number;
}
const LAYERS: readonly Layer[] = [
  // The belly, which the crater lights from below, and a stroke from within.
  {
    y: 0,
    wide: 34,
    count: 22,
    size: 9.5,
    paints: ['stormSlateDeep', 'flintStone', 'wineFadedDark'],
    lit: 1,
  },
  {
    y: 6,
    wide: 46,
    count: 34,
    size: 11,
    paints: ['slateViolet', 'stormSlateDeep', 'finViolet'],
    lit: 0.7,
  },
  {
    y: 13.5,
    wide: 34,
    count: 20,
    size: 10,
    paints: ['snowViolet', 'slateViolet', 'finViolet'],
    lit: 0.4,
  },
  {
    y: 20,
    wide: 17,
    count: 8,
    size: 8.5,
    paints: ['cloudBlue', 'snowViolet', 'snowViolet'],
    lit: 0.25,
  },
];
/** The golden angle, in radians, which puts the billows of a layer evenly without a pattern. */
const APART = 2.4;

/** The storm over Old Flint: billows in four layers, as one mesh, that a stroke lights from within. */
export class StormCloud {
  readonly mesh: THREE.Mesh;
  /** How bright it is within, 0 to 1. */
  private readonly within = uniform(0);

  constructor() {
    const material = new ToonMaterial({ vertexColors: true, fog: false });
    const blush = new THREE.Color(PALETTE.paneViolet);
    const share = attribute('lit', 'float') as unknown as FloatNode;
    material.emissiveNode = uniform(blush)
      .mul(share.mul(this.within))
      .add(vertexColor().rgb.mul(0.16));
    this.mesh = new THREE.Mesh(cloudShape(), material);
    this.mesh.name = 'storm cloud';
  }

  light(share: number): void {
    this.within.value = share;
  }
}

/** Every billow of every layer, and on every corner its paint and how much light comes through there. */
function cloudShape(): THREE.BufferGeometry {
  const ball = faceted(new THREE.IcosahedronGeometry(1, 1)).getAttribute('position');
  const positions: number[] = [];
  const colors: number[] = [];
  const lit: number[] = [];
  const paint = new THREE.Color();
  LAYERS.forEach((layer, l) => {
    for (let i = 0; i < layer.count; i++) {
      const out = layer.wide * Math.sqrt((i + 0.3) / layer.count);
      const turn = i * APART + l;
      const size = layer.size * (1.12 - (out / layer.wide) * 0.42 + (((i * 7) % 5) - 2) * 0.07);
      const [x, z] = [Math.sin(turn) * out, Math.cos(turn) * out * 0.86];
      const y = layer.y + (((i * 3) % 5) - 2) * 0.9 - (out / layer.wide) * 2;
      paint.set(PALETTE[layer.paints[(i * 5 + l) % 3] ?? layer.paints[0]]);
      for (let k = 0; k < ball.count; k++) {
        const up = ball.getY(k);
        positions.push(x + ball.getX(k) * size, y + up * size * 0.52, z + ball.getZ(k) * size);
        colors.push(paint.r, paint.g, paint.b);
        // Brightest on the undersides near the middle.
        lit.push(layer.lit * (0.45 - up * 0.45) * (1.25 - (out / layer.wide) * 0.8));
      }
    }
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shape.setAttribute('lit', new THREE.Float32BufferAttribute(lit, 1));
  shape.computeVertexNormals();
  return shape;
}
