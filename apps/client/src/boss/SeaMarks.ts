import { type SeaBoss, WEATHERBACK } from '@fishly/content';
import type { Mark } from '@fishly/shared';
import { abs, fract, length, max, step, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import {
  EDGE,
  type Float,
  filled,
  lineAt,
  lungePaint,
  MarkList,
  paint,
  roundOf,
  roundPaint,
  strip,
  wide,
} from './Marks';

type SeaKind = keyof SeaBoss['marks'];

/** Over the waves, and over the stones of the wall. */
const ON_SEA = 0.24;
const ON_WALL = 0.08;
/** A wave: its length and the pieces of its crest, and how deep the water before it is marked. */
const WAVE = { long: 96, pieces: 48, deep: 4.5 } as const;

interface Foam {
  mark: Mark;
  root: THREE.Mesh;
  /** Page seconds at which it goes over the middle. */
  at: number;
}

/**
 * What the Weatherback strikes, on the water and on the wall: a round that
 * something comes up in, a round that a bolt comes down in, and a splash. A
 * wave is a wall of foam that goes through the whole fight, with arrowheads
 * before it that say which way it runs.
 */
export class SeaMarks extends MarkList {
  private readonly paints: Record<SeaKind, THREE.Material>;
  private readonly crest = new ToonMaterial({ color: PALETTE.stormFoam });
  private readonly belly = new ToonMaterial({ color: PALETTE.basinShallow });
  private readonly lump = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  private readonly dummy = new THREE.Object3D();
  private foams: Foam[] = [];

  constructor(landed: (mark: Mark) => void) {
    super(landed);
    const now = this.seconds as unknown as Float;
    const at = uv();
    const far = length(at);
    const rim = lineAt(
      wide
        .sub(far)
        .abs()
        .sub(EDGE * 0.5),
    );
    const full = step(far, wide.mul(filled));
    // Something comes up: rings that run in to the middle.
    const rings = step(fract(far.mul(0.55).add(now.mul(0.9))), 0.26).mul(step(0.3, far));
    // A bolt comes down: a jagged line through the middle of it.
    const jag = abs(fract(at.y.mul(0.45)).sub(0.5))
      .mul(2.4)
      .sub(0.6);
    const bolt = step(abs(at.x.sub(jag)), 0.24).mul(step(abs(at.y), 2.6));
    this.paints = {
      circle: roundPaint(now),
      point: paint(rim, rings as unknown as Float, full),
      bolt: paint(rim, max(bolt, step(far, 0.2)) as unknown as Float, full),
      foam: lungePaint(now),
    };
  }

  protected paintsOf(): THREE.Material[] {
    return Object.values(this.paints);
  }

  override add(marks: readonly Mark[], now: number): void {
    const { span, speed } = WEATHERBACK.foam;
    super.add(
      // A wave is there until it has gone all the way through.
      marks.map((mark) => (mark.kind === 'foam' ? { ...mark, lasts: span / speed } : mark)),
      now,
    );
    for (const foam of this.foams) if (foam.at === 0) foam.at = now + foam.mark.lands;
  }

  override clear(): void {
    super.clear();
    this.foams = [];
  }

  override update(now: number, seconds: number, calm: boolean): void {
    super.update(now, seconds, calm);
    this.foams = this.foams.filter(({ root }) => root.parent !== null);
    const { speed } = WEATHERBACK.foam;
    for (const { mark, root, at } of this.foams) {
      const gone = (now - at) * speed;
      root.position.x = mark.x + Math.sin(mark.angle) * gone;
      root.position.z = mark.z + Math.cos(mark.angle) * gone;
      // Its warning is that it is seen from far off: the arrowheads are full all the way.
      root.userData.fill = 0.5;
      root.userData.lands = 0;
    }
  }

  /** The wave that comes over a spot next, and in how many seconds. */
  nextFoam(now: number, spot: { x: number; z: number }): { mark: Mark; left: number } | undefined {
    const { speed } = WEATHERBACK.foam;
    return this.foams
      .map(({ mark, at }) => {
        const on =
          (spot.x - mark.x) * Math.sin(mark.angle) + (spot.z - mark.z) * Math.cos(mark.angle);
        return { mark, left: at + on / speed - now };
      })
      .filter(({ left }) => left > 0)
      .sort((a, b) => a.left - b.left)[0];
  }

  protected shape(mark: Mark): { mesh: THREE.Mesh } {
    const kind = mark.kind as SeaKind;
    const isFoam = kind === 'foam';
    const shape = isFoam ? strip(WAVE.long / 2, 0, WAVE.deep) : roundOf(mark.size);
    const mesh = new THREE.Mesh(shape, this.paints[kind]);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    Object.assign(mesh.userData, {
      fill: 0,
      lands: 0,
      wide: isFoam ? WAVE.long : mark.size,
      deep: isFoam ? WAVE.deep : mark.size,
      first: 0,
    });
    const y = kind === 'circle' ? WEATHERBACK.arena.wallY + ON_WALL : ON_SEA;
    mesh.position.set(mark.x, y, mark.z);
    if (isFoam) {
      mesh.rotation.y = mark.angle;
      mesh.add(this.wall(this.belly, 1, 1.7, 1.5), this.wall(this.crest, 1.35, 0.9, 1.15));
      this.foams.push({ mark, root: mesh, at: 0 });
    }
    return { mesh };
  }

  /** A row of lumps: the body of a wave, or the foam that lies on it. */
  private wall(
    material: THREE.Material,
    tall: number,
    deep: number,
    back: number,
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(this.lump, material, WAVE.pieces);
    const each = WAVE.long / WAVE.pieces;
    for (let i = 0; i < WAVE.pieces; i++) {
      const uneven = ((i * 7) % 5) / 5;
      this.dummy.position.set(
        (i + 0.5) * each - WAVE.long / 2,
        -0.5,
        -back + (((i * 3) % 4) / 4 - 0.4) * 0.5,
      );
      // Lower towards its ends.
      const edge = 1 - Math.abs((i + 0.5) / WAVE.pieces - 0.5) * 0.9;
      this.dummy.scale.set(each * 1.02, 0.4 + tall * edge * (0.85 + uneven * 0.3), deep);
      this.dummy.updateMatrix();
      mesh.setMatrixAt(i, this.dummy.matrix);
    }
    mesh.frustumCulled = false;
    return mesh;
  }
}
