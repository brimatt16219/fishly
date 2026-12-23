import { float, positionWorld, renderGroup, step, texture, uniform, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { LampLevel } from '../sky/lamps';

/** Lights accept a custom colour node, which the type definitions leave out. */
type WithColorNode<T> = T & { colorNode?: THREE.Node };

/** Texels along a side. Each holds how near the nearest lamp is, so the rings come out round. */
const SIZE = 256;
/** How far a lamp's light reaches, and where its two brighter rings begin, in metres. */
const REACH = 6.2;
const RINGS = [
  { within: 6.2, adds: 0.2 },
  { within: 4.7, adds: 0.3 },
  { within: 3.3, adds: 0.5 },
] as const;
const AMBER = new THREE.Color(0xffa040).multiplyScalar(3.7);
const MOON = new THREE.Color(0xa9c0ff).multiplyScalar(1.9);

export interface LampSpot {
  x: number;
  z: number;
  /** White as the moon, and not amber. */
  moon?: boolean;
}

/** How near a lamp a spot is, from 1 at its foot to 0 where its light ends. */
export const nearness = (away: number): number => Math.max(0, 1 - away / REACH);

/**
 * The light of every lamp in a place painted into one small picture, which
 * falls on the ground from there. There are 45 lamps in Mistmere Fen, far
 * more than there are lights to move about, and it costs the same however
 * many there are and on every quality level.
 */
export class LampMap {
  readonly light = new THREE.AmbientLight(0xffffff, 1);

  constructor(
    spots: readonly LampSpot[],
    /** The square it covers: its middle and half its side, in metres. */
    at: { x: number; z: number; reach: number },
    level: LampLevel,
  ) {
    const data = new Uint8Array(SIZE * SIZE * 4);
    const texel = (at.reach * 2) / SIZE;
    for (const { x, z, moon } of spots) {
      const channel = moon ? 1 : 0;
      const [midX, midZ] = [(x - at.x + at.reach) / texel, (z - at.z + at.reach) / texel];
      const wide = Math.ceil(REACH / texel) + 1;
      // Never the outermost texels, which stand for everywhere beyond the picture.
      for (let j = Math.max(1, Math.floor(midZ - wide)); j < Math.min(SIZE - 1, midZ + wide); j++) {
        for (
          let i = Math.max(1, Math.floor(midX - wide));
          i < Math.min(SIZE - 1, midX + wide);
          i++
        ) {
          const near = nearness(Math.hypot(i + 0.5 - midX, j + 0.5 - midZ) * texel) * 255;
          const slot = (j * SIZE + i) * 4 + channel;
          if (near > (data[slot] ?? 0)) data[slot] = near;
        }
      }
    }
    const picture = new THREE.DataTexture(data, SIZE, SIZE);
    picture.magFilter = THREE.LinearFilter;
    picture.minFilter = THREE.LinearFilter;
    picture.needsUpdate = true;

    const place = positionWorld.xz.sub(vec2(at.x - at.reach, at.z - at.reach)).div(at.reach * 2);
    const near = texture(picture, place);
    const rings = (value: THREE.Node<'float'>): THREE.Node<'float'> =>
      RINGS.reduce<THREE.Node<'float'>>(
        (sum, { within, adds }) => sum.add(step(nearness(within) + 0.004, value).mul(adds)),
        float(0),
      );
    const color = (of: THREE.Color) => uniform(of).setGroup(renderGroup);
    (this.light as WithColorNode<THREE.AmbientLight>).colorNode = color(AMBER)
      .mul(rings(near.r))
      .add(color(MOON).mul(rings(near.g)))
      .mul(level);
  }
}
