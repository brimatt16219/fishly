import type { ActId, LineRules } from '@fishly/content';
import { CHASE_RECORD, newQuest, type QuestRecord, ROOM } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export interface OldPikeRoom {
  /** Milliseconds of the real clock. */
  clock(): number;
  /** What a player of their level earns in an hour. */
  hour(seat: Seat): { coins: number; xp: number };
  /** Pays it and saves the record with it. Gives the coins that there was room for. */
  pay(seat: Seat, wage: { coins: number; xp: number }, record: QuestRecord): number;
  did(seat: Seat, act: ActId): void;
}

/** One player's record: how often they were first, and the last day on which it was paid in full. */
interface Kept {
  wins: number;
  day: string;
}

/**
 * What comes of a chase down the Long Way (`packages/shared/src/chase.ts`), once `Lines` has
 * decided it. Being first pays well once a day and a little after that; being passed costs nothing.
 */
export class OldPike {
  private readonly room: Around;
  private readonly host: OldPikeRoom;
  private readonly kept = new Map<string, Kept>();

  constructor(room: Around, host: OldPikeRoom) {
    this.room = room;
    this.host = host;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === CHASE_RECORD);
    this.kept.set(seat.id, { wins: record?.count ?? 0, day: record?.found[0] ?? '' });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    const wins = this.wins(seat);
    if (wins > 0) this.room.send(seat, ROOM.line, { type: 'wins', wins });
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  wins(seat: Seat): number {
    return this.kept.get(seat.id)?.wins ?? 0;
  }

  raced(seat: Seat, isFirst: boolean, { chase }: LineRules): void {
    const kept = this.kept.get(seat.id);
    if (!chase || !kept) return;
    if (!isFirst) {
      this.room.send(seat, ROOM.line, { type: 'raced', first: false });
      this.host.did(seat, 'let-by');
      return;
    }
    const day = new Date(this.host.clock()).toISOString().slice(0, 10);
    const minutes = kept.day === day ? chase.pays.again : chase.pays.first;
    const wins = kept.wins + 1;
    this.kept.set(seat.id, { wins, day });
    const an = this.host.hour(seat);
    const share = (amount: number): number => Math.max(1, Math.round((amount * minutes) / 60));
    const xp = share(an.xp);
    const record = { ...newQuest(CHASE_RECORD), count: wins, found: [day] };
    const coins = this.host.pay(seat, { coins: share(an.coins), xp }, record);
    this.room.send(seat, ROOM.line, { type: 'raced', first: true, coins, xp, wins });
    this.host.did(seat, 'first-at-sea');
  }
}
