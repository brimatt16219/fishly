import type { SeaPlace } from '@fishly/content';
import { FLINT_SHAPE, FLINT_SPOTS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import { seenThrough } from '../behind/Loose';
import type { Sparks } from '../effects/Sparks';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import { PALETTE } from '../models/palette';
import { runningLava } from '../water/Lava';
import { StormCloud } from './StormCloud';
import { strokeShape } from './stroke';

/** The rim of the crater over the sea, and the underside of the storm over that. */
const RIM = 68;
const CLOUD = 88;
/** Seconds between two strokes, from the least to the most. There are never two at once. */
const EVERY = [9, 17] as const;
/** Seconds that a stroke is seen, and that the cloud stays lit after it. */
const BOLT = 0.42;
const AFTER = 0.9;
/** What a stroke comes down on besides the crater: the masts first, then what was struck before. */
const TARGETS = [
  ...FLINT_SPOTS.pins.map(({ x, z, y, high }) => ({ x, z, y: y + high })),
  ...FLINT_SPOTS.struck,
];
/** It goes to one of them that is this near the player, that often. Any other goes to the crater. */
const NEARBY = 78;
const TO_MAST = 0.7;
/** Seconds that the glass on the roofs and on a mast keeps something of a stroke. */
const KEEPS = 7;
/** From this near smoke, steam and embers are made. */
const SMOKES = 62;
/** The four houses, as `tools/models/place_thunderhearth_things.py` has them: how wide, how high, and which way their rod stands. */
const HUTS = [
  { r: 2.5, high: 2.3, rod: 0.9 },
  { r: 2.1, high: 2.7, rod: -0.8 },
  { r: 3.1, high: 2.4, rod: 2.5 },
  { r: 1.8, high: 2.1, rod: -2.3 },
] as const;
const EMBERS = [0xffe9c0, 0xffc452, 0xff7a2e, 0x7d4452].map((color) => new THREE.Color(color));
const STRUCK = (['sparkWhite', 'glassWhite', 'paneViolet'] as const).map(
  (paint) => new THREE.Color(PALETTE[paint]),
);
/** Where embers rise: over the lake, over the river, and out of the crater. */
const RISE = [
  { x: 6, z: 4, wide: 11, y: 0.9 },
  { x: 25, z: 25, wide: 5, y: 0.9 },
  { x: 24, z: 72, wide: 4, y: 0.9 },
  { x: FLINT_SPOTS.hearth.x, z: FLINT_SPOTS.hearth.z, wide: 0.6, y: 1.7 },
] as const;
const MOTES = 4;

interface Keeper {
  x: number;
  y: number;
  z: number;
  size: number;
  /** Of `TARGETS`, the one it is on; the glass on the roofs has none, and keeps something of every stroke. */
  on?: number;
  /** Lies flat on the ground, where the stroke has gone in. */
  isFlat?: true;
}

/** What Old Flint does by itself: lava down its side, the storm on its head, and embers over the lake. */
export class FlintShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly steam = new Steam(70, 0xb9adbd);
  private readonly cloud = new StormCloud();
  private readonly bolt: THREE.Mesh;
  private readonly keepers: readonly Keeper[];
  private readonly glow: THREE.InstancedMesh;
  private readonly matrix = new THREE.Matrix4();
  private readonly smokes: readonly { x: number; y: number; z: number; size: number }[];
  private next = 4;
  private struck = -100;
  private on: number | undefined;
  private shown = -1;
  private due = 0;
  private puffs = 0;
  private smoke = 0;

  constructor(
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'old flint';
    const [px = 0, pz = 0] = FLINT_SHAPE.peak;
    const lava = new THREE.Mesh(runShape(), runningLava());
    lava.position.set(at.x + px, 0, at.z + pz);
    this.cloud.mesh.position.set(at.x + px, CLOUD, at.z + pz);
    seenThrough(this.cloud.mesh);
    this.bolt = new THREE.Mesh(
      strokeShape(),
      new THREE.MeshBasicNodeMaterial({
        color: PALETTE.sparkWhite,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.bolt.visible = false;
    const { ash, pins, vents, houses, hearth } = FLINT_SPOTS;
    const roofs = houses.map(([x, z, turn, which]) => ({ x, z, turn, hut: HUTS[which] }));
    this.keepers = [
      ...TARGETS.map(({ x, y, z }, on) => ({ x, y: y + 0.5, z, size: 0.5, on })),
      ...pins.map(({ x, y, z }, on) => ({
        x,
        y: y + 0.05,
        z,
        size: 1.2,
        on,
        isFlat: true as const,
      })),
      ...roofs.map(({ x, z, turn, hut }) => {
        const way = (turn * Math.PI) / 180 + hut.rod;
        const out = hut.r * 0.55;
        const y = ash + hut.high + 3.02;
        return { x: x + Math.sin(way) * out, y, z: z + Math.cos(way) * out, size: 0.26 };
      }),
    ];
    this.glow = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(1, 0),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.glassWhite, fog: false }),
      this.keepers.length,
    );
    this.glow.frustumCulled = false;
    this.glow.visible = false;
    this.smokes = [
      ...vents.map(([x, z, which]) => ({ x, y: ash + 0.7, z, size: 0.75 - which * 0.12 })),
      ...roofs.map(({ x, z, hut }) => ({ x, y: ash + hut.high + 2.6, z, size: 0.5 })),
      { x: hearth.x, y: ash + 6.2, z: hearth.z, size: 0.6 },
    ];
    this.group.add(lava, this.cloud.mesh, this.bolt, this.glow, this.steam.mesh);
  }

  update({ delta, seconds, player, dark }: IslesFrame): void {
    const calm = this.events.calm?.() === true;
    this.cloud.mesh.rotation.y = seconds * 0.008;
    if (this.next > seconds + EVERY[1]) this.next = seconds + EVERY[0];
    if (seconds >= this.next) this.strike(seconds, player, calm);
    const since = seconds - this.struck;
    this.bolt.visible = !calm && since < BOLT;
    // One slow blush that goes out in steps, and no flicker.
    this.cloud.light(
      calm || since > AFTER ? 0.12 : 0.12 + Math.ceil((1 - since / AFTER) * 4) * 0.32,
    );
    this.keep(since);
    this.embers(delta, dark);
    this.hiss(delta, player);
  }

  /** The next stroke: into the crater, or down a mast on the shoulder that the player may see. */
  private strike(seconds: number, player: THREE.Vector3, calm: boolean): void {
    this.struck = seconds;
    this.next = seconds + EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]);
    const { x: ox, z: oz } = this.at;
    const near = TARGETS.map((one, i) => ({
      i,
      away: Math.hypot(ox + one.x - player.x, oz + one.z - player.z),
    }))
      .filter(({ away }) => away < NEARBY)
      .sort((a, b) => a.away - b.away)[0];
    this.on = near && Math.random() < TO_MAST ? near.i : undefined;
    const mast = this.on === undefined ? undefined : TARGETS[this.on];
    const [px = 0, pz = 0] = FLINT_SHAPE.peak;
    const [x, y, z] = mast ? [mast.x, mast.y, mast.z] : [px, RIM, pz];
    this.bolt.position.set(ox + x, y, oz + z);
    // It ends in the cloud.
    this.bolt.scale.y = CLOUD + 4 - y;
    this.bolt.rotation.y = Math.random() * 6.3;
    const away = Math.hypot(ox + x - player.x, oz + z - player.z);
    this.events.thunder?.(Math.max(0.05, 0.32 - away / 400));
    if (!mast || calm) return;
    for (let i = 0; i < this.sparks.howMany(16); i++) {
      const turn = Math.random() * 6.3;
      this.sparks.add({
        ...{ x: ox + x, y: y - Math.random() * 3, z: oz + z, vy: 1.4 + Math.random() * 2 },
        ...{ vx: Math.sin(turn) * 2.2, vz: Math.cos(turn) * 2.2, gravity: 4 },
        ...{ life: 0.7 + Math.random() * 0.6, ramp: STRUCK, shapes: ['star', 'plus', 'dot'] },
      });
    }
  }

  /** What the glass keeps of a stroke, going out in steps. */
  private keep(since: number): void {
    const step = since > KEEPS ? 0 : Math.ceil((1 - since / KEEPS) * 5);
    if (step === this.shown) return;
    this.shown = step;
    this.glow.visible = step > 0;
    this.keepers.forEach(({ x, y, z, size, on, isFlat }, i) => {
      const isLit = on === undefined || on === this.on;
      const now = isLit ? size * (0.5 + step * 0.14) : 0;
      this.matrix
        .makeScale(now, isFlat ? now * 0.06 : now * 1.25, now)
        .setPosition(this.at.x + x, y, this.at.z + z);
      this.glow.setMatrixAt(i, this.matrix);
    });
    this.glow.instanceMatrix.needsUpdate = true;
  }

  private embers(delta: number, dark: number): void {
    this.due += MOTES * (1 + dark) * delta * this.sparks.share;
    for (; this.due >= 1; this.due--) {
      const from = RISE[Math.floor(Math.random() * 5.4) % 4] ?? RISE[0];
      this.sparks.add({
        x: this.at.x + from.x + (Math.random() - 0.5) * 2 * from.wide,
        y: from.y,
        z: this.at.z + from.z + (Math.random() - 0.5) * 2 * from.wide,
        vx: 0.2 + Math.random() * 0.2,
        vy: 0.6 + Math.random() * 0.8,
        vz: (Math.random() - 0.5) * 0.3,
        life: 1.8 + Math.random() * 1.4,
        ramp: EMBERS,
        shapes: ['dot', 'pair', 'dot', 'dot'],
      });
    }
  }

  /** Where the river of lava meets the sea, the vents in the ground, and what goes up a chimney. */
  private hiss(delta: number, player: THREE.Vector3): void {
    const { x: ox, z: oz } = this.at;
    const near = ({ x, z }: { x: number; z: number }): boolean =>
      Math.hypot(ox + x - player.x, oz + z - player.z) < SMOKES;
    const mouth = { x: 23, z: 93.4 };
    for (this.puffs += near(mouth) ? 5 * delta : 0; this.puffs >= 1; this.puffs--) {
      this.steam.add({
        x: ox + 20 + Math.random() * 6,
        y: 0.4,
        z: oz + mouth.z + Math.random(),
        vx: 0.4 + Math.random() * 0.3,
        vy: 1.1 + Math.random() * 0.7,
        vz: 0.2,
        life: 2.4 + Math.random() * 1.4,
        from: 0.3,
        to: 1 + Math.random() * 0.5,
      });
    }
    const from = this.smokes.filter(near);
    for (this.smoke += from.length * 0.75 * delta; this.smoke >= 1; this.smoke--) {
      const one = from[Math.floor(Math.random() * from.length)];
      if (!one) break;
      this.steam.add({
        ...{ x: ox + one.x, y: one.y, z: oz + one.z, vx: 0.3 + Math.random() * 0.2, vz: 0.05 },
        ...{ vy: 0.7 + Math.random() * 0.4, life: 2 + Math.random() * 1.6 },
        ...{ from: one.size * 0.35, to: one.size * (0.8 + Math.random() * 0.4) },
      });
    }
    this.steam.update(delta);
  }
}

/** The run of lava on the mountain, from the notch in its rim down to the lake. */
function runShape(): THREE.BufferGeometry {
  const rows = FLINT_SHAPE.run;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let along = 0;
  rows.forEach((row, i) => {
    const [x = 0, y = 0, z = 0] = row[1] ?? [];
    const [ax = x, ay = y, az = z] = rows[i - 1]?.[1] ?? [];
    along += Math.hypot(x - ax, y - ay, z - az);
    row.forEach((spot, k) => {
      positions.push(...spot);
      uvs.push(k / 2, along);
    });
    if (i === 0) return;
    const at = (i - 1) * 3;
    for (const k of [0, 1]) {
      indices.push(at + k, at + k + 3, at + k + 1, at + k + 1, at + k + 3, at + k + 4);
    }
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}
