import { UNMOVED } from '@fishly/content';
import { ISLETS, UNMOVED_AT } from '@fishly/content/lanternquay';
import {
  type GardenState,
  gardenStands,
  gardenWater,
  gardenWays,
  type Looker,
  type MidwayMessage,
  newGarden,
  seenNow,
  stepGarden,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { SmallEffect } from '../audio/smallRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import { SEEN_FAR } from '../view/seen';
import { moveLava } from '../water/level';
import { poolShape } from '../water/Pools';

const PACK = 'islet-the-unmoved';
const DRAWN_WITHIN = SEEN_FAR + 34;
const HEARD_WITHIN = 34;
const PIXEL = 1 / 16;
/** How high a plinth is, and how deep a hedge goes down. */
const PLINTH = 0.62;
const HEDGE = 1.62;
/** Metres a second at which a hedge sinks or grows. */
const SINKS = 0.9;
/** How high the pool in the court stands when it is there, and how far down it is while it is not. */
const POOL_DOWN = 0.6;
/** The room says how it stands twice a second. This much of what is between is made up in each second. */
const CATCHES_UP = 6;
/** Nobody walks so far in one frame: the hedge has handed them out. */
const CARRIED = 1.6;
/** No hedge moves anybody further than this. */
const ASIDE = 5;

export interface UnmovedOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  /** Everybody in the garden as this page sees them, the player among them. */
  lookers: () => Looker[];
  /** Which way the camera looks, for the eye over whoever is seen. */
  yaw: () => number;
}

interface Statue {
  object: THREE.Object3D;
  eye: THREE.Object3D;
  x: number;
  z: number;
  facing: number;
  /** How far up its plinth it still is, from 0 to 1. */
  up: number;
}

const turnTo = (from: number, to: number, most: number): number => {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.sign(gap) * Math.min(Math.abs(gap), most);
};

/**
 * The garden of the Unmoved: its twelve statues, the hedges that go down into the ground,
 * and the pool in the court. The room says twice a second how it all stands; in between the
 * page steps the same rule, so that a statue stops on the page as soon as somebody turns round.
 */
export class UnmovedShow {
  readonly group = new THREE.Group();
  private state: GardenState = newGarden(UNMOVED);
  private statues: Statue[] = [];
  private readonly gates: { object: THREE.Object3D; id: string; down: number }[] = [];
  private pool: { mesh: THREE.Mesh; y: number } | undefined;
  private filled = 0;
  private readonly lantern = new THREE.Vector3();
  private heard = false;
  private last: { x: number; z: number } | undefined;
  private stepped = 0;
  private waits = 0;

  constructor(private readonly options: UnmovedOptions) {
    this.group.name = 'the-unmoved';
    this.group.visible = false;
    moveLava((habitat) =>
      habitat === UNMOVED.habitat && this.pool
        ? this.pool.y - POOL_DOWN * (1 - this.filled)
        : undefined,
    );
  }

  hear({ garden, events = [] }: Extract<MidwayMessage, { type: 'unmoved' }>): void {
    this.state = garden;
    this.heard = true;
    if (!this.group.visible) return;
    const { say, rest, sound } = this.options;
    const { words } = UNMOVED;
    const { x, z } = this.lantern;
    for (const event of events) {
      if (event === 'night') {
        say(words.night, 7);
        rest('ropeCreak', UNMOVED_AT.x, UNMOVED_AT.z);
      } else if (event === 'walks') say(words.walks, 8);
      else if (event === 'dark') {
        say(words.dark, 6);
        rest('chip', x, z);
      } else if (event === 'rest') {
        say(words.rest, 5);
        rest('crystalHum', x, z);
      } else if (event === 'opens') {
        say(words.opens, 7);
        rest('basinFills', x, z);
      } else if (event === 'late') say(words.late, 6);
      else if (event === 'dawn') {
        say(words.dawn, 6);
        sound('chairRocks', UNMOVED_AT.x, UNMOVED_AT.z);
      }
    }
  }

