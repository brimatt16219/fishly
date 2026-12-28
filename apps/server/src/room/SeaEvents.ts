import type { SeaEventRules, TinyFestival } from '@fishly/content';
import {
  bakes,
  cakeShare,
  comingAt,
  type Did,
  type EventsDone,
  type EventTime,
  isLightsHour,
  jokeOf,
  keepsFair,
  type MidwayMessage,
  type MidwayProblem,
  newQuest,
  nightShare,
  nightSlot,
  type QuestRecord,
  ROOM,
  readEvents,
  SEA_EVENTS_RECORD,
  type SeaEventId,
  type SeaEventPay,
  type SeaEventsView,
  stepNeeds,
  tinyAt,
  writeEvents,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** How a part that was brought back stands among the fish of a player's record. */
const PART = 'part';

const countedAs = (seat: Seat, id: SeaEventId, { slot }: Did): string =>
  `${seat.playerId ?? seat.id} ${id} ${slot}`;

type Spot = { x: number; z: number };
type Wage = { coins: number; xp: number };

export interface SeaEventsHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** Milliseconds since 1970, as the room has the date, and as it truly is. */
  clock(): number;
  wall(): number;
  hour(): number;
  /** What a player of their level earns in an hour. */
  wage(seat: Seat): Wage;
  /** Keeps the record, with what it pays and the fish that go for it, in one write. */
  keep(seat: Seat, record: QuestRecord, more: { pay?: Wage; given?: string[] }): void;
  nameOf(seat: Seat): string;
}

interface Night {
  slot: number;
  step: number;
  got: number;
  needs: number;
}

interface Cake extends EventTime {
  kinds: string[];
  done: boolean;
}

interface Part {
  spot: Spot;
  by?: string;
  since: number;
  home: boolean;
  /** Who carried it for too long, and until when it does not come to their hands. */
  rests?: { by: string; until: number };
}

interface Tiny extends EventTime {
  festival: TinyFestival;
  lit: number;
  /** While it is broken. */
  parts?: Part[];
}

/** For looking at them: which one to begin now. */
export interface SeaEventsForce {
  /** So many steps are done. */
  night?: number;
  /** So many kinds are in it. */
  cake?: number;
  /** Which festival, by its id. */
  tiny?: string;
  /** Which joke, by its id, or '' for none. */
  joke?: string;
}

/**
 * What a sea shares now and then (`packages/content/src/seaEvents.ts`). How far each is
 * belongs to this room and is gone with it, but what a player did in it stands in their own
 * record. So a sea that opens in the middle of one puts it together again out of what those
 * who come back had done, and nobody is paid twice for the same coming, in whichever sea.
 */
export class SeaEvents {
  private readonly room: Around;
  private readonly rules: SeaEventRules;
  private readonly host: SeaEventsHost;
  private readonly opened: number;
  private readonly done = new Map<string, { count: number; did: EventsDone }>();
  /** When each player landed their last fish, by the room's clock. */
  private readonly landedAt = new Map<string, number>();
  /** The friends each has been told of. */
  private readonly toldOf = new Map<string, Set<string>>();
  private night: Night | undefined;
  /** The last night that was one, so that a round has no two. */
  private nightWas: number | undefined;
  private wasLate = true;
  private cake: Cake | undefined;
  private tiny: Tiny | undefined;
  private joke: { id: string; until: number } | undefined;
  private forced: { cake?: EventTime; tiny?: { festival: TinyFestival; coming: EventTime } } = {};
  private isStale = false;
  /** How much of what each did in which coming this sea has counted, so that no reload counts it again. */
  private readonly counted = new Map<string, number>();

  constructor(room: Around, rules: SeaEventRules, host: SeaEventsHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.opened = host.now();
  }

