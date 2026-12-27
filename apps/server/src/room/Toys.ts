import type { Toy } from '@fishly/content';
import {
  type LetOff,
  newQuest,
  type QuestRecord,
  ROOM,
  readBox,
  readToyRequest,
  roomFor,
  TOYS_RECORD,
  type ToyMessage,
  type ToyProblem,
  type ToyRequest,
  toyLimit,
  writeBox,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

interface Kept {
  box: Map<string, number>;
  /** How often the box has changed, by which its record is known to be newer. */
  changes: number;
}

export interface ToysParts {
  /** Seconds on a clock that only goes forward. */
  now: () => number;
  /** Whether somebody is under the open sky. */
  isOut: (seat: Seat) => boolean;
}

/**
 * Fireworks and toys (`packages/content/src/toys.ts`). The room takes the coins, keeps what
 * each player has as a quest without an end, and says who may let one off, and where: then
 * everybody near is told of it, once. It changes nothing else in the game.
 */
export class Toys {
  private readonly kept = new Map<string, Kept>();
  /** What was let off lately, the oldest first. */
  private lately: LetOff[] = [];
  private readonly room: Around;
  private readonly parts: ToysParts;

  constructor(room: Around, parts: ToysParts) {
    this.room = room;
    this.parts = parts;
  }

  private tell(seat: Seat, message: ToyMessage): void {
    this.room.send(seat, ROOM.toys, message);
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === TOYS_RECORD);
    this.kept.set(seat.id, {
      box: readBox(this.room.content.toys, record),
      changes: record?.count ?? 0,
    });
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  greet(seat: Seat, got?: { toy: string; count: number }): void {
    const box = this.kept.get(seat.id)?.box;
    if (!box || (box.size === 0 && !got)) return;
    this.tell(seat, { type: 'box', box: Object.fromEntries(box), ...(got && { got }) });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readToyRequest(raw);
    const kept = this.kept.get(seat.id);
    const toy = this.room.content.toys.toys.find(({ id }) => id === request?.toy);
    if (!request || !kept || !toy) return;
    const problem =
      request.type === 'buy' ? this.buy(seat, kept, toy, request) : this.letOff(seat, kept, toy);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private buy(
    seat: Seat,
    kept: Kept,
    toy: Toy,
    { count }: Extract<ToyRequest, { type: 'buy' }>,
  ): ToyProblem | undefined {
    const { room } = this;
    const rules = room.content.toys;
    if (room.isTrading(seat)) return 'trading';
    if (!rules.sellers.some((person) => room.standsBy(seat, person))) return 'away';
    const has = kept.box.get(toy.id) ?? 0;
    if (count > roomFor(rules, toy, has)) return 'plenty';
    const price = toy.price * count;
    if (!seat.bag.spend(price)) return 'coins';
    kept.box.set(toy.id, has + count);
    this.save(seat, kept, price);
    room.bagChanged(seat);
    this.greet(seat, { toy: toy.id, count });
    return undefined;
  }

  private letOff(seat: Seat, kept: Kept, toy: Toy): ToyProblem | undefined {
    const { room } = this;
    const rules = room.content.toys;
    const has = kept.box.get(toy.id) ?? 0;
    if (room.isTrading(seat)) return 'trading';
    if (has < 1) return 'none';
    if (!this.parts.isOut(seat)) return 'inside';
    if (!seat.host.idle || room.isAtHelm(seat) || room.isHeld(seat) || room.inFight(seat)) {
      return 'busy';
    }
    const { x, z } = seat.placed;
    const now = this.parts.now();
    this.lately = this.lately.filter(({ at }) => now - at < rules.limits.span);
    // By the player, so that a page opened afresh begins no new count.
    const off: LetOff = { by: seat.playerId ?? seat.id, x, z, at: now };
    const limit = toyLimit(rules, this.lately, off);
    if (limit) return limit;
    this.lately.push(off);
    if (toy.kind === 'firework') {
      if (has > 1) kept.box.set(toy.id, has - 1);
      else kept.box.delete(toy.id);
      this.save(seat, kept, 0);
      this.greet(seat, { toy: toy.id, count: 0 });
    }
    const lit: ToyMessage = {
      type: 'lit',
      toy: toy.id,
      by: seat.id,
      x: Math.round(x * 10),
      z: Math.round(z * 10),
    };
    for (const other of room.seats()) {
      if (other !== seat) {
        if (!this.parts.isOut(other) || room.apart(seat, other)) continue;
        if (Math.hypot(other.placed.x - x, other.placed.z - z) > rules.seen) continue;
      }
      this.tell(other, lit);
    }
    return undefined;
  }

  private save(seat: Seat, kept: Kept, price: number): void {
    kept.changes++;
    const record: QuestRecord = {
      ...newQuest(TOYS_RECORD),
      count: kept.changes,
      found: writeBox(kept.box),
    };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, ...(price > 0 && { price }) }),
    );
  }

  /** For development: gives this many of each, as far as there is room. */
  choose(seat: Seat, count: number): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    const rules = this.room.content.toys;
    for (const toy of rules.toys) {
      const has = kept.box.get(toy.id) ?? 0;
      kept.box.set(toy.id, has + Math.min(count, roomFor(rules, toy, has)));
    }
    this.save(seat, kept, 0);
    this.greet(seat, { toy: '', count: 0 });
  }
}
