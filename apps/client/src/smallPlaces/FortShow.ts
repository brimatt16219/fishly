import { FORTS } from '@fishly/content';
import {
  cannonAt,
  fortMark,
  fortRing,
  type MidwayMessage,
  type MidwayRequest,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';

const { cannons, rings, kettle, words } = FORTS;
const PACK = 'islet-fort-pretend';
const DRAWN_WITHIN = SEEN_FAR + 24;
const TOLD_WITHIN = 24;
/** How high flat things lie over the sea, so that no wave takes them. */
const FILM = 0.1;
/** The muzzle of a cannon, over its spot and before it. */
const MUZZLE = { up: 1.15, out: 0.95 } as const;
const STARS = 5;
const PUFFS = 6;
/** How often it is said that a ball hit nothing, or both forts hit one after the other. */
const TELLS = 3;

type Heard = Extract<MidwayMessage, { type: 'forts' | 'shot' | 'shot-missed' }>;
interface Ball {
  mesh: THREE.Mesh;
  from: THREE.Vector3;
  to: THREE.Vector3;
  at: number;
}

export interface FortOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
}

/** Something flat and see-through, in one colour. */
const film = (color: number | string, opacity: number): THREE.MeshBasicNodeMaterial => {
  const material = new THREE.MeshBasicNodeMaterial({ color, transparent: true, opacity });
  material.depthWrite = false;
  return material;
};

/**
 * Fort Pretend as the page shows it: the rings that drift, the mark that goes round before
 * whoever stands by a cannon, balls in the air, fish that see stars, and how warm the kettle
 * is. Whether anything was hit it hears from the room.
 */
export class FortShow {
  readonly group = new THREE.Group();
  /** The room's clock less the page's, in seconds. */
  private ahead = 0;
  private seconds = 0;
  private isKnown = false;
  private heat = 0;
  private teaUntil = 0;
  private dazed: ({ x: number; z: number; until: number } | null)[] = [];
  private firedAt = -10;
  private isTold = false;
  private readonly times = new Map<string, number>();
  private readonly rings: THREE.Object3D[] = [];
  private readonly barrels: THREE.Object3D[] = [];
  private readonly mark = new THREE.Group();
  private readonly balls: Ball[] = [];
  private readonly stars: { group: THREE.Group; all: THREE.Mesh[] }[];
  private readonly pips: THREE.Mesh[] = [];
  private readonly cold = new THREE.MeshBasicNodeMaterial({ color: PALETTE.iron });
  private readonly warm = new THREE.MeshBasicNodeMaterial({ color: PALETTE.emberGold, fog: false });
  private readonly puffs: THREE.Mesh[] = [];

