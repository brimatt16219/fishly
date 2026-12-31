import type { SeaPlace } from '@fishly/content';
import { GRACEFALL_SHAPE } from '@fishly/content/lanternquay';
import { positionLocal, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import { PALETTE } from '../models/palette';
import { lay, overlay } from '../render/light';
import { domeShell } from './shell';

const { dome, levels } = GRACEFALL_SHAPE;
/** Petals on their way down at once, from how high over the floor, and how fast. */
const PETALS = { count: 90, high: 30, falls: 1.15, round: 24, sway: 1.1 } as const;
/** The shafts of light that come in where the shell is gone: x and z from the middle of the floor, and how wide. */
const SHAFTS = [
  [-14, 8, 4.4],
  [-4, 3, 3],
  [5, -6, 5.4],
  [13, 2, 3.2],
  [-17, -5, 3],
] as const;
/** How high a shaft is, and how far its top leans south, where the sun is, for each metre. */
const SHAFT = { high: 26, lean: 0.62, steps: 7, sides: 12 } as const;
/** How dark the hour may be before the last of the light is gone. */
const GONE_AT = 0.7;

/** A slanting round shaft with no ends, `wide` metres across. */
function shaft(wide: number): THREE.BufferGeometry {
  const lean = SHAFT.high * SHAFT.lean;
  const ring = Array.from({ length: SHAFT.sides }, (_, i) => {
    const angle = (i / SHAFT.sides) * Math.PI * 2;
    return [(Math.sin(angle) * wide) / 2, (Math.cos(angle) * wide) / 2] as const;
  });
  // Narrower at the hole than on the floor.
  const at = [
    ...ring.flatMap(([x, z]) => [x, 0, z]),
    ...ring.flatMap(([x, z]) => [x * 0.6, SHAFT.high, z * 0.6 + lean]),
  ];
  const sides = ring.flatMap((_, i) => {
    const next = (i + 1) % SHAFT.sides;
    return [i, next, i + SHAFT.sides, next, next + SHAFT.sides, i + SHAFT.sides];
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.setIndex(sides);
  shape.computeVertexNormals();
  return shape;
}

/** Gracefall as far as it moves by itself: under the broken dome light comes in, and petals of the great tree come down. */
export class GracefallShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly light = uniform(0);
  private readonly shafts = new THREE.Group();
  private readonly petals: THREE.InstancedMesh;
  private readonly spot = new THREE.Object3D();

  constructor(at: SeaPlace) {
    this.place = at.id;
    this.group.name = 'gracefall';
    this.group.position.set(at.x + dome.x, levels.terrace, at.z + dome.z);

    const air = overlay();
    air.fog = false;
    // Strongest at the floor, and thinner towards the hole in flat steps.
    const up = positionLocal.y.div(SHAFT.high).oneMinus().clamp(0, 1);
    lay(
      air,
      vec3(1, 0.93, 0.7),
      up.mul(SHAFT.steps).ceil().div(SHAFT.steps).mul(0.13).mul(this.light),
      0.2,
    );
    // Where it comes down the floor is bright.
    const lit = overlay();
    lay(lit, vec3(1, 0.95, 0.76), this.light.mul(0.34), 0.33);
    for (const [x, z, wide] of SHAFTS) {
      const pool = new THREE.Mesh(new THREE.CircleGeometry(wide / 2, SHAFT.sides), lit);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x, 0.1, z);
      pool.renderOrder = 2;
      this.shafts.add(pool);
      const mesh = new THREE.Mesh(shaft(wide), air);
      mesh.position.set(x, 0.08, z);
      mesh.renderOrder = 3;
      this.shafts.add(mesh);
    }

    const leaf = new THREE.PlaneGeometry(0.2, 0.14).rotateX(-Math.PI / 2);
    const paint = new THREE.MeshLambertNodeMaterial({ side: THREE.DoubleSide });
    this.petals = new THREE.InstancedMesh(leaf, paint, PETALS.count);
    this.petals.frustumCulled = false;
    const tones = [PALETTE.blossomLight, PALETTE.porcelain, PALETTE.blossom];
    for (let i = 0; i < PETALS.count; i++) {
      this.petals.setColorAt(i, new THREE.Color(tones[i % tones.length]));
    }
    this.group.add(this.shafts, this.petals);
    this.group.traverse((part) => {
      part.raycast = () => {};
    });
  }

  update({ delta, seconds, dark, player, camera }: IslesFrame): void {
    domeShell.update(delta, player, camera);
    this.light.value = Math.max(0, 1 - dark / GONE_AT);
    this.shafts.visible = this.light.value > 0;
    const lasts = PETALS.high / PETALS.falls;
    for (let i = 0; i < PETALS.count; i++) {
      // Each has its own spot and its own moment, and lies a while where it came down.
      const t = (seconds + (i * lasts * 1.2) / PETALS.count) % (lasts * 1.2);
      const angle = i * 2.4;
      const out = Math.sqrt((i + 0.5) / PETALS.count) * PETALS.round;
      const falling = t < lasts;
      const on = Math.min(t, lasts);
      const sways = Math.sin(on * 1.3 + i) * PETALS.sway;
      this.spot.position.set(
        Math.sin(angle) * out + sways,
        Math.max(0.09, PETALS.high - on * PETALS.falls),
        Math.cos(angle) * out + on * 0.12,
      );
      this.spot.rotation.set(falling ? Math.sin(on * 2.1 + i) * 0.9 : 0, on * 0.8 + i, 0);
      this.spot.updateMatrix();
      this.petals.setMatrixAt(i, this.spot.matrix);
    }
    this.petals.instanceMatrix.needsUpdate = true;
  }
}
