import type * as THREE from 'three/webgpu';
import type { Point } from './shape';
import type { Surface } from './surface';

/** What a limb is like at one place along it. */
export interface Joint {
  at: Point;
  /** Half its width there. */
  wide: number;
  /** Half its thickness. As thick as it is wide, if left out. */
  thick?: number;
}

export interface LimbStyle {
  /** Which way it is wide. Any way square to it, if left out. */
  across?: Point;
  /** Corners round it. */
  sides?: number;
  /** Whether it gives off light. */
  glows?: boolean;
}

export const add = (a: Point, b: Point, share = 1): Point => [
  a[0] + b[0] * share,
  a[1] + b[1] * share,
  a[2] + b[2] * share,
];
const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Point, b: Point): Point => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export function unit(a: Point): Point {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

/**
 * A leg, a feeler, an arm or a paddle: something that follows a line, and is
 * wider or thinner along it. Every part of an animal that is not its body is
 * made of these. `paint` gives the colour of each piece, from 0 at the root.
 */
export function addLimb(
  surface: Surface,
  joints: readonly Joint[],
  paint: THREE.Color | ((piece: number, side: number) => THREE.Color),
  { across, sides = 4, glows = false }: LimbStyle = {},
): void {
  const lit = glows ? 1 : 0;
  const last = joints.length - 1;
  let previous: Point[] | undefined;
  joints.forEach((joint, k) => {
    const way = unit(
      add((joints[k + 1] ?? joint).at, (joints[Math.max(0, k - 1)] ?? joint).at, -1),
    );
    // Any way that is not nearly along the limb will do to start from.
    const wanted: Point = across ?? (Math.abs(way[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
    const wideWay = unit(add(wanted, way, -dot(wanted, way)));
    const thickWay = cross(way, wideWay);
    const thick = joint.thick ?? joint.wide;
    const ring = Array.from({ length: sides }, (_, i): Point => {
      const angle = (i / sides) * Math.PI * 2;
      return add(
        add(joint.at, wideWay, Math.cos(angle) * joint.wide),
        thickWay,
        Math.sin(angle) * thick,
      );
    });
    const before = previous;
    if (before) {
      const middle = joint.at;
      ring.forEach((corner, i) => {
        const next = (i + 1) % sides;
        const [a, b, c] = [before[i], before[next], ring[next]];
        if (!a || !b || !c) return;
        const color = typeof paint === 'function' ? paint(k - 1, i) : paint;
        const outward = add(add(corner, c), middle, -2);
        surface.quad(a, b, c, corner, color, outward, lit);
      });
    }
    // A blunt end is closed.
    if (k === last && joint.wide > 0) {
      const color = typeof paint === 'function' ? paint(k - 1, 0) : paint;
      surface.fan(ring, color, lit);
    }
    previous = ring;
  });
}
