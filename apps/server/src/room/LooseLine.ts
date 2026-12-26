import type { DanglesRules } from '@fishly/content';
import {
  type BaitNews,
  type DanglesMessage,
  type Nibbles,
  nibbleAt,
  nibblesOf,
  ROOM,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from the line, in metres, and how late a pull may come in. */
const REACH_SLACK = 0.8;
const LATE = 0.45;

export interface LooseWorld {
  /** The room's clock in seconds. */
  now(): number;
  seed(): number;
  /** Whether they have a quest that asks for a bait on it, and what comes of one that was taken. */
  wants(seat: Seat): boolean;
  letDown(seat: Seat): void;
}

interface Hung {
  at: number;
  nibbles: Nibbles;
  /** How many twitches were told, and whether the bite was. */
  told: number;
  bitten: boolean;
}

/**
 * The line of the Loose End with nothing on it, for whoever has something to hang there: a
 * cloud nibbles at it, and then it bites. Each player has a bait of their own, and nobody
 * else can pull at it. The page hears of a twitch or a bite as it comes, never before.
 */
export class LooseLine {
  private readonly room: Around;
  private readonly rules: DanglesRules;
  private readonly world: LooseWorld;
  private readonly hung = new Map<string, Hung>();

  constructor(room: Around, rules: DanglesRules, world: LooseWorld) {
    this.room = room;
    this.rules = rules;
    this.world = world;
  }

  private isBy({ placed }: Seat): boolean {
    const { x, z, reach } = this.rules.loose;
    return Math.hypot(placed.x - x, placed.z - z) <= reach + REACH_SLACK;
  }

  /** They hang up what they have. */
  hang(seat: Seat): void {
    if (this.hung.has(seat.id) || !this.isBy(seat) || !this.world.wants(seat)) return;
    if (seat.host.busy || this.room.isHeld(seat)) return;
    const nibbles = nibblesOf(this.rules.nibbles, this.world.seed());
    this.hung.set(seat.id, { at: this.world.now(), nibbles, told: 0, bitten: false });
    this.say(seat, 'hung');
  }

  /** They pull. At a twitch, or before one, it lets go and it is to be done again: nothing is lost by it. */
  pull(seat: Seat): void {
    const one = this.hung.get(seat.id);
    if (!one || !this.isBy(seat)) return;
    this.hung.delete(seat.id);
    const gone = this.world.now() - one.at;
    // What the page was never told of cannot be pulled at.
    if (!one.bitten || gone > one.nibbles.over + LATE) {
      this.say(seat, 'early');
      return;
    }
    this.say(seat, 'down');
    this.world.letDown(seat);
  }

  tick(): void {
    const now = this.world.now();
    for (const [id, one] of [...this.hung]) {
      const seat = this.room.seat(id);
      if (!seat) {
        this.hung.delete(id);
        continue;
      }
      const gone = now - one.at;
      if (!this.isBy(seat) || gone > one.nibbles.over + LATE) {
        this.hung.delete(id);
        this.say(seat, 'missed');
        continue;
      }
      const is = nibbleAt(one.nibbles, this.rules.nibbles, gone);
      if (is === 'bites' && !one.bitten) {
        one.bitten = true;
        this.say(seat, 'bite');
      } else if (is === 'waits' || is === 'twitches') {
        const due = one.nibbles.twitches.filter((at) => at <= gone).length;
        if (due > one.told) this.say(seat, 'twitch');
        one.told = due;
      }
    }
  }

  left(id: string): void {
    this.hung.delete(id);
  }

  private say(seat: Seat, news: BaitNews): void {
    const message: DanglesMessage = { type: 'bait', news };
    this.room.send(seat, ROOM.dangles, message);
  }
}