  clear(): void {
    this.state = newGarden(UNMOVED);
    this.heard = false;
    this.last = undefined;
  }

  /** The hedges that stand open, as the room has it. */
  get ways(): string[] {
    return gardenWays(UNMOVED, this.state);
  }

  water<W extends Parameters<typeof gardenWater>[1]>(water: W): W | undefined {
    return gardenWater(UNMOVED, water, this.state.isNight && this.state.isOpen);
  }

  /** How it stands, for tests and for looking at it. */
  get now(): GardenState & { stands: Looker[]; seen: boolean[] } {
    return {
      ...this.state,
      stands: gardenStands(UNMOVED, this.state),
      seen: seenNow(UNMOVED, this.state, this.options.lookers()),
    };
  }

  /** Her lantern, while it burns. */
  get lamps(): readonly THREE.Vector3[] {
    return this.group.visible && this.state.isNight && this.state.dark === 0 ? [this.lantern] : [];
  }

  private build(): boolean {
    if (this.statues.length > 0) return true;
    const { models } = this.options;
    if (!models.holds(PACK)) return false;
    this.statues = UNMOVED.plinths.map(({ x, z }, i) => {
      const object = models.spawn('unmoved-statue', i);
      const eye = models.spawn('unmoved-eye');
      eye.visible = false;
      this.group.add(object, eye);
      return { object, eye, x, z, facing: 0, up: 1 };
    });
    for (const { id, x, z, along } of UNMOVED.gates) {
      const object = models.spawn('unmoved-gate');
      object.position.set(x, UNMOVED.y, z);
      object.rotation.y = along === 'z' ? Math.PI / 2 : 0;
      this.group.add(object);
      this.gates.push({ object, id, down: this.ways.includes(id) ? 1 : 0 });
    }
    const pools = ISLETS.find(({ id }) => id === UNMOVED.place)?.pools ?? [];
    const pool = pools.find(({ habitat }) => habitat === UNMOVED.habitat);
    if (pool) {
      const material = new ToonMaterial({ transparent: true });
      material.color.set(PALETTE.poolDeep);
      material.emissive.set(PALETTE.poolTurquoise);
      material.emissiveIntensity = 0.22;
      material.opacity = 0.86;
      const mesh = new THREE.Mesh(poolShape(pool), material);
      mesh.receiveShadow = true;
      mesh.renderOrder = 1;
      this.group.add(mesh);
      this.pool = { mesh, y: pool.y };
    }
    return true;
  }

  update(seconds: number, delta: number, player: THREE.Vector3): void {
    const away = Math.hypot(player.x - UNMOVED_AT.x, player.z - UNMOVED_AT.z);
    const was = this.group.visible;
    this.group.visible = away < DRAWN_WITHIN && this.build();
    if (!this.group.visible) {
      this.last = undefined;
      return;
    }
    const lookers = this.options.lookers();
    if (this.heard) this.state = stepGarden(UNMOVED, this.state, lookers, delta).state;
    const seen = seenNow(UNMOVED, this.state, lookers);
    const share = was ? Math.min(1, CATCHES_UP * delta) : 1;
    this.stand(seconds, delta, share, seen, player);
    this.open(was ? delta : 99);
    if (away < HEARD_WITHIN) this.tell(player, delta);
    else this.last = undefined;
  }

