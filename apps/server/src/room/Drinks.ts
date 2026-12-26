import { type Drink, drinkPrice } from '@fishly/content';
import {
  DRINK_RECORD,
  type DrinkMessage,
  type DrinkProblem,
  newQuest,
  type QuestRecord,
  ROOM,
  readDrinkRequest,
  readUntils,
  untilsKept,
} from '@fishly/shared';
import type { Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

type Help = Pick<Water, 'wait' | 'temporaryLuck' | 'giants'>;

interface Kept {
  drunk: number;
  /** Until when each drink helps, in seconds since 1970, so that it runs on while they are away. */
  untils: Map<string, number>;
  daft?: { pose: string; until: number; again: number } | undefined;
}

/**
 * Potions and daft drinks (`packages/content/src/drinks.ts`). The room takes
 * the coins or the parts, keeps until when each helps as a quest without an
 * end, and gives the help to the water of a cast. A daft one is only a pose.
 */
export class Drinks {
  private readonly kept = new Map<string, Kept>();
  private readonly room: Around;
  private readonly now: () => number;

  constructor(room: Around, now: () => number = () => Date.now() / 1000) {
    this.room = room;
    this.now = now;
  }

  private drinkOf(id: string): Drink | undefined {
    return this.room.content.drinks.find((one) => one.id === id);
  }

  private tell(seat: Seat, message: DrinkMessage): void {
    this.room.send(seat, ROOM.drinks, message);
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === DRINK_RECORD);
    this.kept.set(seat.id, {
      drunk: record?.count ?? 0,
      untils: readUntils(record?.found ?? [], this.now()),
    });
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    const now = this.now();
    const helps = [...kept.untils].map(([drink, until]) => ({ drink, left: until - now }));
    this.tell(seat, { type: 'on', helps });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDrinkRequest(raw);
    const kept = this.kept.get(seat.id);
    const drink = request && this.drinkOf(request.drink);
    if (!request || !kept || !drink) return;
    const problem = this.pour(seat, kept, drink, request.brew === true);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private pour(seat: Seat, kept: Kept, drink: Drink, isBrewed: boolean): DrinkProblem | undefined {
    const { room } = this;
    if (room.isTrading(seat)) return 'trading';
    if (!room.content.pourers.some((person) => room.standsBy(seat, person))) return 'away';
    const { gives } = drink;
    if (!seat.host.idle || room.isAtHelm(seat)) return 'busy';
    const brew = isBrewed ? drink.brew : undefined;
    if (isBrewed && !brew) return 'parts';
    const price = brew ? 0 : drinkPrice(drink, seat.host.level);
    if (brew) {
      const { pouch } = seat.bag;
      if (Object.entries(brew).some(([id, count]) => pouch.count(id) < count)) return 'parts';
      pouch.take(brew);
    } else if (!seat.bag.spend(price)) return 'coins';

    const now = this.now();
    kept.drunk++;
    if ('daft' in gives) this.strike(seat, kept, gives.daft, now + drink.seconds);
    else kept.untils.set(drink.id, now + drink.seconds);
    const found = untilsKept(kept.untils, now);
    const record = { ...newQuest(DRINK_RECORD), count: kept.drunk, found };
    room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, price, ...(brew && { stock: brew }) }),
    );
    room.bagChanged(seat);
    this.tell(seat, { type: 'drank', drink: drink.id });
    this.greet(seat);
    return undefined;
  }

  /** How long one turn of a pose is before it begins again. A statue does it once. */
  private lasts(pose: string): number {
    const emote = this.room.content.social.emotes.find(({ id }) => id === pose);
    return emote?.seconds || Number.POSITIVE_INFINITY;
  }

  private strike(seat: Seat, kept: Kept, pose: string, until: number): void {
    const player = this.room.player(seat.id);
    if (!player) return;
    player.pose = pose;
    player.poses = (player.poses + 1) % 65536;
    kept.daft = { pose, until, again: this.now() + this.lasts(pose) };
  }

  tick(): void {
    const now = this.now();
    for (const [id, kept] of this.kept) {
      const seat = this.room.seat(id);
      if (!seat) continue;
      for (const [drink, until] of kept.untils) {
        if (until > now) continue;
        kept.untils.delete(drink);
        this.tell(seat, { type: 'over', drink });
      }
      const { daft } = kept;
      const player = this.room.player(id);
      if (!daft || !player) continue;
      // They walked, or did something else: that is the end of it.
      if (player.pose !== daft.pose) kept.daft = undefined;
      else if (daft.until <= now || !seat.host.idle) {
        player.pose = '';
        kept.daft = undefined;
      } else if (daft.again <= now) {
        player.poses = (player.poses + 1) % 65536;
        daft.again = now + this.lasts(daft.pose);
      }
    }
  }

  /** What helps does to the water of a cast. A great fish minds none of it. */
  water(id: string, water: Pick<Water, 'hunt'> & Help): Help {
    const now = this.now();
    const untils = water.hunt ? undefined : this.kept.get(id)?.untils;
    const out: Help = {};
    for (const [drink, until] of untils ?? []) {
      const gives = this.drinkOf(drink)?.gives;
      if (until <= now || !gives || 'daft' in gives) continue;
      if (gives.wait) out.wait = (water.wait ?? 1) * gives.wait;
      // Under the cap of all luck of the moment, which `luckMultiplier` holds.
      if (gives.luck) out.temporaryLuck = (water.temporaryLuck ?? 1) * gives.luck;
      if (gives.giants) out.giants = (water.giants ?? 1) * gives.giants;
    }
    return out;
  }
}
