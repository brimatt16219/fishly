import type { Corner } from '@fishly/content';
import { attribute, color, mix, positionLocal, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import { poolSeconds, rippleRings } from '../water/Pools';
import { streamMarks } from '../water/Stream';

/** How far the water rises, in metres, and how much wider it is then on each side. */
export const RISES = 0.34;
const WIDER = 1.1;
/** What it is over its map's height with no rain at all: under the bank, and out of sight. */
const REST = 0.03;
/** Pieces across the river, and metres to a piece along it. */
const ACROSS = 6;
const ALONG = 1.6;

/** A reach of the river by its cross sections: left bank, right bank, and its height. */
export interface Reach {
  left: readonly Corner[];
  right: readonly Corner[];
  y: number;
  colour: Paint;
}

/**
 * The river as it stands while the rain comes down it: a sheet as wide as the
 * river and its banks, that lies hidden in its bed and comes up out of it. The
 * usual river is still there below.
 */
export class Flood {
  readonly mesh: THREE.Mesh;
  private readonly risen = uniform(0);

  constructor(reaches: readonly Reach[]) {
    const positions: number[] = [];
    const colours: number[] = [];
    const down: number[] = [];
    const inward: number[] = [];
    const index: number[] = [];
    const tint = new THREE.Color();
    for (const { left, right, y, colour } of reaches) {
      tint.set(PALETTE[colour]);
      let along = 0;
      let row = 0;
      let last: readonly [number, number] | undefined;
      const section = (a: Corner, b: Corner): void => {
        const wide = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [ux, uz] = [(b[0] - a[0]) / wide, (b[1] - a[1]) / wide];
        const whole = wide + WIDER * 2;
        const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
        if (last) along += Math.hypot(middle[0] - last[0], middle[1] - last[1]);
        last = middle;
        for (let k = 0; k <= ACROSS; k++) {
          const at = (k / ACROSS) * whole - WIDER;
          positions.push(a[0] + ux * at, y, a[1] + uz * at);
          colours.push(tint.r, tint.g, tint.b);
          down.push(along, at - wide / 2);
          inward.push(Math.min(at + WIDER, whole - at - WIDER));
        }
        if (row > 0) {
          const to = positions.length / 3 - (ACROSS + 1);
          const from = to - (ACROSS + 1);
          for (let k = 0; k < ACROSS; k++) {
            index.push(from + k, to + k, from + k + 1, from + k + 1, to + k, to + k + 1);
          }
        }
        row++;
      };
      left.forEach((a, i) => {
        const b = right[i] ?? a;
        const nextA = left[i + 1];
        const nextB = right[i + 1];
        const pieces =
          nextA && nextB
            ? Math.max(1, Math.round(Math.hypot(nextA[0] - a[0], nextA[1] - a[1]) / ALONG))
            : 1;
        for (let k = 0; k < pieces; k++) {
          const t = k / pieces;
          const lerp = (p: Corner, q: Corner | undefined): Corner =>
            q ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] : p;
          section(lerp(a, nextA), lerp(b, nextB));
        }
      });
    }
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    shape.setAttribute('colour', new THREE.Float32BufferAttribute(colours, 3));
    shape.setAttribute('down', new THREE.Float32BufferAttribute(down, 2));
    shape.setAttribute('inward', new THREE.Float32BufferAttribute(inward, 1));
    shape.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        positions.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    );
    shape.setIndex(index);
    const material = new ToonMaterial({ side: THREE.DoubleSide });
    // Three times as quick as on a dry day.
    const { foam, line } = streamMarks(
      poolSeconds.mul(3) as unknown as THREE.Node<'float'>,
      rippleRings(),
    );
    const body = attribute('colour', 'vec3') as unknown as THREE.Node<'vec3'>;
    material.colorNode = mix(
      mix(body, body.mul(1.5).add(0.08), line),
      color(PALETTE.poolFilm),
      foam,
    );
    material.positionNode = positionLocal.add(vec3(0, this.risen.mul(RISES).add(REST), 0));
    this.mesh = new THREE.Mesh(shape, material);
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.raycast = () => {};
    // It is all the size of an island, and moves only up and down.
    this.mesh.frustumCulled = true;
  }

  /** How high it stands, from 0 to 1. */
  set level(level: number) {
    this.risen.value = level;
    this.mesh.visible = level > 0.04;
  }
}
