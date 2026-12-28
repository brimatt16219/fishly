import type { PuntRules } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import { boxPaint, painted } from '../placetest/boxes';
import { cloudFloor, driftCloud, SeaBelow, tintByNight } from './SeaBelow';

/** One pixel of the picture, in metres. */
const PIXEL = 1 / 16;
const snap = (metres: number): number => Math.round(metres / PIXEL) * PIXEL;
/** How high the cloud stands under what floats on it, and how long it takes to come up or go down. */
const UNDER = 0.2;
const RISES = 1.4;
/** Metres between two cuts of a wake, and how wide each is as it shuts, in steps. */
const CUT_EVERY = 0.45;
const SHUTS: readonly number[] = [1.24, 1, 0.75, 0.5, 0.25];
const SHUTS_IN = 2.6;
const LIP = 0.34;
const MOST = 220;
/** How dark the cloud gets at night, as `SeaBelow` has it. */
const LEAST = 0.36;
/** The smoke of the chimney: so many puffs, metres it goes up, and seconds that takes. */
const PUFFS = 4;
const SMOKES = 3.2;
const SMOKE_LASTS = 6;

interface Spot {
  x: number;
  z: number;
}

interface Cut extends Spot {
  facing: number;
  long: number;
  at: number;
}

/** What is drawn of one punt: who is in it does not matter here. */
export interface PuntDrawn extends Spot {
  facing: number;
}

/**
 * The sea of clouds as whoever is out on it sees it: the cloud comes up from far below until the
 * isles stand in it as islands do in the sea, and behind a punt it shuts again, without a sound.
 * From the jetty there is no more of it than a small bank under every punt.
 */
export class PuntSea {
  readonly group = new THREE.Group();
  readonly hulls: readonly THREE.Group[];
  private readonly floor: THREE.Mesh;
  private readonly banks: THREE.Group[] = [];
  private readonly cuts: Cut[][];
  /** Where the stern of each was at its last cut. */
  private readonly sterns: Spot[] = [];
  private readonly gap: THREE.InstancedMesh;
  private readonly lip: THREE.InstancedMesh;
  private sheet: THREE.Object3D | undefined;
  /** Those that have been brought in, folded, on the front cushion. */
  private readonly folded = new THREE.Group();
  private readonly chimney = new THREE.Group();
  private readonly smoke: THREE.Mesh[] = [];
  private ladder: THREE.Object3D | undefined;
  private isBuilt = false;
  /** Whether what draws it has been made: until then it is not shown, and nothing stands still for it. */
  private isReady = false;
  /** How far the cloud has come up, 0 to 1. */
  private share = 0;
  private readonly put = new THREE.Object3D();

  constructor(
    private readonly rules: PuntRules,
    private readonly models: ModelLibrary,
    private readonly prepare: (thing: THREE.Object3D) => Promise<void>,
  ) {
    this.group.name = 'sea of clouds';
    this.group.visible = false;
    const { middle, radius } = rules;
    this.floor = cloudFloor(radius + 5);
    this.floor.position.set(middle.x, SeaBelow.cloudY, middle.z);
    this.gap = this.strips('choirSea');
    this.lip = this.strips('cloudWhite');
    this.hulls = rules.moors.map(() => new THREE.Group());
    this.cuts = rules.moors.map(() => []);
    this.group.add(this.floor, this.lip, this.gap, ...this.hulls, this.chimney);
  }

  private strips(paint: Paint): THREE.InstancedMesh {
    const geometry = new THREE.PlaneGeometry(1, 1);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicNodeMaterial({ color: PALETTE[paint] });
    material.fog = false;
    const mesh = new THREE.InstancedMesh(geometry, material, MOST);
    mesh.frustumCulled = false;
    mesh.count = 0;
    return mesh;
  }

