import type { CaveRules, Rod } from '@fishly/content';
import {
  CAVES_RECORD,
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  heldBy,
  isShown,
  NO_DEEDS,
  newQuest,
  pieceOf,
  type QuestRecord,
  ROOM,
  readCaveDeeds,
  readCaveRequest,
  writeCaveDeeds,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;

/** Pays for a piece, in one write with the record that says so. Gives what was paid in the end. */
type PayPiece = (
  seat: Seat,
  record: QuestRecord,
  due: { coins: number; xp: number },
) => { coins: number; xp: number };

/**
 * The caves under the old islands, as the room keeps them: what each player has
 * done there, and the pieces of a boat that the root lets go of for it.
 */
export class Caves {
  private readonly room: Around;
  private readonly pay: PayPiece;
  private readonly deeds = new Map<string, CaveDeeds>();

  constructor(room: Around, pay: PayPiece) {
    this.room = room;
    this.pay = pay;
  }

  private get rules(): CaveRules {
    return this.room.content.caves;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === CAVES_RECORD);
    this.deeds.set(seat.id, readCaveDeeds(this.rules, record));
    this.greet(seat);
  }

  /** Tells a page how its player stands, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'deeds', ...this.of(seat) });
  }

  left(seat: Seat): void {
    this.deeds.delete(seat.id);
  }

  of(seat: Seat): CaveDeeds {
    return this.deeds.get(seat.id) ?? NO_DEEDS;
  }

  /** Somebody goes in by a door. The first time it looks at a rod of theirs: the one in hand, if that will do. */
  through(seat: Seat, doorId: string): void {
    const deeds = this.of(seat);
    if (deeds.opened.includes(doorId)) return;
    if (!this.rules.doors.some(({ door }) => door === doorId)) return;
    const { insides, rods } = this.room.content;
    const shows = insides.flatMap((one) => one.doors).find(({ id }) => id === doorId)?.opens?.shows;
    const inHand = this.room.player(seat.id)?.rod;
    const fits = (rod: Rod): boolean =>
      shows !== undefined && seat.bag.owns(rod.id) && isShown(shows, rod);
    const rod = rods.find((one) => one.id === inHand && fits(one)) ?? rods.find(fits);
    if (!rod) return;
    this.keep(seat, { ...deeds, opened: [...deeds.opened, doorId] });
    this.tell(seat, { type: 'shown', door: doorId, rod: rod.id });
  }

  /** A fish is theirs, out of this water. */
  landed(seat: Seat, { area, habitat }: { area: string; habitat: string }): void {
    const { rules } = this;
    if (area !== rules.area) return;
    const deeds = this.of(seat);
    if (habitat === rules.first.habitat && deeds.tugs < rules.first.tugs) {
      this.keep(seat, { ...deeds, tugs: deeds.tugs + 1 });
    }
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readCaveRequest(raw);
    if (!request) return;
    const problem = this.whyBusy(seat) ?? this.pull(seat, request.piece);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** Whether a player is about with their hands full. */
  private whyBusy(seat: Seat): CaveProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    return line !== 'stowed' || seat.host.busy || this.room.isHeld(seat) ? 'busy' : undefined;
  }

  private pull(seat: Seat, id: string): CaveProblem | undefined {
    const piece = pieceOf(this.rules, id);
    if (!piece || !this.room.stands(seat, piece, piece.reach + REACH_SLACK)) return 'away';
    const deeds = this.of(seat);
    if (deeds.freed.includes(id)) return 'free';
    if (heldBy(this.rules, id, deeds) > 0) return 'held';
    this.free(seat, id);
    return undefined;
  }

  /** A piece is theirs for good. */
  private free(seat: Seat, id: string): void {
    const piece = pieceOf(this.rules, id);
    const deeds = this.of(seat);
    if (!piece || deeds.freed.includes(id)) return;
    const next = { ...deeds, freed: [...deeds.freed, id] };
    this.deeds.set(seat.id, next);
    const paid = this.pay(seat, this.recordOf(next), piece.pay);
    this.tell(seat, { type: 'freed', piece: id, ...paid });
    this.greet(seat);
  }

  private keep(seat: Seat, deeds: CaveDeeds): void {
    this.deeds.set(seat.id, deeds);
    const record = this.recordOf(deeds);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.greet(seat);
  }

  private recordOf(deeds: CaveDeeds): QuestRecord {
    return {
      ...newQuest(CAVES_RECORD),
      count: deeds.freed.length,
      found: writeCaveDeeds(deeds),
    };
  }

  private tell(seat: Seat, message: CaveMessage): void {
    this.room.send(seat, ROOM.caves, message);
  }
}
