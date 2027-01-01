import { INSIDE_ROOMS, type PlacedRoom } from '@fishly/content';
import { abs, attribute, float, mx_noise_float, positionWorld, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { GloweringEffect } from '../audio/gloweringRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { createRandom } from '../util/random';

type FloatNode = THREE.Node<'float'>;

export interface CaveLifeOptions {
  models: ModelLibrary;
  isCalm: () => boolean;
  floorAt: (x: number, z: number) => number;
  isWater: (x: number, z: number) => boolean;
  /** Whether somebody could stand there. */
  isFree?: (x: number, z: number) => boolean;
  ring: (x: number, z: number) => void;
  play: (effect: GloweringEffect, x: number, z: number, note?: number) => void;
}

/** Which moths, newts and crabs a cave has: how many, and in which of their colours. */
const LIVES: Readonly<
  Record<string, { moths?: [count: number, form: number]; crawls?: [count: number, form: number] }>
> = {
  'glow-nave': { crawls: [5, 0] },
  'glow-curtain': { moths: [4, 1], crawls: [5, 3] },
  'glow-garden': { moths: [9, 0], crawls: [5, 2] },
  'glow-points': { crawls: [6, 1] },
  'glow-well': { moths: [6, 1] },
  'glow-parlour': { moths: [7, 2], crawls: [7, 1] },
  'glow-shallows': { moths: [4, 1], crawls: [6, 0] },
  'glow-siding': { crawls: [4, 4] },
  'glow-reach': { moths: [5, 1] },
  'glow-beams': { crawls: [5, 3] },
  'glow-last': { moths: [8, 2], crawls: [5, 2] },
};
/** From this near a newt lights up, and from this near it moves on. */
const SEES = 5;
const SHY = 1.7;

interface Crawler {
  body: THREE.Group;
  light: THREE.Object3D | undefined;
  home: { x: number; z: number };
  goal: { x: number; z: number };
  lit: number;
}
interface Moth {
  body: THREE.Group;
  x: number;
  z: number;
  wide: number;
  pace: number;
  start: number;
}
interface Built {
  group: THREE.Group;
  moths: Moth[];
  crawlers: Crawler[];
}

/** What lives in the caverns and what the water throws on their walls. One cave is there at a time. */
export class CaveLife {
  readonly group = new THREE.Group();
  private readonly built = new Map<string, Built>();
  private readonly time = uniform(0);
  private readonly sin = uniform(0);
  private readonly cos = uniform(1);
  private readonly net = this.netMaterial();
  private dripAt = 0;
  private drips = 0;
  private isReady = false;

  constructor(private readonly options: CaveLifeOptions) {
    this.group.name = 'glowering life';
  }

  build(): void {
    this.isReady = true;
  }

  update(
    room: string,
    delta: number,
    seconds: number,
    player: { x: number; z: number },
    yaw: number,
  ): void {
    if (!this.isReady) return;
    this.time.value = seconds;
    this.sin.value = Math.sin(yaw);
    this.cos.value = Math.cos(yaw);
    if (!this.built.has(room)) {
      const place = INSIDE_ROOMS.find((one) => one.room.id === room);
      if (place) this.built.set(room, this.people(place));
    }
    for (const [id, { group }] of this.built) group.visible = id === room;
    const here = this.built.get(room);
    if (!here) return;
    for (const moth of here.moths) this.fly(moth, seconds);
    for (const crawler of here.crawlers) this.crawl(crawler, delta, player);
    this.drip(seconds, player);
  }

  private fly({ body, x, z, wide, pace, start }: Moth, seconds: number): void {
    const t = seconds * pace + start;
    const at = (s: number): [number, number] => [
      x + wide * (Math.sin(s) + 0.5 * Math.sin(s * 2.3 + start)),
      z + wide * (Math.cos(s * 0.8) + 0.4 * Math.sin(s * 1.7)),
    ];
    const [px, pz] = at(t);
    const [qx, qz] = at(t + 0.05);
    const y = this.options.floorAt(x, z) + 2.4 + 0.9 * Math.sin(t * 1.9);
    body.position.set(px, y, pz);
    body.rotation.y = Math.atan2(qx - px, qz - pz);
    // Its wings: it is one shape, so it narrows and widens.
    body.scale.x = 0.45 + 0.55 * Math.abs(Math.sin(seconds * 7 + start));
  }

  private crawl(one: Crawler, delta: number, player: { x: number; z: number }): void {
    const { body, light, home, goal } = one;
    const { position } = body;
    const away = Math.hypot(position.x - player.x, position.z - player.z);
    // The light comes and goes softly, whoever walks by.
    one.lit = Math.max(0, Math.min(1, one.lit + (away < SEES ? delta * 1.6 : -delta * 0.6)));
    if (light) {
      light.visible = one.lit > 0.05;
      light.scale.setScalar(0.3 + 0.7 * one.lit);
    }
    if (away < SHY) {
      const a = Math.atan2(position.x - player.x, position.z - player.z);
      const [x, z] = [position.x + Math.sin(a) * 2, position.z + Math.cos(a) * 2];
      if (this.isDry(x, z, position.y)) Object.assign(goal, { x, z });
    } else if (away > SEES * 1.6) Object.assign(goal, home);
    const [dx, dz] = [goal.x - position.x, goal.z - position.z];
    const left = Math.hypot(dx, dz);
    if (left < 0.05) return;
    const go = Math.min(left, delta * 1.9);
    position.x += (dx / left) * go;
    position.z += (dz / left) * go;
    body.rotation.y = Math.atan2(dx, dz);
  }

  private isDry(x: number, z: number, y: number): boolean {
    const { isFree, floorAt, isWater } = this.options;
    return !isWater(x, z) && isFree?.(x, z) !== false && Math.abs(floorAt(x, z) - y) < 0.1;
  }

  /** A drop falls from the roof now and then, on water that one can see. */
  private drip(seconds: number, player: { x: number; z: number }): void {
    if (seconds < this.dripAt) return;
    this.dripAt = seconds + 0.7 + Math.random() * 2;
    for (let tries = 0; tries < 5; tries++) {
      const a = Math.random() * Math.PI * 2;
      const far = 3 + Math.random() * 13;
      const [x, z] = [player.x + Math.sin(a) * far, player.z + Math.cos(a) * far];
      if (!this.options.isWater(x, z)) continue;
      this.options.ring(x, z);
      if (this.drips++ % 2 === 0) this.options.play('caveDrip', x, z, this.drips);
      return;
    }
  }

  // ------------------------------------------------------------ what a cave has

  private people(place: PlacedRoom): Built {
    const { room, sea } = place;
    const { models, floorAt } = this.options;
    const group = new THREE.Group();
    this.group.add(group);
    const { moths, crawls } = LIVES[room.id] ?? {};
    const random = createRandom(room.id.length * 97 + room.id.charCodeAt(6));
    const { shell } = room.shape;
    const wide = Math.max(...shell.map(([x]) => Math.abs(x)));
    const deep = Math.max(...shell.map(([, z]) => Math.abs(z)));
    const spot = (): { x: number; z: number } => ({
      x: sea.x + (random() * 2 - 1) * wide,
      z: sea.z + (random() * 2 - 1) * deep,
    });
    const built: Built = { group, moths: [], crawlers: [] };
    for (let i = 0; i < (moths?.[0] ?? 0); i++) {
      const body = models.spawn('cave-moth', moths?.[1] ?? 0);
      group.add(body);
      const { x, z } = spot();
      built.moths.push({
        ...{ body, x: sea.x + (x - sea.x) * 0.7, z: sea.z + (z - sea.z) * 0.7 },
        ...{ wide: 1.6 + random() * 2.4, pace: 0.35 + random() * 0.3, start: random() * 9 },
      });
    }
    const [count, form] = crawls ?? [0, 0];
    for (let tries = 0; tries < 400 && built.crawlers.length < count; tries++) {
      const home = spot();
      const y = floorAt(home.x, home.z);
      if (!this.isDry(home.x, home.z, y) || !this.options.isFree) continue;
      if (built.crawlers.some((one) => Math.hypot(one.home.x - home.x, one.home.z - home.z) < 7)) {
        continue;
      }
      const body = form < 3 ? models.spawn('cave-newt', form) : models.spawn('cave-crab', form - 3);
      body.position.set(home.x, y, home.z);
      body.rotation.y = random() * 6;
      group.add(body);
      const light = body.children.find(({ name }) => name === 'flame');
      built.crawlers.push({ body, light, home, goal: { ...home }, lit: 0 });
    }
    const net = this.netOf(place);
    if (net) group.add(net);
    return built;
  }

  /** The bright net that moving water throws on the rock behind it: strips along the walls that stand by water. */
  private netOf({ room, sea }: PlacedRoom): THREE.Mesh | undefined {
    const pools = room.pools ?? [];
    const { shell } = room.shape;
    const light = new THREE.Color(pools.find(({ glow }) => glow)?.glow?.light ?? 0xffffff);
    const [spots, ways, ups, tints]: number[][] = [[], [], [], []];
    const count = shell.length;
    let area = 0;
    shell.forEach(([x, z], i) => {
      const [bx, bz] = shell[(i + 1) % count] ?? [x, z];
      area += x * bz - bx * z;
    });
    const inward = area > 0 ? 1 : -1;
    shell.forEach(([ax, az], i) => {
      const [bx, bz] = shell[(i + 1) % count] ?? [ax, az];
      const long = Math.hypot(bx - ax, bz - az);
      if (long < 0.2) return;
      const [nx, nz] = [(-(bz - az) / long) * inward, ((bx - ax) / long) * inward];
      const [mx, mz] = [sea.x + (ax + bx) / 2, sea.z + (az + bz) / 2];
      const isNear = [2.5, 4.5, 7].some((far) =>
        this.options.isWater(mx + nx * far, mz + nz * far),
      );
      if (!isNear) return;
      const corner = (s: 0 | 1, up: 0 | 1): void => {
        spots?.push(sea.x + (s ? bx : ax) + nx * 0.5, up * 6, sea.z + (s ? bz : az) + nz * 0.5);
        ways?.push(nx, nz);
        ups?.push(up);
        tints?.push(light.r, light.g, light.b);
      };
      for (const [s, up] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ] as const)
        corner(s, up);
    });
    if (!spots?.length) return undefined;
    const shape = new THREE.BufferGeometry();
    const set = (name: string, values: number[] | undefined, size: number): void => {
      shape.setAttribute(name, new THREE.Float32BufferAttribute(values ?? [], size));
    };
    set('position', spots, 3);
    set('way', ways, 2);
    set('up', ups, 1);
    set('color', tints, 3);
    const mesh = new THREE.Mesh(shape, this.net);
    mesh.frustumCulled = false;
    return mesh;
  }

  private netMaterial(): THREE.MeshBasicNodeMaterial {
    const material = new THREE.MeshBasicNodeMaterial({
      ...{ vertexColors: true, side: THREE.DoubleSide, fog: false },
    });
    const way = attribute('way', 'vec2') as unknown as THREE.Node<'vec2'>;
    const up = attribute('up', 'float') as unknown as FloatNode;
    // A wall that is left out before the camera has no light on it either.
    const faces = way.x.mul(this.sin).add(way.y.mul(this.cos)).greaterThan(0.05);
    const line = abs(
      mx_noise_float(vec3(positionWorld.mul(0.8).add(vec3(0, 0, this.time.mul(0.1))))),
    );
    const thin = float(0.045).mul(float(1).sub(up));
    material.maskNode = faces.and(line.lessThan(thin));
    return material;
  }
}
