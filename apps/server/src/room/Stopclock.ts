import type { AreaId, StopclockRules, TimeOfDay } from '@fishly/content';
import {
  HANDS_RECORD,
  type HandsMessage,
  type HandsProblem,
  hasHands,
  lentHour,
  newQuest,
  type QuestRecord,
  ROOM,
  readHands,
  readHandsRequest,
  writeHands,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** The clock of Stopclock, as the room keeps it: the hour that each player here has set, if any. */
export class Stopclock {
  private readonly hands = new Map<string, number | null>();
  private readonly room: Around;

  constructor(room: Around) {
    this.room = room;
  }

  private get rules(): StopclockRules {
    return this.room.content.stopclock;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === HANDS_RECORD);
    this.hands.set(seat.id, readHands(kept?.found ?? []));
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.hands.delete(seat.id);
  }

  /** Tells a page where its hands stand, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'hands', hour: this.hands.get(seat.id) ?? null });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readHandsRequest(raw);
    if (!request) return;
    const problem = this.set(seat, request.hour);
    if (problem) this.tell(seat, { type: 'refused', problem });
    else this.greet(seat);
  }

  private set(seat: Seat, hour: number | null): HandsProblem | undefined {
    const { crank } = this.rules;
    if (!this.room.stands(seat, crank, crank.reach)) return 'away';
    if (!hasHands(this.rules, seat.quests.taken)) return 'lost';
    if (hour === this.hands.get(seat.id)) return undefined;
    this.hands.set(seat.id, hour);
    const record = { ...newQuest(HANDS_RECORD), found: writeHands(hour) };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    return undefined;
  }

  /** The hour lent to a water for a player, if it is the clock's and they have set it. */
  lends(playerId: string, water: { area: AreaId; habitat: string }): { time?: TimeOfDay } {
    return lentHour(this.rules, water, this.hands.get(playerId) ?? null);
  }

  private tell(seat: Seat, message: HandsMessage): void {
    this.room.send(seat, ROOM.hands, message);
  }
}