  constructor(private readonly options: FortOptions) {
    this.group.name = 'fort-pretend';
    this.group.visible = false;
    const white = film(PALETTE.paintWhite, 0.9);
    const red = film(PALETTE.paintRed, 0.95);
    const flat = (inner: number, outer: number, paint: THREE.Material): THREE.Mesh => {
      const mesh = new THREE.Mesh(
        new THREE.RingGeometry(inner, outer, 16).rotateX(-Math.PI / 2),
        paint,
      );
      mesh.renderOrder = 3;
      return mesh;
    };
    this.mark.add(flat(0.62, 0.86, white), flat(0, 0.24, red));
    this.mark.visible = false;
    this.group.add(this.mark);
    const pale = film(PALETTE.glassPale, 0.42);
    const star = new THREE.OctahedronGeometry(0.17);
    const gold = new THREE.MeshBasicNodeMaterial({ color: PALETTE.lampYellow, fog: false });
    this.stars = rings.map(() => {
      const group = new THREE.Group();
      const disc = flat(0, FORTS.daze.r, pale);
      disc.renderOrder = 1;
      const all = Array.from({ length: STARS }, () => new THREE.Mesh(star, gold));
      group.add(disc, ...all);
      group.visible = false;
      this.group.add(group);
      return { group, all };
    });
    const pip = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < FORTS.heat.full; i++) {
      const way = ((i + 0.5) / FORTS.heat.full) * Math.PI * 2;
      const mesh = new THREE.Mesh(pip, this.cold);
      mesh.position.set(kettle.x + Math.sin(way) * 1.25, 0.62, kettle.z + Math.cos(way) * 1.25);
      this.pips.push(mesh);
      this.group.add(mesh);
    }
    const cloud = new THREE.IcosahedronGeometry(0.42, 1);
    const steam = film(PALETTE.cloudWhite, 0.62);
    for (let i = 0; i < PUFFS; i++) {
      const mesh = new THREE.Mesh(cloud, steam);
      mesh.renderOrder = 4;
      mesh.visible = false;
      this.puffs.push(mesh);
      this.group.add(mesh);
    }
  }

  private get now(): number {
    return this.seconds + this.ahead;
  }

  private get isTea(): boolean {
    return this.now < this.teaUntil;
  }

  hear(message: Heard): void {
    const { say, rest } = this.options;
    if (message.type === 'shot') {
      this.shot(message);
      return;
    }
    if (message.type === 'shot-missed') {
      this.tell('miss', words.miss);
      return;
    }
    this.ahead = message.now - this.seconds;
    this.isKnown = true;
    this.heat = message.heat;
    this.teaUntil = message.tea === undefined ? 0 : message.now + message.tea;
    this.dazed = message.dazed.map((one) => one && { ...one, until: message.now + one.left });
    if (message.over) say(words.over, 5);
    const { hit } = message;
    if (!hit) return;
    const spot = message.dazed[hit.ring];
    if (spot) this.options.splash(spot.x, spot.z, 16, 1.5);
    rest('ringHit', spot?.x ?? kettle.x, spot?.z ?? kettle.z, message.heat);
    if (hit.boils) {
      rest('kettleSings', kettle.x, kettle.z);
      say(words.boils, 7);
    } else if (hit.pair) this.tell('pair', words.pair);
    else if (hit.mine) this.tell('hit', words.hit);
  }

  private tell(key: string, line: string): void {
    const times = this.times.get(key) ?? 0;
    this.times.set(key, times + 1);
    if (times < TELLS) this.options.say(line, 5);
  }

  private shot({ side, x, z }: Extract<Heard, { type: 'shot' }>): void {
    const cannon = cannons[side];
    if (!cannon || !this.group.visible) return;
    const way = Math.atan2(x - cannon.x, z - cannon.z);
    const from = new THREE.Vector3(
      cannon.x + Math.sin(way) * MUZZLE.out,
      cannon.y + MUZZLE.up,
      cannon.z + Math.cos(way) * MUZZLE.out,
    );
    const free = this.balls.find(({ mesh }) => !mesh.visible);
    const ball = free ?? {
      mesh: new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.26, 1),
        new THREE.MeshBasicNodeMaterial({ color: PALETTE.poolTurquoise }),
      ),
      from,
      to: new THREE.Vector3(),
      at: 0,
    };
    if (!free) {
      this.balls.push(ball);
      this.group.add(ball.mesh);
    }
    ball.from = from;
    ball.to.set(x, 0, z);
    ball.at = this.seconds;
    ball.mesh.visible = true;
    this.options.rest('cannonPop', cannon.x, cannon.z);
  }

  clear(): void {
    this.isKnown = false;
    this.heat = 0;
    this.teaUntil = 0;
    this.dazed = [];
  }

  /** How it stands, for tests and for looking at it: `aims` is how far the mark of either cannon is from a ring that it could hit. */
  get state() {
    const { heat, isTea, now } = this;
    const aims = cannons.map((_, side) => {
      const mark = fortMark(FORTS, side, now);
      const free = rings.flatMap((_ring, i) =>
        (this.dazed[i]?.until ?? 0) > now ? [] : [fortRing(FORTS, i, now + FORTS.flight)],
      );
      return Math.min(99, ...free.map(({ x, z }) => Math.hypot(mark.x - x, mark.z - z)));
    });
    return { heat, isTea, dazed: this.dazed, aims, now };
  }

  use(x: number, z: number): TrapUse | undefined {
    const side = this.isKnown ? cannonAt(FORTS, { x, z }, FORTS.reach) : undefined;
    const cannon = cannons[side ?? -1];
    if (!cannon || this.isTea) return undefined;
    return {
      label: this.seconds - this.firedAt < FORTS.reload ? 'Filling up...' : 'Fire!',
      away: Math.hypot(cannon.x - x, cannon.z - z),
      use: () => {
        if (this.seconds - this.firedAt < FORTS.reload) return;
        this.firedAt = this.seconds;
        this.options.stopFishing();
        this.options.ask({ type: 'fire', at: this.now });
      },
    };
  }

  private build(): boolean {
    if (this.rings.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    rings.forEach((_, i) => {
      this.rings.push(models.spawn('fort-ring', i));
    });
    for (const { x, y, z } of cannons) {
      const barrel = models.spawn('fort-barrel');
      barrel.position.set(x, y, z);
      this.barrels.push(barrel);
    }
    this.group.add(...this.rings, ...this.barrels);
    return true;
  }

  update(seconds: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    const away = Math.hypot(player.x - FORTS.x, player.z - FORTS.z);
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.isTold = false;
      for (const { mesh } of this.balls) mesh.visible = false;
      return;
    }
    if (!this.isTold && away < TOLD_WITHIN) {
      this.isTold = true;
      this.options.say(words.near, 8);
    }
    const { now, isTea } = this;
    this.rings.forEach((ring, i) => {
      const { x, z } = fortRing(FORTS, i, now);
      ring.position.set(x, 0.02 + 0.06 * Math.sin(seconds * 1.7 + i * 2), z);
      ring.visible = (this.dazed[i]?.until ?? 0) <= now;
    });
    this.stars.forEach(({ group, all }, i) => {
      const at = this.dazed[i];
      group.visible = at !== undefined && at !== null && at.until > now;
      if (!at || !group.visible) return;
      group.position.set(at.x, FILM, at.z);
      all.forEach((mesh, k) => {
        const way = (k / STARS) * Math.PI * 2 + seconds * 1.6;
        mesh.position.set(Math.sin(way) * 1.5, 0.75, Math.cos(way) * 1.5);
      });
    });
    const mine = this.isKnown && !isTea ? cannonAt(FORTS, player, FORTS.reach) : undefined;
    this.barrels.forEach((barrel, side) => {
      // The other fort's barrel is still until somebody is there, or the page would seem to play by itself.
      const to = side === mine ? fortMark(FORTS, side, now) : { x: FORTS.x, z: FORTS.z };
      barrel.rotation.y = Math.atan2(to.x - barrel.position.x, to.z - barrel.position.z);
    });
    this.mark.visible = mine !== undefined;
    if (mine !== undefined) {
      const { x, z } = fortMark(FORTS, mine, now);
      this.mark.position.set(x, FILM + 0.04, z);
    }
    for (const ball of this.balls) {
      const share = (seconds - ball.at) / FORTS.flight;
      if (!ball.mesh.visible) continue;
      ball.mesh.position.lerpVectors(ball.from, ball.to, Math.min(1, share));
      ball.mesh.position.y += Math.sin(Math.min(1, share) * Math.PI) * 2.6;
      if (share < 1) continue;
      ball.mesh.visible = false;
      this.options.splash(ball.to.x, ball.to.z, 8, 0.9);
    }
    this.pips.forEach((mesh, i) => {
      mesh.material = isTea || i < this.heat ? this.warm : this.cold;
    });
    this.puffs.forEach((mesh, i) => {
      const share = (seconds * 0.34 + i / PUFFS) % 1;
      mesh.visible = isTea || (this.heat >= FORTS.heat.full - 2 && i % 3 === 0);
      mesh.position.set(kettle.x + 0.7 + share * 0.9, 2.1 + share * 2.6, kettle.z);
      mesh.scale.setScalar(0.5 + share);
    });
  }
}
