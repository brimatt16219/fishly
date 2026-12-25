import { type BedMark, STILL_ON_LINE } from '@fishly/content';
import type { Mark } from '@fishly/shared';
import { abs, float, fract, max, step, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { deep, type Float, filled, lineAt, MarkList, paint, roundOf, roundPaint } from './Marks';

const { arena } = STILL_ON_LINE;
const OVER = 0.09;
const LIGHT = 0xffe2a0;

/**
 * What he does in his sleep. A round is a finger that comes down to feel for the edge of the
 * blanket. A look is the whole floor: his light falls over it as his eye opens, from a
 * line across the middle to both ends, with bars through it that stand still, as everybody
 * under it should.
 */
export class BedMarks extends MarkList {
  private readonly round = roundPaint(this.seconds as unknown as Float);
  private readonly look: THREE.Material;

  constructor(landed: (mark: Mark) => void) {
    super(landed);
    this.group.position.set(arena.x, arena.y + OVER, arena.z);
    const at = uv();
    const half = deep.mul(0.5);
    const off = abs(at.y);
    this.look = paint(
      max(lineAt(abs(off.sub(half.mul(filled)))), lineAt(half.sub(off))),
      step(fract(at.x.mul(0.25)), 0.06).mul(step(off, half.mul(filled))) as unknown as Float,
      step(off, half.mul(filled)).mul(float(0.7)) as unknown as Float,
      // Lamplight, not red: this is for standing still in, and not for running from.
      LIGHT,
    );
  }

  protected paintsOf(): THREE.Material[] {
    return [this.round, this.look];
  }

  protected shape(mark: Mark): { mesh: THREE.Mesh } {
    const kind = mark.kind as BedMark;
    const isLook = kind === 'hush';
    const long = arena.to - arena.from;
    const geometry = isLook ? floorOf(arena.wide * 2, long) : roundOf(mark.size);
    const mesh = new THREE.Mesh(geometry, isLook ? this.look : this.round);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    const size = isLook
      ? { wide: arena.wide * 2, deep: long }
      : { wide: mark.size, deep: mark.size };
    Object.assign(mesh.userData, { fill: 0, lands: 0, first: 0, ...size });
    if (isLook) mesh.position.set(0, 0, (arena.from + arena.to) / 2);
    else mesh.position.set(mark.x - arena.x, 0.01, mark.z - arena.z);
    return { mesh };
  }

  /** Whether somebody has to stand still now: his eye is open, or it opens at any moment. */
  looks(now: number): 'soon' | 'now' | undefined {
    const next = this.next(now);
    if (next?.mark.kind === 'hush' && next.left > 0) return next.left < 1.1 ? 'now' : 'soon';
    return this.over(({ kind }) => kind === 'hush') ? 'now' : undefined;
  }
}

/** A flat floor whose `uv` is metres from its middle. */
function floorOf(wide: number, long: number): THREE.BufferGeometry {
  const plane = new THREE.PlaneGeometry(wide, long);
  plane.rotateX(-Math.PI / 2);
  const spots = plane.getAttribute('position');
  const uvs = plane.getAttribute('uv');
  for (let i = 0; i < spots.count; i++) uvs.setXY(i, spots.getX(i), spots.getZ(i));
  return plane;
}
