import { CAVES, FOXFIRE, FOXFIRE_WITHIN, INSIDE_ROOMS } from '@fishly/content';
import { hangs, lampsLeft } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';

const PACK = 'inside-the-cuttings';
const PLACE = INSIDE_ROOMS.find(({ room }) => room.id === CAVES.cuttings.room);
const FLOOR = PLACE?.room.shape.floor ?? 1;
/** Where the ring of a lamp hangs from a hook, round the foot of its post. */
const HOOK = { x: 0.32, y: 1.52 } as const;
/** How a lamp hangs by whoever carries it: to the side, up, and how far over them its light is. */
const HAND = { aside: 0.42, up: 1.05, light: 1.5 } as const;
/** The most lamps that are carried about and drawn at once. */
const MOST_CARRIED = 10;
/** A lamp catching is heard from this near. */
const HEARD_WITHIN = 22;

/** Somebody with a lamp in their hand. */
export interface Walker {
  x: number;
  y: number;
  z: number;
  facing: number;
}

export interface CuttingFrame {
  seconds: number;
  /** The hooks with a lamp on them, as the room shows them. */
  hooks: number;
  player: Walker;
  others: readonly Walker[];
}

/**
 * The lamps of the Cuttings: the one in everybody's hand, and those that
 * somebody has left at a corner, which burn for all until dawn.
 */
export class CuttingLamps {
  readonly group = new THREE.Group();
  /** Where all of them shine from, the player's own first. */
  readonly spots: THREE.Vector3[] = [];
  private readonly own = new THREE.Vector3();
  private readonly hung: (THREE.Object3D | undefined)[] = [];
  private readonly carried: THREE.Object3D[] = [];
  private readonly hookSpots = CAVES.cuttings.hooks.map(
    ({ x, z }) => new THREE.Vector3(x + HOOK.x, FLOOR + HOOK.y - 0.1, z),
  );
  private readonly otherSpots = Array.from({ length: MOST_CARRIED }, () => new THREE.Vector3());
  private readonly foxfire: (THREE.Object3D | undefined)[] = [];
  private bits: number | undefined;
  private nextSpark = 0;
  private readonly gold = [0xfff8e2, 0xffd27a, 0xf79a3e, 0x8a4a24].map((c) => new THREE.Color(c));

  constructor(
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly playAt: (effect: Effect, x: number, z: number) => void,
  ) {
    this.group.visible = false;
  }

  /** How many burn at the corners. */
  get count(): number {
    return lampsLeft(CAVES, this.bits ?? 0);
  }

  /** The corners with no lamp yet, by their place in the list. */
  get dark(): number[] {
    return CAVES.cuttings.hooks.flatMap((_, i) => (hangs(this.bits ?? 0, i) ? [] : [i]));
  }

  /** The player has gone elsewhere: what burns when they come back is not news. */
  leave(): void {
    this.group.visible = false;
    this.bits = undefined;
    this.spots.length = 0;
  }

  /** Says whether a lamp has just been left somewhere, by anybody. */
  update({ seconds, hooks, player, others }: CuttingFrame): boolean {
    this.group.visible = true;
    if (!this.models.holds(PACK)) return false;
    const before = this.bits ?? hooks;
    this.bits = hooks;
    this.spots.length = 0;
    this.own.set(player.x, player.y + HAND.light, player.z);
    this.spots.push(this.own);
    this.hookSpots.forEach((spot, i) => {
      const on = hangs(hooks, i);
      let lamp = this.hung[i];
      if (on && !lamp) {
        lamp = this.models.spawn('cutting-lamp');
        lamp.position.set(spot.x, FLOOR + HOOK.y, spot.z);
        this.hung[i] = lamp;
        this.group.add(lamp);
      }
      if (lamp) lamp.visible = on;
      if (on) this.spots.push(spot);
      if (on === hangs(before, i)) return;
      if (Math.hypot(spot.x - player.x, spot.z - player.z) < HEARD_WITHIN) {
        this.playAt(on ? 'lampCatch' : 'lampOut', spot.x, spot.z);
      }
    });
    this.glimmer(player);
    const all = [player, ...others].slice(0, MOST_CARRIED);
    all.forEach((at, i) => {
      const lamp = this.carried[i] ?? this.models.spawn('cutting-lamp');
      if (!this.carried[i]) {
        this.carried[i] = lamp;
        this.group.add(lamp);
      }
      lamp.visible = true;
      lamp.position.set(
        at.x + Math.cos(at.facing) * HAND.aside,
        at.y + HAND.up,
        at.z - Math.sin(at.facing) * HAND.aside,
      );
      lamp.rotation.y = at.facing;
      const spot = this.otherSpots[i];
      if (i > 0 && spot) this.spots.push(spot.set(at.x, at.y + HAND.light, at.z));
    });
    for (const lamp of this.carried.slice(all.length)) lamp.visible = false;
    this.smoke(seconds, hooks);
    return hooks !== before && lampsLeft(CAVES, hooks) > lampsLeft(CAVES, before);
  }

  /** Foxfire shines for whoever is near, and shows the next turn of the way and no more. */
  private glimmer(player: Walker): void {
    FOXFIRE.forEach(({ model, x, y, z, turn, variant }, i) => {
      const isNear = Math.hypot(x - player.x, z - player.z) < FOXFIRE_WITHIN;
      let one = this.foxfire[i];
      if (isNear && !one) {
        one = this.models.spawn(model, variant);
        one.position.set(x, y, z);
        one.rotation.y = turn ?? 0;
        this.foxfire[i] = one;
        this.group.add(one);
      }
      if (one) one.visible = isNear;
    });
  }

  /** A spark off one of the lamps now and then. */
  private smoke(seconds: number, hooks: number): void {
    if (seconds < this.nextSpark) return;
    this.nextSpark = seconds + 0.35;
    const lit = this.hookSpots.filter((_, i) => hangs(hooks, i));
    const spot = lit[Math.floor(Math.random() * lit.length)];
    if (!spot) return;
    this.sparks.add({
      x: spot.x,
      y: spot.y,
      z: spot.z,
      vx: (Math.random() - 0.5) * 0.2,
      vy: 0.5,
      vz: (Math.random() - 0.5) * 0.2,
      life: 8 * SPARK_STEP,
      ramp: this.gold,
      shapes: ['dot'],
    });
  }
}
