import { FISH, STALLS } from '@fishly/content';
import type { StallGood, StallMessage, StallRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { designOf } from '../fish/design';
import { FishModel } from '../fish/FishModel';
import type { ModelLibrary } from '../models/ModelLibrary';
import { stallOf } from './stallWords';

type Stalls = Extract<StallMessage, { type: 'stalls' }>;

/** How many things lie on one counter, and how far apart, in metres. */
const SHOWN = 4;
const APART = 0.54;
/** The counter of the model `isle-own-stall`: how high, and how far before its middle. */
const COUNTER = { y: 0.87, z: 0.55 } as const;
/** A fish on the counter is as large as fits there. */
const FISH_FITS = { long: 0.78, high: 0.42 } as const;
const BOBBER_SCALE = 1.4;
/** How near the name over a stall shows, and how high it stands. */
const NAMED_WITHIN = 4.5;
const NAME_AT = 2.9;
/** Whoever is on the rafts asks this often what is on the stalls, in seconds. */
const LOOK_EVERY = 30;
/** A little inside the room's reach. */
const NEAR = STALLS.reach - 0.2;

export interface StallShowOptions {
  models: ModelLibrary;
  bobber: (id: string) => THREE.Object3D;
  request: (request: StallRequest) => void;
  /** The layer of name tags, drawn by the page over the game. */
  names: HTMLElement;
}

interface Table {
  readonly group: THREE.Group;
  readonly tag: HTMLElement;
  /** Whose stall stands there: a name, their own, or nothing. */
  name: string;
  isOwn: boolean;
  /** What lies on it, to tell when it changes. */
  laid: string;
  fish: FishModel[];
}

/**
 * Players' stalls as they stand on the front rafts of Raftmarket: a few of each
 * one's things on its counter and its owner's name over it. Everything hangs from the
 * rafts and goes where they go.
 */
export class StallShow {
  readonly group = new THREE.Group();
  private readonly tables: Table[];
  private seen: Stalls | undefined;
  private askAt = 0;
  private readonly point = new THREE.Vector3();

  constructor(private readonly options: StallShowOptions) {
    this.group.name = 'own-stalls';
    this.tables = STALLS.tables.map(({ x, y, z, turn }) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = (turn * Math.PI) / 180;
      this.group.add(group);
      const tag = document.createElement('div');
      tag.className = 'name-tag';
      tag.hidden = true;
      options.names.append(tag);
      return { group, tag, name: '', isOwn: false, laid: '', fish: [] };
    });
  }

  hear(message: StallMessage): void {
    if (message.type === 'stalls') this.seen = message;
    // Something has just changed there: looked at anew at once.
    else if (message.type !== 'refused') this.askAt = 0;
  }

  /** `on` is where the player stands on the rafts, or nothing for whoever is not on them. */
  update(
    seconds: number,
    on: { x: number; z: number } | undefined,
    isShown: boolean,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    if (on && seconds >= this.askAt) {
      this.askAt = seconds + LOOK_EVERY;
      this.options.request({ type: 'look' });
    }
    if (!on) this.askAt = 0;
    const box = canvas.getBoundingClientRect();
    // One name at a time: two stalls stand side by side, and theirs would lie over each other.
    const nearest = on && this.nearest(on);
    this.tables.forEach((table, i) => {
      const spot = STALLS.tables[i];
      if (!spot) return;
      if (isShown) this.lay(table, i);
      const away = on ? Math.hypot(on.x - spot.x, on.z - spot.z) : Number.POSITIVE_INFINITY;
      const isNamed = isShown && table.name !== '' && i === nearest && away < NAMED_WITHIN;
      if (table.tag.hidden === isNamed) table.tag.hidden = !isNamed;
      if (!isNamed) return;
      this.point.set(0, NAME_AT, 0).applyMatrix4(table.group.matrixWorld).project(camera);
      const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
      const y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
      table.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    });
  }

  /** The stall within reach of a spot on the rafts, whether anybody has it or not. */
  near(on: { x: number; z: number }): { name: string; isOwn: boolean; away: number } | undefined {
    let best: { name: string; isOwn: boolean; away: number } | undefined;
    this.tables.forEach(({ name, isOwn }, i) => {
      const spot = STALLS.tables[i];
      if (!spot) return;
      const away = Math.hypot(on.x - spot.x, on.z - spot.z);
      if (away <= NEAR && away < (best?.away ?? Number.POSITIVE_INFINITY)) {
        best = { name, isOwn, away };
      }
    });
    return best;
  }

  private nearest(on: { x: number; z: number }): number {
    const away = STALLS.tables.map(({ x, z }) => Math.hypot(on.x - x, on.z - z));
    return away.indexOf(Math.min(...away));
  }

  private lay(table: Table, at: number): void {
    const { seen } = this;
    if (!seen) return;
    const stall = seen.stalls[seen.tables[at] ?? -1];
    // The player's own stands at the first table that nobody has, so that they see it too.
    const isOwn = !stall && seen.mine.length > 0 && at === seen.tables.indexOf(-1);
    const goods = (stall?.goods ?? (isOwn ? seen.mine : [])).slice(0, SHOWN);
    const name = stall?.name ?? '';
    const laid = `${name}|${isOwn}|${goods.map(({ id }) => id).join('|')}`;
    if (laid === table.laid) return;
    const things = goods.map((good) => this.make(good));
    // A model is still on its way: all of it is laid out at once, when it is here.
    if (things.includes(undefined)) {
      for (const thing of things) thing?.fish?.dispose();
      return;
    }
    this.clear(table);
    table.laid = laid;
    table.name = stall ? stall.name : isOwn ? 'You' : '';
    table.isOwn = isOwn;
    table.tag.textContent = isOwn ? 'Your stall' : stallOf(name);
    things.forEach((thing, i) => {
      if (!thing) return;
      const { object, fish } = thing;
      const holder = new THREE.Group();
      holder.position.set((i - (things.length - 1) / 2) * APART, COUNTER.y, COUNTER.z);
      holder.add(object);
      table.group.add(holder);
      if (fish) table.fish.push(fish);
    });
  }

  private clear(table: Table): void {
    table.group.clear();
    for (const fish of table.fish) fish.dispose();
    table.fish = [];
  }

  private make(good: StallGood): { object: THREE.Object3D; fish?: FishModel } | undefined {
    const { models, bobber } = this.options;
    if (good.kind === 'fish') {
      const species = FISH.find(({ id }) => id === good.contentId);
      if (!species) return { object: new THREE.Group() };
      const fish = new FishModel(designOf(species), good.fish);
      const { root, size, centre } = fish;
      const scale = Math.min(FISH_FITS.long / size.z, FISH_FITS.high / size.y);
      root.scale.setScalar(scale);
      // On its side of the counter, its left side to whoever stands before it.
      root.rotation.y = -Math.PI / 2;
      root.position
        .copy(centre)
        .multiplyScalar(scale)
        .applyEuler(root.rotation)
        .negate()
        .setY((size.y / 2 - centre.y) * scale + 0.02);
      return { object: root, fish };
    }
    if (good.kind === 'bobber') {
      const object = bobber(good.contentId);
      object.scale.setScalar(BOBBER_SCALE);
      object.position.y = 0.16;
      return { object };
    }
    if (!models.ready('raft-lot')) return undefined;
    return { object: models.spawn('raft-lot', good.kind === 'bait' ? 0 : 1) };
  }
}