  /** How high a punt floats at a spot, as it looks from where the player is. */
  heightAt({ x, z }: Spot, isInBank: boolean): number {
    const { y, bank } = this.rules;
    const near = Math.hypot(x - this.rules.board.x, z - this.rules.board.z);
    const ashore = isInBank || near < this.rules.near ? bank : y;
    return snap(ashore + (y - ashore) * this.share);
  }

  /** Whether the cloud stands so high that what else is drawn of it is under it. */
  get isUp(): boolean {
    return this.share > 0.5;
  }

  hide(): void {
    this.group.visible = false;
    this.share = 0;
    for (const cuts of this.cuts) cuts.length = 0;
  }

  update(frame: {
    seconds: number;
    delta: number;
    dark: number;
    isAboard: boolean;
    punts: readonly PuntDrawn[];
    /** The sheet that lies out for this player. */
    sheet: Spot | undefined;
    /** How many are in already, and in which punt they lie. */
    brought: { count: number; punt: number } | undefined;
    inBank: (spot: Spot) => boolean;
  }): void {
    const { seconds, delta, dark, isAboard, punts, sheet } = frame;
    this.build();
    this.group.visible = this.isReady;
    if (!this.isReady) return;
    const { y, sheets, chimney } = this.rules;
    const way = delta / RISES;
    this.share = Math.max(0, Math.min(1, this.share + (isAboard ? way : -way)));
    const eased = this.share * this.share * (3 - 2 * this.share);
    const { cloudY } = SeaBelow;
    this.floor.visible = this.share > 0;
    this.floor.position.y = snap(cloudY + 0.2 + (y - UNDER - cloudY - 0.2) * eased);
    driftCloud(this.floor, seconds);
    for (const mesh of [this.floor, this.lip, this.gap]) tintByNight(mesh, dark, LEAST);
    punts.forEach((punt, i) => {
      const hull = this.hulls[i];
      if (!hull) return;
      const bob = snap(Math.sin(seconds * 1.1 + i * 2) * 0.07);
      hull.position.set(punt.x, this.heightAt(punt, frame.inBank(punt)) + bob, punt.z);
      hull.rotation.y = punt.facing;
      hull.updateMatrix();
      const bank = this.banks[i];
      if (bank) bank.visible = !this.isUp;
      this.cut(i, punt, seconds);
    });
    this.lay(seconds);
    // Neither is seen from the jetty: there is no cloud there for them to lie on.
    this.chimney.visible = this.isUp;
    this.chimney.position.set(chimney.x, snap(y - UNDER), chimney.z);
    this.smoke.forEach((puff, i) => {
      const up = (seconds / SMOKE_LASTS + i / PUFFS) % 1;
      puff.position.set(0.45 + snap(up * up * 0.8), 1.9 + snap(up * SMOKES), 0);
      const size = 1 + Math.floor(up * 4) * 0.35;
      puff.scale.setScalar(up > 0.92 ? 0.001 : size);
    });
    const { brought } = frame;
    this.folded.visible = brought !== undefined;
    if (brought) {
      const hull = this.hulls[brought.punt];
      if (hull && this.folded.parent !== hull) hull.add(this.folded);
      this.folded.children.forEach((one, i) => {
        one.visible = i < brought.count;
      });
    }
    if (this.sheet) {
      this.sheet.visible = this.isUp && sheet !== undefined;
      if (sheet) {
        const bob = snap(Math.sin(seconds * 0.9) * 0.06);
        this.sheet.position.set(sheet.x, y - UNDER + 0.06 + bob, sheet.z);
        this.sheet.rotation.y = (sheets.spots.length * 0.7 + sheet.x) % Math.PI;
      }
    }
  }

