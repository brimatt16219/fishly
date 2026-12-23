import type { AreaId, WeighhouseRules } from '@fishly/content';
import {
  hangsLevel,
  mayLay,
  newQuest,
  type QuestRecord,
  ROOM,
  readBasin,
  readScalesRequest,
  SCALES_RECORD,
  type ScalesMessage,
  type ScalesProblem,
  stoneGrams,
} from '@fishly/shared';
import type { SavedFish } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/**
 * The scales of the Weighhouse, as the room keeps them: until when each
 * player's basin holds water. The fish that open it go in the same write that
 * says so, so that neither is ever without the other.
 */
export class Weighhouse {
  /** Milliseconds since 1970, by the players' ids in the room. */
  private readonly basins = new Map<string, number>();
  private readonly room: Around;
  private readonly now: () => number;

  constructor(room: Around, now: () => number = () => Date.now()) {
    this.room = room;
    this.now = now;
  }

  private get rules(): WeighhouseRules {
    return this.room.content.weighhouse;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === SCALES_RECORD);
    // Never longer than it lasts, whatever the clock of the server that wrote it said.
    const most = this.now() + this.rules.lasts * 1000;
    this.basins.set(seat.id, Math.min(most, readBasin(kept?.found ?? [])));
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.basins.delete(seat.id);
  }

  /** Tells a page how long its basin still holds water, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'basin', left: this.leftOf(seat.id) });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readScalesRequest(raw);
    if (!request) return;
    const problem = this.lay(seat, request.fish);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** The heaviest fish a player ever caught, in grams, which their stone goes by. */
  private stoneOf(seat: Seat): number {
    const best = Math.max(0, ...[...seat.book.values()].map(({ heaviestGrams }) => heaviestGrams));
    return stoneGrams(this.rules, best);
  }

  private lay(seat: Seat, ids: readonly string[]): ScalesProblem | undefined {
    const { rules } = this;
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.room.stands(seat, rules.bowl, rules.bowl.reach)) return 'away';
    if (this.leftOf(seat.id) > 0) return 'open';
    const fish = ids.map((id) => seat.bag.fishOf(id));
    if (ids.length > rules.most || !fish.every((one) => one !== undefined && mayLay(one))) {
      return 'fish';
    }
    const laid = (fish as SavedFish[]).reduce((sum, { grams }) => sum + grams, 0);
    if (!hangsLevel(rules, laid, this.stoneOf(seat))) return 'uneven';
    const until = this.now() + rules.lasts * 1000;
    this.basins.set(seat.id, until);
    seat.bag.handOver(ids);
    const record = { ...newQuest(SCALES_RECORD), found: [String(until)] };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { given: ids }));
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'basin', left: this.leftOf(seat.id), filled: true });
    return undefined;
  }

  /** Whether a water is one that is there for a player now. All but the basin's always are. */
  holds(playerId: string, { area, habitat }: { area: AreaId; habitat: string }): boolean {
    if (area !== this.rules.area || habitat !== this.rules.water) return true;
    return this.leftOf(playerId) > 0;
  }

  /** Development tools: fills a player's basin, or lets it run out. */
  fill(seat: Seat, seconds: number): void {
    this.basins.set(seat.id, this.now() + seconds * 1000);
    this.greet(seat);
  }

  /** Milliseconds that a player's basin still holds water. */
  private leftOf(playerId: string): number {
    return Math.max(0, (this.basins.get(playerId) ?? 0) - this.now());
  }

  private tell(seat: Seat, message: ScalesMessage): void {
    this.room.send(seat, ROOM.scales, message);
  }
}
