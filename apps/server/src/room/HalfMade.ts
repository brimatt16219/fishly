import type { FleetingGift, HalfMadeRules, HalfWork } from '@fishly/content';
import {
  awayFrom,
  calendarDay,
  doneToday,
  HALF_RECORD,
  type HalfShare,
  type HalfState,
  halfWait,
  laidDown,
  type MidwayMessage,
  type MidwayProblem,
  mayLay,
  newQuest,
  potWorth,
  type QuestRecord,
  RIBBON_RECORD,
  ROOM,
  readShare,
  writeShare,
} from '@fishly/shared';
import { WoodStages } from '../db/woodStages.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;

interface Building {
  works: WoodStages;
  upkeep: WoodStages;
}

/** One building for all the rooms of a server. By their database, so that two in one process do not mix. */
const buildingOf = new WeakMap<object, Building>();

export interface HalfMadeHost {
  /** Milliseconds since 1970, and the hour of the world. */
  now(): number;
  hour(): number;
  /** How far the water of the island reaches. */
  radius: number;
  /** Whether somebody is out of doors, on foot or on a boat, and not in a room or under water. */
  isOut(seat: Seat): boolean;
  /** Somebody has done so many strokes. */
  built(seat: Seat, strokes: number): void;
}

/**
 * The Half-Made Island in one room: who lays what down, what they have for it, and who has cut
 * which ribbon. How far the building is, and how many works are finished, is one and the same on
 * every server (`WoodStages`).
 */
export class HalfMade {
  private readonly room: Around;
  private readonly host: HalfMadeHost;
  private readonly rules: HalfMadeRules;
  private readonly shares = new Map<string, HalfShare>();
  private readonly ribbons = new Map<string, string[]>();
  private kept: Building | undefined;
  private shown = '';

  constructor(room: Around, rules: HalfMadeRules, host: HalfMadeHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
  }

  private get building(): Building {
    if (this.kept) return this.kept;
    const db = this.room.store?.db;
    const known = db && buildingOf.get(db);
    const now = () => this.host.now();
    const upkeep = new WoodStages(db, this.rules.upkeep, now, { of: 'half-upkeep' });
    const works = new WoodStages(db, this.rules.work, now, {
      of: 'half-works',
      ends: this.rules.works.length,
      spill: (points) => upkeep.give(points),
    });
    this.kept = known ?? { works, upkeep };
    if (db && !known) buildingOf.set(db, this.kept);
    return this.kept;
  }

  get state(): HalfState {
    const { works, upkeep } = this.building;
    const { stage } = works;
    const isAllDone = stage.n >= this.rules.works.length;
    return {
      finished: Math.min(stage.n, this.rules.works.length),
      stage: isAllDone ? upkeep.stage : stage,
    };
  }

  /** The works that stand where they belong. */
  private get finished(): readonly HalfWork[] {
    return this.rules.works.slice(0, this.state.finished);
  }

  isFinished(work: string): boolean {
    return this.finished.some(({ id }) => id === work);
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const share = quests.find(({ quest }) => quest === HALF_RECORD);
    this.shares.set(seat.id, readShare(share?.count ?? 0, share?.found ?? []));
    const cut = quests.find(({ quest }) => quest === RIBBON_RECORD)?.found ?? [];
    this.ribbons.set(seat.id, [...cut]);
  }

  left({ id }: Seat): void {
    this.shares.delete(id);
    this.ribbons.delete(id);
  }

  greet(seat: Seat): void {
    // Or they would be told of works that were finished long ago as if it were this minute.
    if (!this.isKnown) return;
    const share = this.shares.get(seat.id);
    this.tell(seat, {
      ...this.view(),
      ...(share && { mine: share.all, today: doneToday(share, this.today) }),
      ribbons: [...(this.ribbons.get(seat.id) ?? [])],
    });
  }

  private get isKnown(): boolean {
    const { works, upkeep } = this.building;
    return works.isKnown && upkeep.isKnown;
  }

  private get today(): string {
    return calendarDay(this.host.now());
  }

  /** Once a second. */
  tick(): void {
    const { works, upkeep } = this.building;
    for (const one of [works, upkeep]) {
      one.tick()?.catch((error: unknown) => {
        console.error('The Half-Made Island could not be written:', error);
      });
    }
    this.show();
    // What a server has not read yet it does not know to be finished, and says nothing about.
    const { finished } = this;
    if (finished.length === 0) return;
    for (const seat of this.room.seats()) this.cut(seat, finished);
  }

  wait(bobber: { x: number; z: number }): number | undefined {
    const { radius } = this.host;
    return halfWait(this.rules, this.state, bobber, {
      hour: this.host.hour(),
      now: this.host.now(),
      radius,
    });
  }

