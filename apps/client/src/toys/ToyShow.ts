import { TOYS, type Toy } from '@fishly/content';
import type { ToyMessage, ToyProblem, ToyRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ToyEffect } from '../audio/toyRecipes';
import { SPARK_STEP, Sparks } from '../effects/Sparks';
import { PALETTE } from '../models/palette';
import type { TalkExtra } from '../quests/QuestTalk';
import type { OthersFireworks } from '../ui/settings';
import { type Facing, type Point, showOf } from './shows';
import { ToysPanel, WHERE } from './ToysPanel';

const PROBLEMS: Readonly<Record<ToyProblem, string>> = {
  rest: 'Not so fast. Let that one finish.',
  enough: 'That was a good many. Give the sky a moment.',
  crowded: 'There is enough going off here already.',
  away: 'Nobody sells them here.',
  busy: 'Not with your hands full.',
  coins: 'You have not the coins for that.',
  inside: 'Not under a roof.',
  none: 'There is none left in your toy box.',
  plenty: 'You can carry no more of those.',
  trading: 'Finish your trade first.',
};

/** The most sparks of all fireworks and toys at once. */
const MOST = 420;
/** Of somebody else's when they are dimmed: which of the sparks, and how bright. */
const DIM = { every: 3, light: 0.5 };
/** Light on the ground: metres across from its middle, and how much of it there is, outer and inner. */
const GLOW = [
  { reach: 4.2, share: 0.14 },
  { reach: 2.4, share: 0.16 },
] as const;
const GLOWS = 3;

interface Lit {
  toy: Toy;
  tick: number;
  from: Point;
  by: string;
  isMine: boolean;
  hue: number;
}

export interface ToyWorld {
  me: () => string;
  ask: (request: ToyRequest) => void;
  say: (words: string) => void;
  coins: () => number;
  /** Where somebody's feet are, if they are in sight. */
  at: (id: string) => Point | undefined;
  /** The ground there, or the water. */
  ground: (x: number, z: number) => number;
  isMuted: (id: string) => boolean;
  others: () => OthersFireworks;
  lessFlashing: () => boolean;
  play: (effect: ToyEffect, isMine: boolean, x: number, z: number) => void;
  makeWay: () => boolean;
}

/** Fireworks and toys on this page: the box, the shop, and everybody's as they go off. */
export class ToyShow {
  readonly sparks = new Sparks({ most: MOST, thins: false });
  readonly group = new THREE.Group();
  readonly panel: ToysPanel;
  private readonly box = new Map<string, number>();
  private lit: Lit[] = [];
  private since = 0;
  private readonly glows: { disc: THREE.Group; left: number }[] = [];
  private readonly facing: Facing = {
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
  };

  constructor(private readonly world: ToyWorld) {
    this.group.name = 'toys';
    this.group.add(this.sparks.mesh);
    for (let i = 0; i < GLOWS; i++) {
      const disc = new THREE.Group();
      for (const { reach, share } of GLOW) {
        const material = new THREE.MeshBasicNodeMaterial({
          transparent: true,
          opacity: share,
          depthWrite: false,
          fog: false,
          blending: THREE.AdditiveBlending,
        });
        const flat = new THREE.Mesh(new THREE.CircleGeometry(reach, 28), material);
        flat.rotation.x = -Math.PI / 2;
        flat.renderOrder = 1;
        disc.add(flat);
      }
      disc.visible = false;
      this.group.add(disc);
      this.glows.push({ disc, left: 0 });
    }
    this.panel = new ToysPanel({
      rules: TOYS,
      box: () => this.box,
      coins: world.coins,
      ask: world.ask,
    });
    document.body.append(this.panel.element);
  }

  /** What a merchant who sells them has to say. */
  extras(person: string): TalkExtra[] {
    if (!TOYS.sellers.includes(person)) return [];
    return [
      {
        label: 'Any fireworks?',
        say: () => {
          // After the press that asked is over, or it would press something in the window as well.
          window.setTimeout(() => this.open('shop'), 0);
          return { lines: ['Stand well back. That is all the instructions there are.'] };
        },
      },
    ];
  }

  open(as: 'box' | 'shop'): void {
    if (this.world.makeWay()) this.panel.open(as);
  }

