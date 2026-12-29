import { placeNamed } from '@fishly/content';
import {
  calendarDay,
  type DailyMessage,
  type DailyProblem,
  type DailyTaken,
  type FriendGift,
  GIFTS_RECORD,
  giftAt,
  giftCoins,
  isDue,
  newQuest,
  type QuestRecord,
  ROOM,
  readDailyRequest,
  readTaken,
  TREAT_RECORD,
} from '@fishly/shared';
import { friendSince } from '../db/friends.ts';
import type { Pay } from '../db/PlayerStore.ts';
import { giftsToday } from '../db/trade.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { GiftEnd } from './Trades.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;
const DAY = 24 * 60 * 60_000;

/** What is asked of the room besides what everything in it may ask. */
export interface DailyRoom {
  /** Milliseconds since 1970, or another day for looking at one. */
  clock(): number;
  /** Gives one thing for nothing, by every rule of trades (`Trades.give`). */
  give(seat: Seat, other: Seat, gift: FriendGift, most: number): Promise<GiftEnd>;
}

interface Kept {
  gifts: DailyTaken;
  treat: DailyTaken;
  /** Whether a friend was given something today, and how many a day may see: more than one only for looking at it. */
  given: number;
  most: number;
  oldFriends: boolean;
  giving: boolean;
}

/**
 * The seven gifts, the treat for two, and the gift a day to a friend
 * (`packages/content/src/daily.ts`). The first two are kept as quests without
 * an end, which the database pays once for each count; a gift to a friend is a
 * trade with one empty side, and is counted from the log of those.
 */
export class Daily {
  private readonly room: Around;
  private readonly host: DailyRoom;
  private readonly kept = new Map<string, Kept>();

  constructor(room: Around, host: DailyRoom) {
    this.room = room;
    this.host = host;
  }

  private get rules() {
    return this.room.content.daily;
  }

  private get today(): string {
    return calendarDay(this.host.clock());
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = (id: string): DailyTaken => {
      const record = quests.find(({ quest }) => quest === id);
      return readTaken(record?.count ?? 0, record?.found ?? []);
    };
    const kept: Kept = {
      gifts: saved(GIFTS_RECORD),
      treat: saved(TREAT_RECORD),
      given: 0,
      most: 1,
      oldFriends: false,
      giving: false,
    };
    this.kept.set(seat.id, kept);
    this.greet(seat);
    const { store } = this.room;
    const { playerId } = seat;
    if (!store || !playerId) return;
    this.room.run('counting the gifts of a day', async () => {
      kept.given = Math.max(kept.given, await giftsToday(store.db, playerId));
      if (kept.given > 0) this.greet(seat);
    });
  }

  /** Tells a page what is still to be had today, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    this.tell(seat, {
      type: 'gifts',
      count: kept.gifts.count,
      today: !isDue(kept.gifts, this.today),
      treated: !isDue(kept.treat, this.today),
      given: kept.given >= kept.most,
    });
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  /** A new day: everybody is told that there is something again. */
  private day = '';
  tick(): void {
    const { today } = this;
    if (today === this.day) return;
    const isFirst = this.day === '';
    this.day = today;
    if (isFirst) return;
    for (const seat of this.room.seats()) {
      const kept = this.kept.get(seat.id);
      if (kept) kept.given = 0;
      this.greet(seat);
    }
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDailyRequest(raw);
    const kept = this.kept.get(seat.id);
    if (!request || !kept) return;
    if (this.room.isTrading(seat)) {
      this.refuse(seat, 'trading');
      return;
    }
    if (request.type === 'give') {
      this.room.run('giving something to a friend', async () => {
        if (kept.giving) return;
        kept.giving = true;
        try {
          const problem = await this.give(seat, kept, request.friend, request.gift);
          if (problem) this.refuse(seat, problem);
        } finally {
          kept.giving = false;
        }
      });
      return;
    }
    const problem =
      request.type === 'take' ? this.take(seat, kept) : this.treat(seat, kept, request.spot);
    if (problem) this.refuse(seat, problem);
  }

