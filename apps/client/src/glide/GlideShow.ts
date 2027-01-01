import { type Earn, GLIDER_STYLES, GLIDES, type GlideCourse } from '@fishly/content';
import {
  carryOf,
  type GlideMessage,
  type GlideProblem,
  type GlideRequest,
  glideFrom,
  glideIn,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Character } from '../character/Character';
import { Carries } from './Carries';
import { GlidePanel } from './GlidePanel';
import { GLIDE_PATHS, Ride, type RideWorld } from './Ride';

/** The boards and mats of an island are put up from this near, in metres. */
const DRAWN_WITHIN = 90;
/** Told once of a board, from this near. */
const PROBLEMS: Readonly<Record<GlideProblem, string>> = {
  away: 'Stand where it begins first.',
  busy: 'Not with your hands full.',
  fight: 'Not now. Something is awake down there.',
};

export interface GlideSideWorld extends Omit<RideWorld, 'group'> {
  character: Character;
  /** The glider that is part of their look. */
  worn: () => string;
  wear: (id: string) => void;
  progress: (earn: Earn) => { have: number; need: number };
  picture: (id: string) => Promise<ImageData | undefined>;
  ask: (request: GlideRequest) => void;
  say: (words: string) => void;
  play: (effect: 'cast' | 'landed' | 'cloudPuff') => void;
  announce: (heading: string, title: string, lines: string[]) => void;
  /** Shuts the other windows, and says whether this one may open. */
  makeWay: () => boolean;
}

/** What the button says at each of them. */
const DOES = {
  wind: 'Step into the wind',
  rope: 'Slide down the rope',
  leap: 'Leap',
} as const;

/**
 * Gliders on this page (`packages/content/src/gliders.ts`): the boards and mats, the window at a
 * board, and the player's own ride. Those of others are in `online/OtherPlayers.ts`.
 */
export class GlideShow {
  /** Boards, mats and the shadows of those in the air: none of it is ground. */
  readonly group = new THREE.Group();
  readonly panel: GlidePanel;
  /** The ways they have been down, as the room says. */
  been: readonly string[] = [];
  private ride: Ride | undefined;
  private readonly carries = new Carries();
  private readonly built = new Map<string, THREE.Group>();

  constructor(private readonly world: GlideSideWorld) {
    this.group.name = 'glide';
    this.group.add(this.carries.group);
    this.panel = new GlidePanel({
      gliders: GLIDER_STYLES,
      progress: world.progress,
      worn: world.worn,
      been: () => ({ courses: this.been, all: GLIDES.courses.length }),
      picture: world.picture,
      wear: world.wear,
      fly: ({ id }) => world.ask({ type: 'fly', course: id }),
    });
    document.body.append(this.panel.element);
  }

  get isRiding(): boolean {
    return this.ride !== undefined;
  }

  /** For a ride of another player, too. */
  get rides(): RideWorld {
    return { ...this.world, group: this.group };
  }

  hear(message: GlideMessage): void {
    const { world } = this;
    if (message.type === 'refused') {
      world.say(PROBLEMS[message.problem]);
      return;
    }
    const had = GLIDER_STYLES.filter((one) => this.has(one.earn));
    this.been = message.courses;
    const course = GLIDES.courses.find(({ id }) => id === message.now);
    if (course) {
      const won = GLIDER_STYLES.filter((one) => !had.includes(one) && this.has(one.earn));
      const count = `${this.been.length} of ${GLIDES.courses.length} ways down`;
      if (won.length === 0) world.say(`${course.name}: ${count}.`);
      else
        world.announce('A new glider', won.map(({ name }) => name).join(', '), [
          count,
          'Take it at any board',
        ]);
    }
    this.panel.refresh();
  }

  private has(earn: Earn | undefined): boolean {
    if (!earn) return true;
    const { have, need } = this.world.progress(earn);
    return have >= need;
  }

  /** What the room says that they do. */
  posed(pose: string): void {
    const path = GLIDE_PATHS.get(glideIn(pose) ?? '');
    if (!path) this.ride?.over();
    else if (!this.ride) {
      this.panel.close();
      this.ride = new Ride(path, this.world.character, this.world.worn(), this.rides);
      this.world.play(this.ride.isLeap ? 'cloudPuff' : 'cast');
    }
  }

  /** The room has put them somewhere. Unless that is the mat, they are no longer in the air. */
  placed({ x, z }: { x: number; z: number }): void {
    const { ride } = this;
    if (!ride) return;
    const { to } = ride.path.course;
    if (Math.hypot(x - to[0], z - to[2]) > 1) this.forget();
  }

  /** The connection is gone, or they went elsewhere. */
  forget(): void {
    this.ride?.end();
    this.ride = undefined;
  }

  /** Has them where the ride does, and says which way they face, or nothing when they walk. */
  walk(delta: number): number | undefined {
    const { ride } = this;
    if (!ride) return undefined;
    const facing = ride.step(delta);
    if (ride.isOver) {
      this.ride = undefined;
      this.world.play('landed');
    }
    return facing;
  }

  use(x: number, z: number): { label: string; away: number; use: () => void } | undefined {
    const course = this.ride ? undefined : glideFrom(GLIDES, x, z);
    if (!course) return undefined;
    const away = Math.hypot(course.from[0] - x, course.from[2] - z);
    const carry = carryOf(GLIDES, course.id);
    if (carry) {
      return {
        label: DOES[carry.kind],
        away,
        use: () => this.world.ask({ type: 'fly', course: carry.id }),
      };
    }
    return { label: 'Take a glider', away, use: () => this.open(course) };
  }

  private open(course: GlideCourse): void {
    if (this.world.makeWay()) this.panel.open(course);
  }

  /** Puts up what stands near, and takes down what does not. */
  update(x: number, z: number, seconds = 0): void {
    this.carries.update(x, z, seconds);
    for (const course of GLIDES.courses) {
      for (const [end, name, turn] of [
        ['from', 'glide-board', course.turn],
        ['to', 'glide-mat', 0],
      ] as const) {
        const [atX, y, atZ] = course[end];
        const key = `${course.id} ${end}`;
        const isNear = Math.hypot(atX - x, atZ - z) < DRAWN_WITHIN;
        const thing = this.built.get(key);
        if (!isNear || thing) {
          if (thing) thing.visible = isNear;
          continue;
        }
        if (!this.world.models.ready(name)) continue;
        const made = new THREE.Group();
        made.add(this.world.models.spawn(name));
        // On what is there, once the island is built; its height is known besides.
        const floor = this.world.ground(atX, atZ);
        if (floor === undefined) continue;
        made.position.set(atX, Math.abs(floor - y) < 1.2 ? floor : y, atZ);
        made.rotation.y = (turn * Math.PI) / 180;
        this.built.set(key, made);
        this.group.add(made);
      }
    }
  }
}