  // ------------------------------------------------------------ coming and going

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === SEA_EVENTS_RECORD);
    this.done.set(seat.id, { count: record?.count ?? 0, did: readEvents(record) });
    const lights = this.didIn(seat, 'night', nightSlot(this.rules.night, this.host.clock()));
    // The sea was closed in the middle of the night, and this one opened in it.
    if (this.isYoung && !this.night && lights && !lights.paid && this.isLate) this.beginNight();
    else this.rejoin(seat, 'night');
    this.rejoin(seat, 'cake');
    this.rejoin(seat, 'tiny');
    this.settle(seat);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'sea-events', ...this.view(seat) });
  }

  left({ id }: Seat): void {
    this.done.delete(id);
    this.landedAt.delete(id);
    this.toldOf.delete(id);
    for (const part of this.tiny?.parts ?? []) if (part.by === id) this.putBack(part);
  }

  private get isYoung(): boolean {
    return this.host.now() - this.opened < this.rules.rejoins;
  }

  private get isLate(): boolean {
    return isLightsHour(this.rules.night, this.host.hour());
  }

  private didIn(seat: Seat, id: SeaEventId, slot: number | undefined): Did | undefined {
    const did = this.done.get(seat.id)?.did[id];
    return did && did.slot === slot ? did : undefined;
  }

  /** What somebody had done before this sea opened counts in it too. */
  private rejoin(seat: Seat, id: SeaEventId): void {
    const { night, cake, tiny } = this;
    const did = this.didIn(seat, id, { night, cake, tiny }[id]?.slot);
    if (!this.isYoung || !did) return;
    this.isStale = true;
    const key = countedAs(seat, id, did);
    const fresh = Math.max(0, did.fish.length - (this.counted.get(key) ?? 0));
    this.counted.set(key, did.fish.length);
    if (night && id === 'night') {
      night.got += fresh;
      if (did.paid) night.step = this.rules.night.steps;
      this.climb();
    }
    if (cake && id === 'cake') {
      cake.kinds.push(...did.fish.filter((kind) => !cake.kinds.includes(kind)));
      if (did.paid || cake.kinds.length >= this.rules.cake.needs) this.cakeDone(cake);
    }
    if (tiny && id === 'tiny') {
      tiny.lit += fresh;
      if (did.fish.some((one) => one !== PART)) delete tiny.parts;
    }
  }

  /** Once a second. */
  tick(): void {
    this.keepNight();
    this.keepCake();
    this.keepTiny();
    if (this.joke && this.host.wall() >= this.joke.until) this.setJoke(undefined);
    if (!this.isStale) return;
    this.isStale = false;
    for (const seat of this.room.seats()) this.greet(seat);
  }

  // ------------------------------------------------------------ what it does to fishing

  /** What is left of the wait for a bite. */
  wait({ x, z }: Spot): number | undefined {
    const { night, tiny } = this;
    const { sooner } = this.rules.night;
    const { radius, wait, allLit, lamps } = this.rules.tiny;
    const waits = night && night.step > 0 ? [1 - sooner * night.step] : [];
    if (tiny && !tiny.parts && tiny.lit >= 0) {
      const { pole } = tiny.festival;
      if (Math.hypot(pole.x - x, pole.z - z) <= radius) {
        waits.push(tiny.lit >= lamps ? allLit : wait);
      }
    }
    return waits.length > 0 ? Math.min(...waits) : undefined;
  }

  /** Times the luck of everybody. It falls under the limit that all luck of the moment shares. */
  get luck(): number {
    const { joke } = this;
    if (!joke || this.host.wall() >= joke.until) return 1;
    return jokeOf(this.rules.joke, joke.id)?.luck ?? 1;
  }

  /** What XP is multiplied by beside a friend, when both of them have landed something lately. */
  beside(seat: Seat | undefined): number {
    if (!seat || !this.isFishing(seat, this.rules.beside.seconds)) return 1;
    const { radius, seconds, xp } = this.rules.beside;
    const { x, z } = seat.placed;
    for (const other of this.room.seats()) {
      if (other === seat || other.inside !== seat.inside) continue;
      if (Math.hypot(other.placed.x - x, other.placed.z - z) > radius) continue;
      if (!this.isFishing(other, seconds) || !this.room.areFriends(seat, other)) continue;
      this.tellOf(seat, other);
      return xp;
    }
    return 1;
  }

  private tellOf(seat: Seat, friend: Seat): void {
    const told = this.toldOf.get(seat.id) ?? new Set();
    this.toldOf.set(seat.id, told);
    const name = this.host.nameOf(friend);
    if (told.has(name)) return;
    told.add(name);
    this.tell(seat, { type: 'beside', name });
  }

  private isFishing({ id }: Seat, within: number): boolean {
    const at = this.landedAt.get(id);
    return at !== undefined && this.host.now() - at <= within;
  }

  /** A fish was landed with the rod in hand, and has been shown. */
  landed(seat: Seat, fish: { fishId: string; grams: number }, bobber: Spot): void {
    this.landedAt.set(seat.id, this.host.now());
    this.lightsUp(seat, fish.fishId);
    this.feasts(seat, fish, bobber);
  }

  // ------------------------------------------------------------ the night

  private get fishing(): number {
    const { fishing } = this.rules.night;
    return [...this.room.seats()].filter((seat) => this.isFishing(seat, fishing)).length;
  }

  private beginNight(slot = nightSlot(this.rules.night, this.host.clock())): void {
    this.nightWas = slot;
    this.night = { slot, step: 0, got: 0, needs: stepNeeds(this.rules.night, this.fishing) };
    for (const seat of this.room.seats()) this.rejoin(seat, 'night');
    this.isStale = true;
  }

  private keepNight(): void {
    const { isLate, wasLate, night } = this;
    this.wasLate = isLate;
    if (night && !isLate) {
      this.night = undefined;
      this.isStale = true;
      const share = night.step / this.rules.night.steps;
      for (const seat of this.room.seats()) this.payNight(seat, night, share);
      return;
    }
    if (night) {
      // Fewer fish than when the step began: nobody lands them for those who have left.
      const needs = Math.min(night.needs, stepNeeds(this.rules.night, this.fishing));
      if (needs !== night.needs) this.isStale = true;
      night.needs = needs;
      this.climb();
      return;
    }
    const slot = nightSlot(this.rules.night, this.host.clock());
    if (isLate && !wasLate && slot !== this.nightWas) this.beginNight(slot);
  }

  private lightsUp(seat: Seat, fishId: string): void {
    const { night } = this;
    const { steps, whole } = this.rules.night;
    if (!night || night.step >= steps) return;
    night.got += 1;
    this.isStale = true;
    const mine = this.didIn(seat, 'night', night.slot)?.fish ?? [];
    // More of one's own count for the sea, and are not worth a write each.
    if (mine.length < whole) {
      this.keep(seat, 'night', { slot: night.slot, fish: [...mine, fishId], paid: false });
    }
    this.climb();
  }

  /** Goes on to the next step, or past several, and pays once all are done. */
  private climb(): void {
    const { night } = this;
    const { steps } = this.rules.night;
    if (!night) return;
    while (night.step < steps && night.got >= night.needs) {
      night.got -= night.needs;
      night.step += 1;
      night.needs = stepNeeds(this.rules.night, this.fishing);
      this.isStale = true;
    }
    if (night.step < steps) return;
    for (const seat of this.room.seats()) this.payNight(seat, night, 1);
  }

  private payNight(seat: Seat, { slot }: Night, share: number): void {
    const did = this.didIn(seat, 'night', slot);
    if (!did || did.paid || share <= 0) return;
    const mine = nightShare(this.rules.night, did.fish.length);
    this.pay(seat, 'night', did, this.rules.night.pay * mine * share);
  }

  // ------------------------------------------------------------ the cake

  private keepCake(): void {
    const coming =
      this.isOn(this.forced.cake) ?? comingAt(this.rules.cake.round, this.host.clock());
    const { cake } = this;
    if (cake && cake.slot !== coming?.slot) {
      this.cake = undefined;
      this.isStale = true;
      // It was eaten as it was, by those who had begun it.
      const share = cake.kinds.length / this.rules.cake.needs;
      for (const seat of this.room.seats()) this.payCake(seat, cake, share);
    }
    if (this.cake || !coming) return;
    this.cake = { ...coming, kinds: [], done: false };
    this.isStale = true;
    for (const seat of this.room.seats()) this.rejoin(seat, 'cake');
  }

  /** Puts this fish into the cake. */
  bake(seat: Seat, item: string): MidwayProblem | undefined {
    const { cake } = this;
    const { table, needs } = this.rules.cake;
    if (!this.standsBy(seat, table, table.reach)) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    if (!cake || cake.done) return 'baked';
    const did = this.didIn(seat, 'cake', cake.slot);
    const mine = did?.fish ?? [];
    if (did?.paid) return 'baked';
    if (mine.length >= cakeShare(this.rules.cake, cake.begins, this.host.clock())) return 'share';
    const fish = seat.bag.list.find(({ id }) => id === item);
    const kind = this.room.content.fish.find(({ id }) => id === fish?.fishId);
    if (!fish) return 'spare';
    if (!bakes(this.rules.cake, cake.kinds, fish, kind?.rarity)) return 'kind';
    seat.bag.handOver([fish.id]);
    cake.kinds.push(fish.fishId);
    const now = { slot: cake.slot, fish: [...mine, fish.fishId], paid: false };
    this.keep(seat, 'cake', now, { given: [fish.id] });
    this.room.bagChanged(seat);
    this.isStale = true;
    if (cake.kinds.length >= needs) this.cakeDone(cake);
    else this.greet(seat);
    return undefined;
  }

  private cakeDone(cake: Cake): void {
    cake.done = true;
    this.isStale = true;
    for (const seat of this.room.seats()) this.payCake(seat, cake, 1);
  }

  private payCake(seat: Seat, { slot }: Cake, share: number): void {
    const did = this.didIn(seat, 'cake', slot);
    if (!did || did.paid || did.fish.length === 0) return;
    this.pay(seat, 'cake', did, this.rules.cake.pay * Math.min(1, share));
  }

  /** Whoever comes by has some of it, once. */
  slice(seat: Seat): MidwayProblem | undefined {
    const { cake } = this;
    const { table, slice } = this.rules.cake;
    if (!this.standsBy(seat, table, table.reach)) return 'away';
    if (!cake?.done) return 'unbaked';
    if (this.didIn(seat, 'cake', cake.slot)?.paid) return 'had';
    this.pay(seat, 'cake', { slot: cake.slot, fish: [], paid: false }, slice, 'slice');
    this.greet(seat);
    return undefined;
  }

  // ------------------------------------------------------------ the tiny festivals

  private keepTiny(): void {
    const forced = this.forced.tiny;
    const now =
      forced && this.isOn(forced.coming) ? forced : tinyAt(this.rules.tiny, this.host.clock());
    const { tiny } = this;
    // One that was mended early is over early, and does not begin again.
    const isOver = tiny && this.host.clock() >= tiny.ends;
    if (tiny && (tiny.slot !== now?.coming.slot || isOver)) {
      if (tiny.lit >= 0) this.isStale = true;
      if (tiny.slot !== now?.coming.slot) this.tiny = undefined;
      else tiny.lit = -1;
    }
    if (!this.tiny && now) {
      const { festival, coming } = now;
      const parts = festival.broken?.parts.map(
        ({ x, z }): Part => ({ spot: { x, z }, since: 0, home: false }),
      );
      this.tiny = { ...coming, festival, lit: 0, ...(parts && { parts }) };
      this.isStale = true;
      for (const seat of this.room.seats()) this.rejoin(seat, 'tiny');
    }
    this.keepParts();
  }

  private feasts(seat: Seat, fish: { fishId: string; grams: number }, bobber: Spot): void {
    const { tiny } = this;
    if (!tiny || tiny.parts || tiny.lit < 0) return;
    const { pole } = tiny.festival;
    if (Math.hypot(pole.x - bobber.x, pole.z - bobber.z) > this.rules.tiny.radius) return;
    const mine = this.didIn(seat, 'tiny', tiny.slot)?.fish ?? [];
    if (!keepsFair(tiny.festival, mine, fish)) return;
    this.helped(seat, tiny, fish.fishId);
  }

  /** One more lamp, and one more towards a player's own pay. */
  private helped(seat: Seat, tiny: Tiny, what: string): void {
    tiny.lit += 1;
    this.isStale = true;
    const { asks, pay } = this.rules.tiny;
    const did = this.didIn(seat, 'tiny', tiny.slot);
    if (did?.paid) return;
    const now = { slot: tiny.slot, fish: [...(did?.fish ?? []), what], paid: false };
    if (now.fish.length >= asks) this.pay(seat, 'tiny', now, pay);
    else this.keep(seat, 'tiny', now);
  }

  /** Picks up the part of the broken one that lies here, or puts the one in hand back where it belongs. */
  mend(seat: Seat): MidwayProblem | undefined {
    const { tiny } = this;
    const { reach } = this.rules.tiny;
    if (!tiny?.parts || tiny.lit < 0) return 'mended';
    const held = tiny.parts.find(({ by }) => by === seat.id);
    if (held) {
      if (!this.standsBy(seat, tiny.festival.pole, reach)) return 'away';
      held.home = true;
      delete held.by;
      if (tiny.parts.every(({ home }) => home)) {
        delete tiny.parts;
        tiny.ends = Math.min(tiny.ends, this.host.clock() + this.rules.tiny.round.lasts * 1000);
      }
      this.helped(seat, tiny, PART);
      this.greet(seat);
      return undefined;
    }
    const lies = tiny.parts.find(
      ({ home, by, spot }) => !home && !by && this.standsBy(seat, spot, reach),
    );
    if (!lies) return 'away';
    const { rests } = lies;
    if (rests?.by === seat.id && this.host.now() < rests.until) return 'rests';
    lies.by = seat.id;
    lies.since = this.host.now();
    this.isStale = true;
    this.greet(seat);
    return undefined;
  }

  /** Nobody keeps a part from the others: it goes back where it lay. */
  private keepParts(): void {
    const seats = new Map([...this.room.seats()].map((seat) => [seat.id, seat]));
    for (const part of this.tiny?.parts ?? []) {
      if (!part.by) continue;
      const seat = seats.get(part.by);
      const isLong = this.host.now() - part.since >= this.rules.tiny.carried;
      if (!seat || seat.aboard || seat.inside || isLong) this.putBack(part);
    }
  }

  private putBack(part: Part): void {
    if (part.by) {
      part.rests = { by: part.by, until: this.host.now() + this.rules.tiny.carried };
    }
    delete part.by;
    this.isStale = true;
  }

  // ------------------------------------------------------------ the owner's hour

  /** What the owner has called, as the database has it, by the true time. */
  setJoke(joke: { id: string; until: number } | undefined): void {
    const now =
      joke && jokeOf(this.rules.joke, joke.id) && this.host.wall() < joke.until ? joke : undefined;
    if (now?.id === this.joke?.id && now?.until === this.joke?.until) return;
    this.joke = now;
    this.isStale = true;
  }

  // ------------------------------------------------------------ keeping and telling

  private isOn(coming: EventTime | undefined): EventTime | undefined {
    return coming && this.host.clock() < coming.ends ? coming : undefined;
  }

  private standsBy(seat: Seat, { x, z }: Spot, reach: number): boolean {
    if (seat.aboard || seat.inside) return false;
    return Math.hypot(seat.placed.x - x, seat.placed.z - z) <= reach + SLACK;
  }

  private keep(
    seat: Seat,
    id: SeaEventId,
    did: Did,
    more: { pay?: Wage; given?: string[] } = {},
  ): void {
    const kept = this.done.get(seat.id);
    if (!kept) return;
    kept.did = { ...kept.did, [id]: did };
    this.counted.set(countedAs(seat, id, did), did.fish.length);
    kept.count += 1;
    const record = {
      ...newQuest(SEA_EVENTS_RECORD),
      count: kept.count,
      found: writeEvents(kept.did),
    };
    this.host.keep(seat, record, more);
  }

  private pay(seat: Seat, id: SeaEventId, did: Did, share: number, of: SeaEventPay = id): void {
    const wage = this.host.wage(seat);
    const paid = { coins: Math.round(wage.coins * share), xp: Math.round(wage.xp * share) };
    this.keep(seat, id, { ...did, paid: true }, { pay: paid });
    this.tell(seat, { type: 'event-paid', of, ...paid });
    this.isStale = true;
  }

  /** Pays whoever comes back after something they had helped with was done. */
  private settle(seat: Seat): void {
    if (this.night && this.night.step >= this.rules.night.steps) this.payNight(seat, this.night, 1);
    if (this.cake?.done) this.payCake(seat, this.cake, 1);
    // They left before it was done and come back after it: something for each fish they gave.
    const { round, needs, pay } = this.rules.cake;
    const old = this.done.get(seat.id)?.did.cake;
    if (!old || old.paid || old.slot === this.cake?.slot) return;
    if (old.slot === comingAt(round, this.host.clock())?.slot) return;
    this.pay(seat, 'cake', old, (pay * Math.min(needs, old.fish.length)) / needs);
  }

  private view(seat: Seat): SeaEventsView {
    const { night, cake, tiny, joke } = this;
    const { host } = this;
    const mine = (id: SeaEventId, slot: number) => this.didIn(seat, id, slot);
    const view: SeaEventsView = { now: host.clock() };
    if (night) view.night = { ...night, mine: mine('night', night.slot)?.fish.length ?? 0 };
    if (cake) {
      const did = mine('cake', cake.slot);
      const { slot, begins, ends, kinds } = cake;
      const [count, had] = [did?.fish.length ?? 0, did?.paid === true];
      view.cake = { slot, begins, ends, kinds: [...kinds], mine: count, had, done: cake.done };
    }
    if (tiny && tiny.lit >= 0) {
      const did = mine('tiny', tiny.slot);
      const { slot, begins, ends, lit, festival, parts } = tiny;
      view.tiny = {
        ...{ slot, begins, ends, lit, id: festival.id },
        mine: [...(did?.fish ?? [])],
        had: did?.paid === true,
        ...(parts && {
          parts: parts.map(({ spot, by, home }) => (home ? {} : by ? { by } : { ...spot })),
        }),
      };
    }
    if (joke) view.joke = { id: joke.id, ends: joke.until - host.wall() + host.clock() };
    return view;
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }

  // ------------------------------------------------------------ for looking at them

  /** Development tools: one begins now, as a coming of its own, so that it can be had again. */
  force({ night, cake, tiny, joke }: SeaEventsForce): void {
    const begins = this.host.clock();
    const slot = Math.floor(begins / 1000);
    const { rules } = this;
    if (typeof night === 'number' && this.isLate) {
      this.beginNight(slot);
      if (this.night) this.night.step = Math.min(rules.night.steps - 1, Math.max(0, night));
    }
    if (typeof cake === 'number') {
      this.forced.cake = { slot, begins, ends: begins + rules.cake.round.lasts * 1000 };
      this.keepCake();
      const kinds = this.room.content.fish.filter(({ rarity }) => rarity === 'rare').slice(-cake);
      if (this.cake && cake > 0) this.cake.kinds = kinds.map(({ id }) => id);
    }
    const festival = rules.tiny.festivals.find(({ id }) => id === tiny);
    if (festival) {
      const lasts = rules.tiny.round.lasts + (festival.broken ? rules.tiny.mending : 0);
      const coming = { slot, begins, ends: begins + lasts * 1000 };
      this.forced.tiny = { festival, coming };
      this.keepTiny();
    }
    if (typeof joke === 'string') {
      this.setJoke({ id: joke, until: this.host.wall() + rules.joke.lasts * 1000 });
    }
    this.isStale = true;
  }
}