  /** Puts a plank on the stack, a rope on the post, or this fish into the pot. */
  build(seat: Seat, station: string, item?: string): MidwayProblem | undefined {
    const at = this.rules.stations.find(({ id }) => id === station);
    const share = this.shares.get(seat.id);
    const { x, z } = seat.placed;
    if (!at || !share || seat.aboard || Math.hypot(at.x - x, at.z - z) > at.reach + SLACK) {
      return 'away';
    }
    if (this.room.isTrading(seat)) return 'trading';
    if (doneToday(share, this.today) >= this.rules.aDay) return 'enough';
    if (at.part) {
      if (seat.bag.pouch.count(at.part) < 1) return 'spare';
      const stock = { [at.part]: 1 };
      seat.bag.pouch.take(stock);
      this.count(seat, share, station, this.rules.worth.part, { stock });
      return undefined;
    }
    const fish = seat.bag.list.find(({ id }) => id === item);
    const kind = this.room.content.fish.find(({ id }) => id === fish?.fishId);
    const worth = potWorth(this.rules, kind?.rarity);
    if (!fish || worth === 0 || !mayLay(fish)) return 'spare';
    seat.bag.handOver([fish.id]);
    this.count(seat, share, station, worth, { given: [fish.id] });
    return undefined;
  }

  /** `gone`: what goes out of the bag in this same write. */
  private count(
    seat: Seat,
    before: HalfShare,
    station: string,
    strokes: number,
    gone: { given?: readonly string[]; stock?: Readonly<Record<string, number>> },
  ): void {
    const laid = laidDown(this.rules, before, this.today, strokes);
    if (!laid) return;
    const { share, gifts, thanks, bowl } = laid;
    this.shares.set(seat.id, share);
    const { works, upkeep } = this.building;
    (works.stage.n >= this.rules.works.length ? upkeep : works).give(strokes);
    this.pay(
      seat,
      { ...newQuest(HALF_RECORD), count: share.all, found: writeShare(share) },
      gifts,
      strokes * this.rules.xp,
      gone,
    );
    const last = thanks.at(-1);
    this.tell(seat, {
      type: 'built',
      station,
      strokes,
      mine: share.all,
      today: share.today,
      ...(bowl && { bowl: true as const }),
      ...(last !== undefined && { thanks: last }),
    });
    this.host.built(seat, strokes);
    this.show();
  }

  /** The bow of a boat, or whoever comes on foot, goes through the ribbon of a finished work. */
  private cut(seat: Seat, finished: readonly HalfWork[]): void {
    const had = this.ribbons.get(seat.id);
    if (!had || had.length >= finished.length || !this.host.isOut(seat)) return;
    const work = finished.find(
      (one) => !had.includes(one.id) && awayFrom(one, seat.placed) <= one.goes.reach,
    );
    if (!work) return;
    const found = [...had, work.id];
    this.ribbons.set(seat.id, found);
    const { ribbon } = this.rules;
    this.pay(seat, { ...newQuest(RIBBON_RECORD), count: found.length, found }, [ribbon], 0);
    this.tell(seat, { type: 'ribbon', work: work.id });
  }

  private pay(
    seat: Seat,
    record: QuestRecord,
    gifts: readonly FleetingGift[],
    more: number,
    gone: { given?: readonly string[]; stock?: Readonly<Record<string, number>> } = {},
  ): void {
    const coins = gifts.reduce((sum, one) => sum + one.coins, 0);
    const xp = more + gifts.reduce((sum, one) => sum + one.xp, 0);
    seat.bag.refund(coins);
    const baits = gifts.map(({ bait }) => seat.bag.keep({ coins: 0, bait }).bait);
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        ...gone,
        pay: { coins, xp, bait: baits.at(-1) },
      }),
    );
    // Two gifts at once are two baits, and a payment has one in it.
    for (const { id, count } of baits.slice(0, -1)) {
      this.room.write(seat, (store, who) => store.caughtBait(who, { [id]: count }));
    }
    if (xp > 0) seat.host.gainXp(xp);
    this.room.bagChanged(seat);
  }

  /** Development tools: so many works are finished at once, and so much of the way to the next. */
  force(finished: number, share = 0): void {
    const { works, upkeep } = this.building;
    const isAllDone = finished >= this.rules.works.length;
    works.set(Math.min(finished, this.rules.works.length), isAllDone ? 0 : share);
    if (isAllDone) upkeep.set(finished - this.rules.works.length, share);
    this.show();
  }

  private view(): Extract<MidwayMessage, { type: 'half' }> {
    return { type: 'half', ...this.state, now: this.host.now() };
  }

  private show(): void {
    const { finished, stage } = this.state;
    if (!this.isKnown) return;
    const shown = `${finished}/${stage.n}/${stage.given}`;
    if (shown === this.shown) return;
    const isFirst = this.shown === '';
    this.shown = shown;
    for (const seat of this.room.seats()) {
      if (isFirst) this.greet(seat);
      else this.tell(seat, this.view());
    }
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