  private take(seat: Seat, kept: Kept): DailyProblem | undefined {
    if (!isDue(kept.gifts, this.today)) return 'had';
    const number = giftAt(this.rules, kept.gifts);
    const gift = this.rules.gifts[number];
    if (!gift) return 'unknown';
    kept.gifts = { count: kept.gifts.count + 1, day: this.today };
    const coins = giftCoins(gift, seat.host.level, this.rules);
    const { bait } = seat.bag.paid({ coins, ...(gift.bait && { bait: { ...gift.bait } }) });
    const parts = seat.bag.pouch.add({ ...gift.parts });
    this.keep(seat, GIFTS_RECORD, kept.gifts, {
      coins,
      xp: 0,
      stock: parts,
      ...(bait && { bait }),
    });
    this.tell(seat, { type: 'took', gift: number, coins, parts, ...(bait && { bait }) });
    this.greet(seat);
    return undefined;
  }

  /** Two by one bench: each may have something from it, once a day, by asking for it. */
  private treat(seat: Seat, kept: Kept, id: string): DailyProblem | undefined {
    const { treats } = this.rules;
    const spot = treats.spots.find((one) => one.id === id);
    const place = placeNamed(this.room.content.sea, spot?.place);
    if (!spot || !place) return 'unknown';
    if (!isDue(kept.treat, this.today)) return 'had';
    const at = { x: place.x + spot.x, z: place.z + spot.z };
    const reach = treats.reach + SLACK;
    if (!this.room.stands(seat, at, reach)) return 'away';
    const beside = [...this.room.seats()].find(
      (other) =>
        other !== seat && this.room.stands(other, at, reach) && !this.room.apart(seat, other),
    );
    if (!beside) return 'alone';
    kept.treat = { count: kept.treat.count + 1, day: this.today };
    const { bait } = seat.bag.keep({ coins: 0, bait: { ...treats.bait } });
    this.keep(seat, TREAT_RECORD, kept.treat, { coins: 0, xp: 0, bait });
    const name = this.room.player(beside.id)?.name ?? '';
    this.tell(seat, { type: 'treated', spot: id, name, bait });
    this.greet(seat);
    return undefined;
  }

  private keep(seat: Seat, quest: string, { count, day }: DailyTaken, pay: Pay): void {
    const record: QuestRecord = { ...newQuest(quest), count, found: [day] };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true, pay }));
    this.room.bagChanged(seat);
  }

  private async give(
    seat: Seat,
    kept: Kept,
    friend: string,
    gift: FriendGift,
  ): Promise<DailyProblem | undefined> {
    const { store } = this.room;
    if (!store || !seat.playerId) return 'shut';
    if (kept.given >= kept.most) return 'given';
    if (gift.kind === 'bait' && gift.count > this.rules.gift.mostBait) return 'unknown';
    const known = await friendSince(store.db, friend, seat.playerId);
    if (!known) return 'friend';
    const isOld = Date.now() - known.since >= this.rules.gift.friendDays * DAY;
    if (!isOld && !kept.oldFriends) return 'friend';
    const other = [...this.room.seats()].find(({ playerId }) => playerId === known.playerId);
    if (!other || this.kept.get(seat.id) !== kept) return 'theirs';
    const { bag } = seat;
    const told =
      gift.kind === 'bait'
        ? { kind: gift.kind, what: gift.id, count: gift.count }
        : { kind: gift.kind, what: bag.fishOf(gift.id)?.fishId ?? '', count: 1 };
    const end = await this.host.give(seat, other, gift, kept.most);
    if (end !== 'made') {
      if (end === 'given') {
        kept.given = kept.most;
        this.greet(seat);
      }
      return end;
    }
    kept.given++;
    this.tell(seat, { type: 'gave', name: this.room.player(other.id)?.name ?? '', ...told });
    this.tell(other, { type: 'given', name: this.room.player(seat.id)?.name ?? '', ...told });
    this.greet(seat);
    return undefined;
  }

  /** For looking at it: all of today's may be had again, or every friend is an old one. */
  force(seat: Seat, what: { daily?: boolean; oldFriends?: boolean }): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    if (what.oldFriends) kept.oldFriends = true;
    if (!what.daily) return;
    kept.gifts.day = '';
    kept.treat.day = '';
    kept.most = kept.given + 1;
    this.greet(seat);
  }

  private refuse(seat: Seat, problem: DailyProblem): void {
    this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: DailyMessage): void {
    this.room.send(seat, ROOM.daily, message);
  }
}
