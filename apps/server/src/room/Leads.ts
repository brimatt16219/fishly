import {
  LEAD_LOST,
  LEAD_REACH,
  type LeadNow,
  leadsNow,
  type QuestEvent,
  type QuestProblem,
  wadesAt,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/**
 * Something small that is walked home (`shelterTypes.ts`). Whether it comes along is kept
 * with the step of the quest, so it outlasts a break. Its one rule is looked at with every
 * step that the room allows: in water, in a boat, behind a door or put down somewhere far
 * off, it is back where it waited. That it has come home, the quest sees by itself.
 */
export class Leads {
  /** Where each player who leads something was at the last look. */
  private readonly last = new Map<string, { x: number; z: number }>();

  private readonly room: Around;
  private readonly quest: (seat: Seat, event: QuestEvent, quest: string) => void;

  constructor(room: Around, quest: (seat: Seat, event: QuestEvent, quest: string) => void) {
    this.room = room;
    this.quest = quest;
  }

  private of(seat: Seat): LeadNow[] {
    return leadsNow(this.room.content.quests, seat.quests.taken);
  }

  /** It comes along, for the quest in hand. */
  ask(seat: Seat, quest: string): QuestProblem | undefined {
    const leads = this.of(seat);
    const lead = leads.find((one) => one.quest.id === quest);
    if (!lead || lead.isLed) return 'unknown';
    if (seat.aboard || seat.inside) return 'away';
    const { x, z } = seat.placed;
    const { from } = lead.task;
    if (Math.hypot(x - from.x, z - from.z) > LEAD_REACH) return 'away';
    if (leads.some(({ isLed }) => isLed)) return 'taken';
    this.last.set(seat.id, { x, z });
    this.quest(seat, { type: 'led', on: true }, quest);
    return undefined;
  }

  left(seat: Seat): void {
    this.last.delete(seat.id);
  }

  /** With every step, and once a second for whoever stands still. */
  moved(seat: Seat): void {
    const led = this.of(seat).find(({ isLed }) => isLed);
    if (!led) {
      this.last.delete(seat.id);
      return;
    }
    // Nothing moves on in the middle of a trade.
    if (this.room.isTrading(seat)) return;
    const { x, z } = seat.placed;
    const before = this.last.get(seat.id);
    this.last.set(seat.id, { x, z });
    const isPut = before !== undefined && Math.hypot(x - before.x, z - before.z) > LEAD_LOST;
    if (!seat.aboard && !seat.inside && !isPut && !wadesAt(this.room.walk, x, z)) return;
    this.last.delete(seat.id);
    this.quest(seat, { type: 'led', on: false }, led.quest.id);
  }
}
