import { type ButtonSpot, LOST_BUTTON } from '@fishly/content';
import {
  BUTTONS_RECORD,
  byButton,
  type MidwayMessage,
  newQuest,
  nextButton,
  type QuestRecord,
  ROOM,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const SLACK = 0.5;

export interface LostButtonHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** From 0 to 1. */
  roll(): number;
}

/**
 * The giant's button (task 5.102): one in the whole sea. Whoever picks it up is paid once,
 * and for five minutes fish bite sooner for everybody in the room. Nobody's luck changes.
 */
export class LostButton {
  private readonly room: Around;
  private readonly host: LostButtonHost;
  private spot: ButtonSpot | undefined;
  private last: string | undefined;
  /** When the next one comes off, and until when the last one helps. */
  private due: number;
  private until = 0;
  private by = '';
  private readonly found = new Map<string, number>();

  constructor(room: Around, host: LostButtonHost) {
    this.room = room;
    this.host = host;
    this.due = host.now();
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.found.set(seat.id, quests.find(({ quest }) => quest === BUTTONS_RECORD)?.count ?? 0);
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tell(seat, this.view());
  }

  left(seat: Seat): void {
    this.found.delete(seat.id);
  }

  /** Once a second. */
  tick(): void {
    const now = this.host.now();
    if (this.until > 0 && now >= this.until) {
      this.until = 0;
      this.tellAll({ ...this.view(), over: true });
    }
    if (this.spot || now < this.due) return;
    this.spot = nextButton(LOST_BUTTON, this.host.roll(), this.last);
    this.tellAll({ ...this.view(), fell: true });
  }

  /** What the wait for a bite is multiplied by now, anywhere in this sea. */
  wait(): number | undefined {
    return this.host.now() < this.until ? LOST_BUTTON.wait : undefined;
  }

  pickUp(seat: Seat): void {
    const { spot } = this;
    const { x, z } = seat.placed;
    const found = this.found.get(seat.id);
    if (found === undefined || !spot || !byButton(LOST_BUTTON, spot, x, z, SLACK)) {
      this.tell(seat, { type: 'refused', problem: 'away' });
      return;
    }
    if (this.room.isTrading(seat)) {
      this.tell(seat, { type: 'refused', problem: 'trading' });
      return;
    }
    this.last = spot.id;
    this.spot = undefined;
    const now = this.host.now();
    this.due = now + LOST_BUTTON.every;
    this.until = now + LOST_BUTTON.lasts;
    this.by = this.room.player(seat.id)?.name ?? '';
    const { coins, xp } = LOST_BUTTON.prize;
    this.found.set(seat.id, found + 1);
    seat.bag.refund(coins);
    const record = { ...newQuest(BUTTONS_RECORD), count: found + 1 };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins, xp } }),
    );
    seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    const view = this.view();
    for (const one of this.room.seats()) {
      this.tell(one, one === seat ? { ...view, paid: { coins, xp } } : view);
    }
  }

  /** For looking at it: the button lies at this spot now, and helps nobody yet. */
  force(id: string): void {
    const spot = LOST_BUTTON.spots.find((one) => one.id === id);
    if (!spot) return;
    this.spot = spot;
    this.until = 0;
    this.tellAll({ ...this.view(), fell: true });
  }

  private view(): Extract<MidwayMessage, { type: 'button' }> {
    const lasts = this.until - this.host.now();
    return {
      type: 'button',
      ...(this.spot && { spot: this.spot.id }),
      ...(this.until > 0 && lasts > 0 && { lasts, by: this.by }),
    };
  }

  private tellAll(message: MidwayMessage): void {
    for (const seat of this.room.seats()) this.tell(seat, message);
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
