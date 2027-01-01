import { type CarryCourse, GLIDES } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import { GLIDE_PATHS } from './Ride';

/** They are drawn from this near, in metres. */
const DRAWN_WITHIN = 110;
/** What goes up in one column of wind: leaves and flakes, and the long pale lines of the wind itself. */
const FLECKS = 30;
const LINES = 12;
const RISES_IN = 3.6;
/** They move on the same twelve steps a second as sparks do. */
const STEPS = 12;
/** How high a rope hangs over the feet of whoever slides down it, and how thick it is. */
const OVER_FEET = 2.02;
const THICK = 0.09;
const PIECES = 28;
/** A leap is shown by a row of small stars along its way, lit one after another. */
const DOTS = 14;
/** Only from about here on: there are many of them, and nobody leaps from farther off. */
const LEAP_WITHIN = 26;

interface Column {
  course: CarryCourse;
  flecks: THREE.InstancedMesh;
  lines: THREE.InstancedMesh;
}

/** The columns of wind and the ropes of Highlorn as one sees them (`packages/content/src/places/highlorn/carries.ts`). */
export class Carries {
  readonly group = new THREE.Group();
  private readonly columns: Column[] = [];
  private readonly ropes: { course: CarryCourse; mesh: THREE.InstancedMesh }[] = [];
  private readonly leaps: { course: CarryCourse; mesh: THREE.InstancedMesh }[] = [];
  private readonly matrix = new THREE.Matrix4();
  private readonly spot = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly tilt = new THREE.Euler();
  private readonly size = new THREE.Vector3();

  constructor() {
    this.group.name = 'wind and ropes';
    const box = new THREE.BoxGeometry(1, 1, 1);
    const pale = new ToonMaterial({ color: PALETTE.cloudWhite });
    const cord = new ToonMaterial({ color: PALETTE.rope });
    const star = new THREE.MeshBasicNodeMaterial({ color: PALETTE.dreamSeamHot });
    const leaves = [PALETTE.snow, PALETTE.stormMossLight, PALETTE.cloudWhite].map(
      (hex) => new THREE.Color(hex),
    );
    const many = (material: THREE.Material, count: number): THREE.InstancedMesh => {
      const mesh = new THREE.InstancedMesh(box, material, count);
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      this.group.add(mesh);
      return mesh;
    };
    for (const course of GLIDES.carries) {
      if (course.kind === 'rope') {
        this.ropes.push({ course, mesh: this.hung(course, many(cord, PIECES)) });
        continue;
      }
      if (course.kind === 'leap') {
        this.leaps.push({ course, mesh: many(star, DOTS) });
        continue;
      }
      const flecks = many(new ToonMaterial({ color: 0xffffff }), FLECKS);
      for (let i = 0; i < FLECKS; i++) flecks.setColorAt(i, leaves[i % 3] as THREE.Color);
      this.columns.push({ course, flecks, lines: many(pale, LINES * 3) });
    }
  }

