import { type Boat, RAFTMARKET, RAFTMARKET_SPOTS, STALLS, type Townsperson } from '@fishly/content';
import {
  berthOf,
  gapBeside,
  hitchedAt,
  nudgedOff,
  type Pose,
  raftAt,
  raftWater,
  toSea,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Townsfolk } from '../scene/Townsfolk';
import { SEEN_FAR } from '../view/seen';
import { RaftClock } from './RaftClock';

const PACK = 'islet-raftmarket';
/** Nearer than this its models are sent for, and it is drawn. The view reaches about 35 m. */
const DRAWN_WITHIN = 120;
/** Whoever is this near, or on it, sees it cast off. */
const SEEN_WITHIN = SEEN_FAR;
/** The rafts ride by whole steps of this, in metres, up and down once in so many seconds. */
const RIDES = { step: 0.05, every: 5.2 } as const;
/** Seconds between two creaks of the ropes, and two moods of the cat: at least and at most. */
const CREAKS = [7, 16] as const;
const MOODS = [5, 14] as const;
/** The cat looks up at whoever comes this near. */
const CAT_LOOKS = 3;

export interface RaftWorld {
  models: ModelLibrary;
  /** The layer of name tags, drawn by the page over the game. */
  names: HTMLElement;
  ripple(x: number, z: number): void;
  playAt(effect: Effect, x: number, z: number, options?: EffectOptions): void;
  say(words: string): void;
  /** Darkens the screen for a moment: the rafts, and perhaps the player, are about to be elsewhere. */
  darken(): void;
}

const between = ([least, most]: readonly [number, number]): number =>
  least + Math.random() * (most - least);

/**
 * Raftmarket as this page shows it. The room says which stay it is on, and the
 * berth follows from that. Whoever is on it, and every boat tied up to it, is
 * placed by `Boats` as on a boat's deck, so they go where it goes.
 */
export class RaftShow {
  readonly id = RAFTMARKET.id;
  readonly rules = RAFTMARKET;
  readonly boat: Boat = RAFTMARKET.body;
  readonly group = new THREE.Group();
  /** The rafts and all that is fast to them. */
  readonly root = new THREE.Group();
  /** Where it lies now, and where it was a frame ago. */
  readonly at: Pose = { x: 0, z: -5000, facing: 0 };
  readonly was: Pose = { x: 0, z: -5000, facing: 0 };
  isKnown = false;
  /** The people on it, where they are now in the world. The same objects, moved. */
  readonly people: Townsperson[] = RAFTMARKET.people.map((person) => ({ ...person }));
  readonly folk: Townsfolk;
  /** Where its lanterns hang now, for the light that shines from them. */
  readonly lamps = RAFTMARKET_SPOTS.lamps.map(() => new THREE.Vector3(0, -100, 0));
  private readonly clock = new RaftClock();
  private stay = 0;
  private cats: THREE.Object3D[] = [];
  private mood = 0;
  private moodUntil = 0;
  private creakAt = 0;
  private warned = -1;
  private built = 0;

  constructor(private readonly world: RaftWorld) {
    this.group.name = 'raftmarket';
    this.folk = new Townsfolk(world.models, this.people, 4.5, world.names);
    this.group.add(this.root, this.folk.group);
    this.group.visible = false;
  }

  /** Whether its rafts and stalls are drawn now. */
  get isDrawn(): boolean {
    return this.group.visible;
  }

  get parts(): number {
    return this.built;
  }

  /** The room says which stay it is on, and how long that lasts. */
  hear(stay: number, left: number, now: number): void {
    this.clock.hear(stay, left, now);
  }

  forget(): void {
    this.clock.forget();
  }

  /** The stay it is on here, whose wants the stalls show. */
  get stayNumber(): number {
    return this.stay;
  }

  /** Where it is, where it goes next and in how many seconds, or nothing before the room has said. */
  notice(now: number): { here: string; next: string; left: number } | undefined {
    const left = this.clock.left(now);
    if (!this.isKnown || left === undefined) return undefined;
    return {
      here: berthOf(RAFTMARKET, this.stay).words,
      next: berthOf(RAFTMARKET, this.stay + 1).words,
      left,
    };
  }

  away(x: number, z: number): number {
    return this.isKnown ? Math.hypot(this.at.x - x, this.at.z - z) : Number.POSITIVE_INFINITY;
  }

  canClimb(boat: Boat, at: Pose): boolean {
    return this.isKnown && gapBeside(RAFTMARKET, this.at, boat, at) <= RAFTMARKET.climb;
  }

  hitched(boat: Boat, spot: number): Pose {
    return hitchedAt(RAFTMARKET, this.at, boat, spot);
  }

  keepOff(boat: Boat, at: Pose): Pose | undefined {
    return this.isKnown ? nudgedOff(RAFTMARKET, this.at, boat, at) : undefined;
  }

  /** Whether a spot on the sea is under its boards, where no bobber lies. */
  covers(x: number, z: number): boolean {
    return this.isKnown && raftWater(RAFTMARKET, this.at, { x, z }) === 'boards';
  }

