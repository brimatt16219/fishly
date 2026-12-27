import type { WoodRules } from '@fishly/content';
import {
  isWicked,
  type MidwayMessage,
  type MidwayProblem,
  mayLay,
  newQuest,
  type QuestRecord,
  ROOM,
  WOOD_RECORD,
  woodWorth,
} from '@fishly/shared';
import type { SavedFish } from '../db/PlayerStore.ts';
import { WoodStages } from '../db/woodStages.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;

/** One wood for all the rooms of a server. By their database, so that two in one process do not mix. */
const woodOf = new WeakMap<object, WoodStages>();

export interface GroveHost {
  /** Milliseconds since 1970. */
  now(): number;
  /** The hour of the clock. */
  hour(): number;
  /** Whether a spot is on the islet of the wood. */
  isIn(x: number, z: number): boolean;
  /** Somebody let so many fish of the wood go. */
  gave(seat: Seat, count: number): void;
  /** Somebody took a hat back from the small one who had it. */
  gotHat(seat: Seat): void;
}

/**
 * The Overnight Wood in one room: who gives how much back to it, what they have for it, and
 * the word to every page when it grows. How far it has grown is one and the same on every
 * server (`WoodStages`).
 */
export class Grove {
  private readonly room: Around;
  private readonly host: GroveHost;
  private readonly rules: WoodRules;
  /** What each player here has given in all. */
  private readonly kept = new Map<string, number>();
  private wood: WoodStages | undefined;
  private shown = '';

  constructor(room: Around, rules: WoodRules, host: GroveHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
  }

  private get stages(): WoodStages {
    if (this.wood) return this.wood;
    const db = this.room.store?.db;
    const known = db && woodOf.get(db);
    this.wood = known ?? new WoodStages(db, this.rules, () => this.host.now());
    if (db && !known) woodOf.set(db, this.wood);
    return this.wood;
  }

  /** The age it is in, counted from the first there was. */
  get age(): number {
    return this.stages.stage.n;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.kept.set(seat.id, quests.find(({ quest }) => quest === WOOD_RECORD)?.count ?? 0);
  }

  left({ id }: Seat): void {
    this.kept.delete(id);
  }

  greet(seat: Seat): void {
    this.tell(seat, this.view());
  }

  /** Once a second. */
  tick(): void {
    this.stages.tick()?.catch((error: unknown) => {
      console.error('The Overnight Wood could not be written:', error);
    });
    this.show();
  }

  /** Lets everything of the wood go that is not too rare to be let go by the armful. */
  letGo(seat: Seat): MidwayProblem | undefined {
    const { root, takes } = this.rules;
    const { x, z } = seat.placed;
    if (!this.kept.has(seat.id)) return 'away';
    if (Math.hypot(root.x - x, root.z - z) > root.reach + SLACK) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    const fish = seat.bag.list.filter((one) => {
      const kind = this.room.content.fish.find(({ id }) => id === one.fishId);
      return kind && takes.includes(kind.rarity) && this.worth(one) > 0 && mayLay(one);
    });
    if (fish.length === 0) return 'spare';
    const items = fish.map(({ id }) => id);
    seat.bag.handOver(items);
    this.count(seat, fish, items);
    this.room.bagChanged(seat);
    return undefined;
  }

  /**
   * Takes a hat back by night. Behind which tree the small one is, is each page's own; the room
   * looks to it only that there is such a night and that the player is in the wood.
   */
  hat(seat: Seat): MidwayProblem | undefined {
    const { x, z } = seat.placed;
    if (!this.host.isIn(x, z) || !isWicked(this.rules, this.age, this.host.hour())) return 'away';
    this.host.gotHat(seat);
    return undefined;
  }

  /** A fish let go out of the bag, which counts if it is one of the wood's and let go there. */
  released(seat: Seat, fish: SavedFish | undefined): void {
    if (!fish || !this.kept.has(seat.id) || seat.aboard || seat.inside) return;
    if (this.worth(fish) === 0 || !this.host.isIn(seat.placed.x, seat.placed.z)) return;
    this.count(seat, [fish], []);
  }

  private worth({ fishId }: SavedFish): number {
    const { fish, secrets } = this.room.content;
    const kind = fish.find(({ id }) => id === fishId);
    return woodWorth(this.rules, kind, secrets[fishId]?.habitats);
  }

  /** `given`: the items that go in this same write. */
  private count(seat: Seat, fish: readonly SavedFish[], given: readonly string[]): void {
    const points = fish.reduce((sum, one) => sum + this.worth(one), 0);
    const before = this.kept.get(seat.id) ?? 0;
    const mine = before + points;
    this.kept.set(seat.id, mine);
    this.stages.give(points);
    const thanks = this.rules.thanks.filter(({ at }) => at > before && at <= mine);
    const coins = thanks.reduce((sum, one) => sum + one.coins, 0);
    const xp = points * this.rules.xp + thanks.reduce((sum, one) => sum + one.xp, 0);
    seat.bag.refund(coins);
    const last = thanks.at(-1);
    const baits = thanks.map(({ bait }) => seat.bag.keep({ coins: 0, bait }).bait);
    const record = { ...newQuest(WOOD_RECORD), count: mine };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, given, pay: { coins, xp, bait: baits.at(-1) } }),
    );
    // Who gives very much at once is thanked twice, and a payment has one bait in it.
    for (const { id, count } of baits.slice(0, -1)) {
      this.room.write(seat, (store, who) => store.caughtBait(who, { [id]: count }));
    }
    seat.host.gainXp(xp);
    if (thanks.length > 0) this.room.bagChanged(seat);
    this.tell(seat, {
      type: 'given',
      fish: fish.length,
      points,
      mine,
      ...(last && { thanks: this.rules.thanks.indexOf(last) }),
    });
    this.host.gave(seat, fish.length);
    this.show();
  }

  /** Development tools: the wood is in this age at once, and so much of the way on. */
  force(n: number, share = 0): void {
    this.stages.set(n, share);
    this.show();
  }

  private view(): MidwayMessage {
    return { type: 'grove', stage: this.stages.stage, now: this.host.now() };
  }

  private show(): void {
    const { n, given } = this.stages.stage;
    const shown = `${n}/${given}`;
    if (shown === this.shown) return;
    this.shown = shown;
    for (const seat of this.room.seats()) this.tell(seat, this.view());
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