  hear(message: ToyMessage): void {
    switch (message.type) {
      case 'box': {
        this.box.clear();
        for (const [id, count] of Object.entries(message.box)) this.box.set(id, count);
        const { got } = message;
        const toy = got && TOYS.toys.find(({ id }) => id === got.toy);
        if (toy && got.count > 0) {
          if (this.panel.isOpen) this.panel.bought(toy, got.count);
          else this.world.say(`${toy.name}: in ${WHERE}.`);
        } else this.panel.refresh();
        break;
      }
      case 'lit':
        this.light(message);
        break;
      case 'refused':
        if (this.panel.isOpen) this.panel.say(PROBLEMS[message.problem]);
        else this.world.say(PROBLEMS[message.problem]);
        break;
    }
  }

  private light({ toy: id, by, x, z }: Extract<ToyMessage, { type: 'lit' }>): void {
    const { world } = this;
    const toy = TOYS.toys.find((one) => one.id === id);
    const isMine = by === world.me();
    if (!toy || (!isMine && (world.others() === 'none' || world.isMuted(by)))) return;
    const from = world.at(by) ?? { x: x / 10, y: world.ground(x / 10, z / 10), z: z / 10 };
    // One toy at a time in anybody's hand.
    if (toy.kind === 'toy') this.lit = this.lit.filter((one) => one.by !== by || one.toy !== toy);
    this.lit.push({ toy, tick: 0, from: { ...from }, by, isMine, hue: Math.random() });
  }

  /** How many are going off now. */
  get count(): number {
    return this.lit.length;
  }

  update(delta: number, camera: THREE.Camera, pixelsPerMetre: number): void {
    this.since = Math.min(this.since + delta, SPARK_STEP * 4);
    if (this.lit.length > 0) {
      (this.facing.right as THREE.Vector3).setFromMatrixColumn(camera.matrixWorld, 0);
      (this.facing.up as THREE.Vector3).setFromMatrixColumn(camera.matrixWorld, 1);
    }
    while (this.since >= SPARK_STEP) {
      this.since -= SPARK_STEP;
      this.step();
    }
    this.sparks.update(delta, camera, pixelsPerMetre);
  }

  private step(): void {
    for (const glow of this.glows) {
      if (glow.left > 0 && --glow.left === 0) glow.disc.visible = false;
      // The last of it is the inner part alone: one flat step down.
      const [outer] = glow.disc.children;
      if (outer) outer.visible = glow.left > 3;
    }
    for (const one of this.lit) this.stepOne(one);
    this.lit = this.lit.filter(({ tick, toy }) => tick * SPARK_STEP < toy.seconds);
  }

  private stepOne(one: Lit): void {
    const { world, facing } = this;
    const { toy, from, by, isMine, hue } = one;
    const isDim = !isMine && world.others() !== 'all';
    const told = showOf(toy.id, {
      tick: one.tick,
      ticks: Math.round(toy.seconds / SPARK_STEP),
      from,
      holder: world.at(by) ?? from,
      facing,
      random: Math.random,
      hue,
    });
    told.sparks?.forEach((spark, i) => {
      if (!isDim) this.sparks.add(spark);
      else if ((i + one.tick) % DIM.every === 0) {
        const ramp = spark.ramp.map((color) => color.clone().multiplyScalar(DIM.light));
        this.sparks.add({ ...spark, ramp });
      }
    });
    if (told.play) world.play(told.play, isMine, from.x, from.z);
    if (told.light && !isDim && !world.lessFlashing()) {
      this.shine(from, PALETTE[told.light.paint], told.light.ticks);
    }
    one.tick++;
  }

  /** Light on the ground under it, in two flat steps. */
  private shine({ x, y, z }: Point, color: number, ticks: number): void {
    const glow = this.glows.reduce((least, one) => (one.left < least.left ? one : least));
    glow.left = ticks;
    glow.disc.visible = true;
    glow.disc.position.set(x, y + 0.06, z);
    glow.disc.children.forEach((flat, i) => {
      flat.position.y = i * 0.01;
      ((flat as THREE.Mesh).material as THREE.MeshBasicNodeMaterial).color.set(color);
    });
  }

  /** The connection is gone. */
  left(): void {
    this.lit = [];
  }
}
