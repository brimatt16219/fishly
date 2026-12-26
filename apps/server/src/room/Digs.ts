import { BONES } from '@fishly/content';
import { BONE_SEED } from '@fishly/content/secret';
import {
  BEAST_RECORD,
  BONES_RECORD,
  calendarDay,
  type Dug,
  dig,
  dugFound,
  holesOn,
  type MidwayMessage,
  type MidwayProblem,
  newQuest,
  nextPiece,
  pitAt,
  type QuestRecord,
  ROOM,
  readDug,
  streamSeed,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const SLACK = 0.5;

export interface DigsHost {
  /** Milliseconds since 1970. */
  clock(): number;
  addDecor(seat: Seat, id: string): void;
}

interface Kept {
  dug: Dug;
  /** So many pieces of the beast lie on the slab. */
  laid: number;
}

/**
 * The three pits of Old Daylight and the slab beside its camp (task 5.80). Every hole is
 * saved as it is dug, so nobody gets a pit back by loading the page again; bones are paid
 * with the hole that found them, and a piece is laid and its bones are gone in one write.
 */
export class Digs {
  private readonly room: Around;
  private readonly host: DigsHost;
  private readonly kept = new Map<string, Kept>();
  private day = '';

  constructor(room: Around, host: DigsHost) {
    this.room = room;
    this.host = host;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const of = (id: string) => quests.find(({ quest }) => quest === id);
    const bones = of(BONES_RECORD);
    this.kept.set(seat.id, {
      dug: readDug(bones?.count ?? 0, bones?.found ?? []),
      laid: of(BEAST_RECORD)?.count ?? 0,
    });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    this.tellHoles(seat);
    this.tell(seat, { type: 'beast', laid: kept.laid });
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  private get today(): string {
    return calendarDay(this.host.clock());
  }

  /** Once a second: on a new day the pits are whole again. */
  tick(): void {
    const { today } = this;
    if (today === this.day) return;
    const isFirst = this.day === '';
    this.day = today;
    if (!isFirst) for (const seat of this.room.seats()) this.tellHoles(seat);
  }

  dig(seat: Seat): void {
    this.answer(seat, this.digs(seat));
  }

  lay(seat: Seat): void {
    this.answer(seat, this.lays(seat));
  }

  private digs(seat: Seat): MidwayProblem | undefined {
    const kept = this.kept.get(seat.id);
    const { x, z } = seat.placed;
    const pit = pitAt(BONES, x, z, SLACK);
    if (!kept || !pit) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    const { today } = this;
    const seed = streamSeed(BONE_SEED, `${seat.playerId ?? seat.id}/${today}/${pit.id}`);
    const done = dig(BONES, kept.dug, pit, { x, z }, today, seed);
    if (typeof done === 'string') return done;
    const { dug, near, bones } = done;
    const isFirst = kept.dug.count === 0;
    kept.dug = dug;
    const record = { ...newQuest(BONES_RECORD), count: dug.count, found: dugFound(dug) };
    if (bones > 0) {
      const stock = seat.bag.pouch.add({ [pit.bone]: bones });
      this.room.write(seat, (store, who) =>
        store.setQuest(who, record, { counted: true, pay: { coins: 0, xp: 0, stock } }),
      );
      this.room.bagChanged(seat);
    } else this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tellHoles(seat);
    this.tell(seat, {
      type: 'dug',
      near,
      ...(bones > 0 && { bone: pit.bone, bones }),
      ...(bones > 0 && isFirst && { first: true as const }),
    });
    return undefined;
  }

  private lays(seat: Seat): MidwayProblem | undefined {
    const kept = this.kept.get(seat.id);
    const { slab, beast, prize } = BONES;
    const { x, z } = seat.placed;
    if (!kept || Math.hypot(slab.x - x, slab.z - z) > slab.reach + SLACK) return 'away';
    const piece = nextPiece(BONES, kept.laid);
    if (!piece) return 'whole';
    if (this.room.isTrading(seat)) return 'trading';
    const { pouch } = seat.bag;
    if (pouch.count(piece.bone) < piece.count) return 'few';
    const stock = { [piece.bone]: piece.count };
    pouch.take(stock);
    kept.laid += 1;
    const isWhole = kept.laid === beast.length;
    const { coins, xp, decor } = prize;
    const record = { ...newQuest(BEAST_RECORD), count: kept.laid };
    if (isWhole) {
      this.host.addDecor(seat, decor);
      seat.bag.refund(coins);
    }
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        stock,
        ...(isWhole && { pay: { coins, xp }, things: [{ kind: 'decor' as const, id: decor }] }),
      }),
    );
    if (isWhole) seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    this.tell(seat, {
      type: 'beast',
      laid: kept.laid,
      piece: piece.id,
      ...(isWhole && { paid: { coins, xp } }),
    });
    return undefined;
  }

  /** For looking at it: the pits are whole again, and so many more of every bone are in the pouch. */
  force(seat: Seat, bones: number): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    kept.dug = { ...kept.dug, day: '', holes: [] };
    const each = Math.max(0, Math.min(20, Math.floor(bones)));
    const wanted = Object.fromEntries(BONES.pits.map(({ bone }) => [bone, each]));
    const stock = seat.bag.pouch.add(wanted);
    this.room.write(seat, (store, who) => store.pay(who, { coins: 0, xp: 0, stock }, 'quest'));
    this.room.bagChanged(seat);
    this.tellHoles(seat);
  }

  private tellHoles(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (kept) this.tell(seat, { type: 'holes', holes: [...holesOn(kept.dug, this.today)] });
  }

  private answer(seat: Seat, problem: MidwayProblem | undefined): void {
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
