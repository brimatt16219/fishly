import { type CaveRules, INSIDE_ROOMS, type LentColour, type Rod } from '@fishly/content';
import {
  CAVES_RECORD,
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  coralOf,
  heldBy,
  insideAt,
  isShown,
  lentWater,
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
  /** Whose bobbers have a colour now, and until when, in seconds on the room's clock. */
  private readonly lent = new Map<string, { colour: LentColour; until: number }>();
  private readonly now: () => number;

  constructor(room: Around, now: () => number, pay: PayPiece) {
    this.room = room;
    this.now = now;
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
    this.tellLent(seat);
  }

  left(seat: Seat): void {
    this.lent.delete(seat.id);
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
    const hue = rules.lent.corals.find((coral) => coral.habitat === habitat)?.id;
    if (hue && !deeds.hues.includes(hue)) {
      this.keep(seat, { ...deeds, hues: [...deeds.hues, hue] });
    }
  }

  /** What a cast finds in the caves, for whoever throws it. */
  water<W extends { area: string; habitat: string }>(id: string, water: W): W {
    return lentWater(this.rules, water, this.lent.get(id)?.colour);
  }

  /** Once a second: a colour goes back as its time is up, or as its player goes out. */
  tick(): void {
    for (const [id, { until }] of this.lent) {
      const seat = this.room.seat(id);
      if (seat?.host.busy) continue;
      const { habitat } = this.rules.lent;
      const inside = seat && !seat.aboard && !seat.inside;
      const room = inside && insideAt(INSIDE_ROOMS, seat.placed.x, seat.placed.z)?.room;
      if (room && this.now() < until && room.pools?.some((pool) => pool.habitat === habitat)) {
        continue;
      }
      this.lent.delete(id);
      if (!seat) continue;
      this.showLent(seat);
      this.tellLent(seat);
    }
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readCaveRequest(raw);
    if (!request) return;
    const problem =
      this.whyBusy(seat) ??
      (request.type === 'pull' ? this.pull(seat, request.piece) : this.touch(seat, request.coral));
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** Whether a player is about with their hands full. */
  private whyBusy(seat: Seat): CaveProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    return line !== 'stowed' || seat.host.busy || this.room.isHeld(seat) ? 'busy' : undefined;
  }

  /** A coral lends its light. */
  private touch(seat: Seat, id: LentColour): CaveProblem | undefined {
    const coral = coralOf(this.rules, id);
    if (!coral || !this.room.stands(seat, coral, coral.reach + REACH_SLACK)) return 'away';
    this.lent.set(seat.id, { colour: id, until: this.now() + this.rules.lent.lasts });
    this.showLent(seat);
    this.tellLent(seat);
    return undefined;
  }

  /** Everybody sees the colour of a bobber. */
  private showLent(seat: Seat): void {
    const player = this.room.player(seat.id);
    if (player) player.lent = this.lent.get(seat.id)?.colour ?? '';
  }

  private tellLent(seat: Seat): void {
    const lent = this.lent.get(seat.id);
    this.tell(seat, {
      type: 'lent',
      ...(lent && { colour: lent.colour }),
      seconds: lent ? Math.max(0, lent.until - this.now()) : 0,
    });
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
