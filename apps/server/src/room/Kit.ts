import {
  type AreaId,
  ASIDE,
  type CharacterLook,
  CLOTHES,
  type GearGives,
  INSIDE_ROOMS,
  type Season,
  type TimeOfDay,
  type Weather,
} from '@fishly/content';
import {
  clothesGive,
  dressed,
  type HauledFish,
  insideAt,
  type KitMessage,
  type KitProblem,
  netFish,
  newQuest,
  type PropEnd,
  powerOf,
  type QuestRecord,
  ROOM,
  readKitRequest,
  stream,
  wornUnderneath,
  writeProp,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export const KIT_TICK_MS = 1000;

/** What is known of some water as a fish there has it. */
export interface PropWater {
  area: AreaId;
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
}

export interface KitRoom {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  seed(): number;
  /** The water at a spot as everybody has it, or nothing where no plain line may lie. */
  waterAt(x: number, z: number): PropWater | undefined;
  /** Whether a player has the piece of clothing with a power of this name. */
  has(seat: Seat, key: string): boolean;
  /** An animal goes along with them. */
  hasAnimal(seat: Seat): boolean;
  /** Puts a fish into the bag and the book, saved with the record. */
  keep(
    seat: Seat,
    fish: HauledFish,
    record: QuestRecord,
  ): ReturnType<Seat['host']['landOthers']>[0] | undefined;
  /** Gives a piece of bait, saved with the record. */
  keepBait(seat: Seat, bait: string, record: QuestRecord): void;
}

interface Prop {
  rodId: string;
  /** Where its foot stands, and the way its line goes. */
  x: number;
  z: number;
  facing: number;
  water: { x: number; z: number };
  seed: number;
  /** Bites it has had, whatever came of them. */
  bites: number;
  caught: number;
  /** Seconds awake until the next one. */
  left: number;
}

interface Own {
  on: string[];
  /** Everything that has ever come in by itself. */
  brought: number;
  /** When they last landed a fish by hand, on the clock of the room. */
  landedAt?: number;
  prop?: Prop;
  animal: { seed: number; finds: number; left: number };
}

const between = ([least, most]: readonly [number, number], roll: number): number =>
  least + (most - least) * roll;

/**
 * What a player has on them that works without their doing much: two pieces of clothing that
 * help a little, seen or not; a second rod propped up at the water; and what their animal
 * finds. The rules and how little it is are in `clothesPowers.ts` and `aside.ts`.
 */
export class Kit {
  private readonly room: Around;
  private readonly host: KitRoom;
  private readonly own = new Map<string, Own>();
  private last: number;

  constructor(room: Around, host: KitRoom) {
    this.room = room;
    this.host = host;
    this.last = host.now();
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const brought = quests.find(({ quest }) => quest === ASIDE.record)?.count ?? 0;
    const seed = this.host.seed();
    const left = between(ASIDE.animal.every, stream(seed, 'first')());
    this.own.set(seat.id, {
      on: wornUnderneath(quests),
      brought,
      animal: { seed, finds: 0, left },
    });
    this.greet(seat);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const own = this.own.get(seat.id);
    if (!own) return;
    this.tell(seat, { type: 'clothes', on: own.on });
    if (own.prop) this.tellProp(seat, own.prop);
  }

  left(seat: Seat): void {
    this.own.delete(seat.id);
  }

  /** What their clothes give, for a cast. */
  gives(seatId: string): GearGives[] {
    return clothesGive(this.own.get(seatId)?.on ?? []);
  }

  /** They landed a fish by hand: for a while, what works by itself works. */
  landed(seat: Seat): void {
    const own = this.own.get(seat.id);
    if (own) own.landedAt = this.host.now();
  }

  /** They took up a rod. One rod is not in two places. */
  equipped(seat: Seat, rodId: string): void {
    if (this.own.get(seat.id)?.prop?.rodId === rodId) this.takeIn(seat, 'hand');
  }

  /** They have changed at the wardrobe. A piece with a power that they put on takes a free place. */
  changed(seat: Seat, from: CharacterLook, to: CharacterLook): void {
    const own = this.own.get(seat.id);
    if (!own) return;
    const on = dressed(own.on, from, to);
    if (on.length !== own.on.length) this.wear(seat, own, on);
  }

  // ---------------------------------------------------------------- what is asked

  receive(seat: Seat, raw: unknown): void {
    const request = readKitRequest(raw);
    const own = this.own.get(seat.id);
    if (!request || !own) return;
    let problem: KitProblem | undefined;
    if (request.type === 'power') problem = this.power(seat, own, request.key, request.on);
    else if (request.type === 'prop') problem = this.prop(seat, own, request.rodId);
    else if (own.prop) this.takeIn(seat, 'taken');
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private power(seat: Seat, own: Own, key: string, on: boolean): KitProblem | undefined {
    if (own.on.includes(key) === on) return undefined;
    if (!on) {
      this.wear(
        seat,
        own,
        own.on.filter((one) => one !== key),
      );
      return undefined;
    }
    if (!powerOf(key) || !this.host.has(seat, key)) return 'unknown';
    if (own.on.length >= CLOTHES.slots) return 'slots';
    this.wear(seat, own, [...own.on, key]);
    return undefined;
  }

  private wear(seat: Seat, own: Own, on: string[]): void {
    own.on = on;
    const record = { ...newQuest(CLOTHES.record), count: on.length, found: [...on] };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'clothes', on });
  }

  private prop(seat: Seat, own: Own, rodId: string): KitProblem | undefined {
    const { rod: rules } = ASIDE;
    const { x, z, facing } = seat.placed;
    if (seat.host.level < rules.level) return 'level';
    if (!seat.bag.owns(rodId)) return 'unknown';
    if (seat.host.rodInHand.id === rodId) return 'inUse';
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.aboard) return 'aboard';
    if (seat.inside || insideAt(INSIDE_ROOMS, x, z)) return 'indoors';
    // The water before them, or else beside them: a rod leans the way there is some.
    const spot = [0, 1, -1, 2, -2]
      .map((eighths) => facing + (eighths * Math.PI) / 4)
      .flatMap((way) =>
        [rules.reach, rules.reach - 1, rules.reach - 2].map((far) => ({
          way,
          x: x + Math.sin(way) * far,
          z: z + Math.cos(way) * far,
        })),
      )
      .find((one) => this.host.waterAt(one.x, one.z));
    if (!spot) return 'water';
    const seed = this.host.seed();
    own.prop = {
      rodId,
      x: x + Math.sin(spot.way) * 0.45,
      z: z + Math.cos(spot.way) * 0.45,
      facing: spot.way,
      water: { x: spot.x, z: spot.z },
      seed,
      bites: 0,
      caught: 0,
      left: between(rules.every, stream(seed, 'wait 0')()),
    };
    this.show(seat, own.prop);
    this.tellProp(seat, own.prop);
    return undefined;
  }

  private takeIn(seat: Seat, why: PropEnd): void {
    const own = this.own.get(seat.id);
    if (!own?.prop) return;
    const { caught } = own.prop;
    delete own.prop;
    this.show(seat, undefined);
    this.tell(seat, { type: 'prop', rodId: null, caught, why });
  }

  // ---------------------------------------------------------------- what comes

  /** Whether there is somebody there: they landed a fish a while ago at most, and nothing speaks against them. */
  private isAwake(seat: Seat, own: Own, now: number): boolean {
    return (
      own.landedAt !== undefined && now - own.landedAt <= ASIDE.awake && !this.room.isLimited(seat)
    );
  }

  /** Once a second. The clocks of both run only while their player is about. */
  tick(): void {
    const now = this.host.now();
    const passed = Math.max(0, now - this.last);
    this.last = now;
    for (const seat of this.room.seats()) {
      const own = this.own.get(seat.id);
      if (!own) continue;
      const { prop } = own;
      if (prop) {
        const far = Math.hypot(seat.placed.x - prop.x, seat.placed.z - prop.z);
        if (seat.aboard || seat.inside || far > ASIDE.rod.leave) this.takeIn(seat, 'left');
      }
      if (!this.isAwake(seat, own, now) || this.room.isTrading(seat)) continue;
      if (own.prop) this.fish(seat, own, own.prop, passed);
      if (this.host.hasAnimal(seat) && !seat.inside) this.find(seat, own, passed);
    }
  }

  private fish(seat: Seat, own: Own, prop: Prop, passed: number): void {
    prop.left -= passed;
    // With the bag full it waits, and has one as soon as there is room.
    if (prop.left > 0 || seat.bag.full) return;
    prop.bites++;
    prop.left = between(ASIDE.rod.every, stream(prop.seed, `wait ${prop.bites}`)());
    const water = this.host.waterAt(prop.water.x, prop.water.z);
    const rod = this.room.content.rods.find(({ id }) => id === prop.rodId);
    const { takes, xp } = ASIDE.rod;
    const fish =
      water && netFish(this.room.content, this.net(takes, xp), water, prop.bites, prop.seed);
    // Too heavy for a rod with nobody on it.
    if (!fish || fish.grams > (rod?.stats.strength ?? 0) * 1000) return;
    const caught = this.host.keep(seat, fish, this.counted(own));
    if (!caught) return;
    prop.caught++;
    this.tell(seat, { type: 'brought', by: 'rod', fish: caught });
    this.tellProp(seat, prop);
  }

  private find(seat: Seat, own: Own, passed: number): void {
    const { animal } = own;
    const { animal: rules } = ASIDE;
    animal.left -= passed;
    if (animal.left > 0) return;
    const roll = (what: string) => stream(animal.seed, `${what} ${animal.finds}`)();
    animal.finds++;
    animal.left = between(rules.every, roll('wait'));
    const { x, z } = seat.placed;
    // Whatever water is within a run of here.
    const water = [3, 7, 12].flatMap((far) =>
      [0, 1, 2, 3, 4, 5, 6, 7].flatMap((way) => {
        const turn = (way * Math.PI) / 4;
        return this.host.waterAt(x + Math.sin(turn) * far, z + Math.cos(turn) * far) ?? [];
      }),
    )[0];
    if (roll('what') < rules.fish && water && !seat.bag.full) {
      const net = this.net(rules.takes, rules.xp);
      const fish = netFish(this.room.content, net, water, animal.finds, animal.seed);
      const caught = fish && fish.grams <= 5_000 && this.host.keep(seat, fish, this.counted(own));
      if (caught) {
        this.tell(seat, { type: 'brought', by: 'animal', fish: caught });
        return;
      }
    }
    const bait = rules.bait[Math.floor(roll('bait') * rules.bait.length)] ?? rules.bait[0];
    this.host.keepBait(seat, bait, this.counted(own));
    this.tell(seat, { type: 'brought', by: 'animal', bait });
  }

  private net(takes: readonly string[], xp: number): Parameters<typeof netFish>[1] {
    return { ...this.room.content.nets, takes, xp } as Parameters<typeof netFish>[1];
  }

  private counted(own: Own): QuestRecord {
    own.brought++;
    return { ...newQuest(ASIDE.record), count: own.brought };
  }

  /** For development: what comes by itself comes now, whoever has fished or not. */
  hurry(seat: Seat): void {
    const own = this.own.get(seat.id);
    if (!own) return;
    own.landedAt = this.host.now();
    own.animal.left = 0;
    if (own.prop) own.prop.left = 0;
  }

  // ---------------------------------------------------------------- telling

  private show(seat: Seat, prop: Prop | undefined): void {
    const player = this.room.player(seat.id);
    if (player) player.propped = prop ? writeProp(prop) : '';
  }

  private tellProp(seat: Seat, { rodId, caught }: Prop): void {
    this.tell(seat, { type: 'prop', rodId, caught });
  }

  private tell(seat: Seat, message: KitMessage): void {
    this.room.send(seat, ROOM.kit, message);
  }
}
