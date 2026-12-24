import { type PourRules, SWELTER_RAIN, type Weather } from '@fishly/content';
import {
  newPour,
  type Poured,
  type PourMessage,
  type PourRequest,
  pouredWater,
  prunePour,
  type RainNow,
  ROOM,
  rainAt,
  rainFills,
  readPourRequest,
  spentBits,
  tipJug,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may stand from a jug, in metres. */
const REACH_SLACK = 0.6;
/** Players so far past the edge of the island still see its water run. */
const SEEN = 30;

export interface JugWorld {
  now(): number;
  hour(): number;
  weather(): Weather;
  /** Whether two are in one guild. */
  areMates(seat: Seat, other: Seat): boolean;
  /** Somebody has brought a pour of so many jugs down from the highest shelf, every tip their own. */
  carried?(seat: Seat, water: number): void;
}

/**
 * The jugs of Swelter in one room (`packages/shared/src/pour.ts`). The water that
 * runs is the same for everybody. Which jugs a player has tipped since it last
 * rained is their own, so nobody can empty one for anybody else.
 */
export class Jugs {
  private readonly room: Around;
  private readonly world: JugWorld;
  private readonly state = newPour();
  /** By which rain each player last tipped each jug, by who they are and not by their connection. */
  private readonly spent = new Map<string, Map<number, number>>();
  /** Rains since the room began, and whether one falls. */
  private rains = 0;
  private falling: boolean | undefined;
  /** Pours that one hand alone has brought on from the highest shelf, by the jug they stand in. */
  private readonly solo = new Map<number, string>();
  /** What each page near was last told is spent. */
  private readonly told = new Map<string, number>();

  constructor(room: Around, world: JugWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): PourRules {
    return this.room.content.pour;
  }

  /** Once a second: the rain fills them again, and whoever comes near is told how things stand. */
  tick(): void {
    const rain = this.count();
    prunePour(this.state, this.world.now());
    for (const seat of this.room.seats()) {
      if (!this.isNear(seat)) this.told.delete(seat.id);
      else if (this.told.get(seat.id) !== this.bitsOf(seat, rain)) this.tell(seat, rain);
    }
    // Whoever has none spent needs no list. It is gone with the first rain after they leave.
    for (const [who, jugs] of this.spent) {
      if ([...jugs].every(([jug, by]) => by < this.filled(jug, rain))) this.spent.delete(who);
    }
  }

  /** After a dropped connection the page has to hear it all again. */
  greet(seat: Seat): void {
    this.told.delete(seat.id);
  }

  left(seat: Seat): void {
    this.told.delete(seat.id);
  }

  /** What water a spot of the Basin is now. */
  water<W extends Parameters<typeof pouredWater>[2]>(water: W, x: number): W & { poured?: number } {
    return pouredWater(this.rules, this.state, water, x, this.world.now());
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readPourRequest(raw);
    if (!request) return;
    const refused = this.tip(seat, request);
    if (refused) this.send(seat, { type: 'refused', ...refused });
  }

  private tip(
    seat: Seat,
    { jug, side }: PourRequest,
  ): Omit<Extract<PourMessage, { type: 'refused' }>, 'type'> | undefined {
    const at = this.rules.jugs[jug];
    if (!at) return { problem: 'unknown' };
    if (this.room.isTrading(seat)) return { problem: 'trading' };
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    if (line !== 'stowed' || seat.host.busy || this.room.isHeld(seat)) return { problem: 'busy' };
    if (!this.room.stands(seat, at, this.rules.reach + REACH_SLACK)) return { problem: 'away' };
    const rain = this.count();
    const by = seat.quests.owner;
    const fresh = this.isFresh(by, jug, rain);
    const helps = (other: string): boolean => this.helps(seat, other);
    const now = this.world.now();
    const done = tipJug(this.rules, this.state, { jug, side, by, fresh, helps }, now);
    if ('problem' in done) {
      const name = this.nameOf(this.state.loads.get(jug)?.by);
      return { ...done, ...(done.problem === 'theirs' && name !== undefined && { name }) };
    }
    this.follow(seat, jug, done.poured);
    if (fresh) {
      const mine = this.spent.get(by) ?? new Map<number, number>();
      mine.set(jug, this.filled(jug, rain));
      this.spent.set(by, mine);
    }
    const name = this.room.player(seat.id)?.name ?? '';
    for (const one of this.room.seats()) {
      if (!this.isNear(one)) continue;
      this.send(one, { type: 'poured', by: seat.id, name, ...done.poured });
      this.tell(one, rain);
    }
    return undefined;
  }

  /** Whether a pour is still by one hand alone, and what becomes of it at the Basin. */
  private follow(seat: Seat, jug: number, { to, water }: Poured): void {
    const by = seat.quests.owner;
    const isOwn = this.rules.jugs[jug]?.shelf === 0 || this.solo.get(jug) === by;
    this.solo.delete(jug);
    if (to === undefined) {
      if (isOwn) this.world.carried?.(seat, water);
      return;
    }
    // Whatever stood there before, somebody else's hand is in it now.
    if (isOwn && this.state.loads.get(to)?.by === by) this.solo.set(to, by);
    else this.solo.delete(to);
  }

  /** Development tools: has so many jugs' water come down by every road, or with 0 fills them all for a player. */
  force(seat: Seat, water: number): void {
    const now = this.world.now();
    if (water === 0) this.spent.delete(seat.quests.owner);
    this.rules.roads.forEach((_, road) => {
      if (water === 0) this.state.runs.delete(road);
      else this.state.runs.set(road, { from: now, until: now + water * this.rules.lasts, water });
    });
    const rain = this.count();
    for (const one of this.room.seats()) if (this.isNear(one)) this.tell(one, rain);
  }

  /** The rain as it is, counted if it has just begun. */
  private count(): RainNow {
    const rain = rainAt(SWELTER_RAIN, this.world.hour(), this.world.weather());
    const falls = rain.state === 'falls';
    if (falls && this.falling === false) this.rains++;
    this.falling = falls;
    return rain;
  }

  /** The last rain that has filled a jug. */
  private filled(jug: number, rain: RainNow): number {
    return rainFills(this.rules, rain, jug) ? this.rains : this.rains - 1;
  }

  private isFresh(who: string, jug: number, rain: RainNow): boolean {
    const by = this.spent.get(who)?.get(jug);
    return by === undefined || by < this.filled(jug, rain);
  }

  private bitsOf(seat: Seat, rain: RainNow): number {
    const mine = this.spent.get(seat.quests.owner);
    if (!mine) return 0;
    return spentBits([...mine.keys()].filter((jug) => !this.isFresh(seat.quests.owner, jug, rain)));
  }

  private seatOf(who: string | undefined): Seat | undefined {
    return [...this.room.seats()].find(({ quests }) => quests.owner === who);
  }

  private nameOf(who: string | undefined): string | undefined {
    const seat = this.seatOf(who);
    return seat && this.room.player(seat.id)?.name;
  }

  /** Friends and those of one guild carry each other's water. */
  private helps(seat: Seat, who: string): boolean {
    const owner = this.seatOf(who);
    if (!owner) return true;
    return this.room.areFriends(seat, owner) || this.world.areMates(seat, owner);
  }

  private isNear(seat: Seat): boolean {
    const { sea } = this.room.content;
    const place = sea.places.find(({ id }) => id === this.rules.place);
    if (!place || seat.inside || !this.room.player(seat.id)) return false;
    return Math.hypot(seat.placed.x - place.x, seat.placed.z - place.z) < place.radius + SEEN;
  }

  private tell(seat: Seat, rain: RainNow): void {
    const now = this.world.now();
    const spent = this.bitsOf(seat, rain);
    this.told.set(seat.id, spent);
    this.send(seat, {
      type: 'jugs',
      spent,
      loads: [...this.state.loads].map(([jug, { water, by, own }]) => ({
        jug,
        water,
        mine: by === seat.quests.owner,
        own: Math.max(0, own - now),
      })),
      runs: [...this.state.runs].map(([road, { until, water }]) => ({
        road,
        left: Math.max(0, until - now),
        water,
      })),
    });
  }

  private send(seat: Seat, message: PourMessage): void {
    this.room.send(seat, ROOM.pour, message);
  }
}
