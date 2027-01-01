import { type AreaId, CLOAKROOM } from '@fishly/content';
import {
  CLOAKS_RECORD,
  type Cloaks,
  cloaksFound,
  cloakWater,
  comesUp,
  givenUp,
  hangUp,
  type MidwayMessage,
  type MidwayProblem,
  newQuest,
  type QuestRecord,
  ROOM,
  readCloaks,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;

export interface CloakroomHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** From 0 up to 1. */
  roll(): number;
  addDecor(seat: Seat, id: string): void;
}

interface Kept {
  cloaks: Cloaks;
  /** Until when theirs swim, in seconds of the clock. */
  until: number;
}

/**
 * The Cloakroom in one room: the whispers that each player's rods gave up at the altar,
 * their swim, and which of them have come up with a fish. Each is paid for once, and the
 * keepsake comes once with the last of so many. Everybody sees and fishes only their own.
 */
export class Cloakroom {
  private readonly kept = new Map<string, Kept>();

  private readonly room: Around;
  private readonly host: CloakroomHost;

  constructor(room: Around, host: CloakroomHost) {
    this.room = room;
    this.host = host;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === CLOAKS_RECORD);
    const known = new Set(this.room.content.enchants.map(({ id }) => id));
    const { drawn } = seat.altar;
    const cloaks = hangUp(
      readCloaks(saved?.found ?? [], known),
      givenUp(drawn, seat.altar.view()).filter((id) => known.has(id)),
    );
    this.kept.set(seat.id, { cloaks, until: Number.NEGATIVE_INFINITY });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    const left = kept.until - this.host.now();
    this.tell(seat, {
      type: 'cloaks',
      hung: [...kept.cloaks.hung],
      met: [...kept.cloaks.met],
      ...(left > 0 && { swim: left }),
    });
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  /** A rod has given these up for another. */
  hang(seat: Seat, given: readonly (string | null)[]): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    const ids = given.filter((id) => id !== null);
    const cloaks = hangUp(kept.cloaks, ids);
    if (cloaks === kept.cloaks) return;
    kept.cloaks = cloaks;
    const record = this.record(cloaks);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.greet(seat);
  }

  private record(cloaks: Cloaks): QuestRecord {
    return {
      ...newQuest(CLOAKS_RECORD),
      count: cloaks.met.length,
      found: cloaksFound(cloaks),
    };
  }

  private swims(id: string): boolean {
    return (this.kept.get(id)?.until ?? Number.NEGATIVE_INFINITY) > this.host.now();
  }

  /** What the pool is for a player now. */
  water<W extends { area: AreaId; habitat: string }>(id: string, water: W): W {
    return cloakWater(CLOAKROOM, water, this.swims(id));
  }

  ring(seat: Seat): void {
    const problem = this.rings(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private rings(seat: Seat): MidwayProblem | undefined {
    const kept = this.kept.get(seat.id);
    const { bell } = CLOAKROOM;
    if (!kept || !this.room.stands(seat, bell, bell.reach + SLACK)) return 'away';
    if (kept.cloaks.hung.length === 0) return 'pegs';
    if (this.swims(seat.id)) return 'swims';
    kept.until = this.host.now() + CLOAKROOM.swims;
    this.greet(seat);
    return undefined;
  }

  /** A fish was landed. Out of the water that theirs swim in, one of them comes up with it. */
  landed(seat: Seat, water: { habitat: string } | undefined): void {
    const kept = this.kept.get(seat.id);
    if (!kept || water?.habitat !== CLOAKROOM.swimming) return;
    const enchant = comesUp(kept.cloaks, this.host.roll());
    if (enchant === undefined) return;
    if (kept.cloaks.met.includes(enchant)) {
      this.tell(seat, { type: 'whisper', enchant });
      return;
    }
    const met = [...kept.cloaks.met, enchant];
    kept.cloaks = { ...kept.cloaks, met };
    const { keepsake } = CLOAKROOM;
    const decor = met.length === keepsake.at ? keepsake.decor : undefined;
    if (decor) this.host.addDecor(seat, decor);
    const { coins, xp } = CLOAKROOM.met;
    seat.bag.refund(coins);
    const record = this.record(kept.cloaks);
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        pay: { coins, xp },
        things: decor ? [{ kind: 'decor', id: decor }] : [],
      }),
    );
    seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'whisper', enchant, first: true, ...(decor && { decor }) });
    this.greet(seat);
  }

  /** For looking at it: these hang there, though no rod ever wore them. Nothing is saved. */
  force(seat: Seat, count: number): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    const ids = this.room.content.enchants.map(({ id }) => id).slice(0, count);
    kept.cloaks = hangUp(kept.cloaks, ids);
    this.greet(seat);
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
