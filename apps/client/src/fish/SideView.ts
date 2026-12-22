import * as THREE from 'three/webgpu';

/** Slices a fish's outline is measured in: more than it is ever pixels long. */
const SLICES = 96;

/** How far a fish reaches over and under its middle at places along it, seen from the side. */
export class SideView {
  /** From its foremost point to its hindmost, in metres. */
  readonly length: number;
  private readonly tops = new Float32Array(SLICES).fill(Number.NEGATIVE_INFINITY);
  private readonly bottoms = new Float32Array(SLICES).fill(Number.POSITIVE_INFINITY);

  /** Measured from its triangles, turned by `turn`. */
  constructor(shape: THREE.BufferGeometry, turn: THREE.Matrix4) {
    const corners = shape.getAttribute('position');
    const points: { z: number; y: number }[] = [];
    const point = new THREE.Vector3();
    for (let i = 0; i < corners.count; i++) {
      const { y, z } = point.fromBufferAttribute(corners, i).applyMatrix4(turn);
      points.push({ y, z });
    }
    let [front, back] = [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];
    let [high, low] = [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];
    for (const { y, z } of points) {
      front = Math.max(front, z);
      back = Math.min(back, z);
      high = Math.max(high, y);
      low = Math.min(low, y);
    }
    this.length = front - back;
    const middle = (high + low) / 2;
    const sliceOf = (z: number): number => ((front - z) / this.length) * (SLICES - 1);
    // The highest and lowest points of a triangle in any slice are on its edges.
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[i % 3 === 2 ? i - 2 : i + 1];
      if (!a || !b) continue;
      const [from, to] = [sliceOf(a.z), sliceOf(b.z)];
      this.reach(Math.round(from), a.y - middle);
      const [first, last] = [Math.ceil(Math.min(from, to)), Math.floor(Math.max(from, to))];
      for (let slice = first; slice <= last && from !== to; slice++) {
        this.reach(slice, a.y + ((b.y - a.y) * (slice - from)) / (to - from) - middle);
      }
    }
  }

  private reach(slice: number, y: number): void {
    this.tops[slice] = Math.max(this.tops[slice] ?? y, y);
    this.bottoms[slice] = Math.min(this.bottoms[slice] ?? y, y);
  }

  /** How far it reaches up and down from its middle at a share of its length: 0 the front, 1 the back. */
  heightAt(t: number): { top: number; bottom: number } {
    const slice = Math.round(Math.min(1, Math.max(0, t)) * (SLICES - 1));
    const top = this.tops[slice] ?? 0;
    const bottom = this.bottoms[slice] ?? 0;
    return Number.isFinite(top) ? { top, bottom: -bottom } : { top: 0, bottom: 0 };
  }
}
