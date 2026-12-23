import type { FruitId, OrchardRules, OrchardTree } from '@fishly/content';
import { bearsAgain, type Fall, floats, treeAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { createRandom } from '../util/random';
import { SEEN_FAR } from '../view/seen';
import { clock } from './clock';

/** Farther off than this the trees stand still and nothing is thrown. */
const SEEN_WITHIN = SEEN_FAR;
/** Fruit that comes down from one tree. It is eaten one by one, so what is left tells the time. */
const FRUIT_A_TREE = 8;
/** How a crown rocks at each step of the sparks' clock, in radians: hard, then less and less. */
const ROCK = [0.11, -0.12, 0.1, -0.09, 0.07, -0.05, 0.03, -0.02, 0.01, 0] as const;
/** Seconds from the shake until the first fruit lets go, between one and the next, and in the air. */
const LETS_GO = 0.18;
const EACH = 0.09;
const FALLS_FOR = 0.42;
/** Metres a second that fruit goes with the stream. */
const DRIFT = 0.018;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const LEAVES = ramp('leavesLight', 'palmLeaf', 'grassDark');
const GOLD = ramp('sparkWhite', 'lantern', 'sunGold', 'brass');

interface Tree {
  rules: OrchardTree;
  root: THREE.Group;
  /** Its crown with fruit on it, and without. */
  full: THREE.Object3D;
  bare: THREE.Object3D;
  fruit: Dropped[];
  /** The fruit in the water, or that was, and when it was shaken, by the clock. */
  fell?: { fruit: FruitId; at: number };
}

interface Dropped {
  object: THREE.Object3D;
  /** Where it hung, and where it floats, from the tree. */
  from: THREE.Vector3;
  to: THREE.Vector3;
  /** Which of them goes when: 0 first. */
  turn: number;
  isDown: boolean;
  isGone: boolean;
}

export interface OrchardOptions {
  rules: OrchardRules;
  models: ModelLibrary;
  sparks: Sparks;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  sound: (name: 'treeShake' | 'fruitPlop', x: number, z: number) => void;
  /** The height of the stream at a spot. */
  waterAt: (x: number, z: number) => number;
  ask: (tree: string) => void;
}

/**
 * The trees of Windfall Orchard that can be shaken, and what lies in the
 * stream under them. The room says which was shaken and what came down; this
 * draws it: the crown rocks, leaves fly, fruit drops into the water one after
 * another and is eaten one after another, until the minute is over.
 */
export class Orchard {
  readonly group = new THREE.Group();
  private readonly trees = new Map<string, Tree>();
  private readonly random = createRandom(41);
  private seconds = 0;
  /** What was heard before the trees stood. */
  private readonly heard = new Map<string, { fruit: FruitId; at: number }>();

  constructor(private readonly options: OrchardOptions) {
    this.group.name = 'orchard';
  }

  /** Fruit has come down from a tree, `ago` seconds since. */
  fell({ tree, fruit, ago }: Fall): void {
    const at = clock() - ago;
    this.heard.set(tree, { fruit, at });
    const known = this.trees.get(tree);
    if (known) this.drop(known, fruit, at);
  }

  clear(): void {
    this.heard.clear();
    for (const tree of this.trees.values()) this.tidy(tree);
  }

  /** How long ago a tree was shaken, or longer than anything lasts. */
  private agoOf(id: string): number {
    const heard = this.heard.get(id);
    return heard ? clock() - heard.at : Number.POSITIVE_INFINITY;
  }

  /** What there is to do from where the player stands: shaking a tree that bears. */
  use(x: number, z: number): TrapUse | undefined {
    const { rules, ask } = this.options;
    const tree = treeAt(rules, x, z);
    if (!tree || !bearsAgain(rules, this.agoOf(tree.id))) return undefined;
    return {
      label: 'Shake the tree',
      away: Math.hypot(tree.x - x, tree.z - z),
      use: () => ask(tree.id),
    };
  }

  /** Fruit in the water now, for tests: each tree's, and how many are left. */
  get floating(): { tree: string; fruit: FruitId; left: number }[] {
    return [...this.trees.values()].flatMap(({ rules, fell, fruit }) =>
      fell && fruit.some(({ isGone }) => !isGone)
        ? [{ tree: rules.id, fruit: fell.fruit, left: fruit.filter((one) => !one.isGone).length }]
        : [],
    );
  }

  /** Puts the trees up once their models are here, which is when a boat comes near. */
  private build(): void {
    const { models, rules } = this.options;
    for (const tree of rules.trees) {
      const crown = `orchard-crown-${tree.bears}`;
      const root = new THREE.Group();
      root.position.set(tree.x, tree.y, tree.z);
      root.rotation.y = Math.atan2(tree.drop.x - tree.x, tree.drop.z - tree.z);
      const full = models.spawn(crown, 0);
      const bare = models.spawn(crown, 1);
      root.add(full, bare);
      this.group.add(root);
      const made: Tree = { rules: tree, root, full, bare, fruit: [] };
      this.trees.set(tree.id, made);
      const heard = this.heard.get(tree.id);
      if (heard) this.drop(made, heard.fruit, heard.at);
    }
  }

  private drop(tree: Tree, fruit: FruitId, at: number): void {
    const { models, rules, waterAt } = this.options;
    this.tidy(tree);
    tree.fell = { fruit, at };
    const version = rules.fruits.findIndex(({ id }) => id === fruit);
    const { x, y, z, drop } = tree.rules;
    const height = tree.rules.bears === 'grafted' ? 3 : 2.4;
    for (let i = 0; i < FRUIT_A_TREE; i++) {
      const round = (i / FRUIT_A_TREE) * Math.PI * 2 + this.random() * 0.5;
      const away = rules.radius * (0.25 + 0.5 * this.random());
      const to = new THREE.Vector3(
        drop.x + Math.cos(round) * away,
        0,
        drop.z + Math.sin(round) * away,
      );
      to.y = waterAt(to.x, to.z);
      // From the side of the crown that hangs over the water.
      const from = new THREE.Vector3(
        x + (drop.x - x) * 0.55 + (to.x - drop.x) * 0.55,
        y + height + this.random() * 0.8,
        z + (drop.z - z) * 0.55 + (to.z - drop.z) * 0.55,
      );
      const object = models.spawn('windfall-fruit', version);
      object.rotation.y = this.random() * 6;
      this.group.add(object);
      tree.fruit.push({ object, from, to, turn: i, isDown: false, isGone: false });
    }
    const ago = clock() - at;
    // One that was shaken before this page came: it has all come down.
    if (ago > 1.5) {
      for (const one of tree.fruit) one.isDown = true;
      return;
    }
    this.options.sound('treeShake', x, z);
    this.shed(tree, fruit === 'golden');
  }

  /** Leaves shaken loose, and gold among them if gold came down. */
  private shed({ rules: { x, y, z }, root }: Tree, isGolden: boolean): void {
    const { random } = this;
    const way = root.rotation.y;
    const count = this.options.sparks.howMany(isGolden ? 40 : 22);
    for (let i = 0; i < count; i++) {
      const out = random() * 1.7;
      const round = random() * Math.PI * 2;
      this.options.sparks.add({
        x: x + Math.sin(way) * 0.9 + Math.cos(round) * out,
        y: y + 2 + random() * 1.8,
        z: z + Math.cos(way) * 0.9 + Math.sin(round) * out,
        vx: Math.cos(round) * 0.7,
        vy: 0.2 + random() * 0.6,
        vz: Math.sin(round) * 0.7,
        gravity: 1.5,
        drag: 0.75,
        life: 1.1 + random() * 0.9,
        delay: random() * 0.35,
        ramp: isGolden && i % 2 === 0 ? GOLD : LEAVES,
        shapes: isGolden && i % 2 === 0 ? ['star', 'plus', 'dot'] : ['plus', 'dot', 'dot'],
      });
    }
  }

  private tidy(tree: Tree): void {
    for (const { object } of tree.fruit) object.removeFromParent();
    tree.fruit = [];
    delete tree.fell;
  }

  update(seconds: number, x: number, z: number): void {
    this.seconds = seconds;
    const { rules, models } = this.options;
    const [first] = rules.trees;
    if (!first) return;
    if (this.trees.size === 0) {
      if (!models.has('orchard-crown-apple') || !models.holds('islet-windfall-orchard')) return;
      this.build();
    }
    this.group.visible = Math.hypot(first.x - x, first.z - z) < SEEN_WITHIN + 40;
    if (!this.group.visible) return;
    for (const tree of this.trees.values()) this.move(tree, x, z);
  }

  private move(tree: Tree, x: number, z: number): void {
    const { rules, sound } = this.options;
    const { fell, full, bare, root } = tree;
    const ago = this.agoOf(tree.rules.id);
    const bears = bearsAgain(rules, ago);
    // Bare from the moment the fruit lets go.
    full.visible = bears || ago < LETS_GO;
    bare.visible = !full.visible;
    // Fruit that has just come back is small for a moment, a step at a time.
    const lean = ago < ROCK.length * SPARK_STEP ? (ROCK[Math.floor(ago / SPARK_STEP)] ?? 0) : 0;
    root.rotation.z = lean;
    if (!fell) return;
    if (!floats(rules, ago)) {
      this.tidy(tree);
      return;
    }
    const isNear = Math.hypot(tree.rules.x - x, tree.rules.z - z) < SEEN_WITHIN;
    for (const one of tree.fruit) {
      const { object, from, to, turn } = one;
      const since = ago - LETS_GO - turn * EACH;
      // Eaten one after another over the minute, the last of them as it ends.
      const eaten = (rules.lasts * (turn + 2)) / (FRUIT_A_TREE + 1);
      if (ago >= eaten) {
        if (!one.isGone && isNear) {
          this.options.splash(object.position.x, object.position.z, 5, 0.7);
          this.options.ripple(object.position.x, object.position.z);
        }
        one.isGone = true;
      }
      object.visible = !one.isGone && since >= 0;
      if (!object.visible) continue;
      const share = Math.min(1, since / FALLS_FOR);
      if (share < 1) {
        object.position.lerpVectors(from, to, share);
        object.position.y = from.y + (to.y - from.y) * share * share;
        continue;
      }
      if (!one.isDown) {
        one.isDown = true;
        if (isNear) {
          this.options.splash(to.x, to.z, 6, 0.9);
          this.options.ripple(to.x, to.z);
          sound('fruitPlop', to.x, to.z);
        }
      }
      // It bobs, deep at first, and goes a little way with the water.
      const bob = Math.exp(-(since - FALLS_FOR) * 2.2) * Math.cos((since - FALLS_FOR) * 9) * 0.16;
      const swim = Math.sin(this.seconds * 1.7 + turn * 2.1) * 0.03;
      const gone = (since - FALLS_FOR) * DRIFT;
      object.position.set(to.x + gone, to.y - bob + swim, to.z + gone);
      object.rotation.z = Math.sin(this.seconds * 1.2 + turn) * 0.2;
    }
  }
}
