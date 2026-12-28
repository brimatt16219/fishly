import { INSIDE_ROOMS } from '@fishly/content';
import {
  calendarDay,
  doneToday,
  GOLD_RECORD,
  type GoldEvent,
  type GoldRecord,
  goldUnder,
  type HalfShare,
  type HazeDid,
  hasAllGold,
  type MidwayMessage,
  type MidwayProblem,
  mayLay,
  newQuest,
  onTheScales,
  type Pose,
  type QuestRecord,
  ROOM,
  readGoldRecord,
  readShare,
  SCALES_RECORD,
  seekGold,
  throughHaze,
  weighsPlain,
  withCorner,
  writeGoldRecord,
  writeShare,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** For so long, in seconds, a page may still say where its boat was before the haze took it. */
const LATE = 3;
/** Farther than this from where a boat is, in metres, such a report is an old one. */
const OLD = 12;

export interface EnoughHost {
  /** Seconds on a clock that only goes forward, and milliseconds since 1970. */
  now(): number;
  wall(): number;
  seed(): number;
  /** The room that a spot is in, by its id. */
  roomAt(x: number, z: number): string | undefined;
  /** Everybody aboard a player's boat, that player too. */
  aboardOf(ownerId: string): Seat[];
  /** The boat lies somewhere else, with everybody aboard. */
  moved(seat: Seat): void;
  /** What an hour of fishing brings a player where they fish. */
  hour(seat: Seat): { xp: number };
  /** Whether this player's errand still asks for a fish on the scales. */
  asked(seat: Seat): boolean;
  /** Somebody laid a fish on the scales, and it went down. */
  weighed(seat: Seat): void;
}

/**
 * The map in five corners, the haze it opens and the scales of Enough, as the room keeps them
 * (`packages/shared/src/enough.ts`). A corner comes to whoever does the right kind of thing, and
 * by a count of tries it must. The haze looks at everybody aboard: one map lets the whole boat in.
 */
export class Enough {
  private readonly room: Around;
  private readonly host: EnoughHost;
  private readonly gold = new Map<string, GoldRecord>();
  private readonly shares = new Map<string, HalfShare>();
  /** When each boat last went into the haze, or out of it. */
  private readonly through = new Map<string, number>();

  constructor(room: Around, host: EnoughHost) {
    this.room = room;
    this.host = host;
  }

  private get rules() {
    return this.room.content.enough;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.gold.set(seat.id, readGoldRecord(quests.find(({ quest }) => quest === GOLD_RECORD)));
    const share = quests.find(({ quest }) => quest === SCALES_RECORD);
    this.shares.set(seat.id, readShare(share?.count ?? 0, share?.found ?? []));
  }

  left({ id }: Seat): void {
    this.gold.delete(id);
    this.shares.delete(id);
    this.through.delete(id);
  }

  greet(seat: Seat): void {
    const { corners, laid } = this.goldOf(seat);
    const share = this.shares.get(seat.id);
    this.tell(seat, {
      type: 'gold',
      corners: [...corners],
      laid,
      weighed: share ? doneToday(share, this.today) : 0,
    });
  }

  private goldOf(seat: Seat): GoldRecord {
    return this.gold.get(seat.id) ?? readGoldRecord(undefined);
  }

  hasMap(seat: Seat): boolean {
    return this.goldOf(seat).laid;
  }

  private get today(): string {
    return calendarDay(this.host.wall());
  }

  // ------------------------------------------------------------ the corners

  /** Something a player did, which a corner may come with. */
  happened(seat: Seat, event: GoldEvent): void {
    const record = this.gold.get(seat.id);
    if (!record || record.laid || record.corners.length >= this.rules.corners.length) return;
    const { content } = this.room;
    const sought = seekGold(this.rules, content.goldOdds, record, event, {
      level: seat.host.level,
      rarityOf: (fishId) => content.fish.find(({ id }) => id === fishId)?.rarity,
      seed: this.host.seed(),
    });
    if (!sought) return;
    this.keep(seat, sought.record);
    if (sought.found) this.found(seat, sought.found);
  }

  /** Looks where the player stands. */
  look(seat: Seat): MidwayProblem | undefined {
    const corner = goldUnder(this.rules, seat.placed, SLACK);
    const record = this.gold.get(seat.id);
    if (!corner || !record || seat.aboard || seat.host.level < this.rules.level) return 'away';
    if (record.laid || record.corners.includes(corner.id)) return 'bare';
    this.keep(seat, withCorner(record, corner.id));
    this.found(seat, corner.id);
    return undefined;
  }

  private found(seat: Seat, corner: string): void {
    this.greet(seat);
    this.tell(seat, { type: 'gold-corner', corner });
  }

  private keep(seat: Seat, record: GoldRecord): void {
    this.gold.set(seat.id, record);
    const saved = {
      ...newQuest(GOLD_RECORD),
      count: record.corners.length,
      found: writeGoldRecord(record),
    };
    this.room.write(seat, (store, who) => store.setQuest(who, saved));
  }

  /** All five lie right on the table of Lashings. */
  lay(seat: Seat): MidwayProblem | undefined {
    const { table } = this.room.content.grab;
    const record = this.goldOf(seat);
    if (!this.room.stands(seat, table, table.reach + SLACK)) return 'away';
    if (record.laid) return undefined;
    if (!hasAllGold(this.rules, record)) return 'few';
    this.keep(seat, { ...record, laid: true });
    this.greet(seat);
    this.tell(seat, { type: 'gold-laid' });
    return undefined;
  }

  // ------------------------------------------------------------ the haze

  private get middle(): { x: number; z: number } {
    const at = INSIDE_ROOMS.find(({ room }) => room.id === this.rules.room)?.sea;
    return at ?? { x: 0, z: 0 };
  }

  /** Whether a page still speaks of where its boat was before the haze took it, or let it go. */
  isOld(ownerId: string, to: Pose): boolean {
    const at = this.room.fleet.of(ownerId)?.at;
    const since = this.host.now() - (this.through.get(ownerId) ?? Number.NEGATIVE_INFINITY);
    return at !== undefined && since < LATE && Math.hypot(at.x - to.x, at.z - to.z) > OLD;
  }

  /** A boat has sailed: into the haze, back from it, or out of it. Says whether it is somewhere else now. */
  sailed(owner: Seat): boolean {
    const at = this.room.fleet.of(owner.id)?.at;
    if (!at) return false;
    const aboard = this.host.aboardOf(owner.id);
    const went = throughHaze(this.rules, at, {
      middle: this.middle,
      isWithin: this.host.roomAt(at.x, at.z) === this.rules.room,
      hasMap: aboard.some((one) => this.hasMap(one)),
    });
    if (!went || aboard.some((one) => one.host.busy)) return false;
    this.room.fleet.carry(owner.id, went.to, performance.now());
    this.through.set(owner.id, this.host.now());
    this.host.moved(owner);
    for (const one of aboard) this.tellHaze(one, went.did);
    return true;
  }

  private tellHaze(seat: Seat, did: HazeDid): void {
    const isGuest = did === 'in' && !this.hasMap(seat);
    this.tell(seat, { type: 'haze', did, ...(isGuest && { guest: true as const }) });
  }

  // ------------------------------------------------------------ the scales

  /**
   * Lays this fish on the scales, which go down for what is plain. It is gone then, and gold is
   * handed back. A pan that is down for today still takes what an errand asks for, and pays nothing.
   */
  weigh(seat: Seat, item: string | undefined): MidwayProblem | undefined {
    const { scales } = this.rules;
    const share = this.shares.get(seat.id);
    const { x, z } = seat.placed;
    const { middle } = this;
    const away = Math.hypot(middle.x + scales.x - x, middle.z + scales.z - z);
    if (!share || seat.aboard || away > scales.reach + SLACK) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    const isDown = doneToday(share, this.today) >= scales.aDay;
    if (isDown && !this.host.asked(seat)) return 'enough';
    const fish = seat.bag.list.find(({ id }) => id === item);
    const kind = this.room.content.fish.find(({ id }) => id === fish?.fishId);
    const weight = kind ? weighsPlain(this.rules, kind) : 0;
    const laid = isDown
      ? { share: { ...share, all: share.all + weight }, full: false }
      : onTheScales(this.rules, share, this.today, weight);
    if (!fish || weight <= 0 || !laid || !mayLay(fish)) return 'spare';
    seat.bag.handOver([fish.id]);
    this.shares.set(seat.id, laid.share);
    const { drawer, minutes } = scales;
    const worth = weight * minutes + (laid.full ? drawer.minutes : 0);
    const xp = isDown ? 0 : Math.max(1, Math.round((this.host.hour(seat).xp * worth) / 60));
    // Never a coin: gold is worth nothing here.
    const bait = laid.full ? seat.bag.keep({ coins: 0, bait: drawer.bait }).bait : undefined;
    const record = {
      ...newQuest(SCALES_RECORD),
      count: laid.share.all,
      found: writeShare(laid.share),
    };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        given: [fish.id],
        pay: { coins: 0, xp, ...(bait && bait.count > 0 && { bait }) },
      }),
    );
    if (xp > 0) seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    this.tell(seat, {
      type: 'weighed',
      today: laid.share.today,
      xp,
      ...(bait && { drawer: bait.count }),
    });
    this.host.weighed(seat);
    return undefined;
  }

  /** Development tools: these corners in hand, or the whole map laid. */
  force(seat: Seat, corners: readonly string[] | 'laid'): void {
    const all = this.rules.corners.map(({ id }) => id);
    const laid = corners === 'laid';
    this.keep(seat, {
      corners: laid ? all : all.filter((id) => corners.includes(id)),
      tries: {},
      laid,
    });
    this.greet(seat);
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
