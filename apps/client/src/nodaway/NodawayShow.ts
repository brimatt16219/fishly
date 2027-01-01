import type { SeaPlace } from '@fishly/content';
import { NODAWAY_SHAPE, NODAWAY_SPOTS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { poolShape } from '../water/Pools';
import { ringStars, runStars, starMaterial } from '../water/Stars';

/** Crumbs that go round the rock: how many, how far out and how high, and the seconds for one round. */
const RING = [
  { count: 11, far: 31, y: 21, year: 260 },
  { count: 8, far: 27.5, y: 32, year: -330 },
] as const;
/** The belt far out over the sea, round the whole island, which a boat meets first. */
const BELT = { count: 26, far: 128, wide: 46, y: 7.5, high: 6, year: 900 } as const;
/** The sheep of the Long Count: how many are on their way over the wall, and the seconds for one. */
const FLOCK = { count: 4, each: 11, run: 7.5, high: 1.5 } as const;
/** The shoal under the edge: how many, and how far they swim from the middle of their round. */
const SHOAL = 16;
const SPARKS = 46;
const LIVES = 1.5;

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  at: number;
}

/** A fish as the stars show it: flat, seen from above, its nose towards +x. */
function fishShape(): THREE.BufferGeometry {
  const line = [
    [1, 0],
    [0.5, 0.26],
    [-0.1, 0.3],
    [-0.62, 0.08],
    [-1.05, 0.34],
    [-0.9, 0],
    [-1.05, -0.34],
    [-0.62, -0.08],
    [-0.1, -0.3],
    [0.5, -0.26],
  ] as const;
  const shape = new THREE.Shape(line.map(([x, z]) => new THREE.Vector2(x, z)));
  return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
}

