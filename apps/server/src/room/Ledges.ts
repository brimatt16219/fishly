import type { LedgeRules } from '@fishly/content';
import {
  draughtWater,
  hasReached,
  hearsSteps,
  isInRow,
  type LedgeMessage,
  type LedgeProblem,
  ROOM,
  readLedgeRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from the corner, in metres. */
const REACH_SLACK = 0.6;

export interface LedgeWorld {
  roomOf(seat: Seat): string | undefined;
  /** The hour, or nothing while the clock does not go at its own pace: then nobody is heard. */
  hour(): number | undefined;
  put(seat: Seat, spot: LedgeRules['row']['back']): void;
}

/**
 * The later rooms below the Godsdeep, as the room keeps them (`packages/shared/src/ledges.ts`):
 * who has the draught blowing, and who was heard in the Dormitory. Nothing of it is saved:
 * the blanket is tucked in by a quest, and a lifted corner falls down with the next visit.
 */
export class Ledges {
  private readonly room: Around;
  private readonly world: LedgeWorld;
  /** Who has lifted the corner. */
  private readonly lifted = new Set<string>();
  /** Where each stood as the hush began to hear them. */
  private readonly stood = new Map<string, { x: number; z: number }>();

  constructor(room: Around, world: LedgeWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): LedgeRules {
    return this.room.content.ledges;
  }

  greet(seat: Seat): void {
    if (this.lifted.has(seat.id)) this.tell(seat, { type: 'corner', isUp: true });
  }

  gone({ id }: Seat): void {
    this.lifted.delete(id);
    this.stood.delete(id);
  }

  private isTucked(seat: Seat): boolean {
    const { quest, step } = this.rules.draught.calm;
    return hasReached(seat.quests.taken, quest, step);
  }

  /** What is in the water there for them. Only the pool of the Draught is ever another. */
  water<W extends Parameters<typeof draughtWater>[1]>(seat: Seat | undefined, water: W): W {
    if (!seat || this.world.roomOf(seat) !== this.rules.draught.room) return water;
    const blows = !this.isTucked(seat) || this.lifted.has(seat.id);
    return blows ? draughtWater(this.rules, water) : water;
  }

  /** Whenever somebody has moved, and once a second for those who do not. */
  moved(seat: Seat): void {
    const { row } = this.rules;
    if (this.world.roomOf(seat) !== row.room || this.room.isTrading(seat)) {
      this.stood.delete(seat.id);
      return;
    }
    const { x, z } = seat.placed;
    const hour = this.world.hour();
    const isHeard = hour !== undefined && hearsSteps(this.rules, hour);
    if (!isHeard || !isInRow(this.rules, x)) {
      this.stood.delete(seat.id);
      return;
    }
    const stood = this.stood.get(seat.id);
    if (!stood) {
      this.stood.set(seat.id, { x, z });
      return;
    }
    if (Math.hypot(x - stood.x, z - stood.z) <= row.slack) return;
    this.stood.delete(seat.id);
    this.world.put(seat, row.back);
    this.tell(seat, { type: 'heard' });
  }

  receive(seat: Seat, raw: unknown): void {
    if (!readLedgeRequest(raw)) return;
    const problem = this.lift(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private lift(seat: Seat): LedgeProblem | undefined {
    const { corner } = this.rules.draught;
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.busy || this.room.isHeld(seat)) return 'busy';
    if (!this.room.stands(seat, corner, corner.reach + REACH_SLACK)) return 'away';
    // There is nothing to lift before it was laid down.
    if (!this.isTucked(seat)) return 'blows';
    const isUp = !this.lifted.delete(seat.id);
    if (isUp) this.lifted.add(seat.id);
    this.tell(seat, { type: 'corner', isUp });
    return undefined;
  }

  private tell(seat: Seat, message: LedgeMessage): void {
    this.room.send(seat, ROOM.ledges, message);
  }
}