  /** Opens the cloud behind one that moves. */
  private cut(i: number, { x, z, facing }: PuntDrawn, seconds: number): void {
    const cuts = this.cuts[i];
    if (!cuts) return;
    while (cuts[0] && seconds - cuts[0].at > SHUTS_IN) cuts.shift();
    const stern = { x: x - Math.sin(facing) * 1.9, z: z - Math.cos(facing) * 1.9 };
    const last = this.sterns[i] ?? stern;
    const [dx, dz] = [stern.x - last.x, stern.z - last.z];
    const gone = Math.hypot(dx, dz);
    if (gone > 0 && gone < CUT_EVERY) return;
    this.sterns[i] = stern;
    // Behind one that has been put elsewhere no wake goes all the way over.
    if (gone > 4) cuts.length = 0;
    else if (gone > 0)
      cuts.push({ ...stern, facing: Math.atan2(dx, dz), long: gone + 0.2, at: seconds });
  }

  private lay(seconds: number): void {
    const { put, floor } = this;
    let count = 0;
    if (this.share === 1) {
      for (const cuts of this.cuts) {
        for (const { x, z, facing, long, at } of cuts) {
          const wide = SHUTS[Math.floor(((seconds - at) / SHUTS_IN) * SHUTS.length)];
          if (wide === undefined || count >= MOST) continue;
          put.position.set(x, floor.position.y + 0.09, z);
          put.rotation.y = facing;
          put.scale.set(wide, 1, long);
          put.updateMatrix();
          this.gap.setMatrixAt(count, put.matrix);
          put.position.y -= 0.04;
          put.scale.set(wide + LIP, 1, long);
          put.updateMatrix();
          this.lip.setMatrixAt(count, put.matrix);
          count++;
        }
      }
    }
    for (const mesh of [this.gap, this.lip]) {
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private build(): void {
    if (this.isBuilt || !this.models.ready('dangles-punt')) return;
    this.isBuilt = true;
    const { board, chimney, moors } = this.rules;
    const { models } = this;
    this.hulls.forEach((hull, i) => {
      const bank = this.bank();
      this.banks.push(bank);
      hull.add(models.spawn('dangles-punt', i), bank);
      const moor = moors[i];
      if (moor) hull.position.set(moor.x, this.rules.bank, moor.z);
    });
    this.ladder = models.spawn('dangles-ladder');
    this.ladder.position.set(board.x, 4, board.z);
    this.ladder.rotation.y = (board.turn * Math.PI) / 180;
    this.sheet = models.spawn('dangles-sheet');
    this.sheet.visible = false;
    for (const [i] of this.rules.sheets.spots.entries()) {
      const one = models.spawn('dangles-sheet', 1);
      one.position.set(i % 2 ? 0.26 : -0.26, 0.66 + Math.floor(i / 2) * 0.26, 0.9);
      one.scale.setScalar(0.6);
      this.folded.add(one);
    }
    this.chimney.rotation.y = (chimney.turn * Math.PI) / 180;
    this.chimney.add(models.spawn('dangles-chimney'));
    for (let i = 0; i < PUFFS; i++) {
      const puff = new THREE.Mesh(
        painted(new THREE.BoxGeometry(0.34, 0.26, 0.34), PALETTE.cloudShade),
        boxPaint(),
      );
      this.smoke.push(puff);
      this.chimney.add(puff);
    }
    this.group.add(this.ladder, this.sheet);
    void this.prepare(this.group).then(() => {
      this.isReady = true;
    });
  }

  /** The bit of cloud that one lies on as seen from the jetty. */
  private bank(): THREE.Group {
    const bank = new THREE.Group();
    const heads = [
      [0, -0.5, 1.7],
      [0.7, 1.1, 1.4],
      [-0.7, 1.5, 1.3],
      [0.6, -1.7, 1.4],
      [-0.7, -1.4, 1.2],
      [0, 2.4, 0.9],
    ] as const;
    heads.forEach(([x, z, size], i) => {
      const geometry = new THREE.IcosahedronGeometry(size, 1);
      geometry.scale(1, 0.3, 1);
      const color = PALETTE[i % 3 === 2 ? 'cloudBlue' : 'cloudWhite'];
      const head = new THREE.Mesh(geometry, new THREE.MeshLambertNodeMaterial({ color }));
      head.position.set(x, -0.35 - (i % 2) * 0.06, z);
      bank.add(head);
    });
    return bank;
  }
}
