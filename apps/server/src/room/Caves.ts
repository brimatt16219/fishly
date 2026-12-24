import { type CaveRules, INSIDE_ROOMS, type LentColour, type Rod } from '@fishly/content';
import {
  bestGear,
  CAVES_RECORD,
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  type CaveRequest,
  coralOf,
  cuttingsWait,
  halfDay,
  hangs,
  heldBy,
  insideAt,
  isShown,
  isSunk,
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
import { type CaveBook, Larder, Turtle } from './Larder.ts';

/** Hours the room allows a page whose clock is a moment behind or ahead of its own. */
const SLACK = 0.02;
/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;

/** Pays for a piece, in one write with the record that says so. Gives what was paid in the end. */
type PayPiece = (
  seat: Seat,
  record: QuestRecord,
  due: { coins: number; xp: number; rod?: string },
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
  /** The hour of the day in this sea. */
  private readonly hour: () => number;
  /** Whose line lies in one of the springs, and in which. */
  private readonly lines = new Map<string, string>();
  /** Who hauls at the chain now, and how far it is in, in seconds of one pair of hands. */
  private readonly haulers = new Set<string>();
  private hauled = 0;
  /** The hooks of the Cuttings with a lamp on them, as the bits of a number. */
  private left = 0;
  /** Whether it was day when somebody last looked. */
  private wasDay = true;

  /** The rod in the ice, and the boat that all the pieces are of. */
  readonly larder: Larder;
  readonly turtle: Turtle;

  constructor(
    room: Around,
    now: () => number,
    hour: () => number,
    pay: PayPiece,
    more: { dreamOf: (seat: Seat) => string | undefined; putDown: (seat: Seat) => void },
  ) {
    this.room = room;
    this.now = now;
    this.hour = hour;
    this.pay = pay;
    const book: CaveBook = {
      room,
      of: (seat) => this.of(seat),
      keep: (seat, deeds) => this.keep(seat, deeds),
      tell: (seat, message) => this.tell(seat, message),
      whyBusy: (seat) => this.whyBusy(seat),
    };
    this.larder = new Larder(book, more.dreamOf, (seat, deeds, { rod, xp }) => {
      this.deeds.set(seat.id, deeds);
      this.pay(seat, this.recordOf(deeds), { coins: 0, xp, rod });
      this.greet(seat);
    });
    this.turtle = new Turtle(book, now, more.putDown);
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
    this.turtle.greet(seat);
  }

  /** Development tools: a player has done just this. */
  put(seat: Seat, found: readonly string[]): void {
    this.keep(seat, readCaveDeeds(this.rules, { found }));
    this.greet(seat);
  }

  /** The lamps that burn in the Cuttings, for the shared state. */
  get hung(): number {
    return this.left;
  }

  /** What the wait is multiplied by in the heart of the Cuttings, or nothing for any other water. */
  wait(habitat: string): number | undefined {
    return habitat === this.rules.cuttings.habitat
      ? cuttingsWait(this.rules, this.left)
      : undefined;
  }

  leave(seat: Seat): void {
    this.lines.delete(seat.id);
    this.haulers.delete(seat.id);
    this.larder.leave(seat);
    this.turtle.leave(seat);
    this.lent.delete(seat.id);
    this.deeds.delete(seat.id);
  }

  of(seat: Seat): CaveDeeds {
    return this.deeds.get(seat.id) ?? NO_DEEDS;
  }

  /**
   * Somebody goes in by a door. The first time it looks at a rod of theirs, the one in hand if that
   * will do, or feels the best coat they have.
   */
  through(seat: Seat, doorId: string): void {
    const deeds = this.of(seat);
    if (deeds.opened.includes(doorId)) return;
    if (!this.rules.doors.some(({ door }) => door === doorId)) return;
    const { insides, rods, hazards } = this.room.content;
    const { shows, warm } =
      insides.flatMap((one) => one.doors).find(({ id }) => id === doorId)?.opens ?? {};
    const inHand = this.room.player(seat.id)?.rod;
    const fits = (rod: Rod): boolean =>
      shows !== undefined && seat.bag.owns(rod.id) && isShown(shows, rod);
    const coat = warm && bestGear(hazards, (id) => seat.bag.ownsMade('key', id), warm);
    const rod = coat ?? rods.find((one) => one.id === inHand && fits(one)) ?? rods.find(fits);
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
  water<W extends { area: string; habitat: string }>(id: string, water: W): W & { shut?: string } {
    const { rules } = this;
    if (water.area === rules.area && isSunk(rules, water.habitat, this.hour(), SLACK)) {
      return { ...water, shut: rules.springs.sunk };
    }
    if (water.area === rules.area && !this.turtle.isThere(water.habitat)) {
      return { ...water, shut: rules.turtle.gone };
    }
    return lentWater(rules, water, this.lent.get(id)?.colour);
  }

  /** A line was thrown, into this water of the map. Only those in water that comes and goes matter. */
  thrown(id: string, water: { area: string; habitat: string } | undefined): void {
    const { area, springs, turtle } = this.rules;
    if (water?.area === area && [...springs.waters, turtle.habitat].includes(water.habitat)) {
      this.lines.set(id, water.habitat);
    } else this.lines.delete(id);
  }

  /** It is in again, or there is a fish on it, which holds on whatever the water does. */
  done(id: string): void {
    this.lines.delete(id);
  }

  /** Lines whose pool has sunk under them come in, with the bait still on. */
  private drain(): void {
    for (const [id, habitat] of this.lines) {
      const isGone = !this.turtle.isThere(habitat);
      if (!isGone && !isSunk(this.rules, habitat, this.hour(), SLACK)) continue;
      this.lines.delete(id);
      const { springs, turtle } = this.rules;
      this.room.seat(id)?.host.pullIn(isGone ? turtle.drained : springs.drained);
    }
  }

  /** Whether the pool that the rudder iron lies in has sunk. */
  private get isDry(): boolean {
    const [first] = this.rules.springs.waters;
    return isSunk(this.rules, first, this.hour());
  }

  private haul(seat: Seat, on: boolean): CaveProblem | undefined {
    const { chain, piece } = this.rules.springs;
    if (!on) {
      if (this.haulers.delete(seat.id)) this.tellHaul(seat, 0);
      return undefined;
    }
    if (!this.room.stands(seat, chain, chain.reach + REACH_SLACK)) return 'away';
    if (this.of(seat).freed.includes(piece)) return 'free';
    if (!this.isDry) return 'deep';
    this.haulers.add(seat.id);
    for (const id of this.haulers) {
      const one = this.room.seat(id);
      if (one) this.tellHaul(one, this.haulers.size);
    }
    return undefined;
  }

  /** Once a second: each pair of hands on the chain brings it in by as much, and at its end it is everybody's who pulled. */
  private pullChain(): void {
    if (this.haulers.size === 0) {
      this.hauled = 0;
      return;
    }
    const { chain, piece } = this.rules.springs;
    const isDry = this.isDry;
    for (const id of this.haulers) {
      const seat = this.room.seat(id);
      const holds =
        seat &&
        isDry &&
        !this.whyBusy(seat) &&
        this.room.stands(seat, chain, chain.reach + REACH_SLACK);
      if (holds) continue;
      this.haulers.delete(id);
      if (seat) this.tellHaul(seat, 0);
    }
    this.hauled += this.haulers.size;
    const isIn = this.hauled >= chain.seconds;
    for (const id of this.haulers) {
      const seat = this.room.seat(id);
      if (!seat) continue;
      this.tellHaul(seat, isIn ? 0 : this.haulers.size);
      if (isIn) this.free(seat, piece);
    }
    if (isIn) {
      this.haulers.clear();
      this.hauled = 0;
    }
  }

  private tellHaul(seat: Seat, hands: number): void {
    const of = this.rules.springs.chain.seconds;
    this.tell(seat, { type: 'haul', done: Math.min(of, this.hauled), of, hands });
  }

  /** Once a second: lamps go out at dawn, and a colour goes back as its time is up, or as its player goes out. */
  tick(): void {
    const isDay = halfDay(this.hour()) === 'day';
    if (isDay && !this.wasDay) this.left = 0;
    this.wasDay = isDay;
    this.larder.tick();
    this.turtle.tick();
    this.drain();
    this.pullChain();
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
    const problem = this.whyBusy(seat) ?? this.answer(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private answer(seat: Seat, request: CaveRequest): CaveProblem | undefined {
    switch (request.type) {
      case 'pull':
        return this.pull(seat, request.piece);
      case 'touch':
        return this.touch(seat, request.coral);
      case 'hang':
        return this.hang(seat, request.hook);
      case 'untie':
        return this.untie(seat, request.knot);
      case 'haul':
        return this.haul(seat, request.on);
      case 'warm':
        return this.larder.take(seat, request.thing);
      case 'thaw':
        return this.larder.thaw(seat, request.on);
      case 'rod':
        return this.larder.takeRod(seat);
      case 'mend':
        return this.turtle.mend(seat);
      case 'oar':
        return this.turtle.pull(seat, request.on);
    }
  }

  /** Somebody leaves a lamp at a corner, for everybody. */
  private hang(seat: Seat, index: number): CaveProblem | undefined {
    const { hooks, reach } = this.rules.cuttings;
    const hook = hooks[index];
    if (!hook || !this.room.stands(seat, hook, reach + REACH_SLACK)) return 'away';
    if (hangs(this.left, index)) return 'lit';
    this.left |= 1 << index;
    return undefined;
  }

  private untie(seat: Seat, id: string): CaveProblem | undefined {
    const { knots, reach } = this.rules.cuttings;
    const knot = knots.find((one) => one.id === id);
    if (!knot || !this.room.stands(seat, knot, reach + REACH_SLACK)) return 'away';
    const deeds = this.of(seat);
    if (deeds.knots.includes(id)) return 'free';
    this.keep(seat, { ...deeds, knots: [...deeds.knots, id] });
    return undefined;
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
      // It only ever grows, and by one with everything that is paid for: nothing is paid twice.
      count: deeds.freed.length + (deeds.rod ? 1 : 0),
      found: writeCaveDeeds(deeds),
    };
  }

  private tell(seat: Seat, message: CaveMessage): void {
    this.room.send(seat, ROOM.caves, message);
  }
}
