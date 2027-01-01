import type { SeaPlace } from '@fishly/content';
import { DUSK_SPOTS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { fallMaterial, fallShape } from '../water/Pools';

/** Seconds that each world of the orrery takes to go round, the inner one first. */
const YEARS = [38, 61, 97, 154] as const;
/** The ink as it falls. */
const INK = { body: 0x1b2a78, streak: 0x3d56c4, foam: 0x9db1f4 } as const;
/** Lights that hang over the two courts with nobody holding them: how many, over what, and how high. */
const LIGHTS = [
  { count: 16, x: -13, z: 34, wide: 15, long: 20, y: 6.4 },
  { count: 14, x: 3, z: -14, wide: 15, long: 12, y: 6.2 },
  { count: 12, x: -12, z: -65, wide: 24, long: 2.4, y: 20 },
] as const;
const COUNT = LIGHTS.reduce((sum, { count }) => sum + count, 0);
/** By day they are out, and then they are not seen. */
const LIT_FROM = 0.25;

/** What the castle school does by itself: the worlds of the orrery go round, ink falls, and at dusk lights come out over the courts. */
export class DuskquillShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly arms: readonly THREE.Group[];
  private readonly lights: THREE.InstancedMesh;
  private readonly spots: readonly { x: number; y: number; z: number; own: number }[];
  private readonly matrix = new THREE.Matrix4();

  constructor(models: ModelLibrary, at: SeaPlace) {
    this.place = at.id;
    this.group.name = 'duskquill';
    const { orrery, inkfall } = DUSK_SPOTS;
    this.arms = YEARS.map((_, i) => {
      const arm = models.spawn('dusk-orrery-arm', i);
      arm.position.set(at.x + orrery.x, orrery.y, at.z + orrery.z);
      return arm;
    });
    const { x, z, from, to } = inkfall;
    const fall = new THREE.Mesh(
      fallShape([{ x: at.x + x, z: at.z + z, out: 2.2, from, to, width: 2.3, turn: 20 }]),
      fallMaterial(undefined, INK),
    );
    this.lights = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.2, 0),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.lantern, fog: false }),
      COUNT,
    );
    this.lights.frustumCulled = false;
    this.spots = LIGHTS.flatMap(({ count, x: cx, z: cz, wide, long, y }) =>
      Array.from({ length: count }, (_, i) => {
        const own = (i * 0.618 + cx * 0.13) % 1;
        const far = Math.sqrt((i + 0.5) / count);
        return {
          x: at.x + cx + Math.cos(i * 2.4) * far * wide,
          y: y + own * 2.6,
          z: at.z + cz + Math.sin(i * 2.4) * far * long,
          own: Math.abs(own) * 6.3,
        };
      }),
    );
    this.group.add(...this.arms, fall, this.lights);
  }

  update({ seconds, dark }: IslesFrame): void {
    this.arms.forEach((arm, i) => {
      arm.rotation.y = (seconds / (YEARS[i] ?? 60)) * Math.PI * 2 + i * 1.9;
    });
    this.lights.visible = dark > LIT_FROM;
    if (!this.lights.visible) return;
    const size = Math.min(1, (dark - LIT_FROM) * 3);
    this.spots.forEach(({ x, y, z, own }, i) => {
      this.matrix
        .makeScale(size, size * 1.5, size)
        .setPosition(x, y + Math.sin(seconds * 0.5 + own) * 0.35, z);
      this.lights.setMatrixAt(i, this.matrix);
    });
    this.lights.instanceMatrix.needsUpdate = true;
  }
}
