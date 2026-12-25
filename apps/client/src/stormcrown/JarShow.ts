import type { JarRules } from '@fishly/content';
import type { JarMessage, JarRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE, type Paint } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { crownShare } from './look';
import type { StormEvents } from './StormShow';

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((one) => new THREE.Color(PALETTE[one]));
const BOLT = ramp('sparkWhite', 'lampYellow', 'crownGold');
/** Seconds that the lightning takes from one point of the crown to the next. */
const HOP = 0.28;
/** Pictures of the jar a second. */
const STEPS = 6;

export interface JarEvents extends Pick<StormEvents, 'say' | 'playAt' | 'prepare'> {
  ask: (request: JarRequest) => void;
}

/**
 * The great jar in the harbour and the copper forks that are set for it. What stands
 * where and how bright it is, the room says (`Jar.ts` there).
 */
export class JarShow {
  readonly group = new THREE.Group();
  readonly lamps: THREE.Vector3[] = [];
  private state: { forks: number[]; lit: number; own?: number } = { forks: [], lit: 0 };
  private forks: THREE.Group[] = [];
  private lights: THREE.Group | undefined;
  private built: 'no' | 'made' | 'shown' = 'no';
  /** When the lightning set out on its last round, and how many points it has been to. */
  private ran = -100;
  private hops = 0;
  private clock = 0;

  constructor(
    private readonly rules: JarRules,
    private readonly points: readonly { x: number; z: number }[],
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly events: JarEvents,
  ) {
    this.group.name = 'great-jar';
    this.group.visible = false;
  }

  hear(message: JarMessage): void {
    const { say } = this.events;
    switch (message.type) {
      case 'jar': {
        const { forks, lit, own } = message;
        const isNew = own !== undefined && this.state.own === undefined;
        this.state = { forks, lit, ...(own !== undefined && { own }) };
        if (isNew)
          say('It hums already. At five, thirteen and twenty-one lightning runs round.', 5);
        const post = own === undefined ? undefined : this.rules.posts[own];
        if (isNew && post) this.events.playAt('glassSings', post.x, post.z, 1);
        return;
      }
      case 'ran':
        this.ran = this.clock;
        this.hops = 0;
        if (this.group.visible) {
          say(
            message.lit > 0
              ? 'Lightning runs round the crown, and down into the great jar. The town has light!'
              : 'Lightning runs round the crown, and out to sea. Nobody had set a fork.',
            5,
          );
        }
        return;
      case 'refused':
        if (message.problem === 'once') say('Your fork is set. One each, until it has run.', 3);
        else if (message.problem === 'taken') say('Somebody has set a fork here already.', 3);
        else say('Step a little closer.', 2);
    }
  }

  /** The button at a post that has no fork yet, for whoever still has theirs. */
  use(x: number, z: number): TrapUse | undefined {
    if (this.state.own !== undefined) return undefined;
    const { posts, reach } = this.rules;
    for (const [i, post] of posts.entries()) {
      const away = Math.hypot(post.x - x, post.z - z);
      if (away > reach || this.state.forks.includes(i)) continue;
      const use = (): void => this.events.ask({ type: 'fork', post: i });
      return { label: 'Set a copper fork', away, use };
    }
    return undefined;
  }

  /** The nearest post that is free, for whoever is asked to set one. */
  spotFor(from: { x: number; z: number }): { x: number; z: number; reach: number } | undefined {
    const away = (one: { x: number; z: number }): number =>
      Math.hypot(one.x - from.x, one.z - from.z);
    const [free] = this.rules.posts
      .filter((_, i) => !this.state.forks.includes(i))
      .sort((a, b) => away(a) - away(b));
    return free && { x: free.x, z: free.z, reach: this.rules.reach };
  }

  update(seconds: number, player: THREE.Vector3, isOut: boolean): void {
    this.clock = seconds;
    this.lamps.length = 0;
    const near = isOut && crownShare(player.x, player.z) > 0;
    this.group.visible = near && this.built === 'shown';
    if (!near) return;
    if (this.built === 'no') this.build();
    this.forks.forEach((fork, i) => {
      fork.visible = this.state.forks.includes(i);
    });
    const { jar } = this.rules;
    const isLit = this.state.lit > 0;
    if (this.lights) {
      this.lights.visible = isLit;
      // What is in it goes round, by steps.
      this.lights.rotation.y = (Math.floor(seconds * STEPS) / STEPS) * 1.1;
    }
    if (isLit) this.lamps.push(new THREE.Vector3(jar.x, jar.y + 1.8, jar.z));
    this.run(seconds);
  }

  /** The lightning on its way round, from point to point, and at last to the jar. */
  private run(seconds: number): void {
    const { jar } = this.rules;
    const stops = [...this.points, ...(this.state.lit > 0 ? [jar] : [])];
    const now = Math.floor((seconds - this.ran) / HOP);
    const at = stops[Math.min(now, stops.length - 1)];
    if (now >= stops.length || !at) return;
    const high = at === jar ? 3 : 9;
    this.lamps.push(new THREE.Vector3(at.x, high, at.z));
    if (now < this.hops) return;
    this.hops = now + 1;
    for (let i = this.sparks.howMany(12); i > 0; i--) {
      this.sparks.add({
        x: at.x,
        y: high,
        z: at.z,
        vx: (Math.random() - 0.5) * 6,
        vy: 2 + Math.random() * 3,
        vz: (Math.random() - 0.5) * 6,
        life: 0.5 + Math.random() * 0.4,
        gravity: 5,
        ramp: BOLT,
        shapes: ['dot', 'dot'],
      });
    }
    this.events.playAt('glassSings', at.x, at.z, 2);
  }

  private build(): void {
    if (!this.models.ready('copper-fork') || !this.models.ready('jar-light')) return;
    this.built = 'made';
    this.forks = this.rules.posts.map(({ x, y, z }) => {
      const fork = this.models.spawn('copper-fork');
      fork.position.set(x, y, z);
      return fork;
    });
    this.lights = this.models.spawn('jar-light');
    const { jar } = this.rules;
    this.lights.position.set(jar.x, jar.y, jar.z);
    this.group.add(...this.forks, this.lights);
    this.events.prepare(this.group).then(() => {
      this.built = 'shown';
    });
  }
}