  /** Works out where it is. First in the frame, before anything that it carries. */
  walk(now: number, seconds: number, player: { x: number; z: number }, isCarried: boolean): void {
    const watched = isCarried || this.away(player.x, player.z) < SEEN_WITHIN;
    const told = this.clock.at(now, watched);
    if (!told) return;
    const { stay, castsOff } = told;
    if (castsOff) {
      this.world.darken();
      this.world.playAt('ropesOff', this.at.x, this.at.z);
    }
    const next = raftAt(RAFTMARKET, stay.number);
    Object.assign(this.was, this.isKnown ? this.at : next);
    Object.assign(this.at, next);
    const arrived = this.isKnown && stay.number !== this.stay;
    this.stay = stay.number;
    this.isKnown = true;
    if (arrived && isCarried) {
      this.world.say(`The rafts have tied up ${berthOf(RAFTMARKET, stay.number).words}.`);
    } else if (arrived && watched) {
      this.world.say(
        `Raftmarket has cast off. It is ${berthOf(RAFTMARKET, stay.number).words} now.`,
      );
    }
    const ride = Math.round(Math.sin((seconds / RIDES.every) * Math.PI * 2) * 1.2) * RIDES.step;
    this.root.position.set(next.x, ride, next.z);
    this.root.rotation.y = next.facing;
    this.root.updateMatrix();
  }

  /** Draws it. `isCarried` is whether the player goes where it goes. */
  update(
    delta: number,
    seconds: number,
    now: number,
    player: THREE.Vector3,
    isCarried: boolean,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const drawn = this.isKnown && this.away(player.x, player.z) < DRAWN_WITHIN;
    const { models } = this.world;
    if (drawn && this.built === 0) {
      if (models.holds(PACK)) this.build();
      else models.fetch(PACK);
    }
    this.group.visible = drawn && this.built > 0;
    this.standPeople();
    this.folk.update(delta, seconds, isCarried ? player : undefined, camera, canvas);
    this.lamps.forEach((lamp, i) => {
      const spot = RAFTMARKET_SPOTS.lamps[i];
      if (this.group.visible && spot) lamp.set(...spot).applyMatrix4(this.root.matrix);
      else lamp.y = -100;
    });
    this.warn(now, isCarried);
    if (!this.group.visible) return;
    this.mind(seconds, player);
    if (seconds < this.creakAt) return;
    this.creakAt = seconds + between(CREAKS);
    const angle = Math.random() * Math.PI * 2;
    const spot = toSea(this.at, Math.cos(angle) * 9.4, Math.sin(angle) * 6.6);
    this.world.ripple(spot.x, spot.z);
    this.world.playAt('ropeCreak', spot.x, spot.z);
  }

  /** Whoever is on it hears that it is about to cast off, once. */
  private warn(now: number, isCarried: boolean): void {
    const left = this.clock.left(now);
    if (!isCarried || left === undefined || left > RAFTMARKET.warns || this.warned === this.stay) {
      return;
    }
    this.warned = this.stay;
    if (left < 2) return;
    const { words } = berthOf(RAFTMARKET, this.stay + 1);
    this.world.playAt('bell', this.at.x, this.at.z);
    this.world.say(
      `The rafts cast off in ${Math.ceil(left)} seconds, and tie up ${words}. Stay, and you go along.`,
    );
  }

  private build(): void {
    const { models } = this.world;
    this.root.add(models.spawn('isle-raftmarket'));
    const stand = (
      model: string,
      variant: number,
      { x, y, z, turn }: { x: number; y: number; z: number; turn: number },
    ): THREE.Object3D => {
      const thing = models.spawn(model, variant);
      thing.position.set(x, y, z);
      thing.rotation.y = (turn * Math.PI) / 180;
      this.root.add(thing);
      return thing;
    };
    RAFTMARKET_SPOTS.stalls.forEach((spot, i) => {
      stand('isle-raft-stall', i, spot);
    });
    // Those of players, whose things `stalls/StallShow.ts` lays on them.
    STALLS.tables.forEach((spot, i) => {
      stand('isle-own-stall', i, spot);
    });
    stand('raft-bell', 0, RAFTMARKET_SPOTS.bell);
    const [x, y, z] = RAFTMARKET_SPOTS.cat;
    this.cats = [0, 1, 2].map((mood) => stand('raft-cat', mood, { x, y, z, turn: 45 }));
    this.cats.forEach((cat, mood) => {
      cat.visible = mood === 0;
    });
    this.built++;
  }

  private standPeople(): void {
    RAFTMARKET.people.forEach((person, i) => {
      const live = this.people[i];
      if (!live) return;
      const { x, z } = toSea(this.at, person.x, person.z);
      Object.assign(live, { x, z, y: person.y + this.root.position.y });
      this.folk.stand(person.id, this.at.facing + (person.turn * Math.PI) / 180);
    });
  }

  /** The cat: asleep mostly, and awake for whoever stands by her. */
  private mind(seconds: number, player: THREE.Vector3): void {
    const [x, , z] = RAFTMARKET_SPOTS.cat;
    const at = toSea(this.at, x, z);
    const near = Math.hypot(player.x - at.x, player.z - at.z) < CAT_LOOKS;
    if (seconds < this.moodUntil && !(near && this.mood === 0)) return;
    this.moodUntil = seconds + between(MOODS);
    const mood = near ? (Math.random() < 0.35 ? 2 : 1) : Math.random() < 0.8 ? 0 : 1;
    if (mood === this.mood) return;
    if (near && this.mood === 0) this.world.playAt('mew', at.x, at.z);
    this.mood = mood;
    this.cats.forEach((cat, one) => {
      cat.visible = one === mood;
    });
  }
}