  private stand(
    seconds: number,
    delta: number,
    share: number,
    seen: readonly boolean[],
    player: THREE.Vector3,
  ): void {
    const yaw = this.options.yaw();
    const { isNight, lantern, snuffer, others } = this.state;
    const first = newGarden(UNMOVED, this.state.plan).lantern;
    const stands = gardenStands(UNMOVED, this.state);
    let walks = 0;
    this.statues.forEach((statue, i) => {
      const home = UNMOVED.plinths[i];
      const metres = i === 0 ? lantern - first : i === 1 ? snuffer : (others[i - 2] ?? 0);
      const isHome = metres < 0.05;
      const spot = isHome ? home : stands[i];
      if (!spot) return;
      const isSeen = seen[i] === true;
      const [dx, dz] = [spot.x - statue.x, spot.z - statue.z];
      const far = Math.hypot(dx, dz);
      statue.x += dx * share;
      statue.z += dz * share;
      statue.up += ((isHome ? 1 : 0) - statue.up) * share;
      const isWalking = far > 0.02 && !isSeen;
      if (isWalking) {
        walks++;
        statue.facing = turnTo(statue.facing, Math.atan2(dx, dz), 5 * delta);
      } else if (!isNight) statue.facing = turnTo(statue.facing, 0, isSeen ? 0 : 3 * delta);
      else if (!isSeen) {
        // Whoever has arrived looks at whoever is there, and is looking so when one turns round.
        const to = Math.atan2(player.x - statue.x, player.z - statue.z);
        statue.facing = turnTo(statue.facing, to, 1.5 * delta);
      }
      const { object, eye } = statue;
      object.position.set(statue.x, UNMOVED.y + PLINTH * statue.up, statue.z);
      object.rotation.y = statue.facing;
      // From one corner of its foot to the other, as one walks a wardrobe.
      object.rotation.z = isWalking ? (Math.floor(seconds * 5 + i) % 2 ? 0.07 : -0.07) : 0;
      eye.visible = isNight && isSeen;
      if (eye.visible) {
        eye.position.set(statue.x, object.position.y + 2.45, statue.z);
        eye.rotation.y = yaw;
      }
    });
    const [she] = this.statues;
    if (she) this.lantern.set(she.x, UNMOVED.y + 1.2, she.z);
    // Stone on gravel, for whoever has their back to it.
    if (walks > 0 && seconds - this.stepped > 0.42) {
      this.stepped = seconds;
      const one = this.statues[Math.floor(Math.random() * 2)] ?? she;
      if (one) this.options.sound('plankDown', one.x, one.z);
    }
  }

  private open(delta: number): void {
    const { ways } = this;
    for (const gate of this.gates) {
      const goal = ways.includes(gate.id) ? 1 : 0;
      const gap = goal - gate.down;
      gate.down += Math.sign(gap) * Math.min(Math.abs(gap), (SINKS / HEDGE) * delta);
      const y = Math.round((gate.down * HEDGE) / PIXEL) * PIXEL;
      gate.object.position.y = UNMOVED.y - y;
      gate.object.visible = gate.down < 1;
    }
    const goal = this.state.isNight && this.state.isOpen ? 1 : 0;
    const gap = goal - this.filled;
    this.filled += Math.sign(gap) * Math.min(Math.abs(gap), 0.4 * delta);
    if (this.pool) {
      this.pool.mesh.visible = this.filled > 0;
      this.pool.mesh.position.y = -Math.round((POOL_DOWN * (1 - this.filled)) / PIXEL) * PIXEL;
    }
  }

  /** What is said to whoever has left her standing alone, or was handed out by a hedge. */
  private tell(player: THREE.Vector3, delta: number): void {
    const before = this.last;
    this.last = { x: player.x, z: player.z };
    const { state } = this;
    const { words } = UNMOVED;
    const jump = before ? Math.hypot(player.x - before.x, player.z - before.z) : 0;
    if (jump > CARRIED) {
      const { out } = UNMOVED;
      // A hedge moves people a step, and the court hands them out at one spot. Nothing else is said here.
      if (Math.hypot(player.x - out.x, player.z - out.z) < 1) this.options.say(words.carried, 5);
      else if (jump < ASIDE) this.options.say(words.aside, 5);
      this.waits = 0;
      return;
    }
    const isUnderWay =
      state.isNight && !state.isOpen && state.lantern > newGarden(UNMOVED, state.plan).lantern;
    const far = Math.hypot(player.x - this.lantern.x, player.z - this.lantern.z);
    if (!isUnderWay || far <= UNMOVED.company) {
      this.waits = 0;
      return;
    }
    const waited = this.waits;
    this.waits += delta;
    if (waited < 8 && this.waits >= 8) this.options.say(words.alone, 5);
  }
}
