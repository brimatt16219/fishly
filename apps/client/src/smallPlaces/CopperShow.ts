import { COPPERWOOD } from '@fishly/content';
import {
  type CopperHeard,
  copperAt,
  copperTreeAt,
  type MidwayMessage,
  type MidwayRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { boltShape } from '../stormcrown/bolt';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';

const { trees, words } = COPPERWOOD;
const PACK = 'islet-copperwood';
const DRAWN_WITHIN = SEEN_FAR + 34;
/** Within this of its middle a strike is spoken of, and of a tree one hears it hum. */
const TOLD_WITHIN = 30;
/** Seconds that the bolt is seen. */
const BOLT = 0.34;
/** Where the three glass fruits of a tree hang that light up, from its foot: on the side one mostly sees. */
const FRUITS = [
  { x: -1.15, y: 2.35, z: 1.25 },
  { x: 0.1, y: 2.75, z: 1.65 },
  { x: 1.25, y: 2.3, z: 1.15 },
] as const;
/** What is said once in a while and not each time: so often at most. */
const TELLS = 2;

export interface CopperOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  thunder: (near: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  /** Nothing flashes: the bolt is left out. */
  calm: () => boolean;
}

/** Light over something, in one flat see-through colour. */
const glowing = (color: number | string, opacity: number): THREE.MeshBasicNodeMaterial => {
  const material = new THREE.MeshBasicNodeMaterial({ color, transparent: true, opacity });
  material.depthWrite = false;
  material.fog = false;
  return material;
};

/**
 * The lightning of Copperwood as the page shows it: the bolt, the pool that is awake, the
 * fruits that light up on a tree one has listened at, and the ring round the one that the
 * player has said. Where it goes next the page does not know until that tree hums.
 */
export class CopperShow {
  readonly group = new THREE.Group();
  private hour = 12;
  private struck: number | undefined;
  private next: number | undefined;
  private guess: number | undefined;
  private isCalled = false;
  private heard = new Map<number, CopperHeard>();
  private isNear = false;
  private boltAt = -10;
  private boltDue = false;
  private stirred = 0;
  private readonly times = new Map<string, number>();
  private readonly dark = new THREE.MeshBasicNodeMaterial({ color: PALETTE.glassDeep });
  private readonly lit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.glassPale, fog: false });
  private readonly bright = new THREE.MeshBasicNodeMaterial({
    color: PALETTE.lampYellow,
    fog: false,
  });
  private readonly fruits: { mesh: THREE.Mesh; halo: THREE.Mesh }[][];
  private readonly pools: THREE.Mesh[];
  private readonly awake = glowing(PALETTE.glimLight, 0.42);
  private readonly mine = glowing(PALETTE.lampYellow, 0.42);
  private readonly bolt: THREE.Mesh;
  private readonly ring: THREE.Mesh;

  constructor(private readonly options: CopperOptions) {
    this.group.name = 'copperwood';
    this.group.visible = false;
    const fruit = new THREE.OctahedronGeometry(0.27);
    fruit.scale(1, 1.35, 1);
    const around = new THREE.IcosahedronGeometry(0.6, 1);
    const halo = glowing(PALETTE.glassPale, 0.28);
    this.fruits = trees.map(({ x, y, z }) =>
      FRUITS.map((at) => {
        const mesh = new THREE.Mesh(fruit, this.dark);
        mesh.position.set(x + at.x, y + at.y, z + at.z);
        const glow = new THREE.Mesh(around, halo);
        glow.position.copy(mesh.position);
        glow.renderOrder = 3;
        glow.visible = false;
        this.group.add(mesh, glow);
        return { mesh, halo: glow };
      }),
    );
    this.pools = trees.map(({ pool }) => {
      const shape = new THREE.Shape(pool.outline.map(([x, z]) => new THREE.Vector2(x, -z)));
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), this.awake);
      mesh.position.y = pool.y + 0.02;
      mesh.renderOrder = 1;
      mesh.visible = false;
      this.group.add(mesh);
      return mesh;
    });
    this.bolt = new THREE.Mesh(
      boltShape(),
      new THREE.MeshBasicNodeMaterial({
        color: PALETTE.sparkWhite,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.bolt.visible = false;
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 1.65, 14).rotateX(-Math.PI / 2),
      glowing(PALETTE.lampYellow, 0.75),
    );
    this.ring.renderOrder = 2;
    this.ring.visible = false;
    this.group.add(this.bolt, this.ring);
  }

  hear(message: Extract<MidwayMessage, { type: 'copper' | 'copper-heard' }>): void {
    const { say, rest } = this.options;
    if (message.type === 'copper-heard') {
      this.heard.set(message.tree, message.how);
      const tree = trees[message.tree];
      if (tree) rest('crystalRing', tree.x, tree.z, [12, 5, -5][message.how]);
      say(words.heard[message.how], 7);
      return;
    }
    const { struck, next, guess, called, did, right, midnight } = message;
    this.struck = struck;
    this.next = next;
    this.guess = guess;
    this.isCalled = called === true;
    if (did === 'strikes') {
      this.heard.clear();
      this.boltDue = true;
      if (!this.isNear) return;
      if (right !== undefined) say(right ? words.right : words.wrong, 6);
      else if (midnight) say(words.midnight, 6);
      else this.now('woken', words.woken);
    } else if (did === 'hums' && this.isNear) {
      const tree = trees[next ?? -1];
      if (tree) rest('crystalHum', tree.x, tree.z);
      this.now('hums', words.hums);
    } else if (did === 'guess') {
      const tree = trees[guess ?? -1];
      if (tree) rest('crystalRing', tree.x, tree.z, 0);
      say(words.guessed, 6);
    }
  }

  /** Said the first times it happens, and not at every strike of a long day. */
  private now(key: string, line: string): void {
    const times = this.times.get(key) ?? 0;
    this.times.set(key, times + 1);
    if (times < TELLS) this.options.say(line, 5);
  }

  clear(): void {
    this.struck = undefined;
    this.next = undefined;
    this.guess = undefined;
    this.isCalled = false;
    this.heard.clear();
  }

  /** How it stands, for tests and for looking at it. */
  get state() {
    const { struck, next, guess, isCalled, heard } = this;
    return { struck, next, guess, isCalled, heard: [...heard], awake: this.wakes !== undefined };
  }

  /** The tree whose pool is awake for this player. */
  private get wakes(): number | undefined {
    if (this.struck === undefined) return undefined;
    return this.isCalled || copperAt(COPPERWOOD, this.hour).awake ? this.struck : undefined;
  }

  /** Listening comes first; then the same button says that it is this one. */
  use(x: number, z: number): TrapUse | undefined {
    const tree = copperTreeAt(COPPERWOOD, { x, z }, COPPERWOOD.reach);
    const at = trees[tree ?? -1];
    if (tree === undefined || !at) return undefined;
    const { ask, stopFishing } = this.options;
    const says = this.heard.has(tree) && this.guess !== tree && this.next === undefined;
    return {
      label: says ? 'Say: this one is next' : 'Listen to the tree',
      away: Math.hypot(at.x - x, at.z - z),
      use: () => {
        stopFishing();
        ask({ type: says ? 'guess' : 'listen' });
      },
    };
  }

  get lamps(): readonly THREE.Vector3[] {
    const tree = this.group.visible ? trees[this.wakes ?? -1] : undefined;
    return tree ? [new THREE.Vector3(tree.pool.x, tree.pool.y + 1, tree.pool.z)] : [];
  }

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    this.hour = hour;
    const away = Math.hypot(player.x - COPPERWOOD.x, player.z - COPPERWOOD.z);
    this.isNear = away < TOLD_WITHIN;
    this.group.visible = away < DRAWN_WITHIN && this.options.models.holds(PACK);
    if (!this.group.visible) {
      this.boltDue = false;
      return;
    }
    if (this.isNear) this.now('near', words.near);
    this.strikes(seconds, player);
    const blink = Math.floor(seconds * 6) % 2 === 0 || this.options.calm();
    this.fruits.forEach((all, i) => {
      const how = this.heard.get(i);
      const isHumming = this.next === i;
      all.forEach(({ mesh, halo }, k) => {
        const isLit = isHumming ? blink : how !== undefined && k < 3 - how;
        mesh.material = !isLit ? this.dark : isHumming ? this.bright : this.lit;
        halo.visible = isLit;
      });
    });
    const wakes = this.wakes;
    this.pools.forEach((mesh, i) => {
      mesh.visible = i === wakes;
      mesh.material = this.isCalled ? this.mine : this.awake;
    });
    const said = trees[this.guess ?? -1];
    this.ring.visible = said !== undefined;
    if (said) this.ring.position.set(said.x, said.y + 0.06, said.z);
    const pool = trees[wakes ?? -1]?.pool;
    if (!pool || seconds - this.stirred < 0.5) return;
    this.stirred = seconds;
    const way = Math.random() * Math.PI * 2;
    const far = Math.random() * 2;
    this.options.ripple(pool.x + Math.sin(way) * far * 1.2, pool.z + Math.cos(way) * far);
  }

  private strikes(seconds: number, player: THREE.Vector3): void {
    const tree = trees[this.struck ?? -1];
    if (this.boltDue && tree) {
      this.boltDue = false;
      this.boltAt = seconds;
      this.bolt.position.set(tree.x, tree.y + 4.4, tree.z);
      const away = Math.hypot(tree.x - player.x, tree.z - player.z);
      this.options.thunder(Math.max(0.15, 0.6 - away / 70));
      this.options.rest('crystalRing', tree.x, tree.z, 7);
      this.options.splash(tree.pool.x, tree.pool.z, 12, 1.2);
    }
    this.bolt.visible = !this.options.calm() && seconds - this.boltAt < BOLT;
  }
}
