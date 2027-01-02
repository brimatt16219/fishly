import {
  allMoments,
  type GearGives,
  type MomentLook,
  type RodKept,
  type RodMomentKind,
  type RodSight,
} from '@fishly/content';
import {
  eats,
  isHungry,
  type LeftView,
  newQuest,
  nothingKept,
  type QuestRecord,
  RODS_RECORD,
  ROOM,
  type RodMessage,
  type RodProblem,
  readKept,
  readRodRequest,
  remembers,
  rodGrowth,
  writeKept,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** Others are shown no more than two moments of a rod in so many seconds: a charge is full and fired at once. */
const BETWEEN = 0.25;
/** How far off others see them, in metres. */
const SEEN_WITHIN = 60;

interface Left {
  id: number;
  /** Whose it is, by their id in the room: each player has one at a time. */
  by: string;
  rodId: string;
  x: number;
  z: number;
  until: number;
  leaves: NonNullable<GearGives['leaves']>;
}

/**
 * What rods do besides catching fish: what each remembers of its player, the one that
 * eats, and what some leave in the water for everybody (task 5.92).
 */
export class RodWorks {
  private readonly kept = new Map<string, Map<string, RodKept>>();
  private left: Left[] = [];
  private ids = 0;
  private readonly didAt = new Map<string, [number, number]>();
  private readonly room: Around;
  /** Seconds, by the room's clock. */
  private readonly now: () => number;

  constructor(room: Around, now: () => number) {
    this.room = room;
    this.now = now;
  }

  /** Before the player's fishing begins, which asks for it. */
  bring(id: string, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === RODS_RECORD);
    this.kept.set(id, readKept(saved?.found ?? []));
  }

  arrived(seat: Seat): void {
    if (this.lying().length > 0) this.tell(seat, { type: 'left', all: this.view() });
  }

  gone(seat: Seat): void {
    this.didAt.delete(seat.id);
    this.kept.delete(seat.id);
  }

  of(id: string, rodId: string): RodKept {
    return this.kept.get(id)?.get(rodId) ?? nothingKept();
  }

  /** A rod remembers something else now. Gives the record that says so. */
  private put(id: string, rodId: string, kept: RodKept): QuestRecord {
    const all = this.kept.get(id) ?? new Map<string, RodKept>();
    all.set(rodId, kept);
    this.kept.set(id, all);
    return { ...newQuest(RODS_RECORD), found: writeKept(all) };
  }

  keep(id: string, rodId: string, kept: RodKept): void {
    const record = this.put(id, rodId, kept);
    const seat = this.room.seat(id);
    if (seat) this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  /** Small fish out of the bag that a rod has fired. They go in the write that keeps what it remembers. */
  spend(seat: Seat, rodId: string, itemIds: readonly string[]): void {
    const record = this.put(seat.id, rodId, this.of(seat.id, rodId));
    seat.bag.handOver(itemIds);
    this.room.write(seat, (store, who) => store.setQuest(who, record, { given: itemIds }));
    this.room.bagChanged(seat);
  }

  /** For looking at it: the rod in hand has had so many clean catches, and its hand is full. */
  force(seat: Seat, turns: number): void {
    const { id: rodId, gives } = seat.host.working;
    if (!gives || !remembers(gives)) return;
    const meals = gives.hand?.most ?? this.of(seat.id, rodId).meals;
    this.keep(seat.id, rodId, { ...this.of(seat.id, rodId), turns, meals });
    seat.host.showKept();
  }

  // ------------------------------------------------------------ the one that eats

  /** `offer`: what a door that asks for something says to the player (`Offerings.ts`). */
  receive(
    seat: Seat,
    raw: unknown,
    offer: (door: string) => RodProblem | undefined = () => 'away',
  ): void {
    const request = readRodRequest(raw);
    if (!request) return;
    if (request.type === 'did') {
      this.did(seat, request.moment, request.n);
      return;
    }
    if (request.type === 'offer') {
      const refused = offer(request.door);
      if (refused) this.tell(seat, { type: 'refused', problem: refused });
      return;
    }
    const problem = this.feed(seat, request.fish);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private feed(seat: Seat, itemId: string): RodProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    if (!seat.host.idle) return 'busy';
    const { id: rodId, gives } = seat.host.working;
    if (!gives || !eats(gives)) return 'rod';
    const before = this.of(seat.id, rodId);
    const grown = rodGrowth(gives, before.meals);
    if (!isHungry(gives, before.meals)) return 'full';
    const fish = seat.bag.fishOf(itemId);
    // A cup takes plain fish, and one that grows only those in its coat.
    if (!fish || fish.coat !== gives.grows?.coat) return 'fish';
    if (fish.favourite || fish.shiny || fish.blessed) return 'kept';
    const meals = before.meals + 1;
    const record = this.put(seat.id, rodId, { ...before, meals });
    seat.bag.handOver([itemId]);
    // The fish goes in the write that says it was eaten, so that neither is without the other.
    this.room.write(seat, (store, who) => store.setQuest(who, record, { given: [itemId] }));
    this.room.bagChanged(seat);
    const now = rodGrowth(gives, meals);
    seat.host.showKept();
    this.tell(seat, {
      type: 'fed',
      rodId,
      meals,
      ...(now.step > grown.step && now.name && { grew: now.name }),
      ...(gives.cup && meals >= gives.cup.fish && { full: true }),
    });
    return undefined;
  }

  // ------------------------------------------------------------ what others see of it

  /**
   * A rod did something at the reel that one can see. It is a look and decides nothing, so the
   * room asks only whether it can be: a fish is on the line, and the rod does such things.
   */
  private did(seat: Seat, moment: RodMomentKind | MomentLook, n: number): void {
    const { gives } = seat.host.working;
    // Those of the older rods go by their look.
    const does = allMoments(gives).some(
      (one) => (('look' in one && one.look) || one.kind) === moment,
    );
    if (!seat.host.fights || !does) return;
    const now = this.now();
    const [before, last] = this.didAt.get(seat.id) ?? [-BETWEEN, -BETWEEN];
    if (now - before < BETWEEN) return;
    this.didAt.set(seat.id, [last, now]);
    this.showMoment(seat.id, moment, n);
  }

  /** Everybody near sees it, but for whoever did it, whose page has it already unless it comes `own`. */
  showMoment(by: string, moment: RodSight, n = 0, own = false): void {
    const from = this.room.seat(by);
    if (!from) return;
    for (const seat of this.room.seats()) {
      if ((seat === from && !own) || seat.inside !== from.inside) continue;
      const { x, z } = seat.placed;
      if (Math.hypot(x - from.placed.x, z - from.placed.z) > SEEN_WITHIN) continue;
      this.tell(seat, { type: 'did', by, moment, n });
    }
  }

  // ------------------------------------------------------------ what lies in the water

  private lying(): Left[] {
    const now = this.now();
    this.left = this.left.filter(({ until }) => until > now);
    return this.left;
  }

  private view(): LeftView[] {
    return this.lying().map(({ id, rodId, x, z, until }) => ({
      id,
      rodId,
      x: Math.round(x * 100) / 100,
      z: Math.round(z * 100) / 100,
      left: Math.round((until - this.now()) * 1000),
    }));
  }

  /** A rod leaves something where its fish was. The one its player left before is gone then. */
  leave(
    by: string,
    rodId: string,
    leaves: Left['leaves'],
    { x, z }: { x: number; z: number },
  ): void {
    this.left = this.lying().filter((one) => one.by !== by);
    this.left.push({ id: ++this.ids, by, rodId, x, z, until: this.now() + leaves.seconds, leaves });
    const all = this.view();
    for (const seat of this.room.seats()) this.tell(seat, { type: 'left', all });
  }

  /** What a cast gains that comes down in one: a shorter wait, a chance of its coat, and luck. */
  at(x: number, z: number): Pick<Left['leaves'], 'wait' | 'coat' | 'luck'> | undefined {
    const found = this.lying().find((one) => Math.hypot(one.x - x, one.z - z) <= one.leaves.radius);
    return found?.leaves;
  }

  private tell(seat: Seat, message: RodMessage): void {
    this.room.send(seat, ROOM.rods, message);
  }
}
