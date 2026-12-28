import * as THREE from 'three/webgpu';
import type { Point } from './shape';

/** How a corner of a fish moves as it swims, from 0 for not at all to 1. */
export interface Motion {
  /** Nose 0, the tip of the tail 1: when in the swing its turn comes. */
  along: number;
  /** How far it is carried from side to side. */
  sway: number;
  /** How far it is carried up and down, as a wing is. */
  flap: number;
}

/** Collects flat-coloured triangles, each given for a straight fish and then bent into place. */
export class Surface {
  readonly positions: number[] = [];
  readonly colors: number[] = [];
  /** 1 for each corner that gives off light, else 0. */
  readonly lit: number[] = [];
  private readonly motions: number[] = [];

  constructor(
    private readonly bend: (point: Point) => Point,
    private readonly motionOf: (point: Point) => Motion,
  ) {}

  /** `outward` is roughly which way the triangle should face; it is turned to match. */
  triangle(a: Point, b: Point, c: Point, color: THREE.Color, outward?: Point, lit = 0): void {
    let second = b;
    let third = c;
    if (outward) {
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = c[0] - a[0];
      const vy = c[1] - a[1];
      const vz = c[2] - a[2];
      const facing =
        (uy * vz - uz * vy) * outward[0] +
        (uz * vx - ux * vz) * outward[1] +
        (ux * vy - uy * vx) * outward[2];
      if (facing < 0) {
        second = c;
        third = b;
      }
    }
    this.lay(a, second, third, color, lit);
  }

  /** One triangle that faces the right way. */
  protected lay(a: Point, b: Point, c: Point, color: THREE.Color, lit: number): void {
    for (const point of [a, b, c]) {
      this.positions.push(...this.bend(point));
      this.colors.push(color.r, color.g, color.b);
      this.lit.push(lit);
      const { along, sway, flap } = this.motionOf(point);
      this.motions.push(along, sway, flap);
    }
  }

  quad(a: Point, b: Point, c: Point, d: Point, color: THREE.Color, outward?: Point, lit = 0): void {
    this.triangle(a, b, c, color, outward, lit);
    this.triangle(a, c, d, color, outward, lit);
  }

  /** A flat shape whose corners all see the first one, such as a fin. */
  fan(points: readonly Point[], color: THREE.Color, lit = 0): void {
    const first = points[0];
    if (!first) return;
    for (let i = 1; i < points.length - 1; i++) {
      const b = points[i];
      const c = points[i + 1];
      if (b && c) this.triangle(first, b, c, color, undefined, lit);
    }
  }

  toGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('lit', new THREE.Float32BufferAttribute(this.lit, 1));
    geometry.setAttribute('motion', new THREE.Float32BufferAttribute(this.motions, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    return geometry;
  }
}

/** Part of the way from one point to another. */
export function between(a: Point, b: Point, share: number): Point {
  return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
}