  /** A rope as straight pieces, a little over the hands of whoever hangs from it. */
  private hung(course: CarryCourse, mesh: THREE.InstancedMesh): THREE.InstancedMesh {
    const path = GLIDE_PATHS.get(course.id);
    if (!path) return mesh;
    const spots = [course.from, ...course.through, course.to];
    const curve = new THREE.CatmullRomCurve3(
      spots.map(([x, y, z], i) => {
        const lift = i === 0 || i === spots.length - 1 ? OVER_FEET + 0.5 : OVER_FEET;
        return new THREE.Vector3(x, y + lift, z);
      }),
    );
    const points = curve.getSpacedPoints(PIECES);
    const along = new THREE.Vector3();
    const ahead = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < PIECES; i++) {
      const [a, b] = [points[i] as THREE.Vector3, points[i + 1] as THREE.Vector3];
      along.subVectors(b, a);
      const long = along.length();
      this.turn.setFromUnitVectors(ahead, along.normalize());
      this.spot.addVectors(a, b).multiplyScalar(0.5);
      mesh.setMatrixAt(
        i,
        this.matrix.compose(this.spot, this.turn, this.size.set(THICK, THICK, long)),
      );
    }
    mesh.castShadow = true;
    return mesh;
  }

  update(x: number, z: number, seconds: number): void {
    const near = ({ from, to }: CarryCourse): boolean =>
      Math.min(Math.hypot(from[0] - x, from[2] - z), Math.hypot(to[0] - x, to[2] - z)) <
      DRAWN_WITHIN;
    for (const { course, mesh } of this.ropes) mesh.visible = near(course);
    const t = Math.floor(seconds * STEPS) / STEPS;
    for (const { course, mesh } of this.leaps) {
      mesh.visible = Math.hypot(course.from[0] - x, course.from[2] - z) < LEAP_WITHIN;
      if (mesh.visible) this.light(course, mesh, t);
    }
    for (const { course, flecks, lines } of this.columns) {
      const isNear = near(course);
      flecks.visible = isNear;
      lines.visible = isNear;
      if (isNear) this.blow(course, flecks, lines, t);
    }
  }

  /** The way of a leap: small stars, the one that is lit going ahead along it. */
  private light(course: CarryCourse, mesh: THREE.InstancedMesh, t: number): void {
    const path = GLIDE_PATHS.get(course.id);
    if (!path) return;
    for (let i = 0; i < DOTS; i++) {
      const share = (i + 1) / (DOTS + 1);
      const { x, y, z } = path.at(path.seconds * (0.16 + share * 0.72));
      const behind = (t * 0.5 - share + 2) % 1;
      const size = behind < 0.14 ? 0.24 : behind < 0.28 ? 0.16 : 0.09;
      this.turn.setFromEuler(this.tilt.set(Math.PI / 4, 0, Math.PI / 4));
      // At the height of their middle, not of their feet.
      this.spot.set(x, y + 0.8, z);
      mesh.setMatrixAt(i, this.matrix.compose(this.spot, this.turn, this.size.setScalar(size)));
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  private blow(
    { from, to }: CarryCourse,
    flecks: THREE.InstancedMesh,
    lines: THREE.InstancedMesh,
    t: number,
  ): void {
    const high = to[1] - from[1] + 3;
    const put = (
      mesh: THREE.InstancedMesh,
      i: number,
      share: number,
      angle: number,
      out: number,
      sizes: readonly [number, number, number],
      spin: number,
    ): void => {
      // Over the edge at its top all of it bends towards the ledge.
      const bend = Math.max(0, share - 0.78) * 9;
      const far = Math.hypot(to[0] - from[0], to[2] - from[2]) || 1;
      this.spot.set(
        from[0] + Math.sin(angle) * out + ((to[0] - from[0]) / far) * bend,
        from[1] + share * high,
        from[2] + Math.cos(angle) * out + ((to[2] - from[2]) / far) * bend,
      );
      this.turn.setFromEuler(this.tilt.set(spin * 0.6, angle, spin));
      // It comes out of the ground small, and goes out small.
      const grows = Math.min(1, share * 6, (1 - share) * 5);
      this.size.set(sizes[0] * grows, sizes[1] * grows, sizes[2] * grows);
      mesh.setMatrixAt(i, this.matrix.compose(this.spot, this.turn, this.size));
    };
    for (let i = 0; i < FLECKS; i++) {
      const share = (t / RISES_IN + i * 0.618) % 1;
      const out = 0.5 + ((i * 7) % 10) * 0.11;
      put(flecks, i, share, i * 2.4 + t * 2.6, out, [0.3, 0.08, 0.2], i + t * 3);
    }
    for (let i = 0; i < LINES; i++) {
      const share = (t / (RISES_IN * 0.8) + i / LINES) % 1;
      // Three pieces behind one another make one bent line.
      for (let k = 0; k < 3; k++) {
        const behind = Math.max(0, share - k * 0.02);
        put(lines, i * 3 + k, behind, i * 1.9 + t * 3 - k * 0.62, 1.4, [1.0, 0.1, 0.1], 0.22);
      }
    }
    flecks.instanceMatrix.needsUpdate = true;
    lines.instanceMatrix.needsUpdate = true;
  }
}