/** What Nodaway does by itself: stars under the edge with fish in them, crumbs round the rock, and sheep over a wall. */
export class NodawayShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly crumbs: readonly { one: THREE.Group; ring: number; own: number }[];
  private readonly belt: readonly { one: THREE.Group; own: number; far: number; y: number }[];
  private readonly sheep: readonly THREE.Group[];
  private readonly shoal: THREE.InstancedMesh;
  private readonly sparks: THREE.InstancedMesh;
  private readonly lit: Spark[] = [];
  private readonly rock: { x: number; z: number };
  private readonly matrix = new THREE.Matrix4();
  private readonly turn = new THREE.Quaternion();
  private readonly spot = new THREE.Vector3();
  private readonly size = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private now = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
  ) {
    this.place = at.id;
    this.group.name = 'nodaway';
    const { SPOTS, LEVEL } = NODAWAY_SPOTS;
    this.rock = { x: at.x + SPOTS['the-toe'].x, z: at.z + SPOTS['the-toe'].z };
    const outline = NODAWAY_SHAPE.bay.map(
      ([x = 0, z = 0]) => [x + at.x, z + at.z] as [number, number],
    );
    const sky = new THREE.Mesh(
      poolShape({ habitat: 'star-deep', y: LEVEL.stars, outline, warm: false }),
      starMaterial(at.x + 52, at.z - 8),
    );
    sky.name = 'stars under the edge';
    this.crumbs = RING.flatMap(({ count }, ring) =>
      Array.from({ length: count }, (_, i) => {
        const one = models.spawn('nod-crumb', (i + ring) % 4);
        one.scale.setScalar(0.9 + ((i * 7) % 5) * 0.28);
        return { one, ring, own: (i + ((i * 3) % 4) * 0.12) / count };
      }),
    );
    this.belt = Array.from({ length: BELT.count }, (_, i) => {
      const one = models.spawn(i % 4 === 0 ? 'nod-islet' : 'nod-crumb', i % 4 === 0 ? 2 : i % 3);
      one.scale.setScalar(1.3 + ((i * 7) % 6) * 0.3);
      const share = (i * 0.618) % 1;
      return {
        one,
        own: i / BELT.count + 0.02 * share,
        far: BELT.far + BELT.wide * share,
        y: BELT.y + BELT.high * ((i * 0.37) % 1),
      };
    });
    this.sheep = Array.from({ length: FLOCK.count }, (_, i) => models.spawn('nod-sheep', i % 2));
    this.shoal = new THREE.InstancedMesh(
      fishShape(),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.dreamWater, fog: false }),
      SHOAL,
    );
    this.shoal.frustumCulled = false;
    this.sparks = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.13, 0),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.dreamSeamHot, fog: false }),
      SPARKS,
    );
    this.sparks.frustumCulled = false;
    this.sparks.count = 0;
    this.group.add(
      sky,
      this.shoal,
      this.sparks,
      ...this.crumbs.map(({ one }) => one),
      ...this.belt.map(({ one }) => one),
      ...this.sheep,
    );
  }

  /** What falls into the stars throws some of them up, and they take their time. */
  sparkle(x: number, z: number, many: number): void {
    ringStars(x, z);
    for (let i = 0; i < many * 2 && this.lit.length < SPARKS; i++) {
      const way = Math.random() * Math.PI * 2;
      const fast = 0.2 + Math.random() * 0.7;
      this.lit.push({
        x,
        y: NODAWAY_SPOTS.LEVEL.stars,
        z,
        vx: Math.cos(way) * fast,
        vz: Math.sin(way) * fast,
        at: this.now,
      });
    }
  }

  update({ seconds }: IslesFrame): void {
    this.now = seconds;
    runStars(seconds);
    for (const { one, ring, own } of this.crumbs) {
      const { far, y, year } = RING[ring as 0 | 1];
      const way = (seconds / year + own) * Math.PI * 2;
      const lean = Math.sin(way + 0.7) * 3.4;
      one.position.set(
        this.rock.x + Math.cos(way) * far,
        y + lean + Math.sin(own * 40) * 1.2,
        this.rock.z + Math.sin(way) * far,
      );
      one.rotation.set(seconds * 0.05 + own * 9, way * 3, own * 5);
    }
    this.belt.forEach(({ one, own, far, y }, i) => {
      const way = (seconds / BELT.year + own) * Math.PI * 2;
      one.position.set(
        this.at.x + Math.cos(way) * far,
        y + Math.sin(seconds * 0.3 + i * 2) * 0.5,
        this.at.z + Math.sin(way) * far,
      );
      // Those with turf on keep it up.
      one.rotation.set(i % 4 ? seconds * 0.06 + i : 0, way * 2 + i, 0);
    });
    this.runSheep(seconds);
    this.swim(seconds);
    this.twinkle(seconds);
  }

  /** One after another they come, go over as though there were time enough, and trot out of sight. */
  private runSheep(seconds: number): void {
    const { COUNT, LEVEL } = NODAWAY_SPOTS;
    const turn = (COUNT.turn * Math.PI) / 180;
    this.sheep.forEach((one, i) => {
      const t = (seconds / FLOCK.each + i / FLOCK.count) % 1;
      const along = (t - 0.5) * 2 * FLOCK.run;
      const over = Math.max(0, 1 - (along / 3.4) ** 2);
      const trot = over > 0 ? 0 : Math.abs(Math.sin(seconds * 7 + i)) * 0.12;
      const grown = Math.min(1, t * 9, (1 - t) * 9);
      // The wall lies across their way.
      one.position.set(
        this.at.x + COUNT.x + Math.sin(turn - Math.PI / 2) * along,
        LEVEL.lawn + trot + over * FLOCK.high,
        this.at.z + COUNT.z + Math.cos(turn - Math.PI / 2) * along,
      );
      one.rotation.set((along / 3.4) * over * 0.35, turn - Math.PI / 2, 0);
      one.scale.setScalar(Math.max(0.01, Math.ceil(grown * 4) / 4));
    });
  }

  private swim(seconds: number): void {
    const { LEVEL } = NODAWAY_SPOTS;
    for (let i = 0; i < SHOAL; i++) {
      const own = (i * 0.618) % 1;
      const round = seconds * (0.07 + own * 0.06) * (i % 2 ? 1 : -1) + i * 2.4;
      const cx = this.at.x + 52 + Math.cos(i * 2.4) * 11;
      const cz = this.at.z - 8 + Math.sin(i * 2.4) * 8;
      const wide = 4 + own * 5;
      this.spot.set(
        cx + Math.cos(round) * wide,
        LEVEL.stars + 0.03 + i * 0.002,
        cz + Math.sin(round) * wide * 0.7,
      );
      const way = Math.atan2(
        -Math.cos(round) * 0.7 * (i % 2 ? 1 : -1),
        -Math.sin(round) * (i % 2 ? 1 : -1),
      );
      this.turn.setFromAxisAngle(this.up, way + Math.sin(seconds * 3 + i * 2) * 0.16);
      this.size.setScalar(0.45 + own * 0.75);
      this.matrix.compose(this.spot, this.turn, this.size);
      this.shoal.setMatrixAt(i, this.matrix);
    }
    this.shoal.instanceMatrix.needsUpdate = true;
  }

  private twinkle(seconds: number): void {
    const gone = this.lit.findIndex(({ at }) => seconds - at < LIVES);
    this.lit.splice(0, gone < 0 ? this.lit.length : gone);
    this.sparks.count = this.lit.length;
    this.lit.forEach(({ x, y, z, vx, vz, at }, i) => {
      const age = seconds - at;
      const size = Math.ceil((1 - age / LIVES) * 3) / 3;
      this.matrix
        .makeScale(size, size, size)
        .setPosition(x + vx * age, y + 1.5 * age - 0.5 * age * age, z + vz * age);
      this.sparks.setMatrixAt(i, this.matrix);
    });
    this.sparks.instanceMatrix.needsUpdate = true;
  }
}
