import type { SeaPlace } from '@fishly/content';
import { FLINT_SHAPE } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { IsleEvents, IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import { PALETTE } from '../models/palette';
import { boltShape } from '../stormcrown/bolt';
import { runningLava } from '../water/Lava';

/** The rim of the crater over the sea, and the cloud over that. */
const RIM = 68;
const CLOUD = 92;
/** Seconds between two strokes, from the least to the most. There are never two at once. */
const EVERY = [9, 17] as const;
/** Seconds that a stroke is seen, and that the cloud stays lit after it. */
const BOLT = 0.42;
const AFTER = 0.9;
/** The billows of the cloud: how far from its middle, which way, how large, and how high. */
const BILLOWS = Array.from({ length: 26 }, (_, i) => {
  const out = 27 * Math.sqrt(i / 26);
  return { out, turn: i * 2.4, size: 11.5 - out * 0.24 + (i % 3) * 1.4, up: ((i * 7) % 5) - 2 };
});
const EMBERS = [0xffe9c0, 0xffc452, 0xff7a2e, 0x7d4452].map((color) => new THREE.Color(color));
/** Where embers rise: over the lake, over the river, and out of the crater. */
const RISE = [
  { x: 6, z: 4, wide: 11, y: 0.9 },
  { x: 25, z: 25, wide: 5, y: 0.9 },
  { x: 24, z: 72, wide: 4, y: 0.9 },
] as const;
const MOTES = 4;

/** What Old Flint does by itself: lava down its side, the storm on its head, and embers over the lake. */
export class FlintShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly steam = new Steam(26, 0xcfc4cc);
  private readonly cloud = new THREE.Group();
  private readonly dull = new THREE.MeshBasicNodeMaterial({ color: PALETTE.flintStoneDark });
  private readonly under = new THREE.MeshBasicNodeMaterial({ color: PALETTE.flintStone });
  private readonly bolt: THREE.Mesh;
  private next = 4;
  private struck = -10;
  private due = 0;
  private puffs = 0;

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
    const ball = new THREE.IcosahedronGeometry(1, 1);
    for (const { out, turn, size, up } of BILLOWS) {
      const top = new THREE.Mesh(ball, up > 0 ? this.under : this.dull);
      top.position.set(Math.sin(turn) * out, up * 1.3, Math.cos(turn) * out);
      top.scale.set(size, size * 0.42, size);
      top.rotation.y = turn;
      this.cloud.add(top);
    }
    this.cloud.position.set(at.x + px, CLOUD, at.z + pz);
    this.bolt = new THREE.Mesh(
      boltShape(),
      new THREE.MeshBasicNodeMaterial({
        color: PALETTE.sparkWhite,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.bolt.position.set(at.x + px, RIM, at.z + pz);
    this.bolt.scale.set(2.4, 1, 2.4);
    this.bolt.visible = false;
    this.group.add(lava, this.cloud, this.bolt, this.steam.mesh);
  }

  update({ delta, seconds, player, dark }: IslesFrame): void {
    const calm = this.events.calm?.() === true;
    this.cloud.rotation.y = seconds * 0.012;
    if (this.next > seconds + EVERY[1]) this.next = seconds + EVERY[0];
    if (seconds >= this.next) {
      this.struck = seconds;
      this.next = seconds + EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]);
      this.bolt.rotation.y = Math.random() * 6.3;
      const [px = 0, pz = 0] = FLINT_SHAPE.peak;
      const away = Math.hypot(this.at.x + px - player.x, this.at.z + pz - player.z);
      this.events.thunder?.(Math.max(0.05, 0.32 - away / 400));
    }
    const since = seconds - this.struck;
    this.bolt.visible = !calm && since < BOLT;
    // One slow blush that goes out in steps, and no flicker.
    const lit = calm || since > AFTER ? 0 : Math.ceil((1 - since / AFTER) * 4) / 4;
    this.under.color.set(PALETTE.flintStone).lerp(BLUSH, lit * 0.8);
    this.dull.color.set(PALETTE.flintStoneDark).lerp(BLUSH, lit * 0.45);
    this.embers(delta, dark);
    this.hiss(delta);
  }

  private embers(delta: number, dark: number): void {
    this.due += MOTES * (1 + dark) * delta * this.sparks.share;
    for (; this.due >= 1; this.due--) {
      const from = RISE[Math.floor(Math.random() * 4.4) % 3] ?? RISE[0];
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

  /** Where the river of lava meets the sea. */
  private hiss(delta: number): void {
    for (this.puffs += 5 * delta; this.puffs >= 1; this.puffs--) {
      this.steam.add({
        x: this.at.x + 20 + Math.random() * 6,
        y: 0.4,
        z: this.at.z + 93.4 + Math.random(),
        vx: 0.4 + Math.random() * 0.3,
        vy: 1.1 + Math.random() * 0.7,
        vz: 0.2,
        life: 2.4 + Math.random() * 1.4,
        from: 0.3,
        to: 1 + Math.random() * 0.5,
      });
    }
    this.steam.update(delta);
  }
}

const BLUSH = new THREE.Color(PALETTE.paneViolet);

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
