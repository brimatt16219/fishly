import type { JarRules, StormDeed } from '@fishly/content';
import {
  type JarMessage,
  type JarProblem,
  jarWait,
  ROOM,
  readJarRequest,
  runAt,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may stand from a post, in metres. */
const REACH_SLACK = 0.6;

export interface JarWorld {
  hour(): number;
  did(seat: Seat, what: StormDeed): void;
}

/**
 * The great jar of Lee Harbour in one room (`packages/shared/src/jar.ts`): which posts
 * have a copper fork, whose they are, and how many led the last lightning into it.
 */
export class Jar {
  private readonly room: Around;
  private readonly world: JarWorld;
  /** Whose fork stands at which post, by who they are and not by their connection. */
  private readonly forks = new Map<number, string>();
  private lit = 0;
  private last: number | undefined;

  constructor(room: Around, world: JarWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): JarRules {
    return this.room.content.jar;
  }

  /** Once a second: lightning, if its hour has come since the last look. */
  tick(): void {
    const { last } = runAt(this.rules, this.world.hour());
    const ran = this.last !== undefined && this.last !== last;
    this.last = last;
    if (!ran) return;
    this.lit = this.forks.size;
    this.forks.clear();
    for (const seat of this.room.seats()) {
      this.send(seat, { type: 'ran', lit: this.lit });
      this.greet(seat);
    }
  }

  /** What the wait for a bite is multiplied by at some water, if the jar shines on it. */
  wait(area: string, habitat: string): number | undefined {
    if (area !== this.rules.area || habitat !== this.rules.habitat) return undefined;
    return jarWait(this.rules, this.lit);
  }

  greet(seat: Seat): void {
    const own = [...this.forks].find(([, who]) => who === seat.quests.owner)?.[0];
    this.send(seat, {
      type: 'jar',
      forks: [...this.forks.keys()],
      lit: this.lit,
      ...(own !== undefined && { own }),
    });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readJarRequest(raw);
    if (!request) return;
    // A run that is due comes first, or a fork would be set for one that is over.
    this.tick();
    const problem = this.set(seat, request.post);
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private set(seat: Seat, at: number): JarProblem | undefined {
    const post = this.rules.posts[at];
    const isOut = !seat.inside && !seat.aboard && this.room.player(seat.id) !== undefined;
    if (!post || !isOut || !this.room.stands(seat, post, this.rules.reach + REACH_SLACK)) {
      return 'away';
    }
    if ([...this.forks.values()].includes(seat.quests.owner)) return 'once';
    if (this.forks.has(at)) return 'taken';
    this.forks.set(at, seat.quests.owner);
    this.world.did(seat, 'fork');
    for (const one of this.room.seats()) this.greet(one);
    return undefined;
  }

  private send(seat: Seat, message: JarMessage): void {
    this.room.send(seat, ROOM.jar, message);
  }
}
