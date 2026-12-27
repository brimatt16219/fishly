import { type AreaId, type FleetingRules, INSIDE_ROOMS, type Weather } from '@fishly/content';
import {
  type Bowl,
  bowlAfter,
  bowlAt,
  doubtfulNow,
  doubtfulOut,
  doubtfulSpot,
  fleetingWater,
  isDoubtfulGoing,
  isRainy,
  type MidwayMessage,
  type MidwayProblem,
  mayLay,
  newQuest,
  PLATE_RECORD,
  type PlateState,
  type Pose,
  plateState,
  type QuestRecord,
  ROOM,
} from '@fishly/shared';
import type { Pay } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** For so long, in seconds, a page may still say where its boat was before the fog took it. */
const LATE = 3;
/** Farther than this from where a boat is, in metres, such a report is an old one. */
const OLD = 12;
/** A leap of the clock longer than this, in hours, is a development tool's, and no rain fell in it. */
const LEAP = 1;
/** Pages are told of a bowl whenever it is fuller or emptier by this. */
const STEPS = 8;

export interface FleetingHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  hour(): number;
  weather(): Weather;
  /** The night by its number, and whether it has no moon (`Late`). */
  day(): number;
  moonless(): boolean;
  /** The age of the Overnight Wood (`Grove`). */
  age(): number;
  /** The room that somebody on foot is in, and the one a spot is in, by its id. */
  roomOf(seat: Seat): string | undefined;
  roomAt(x: number, z: number): string | undefined;
  /** Everybody aboard a player's boat, that player too. */
  aboardOf(ownerId: string): Seat[];
  /** The boat lies somewhere else, with everybody aboard. */
  moved(seat: Seat): void;
  /** Sits a player down at the helm of their own boat. */
  board(seat: Seat): void;
  /** Puts somebody who is in a room out of doors, before the way in to it. */
  putOut(seat: Seat, room: string): void;
  /** Somebody put the stopper in, or a fish on the plate. */
  did(seat: Seat, act: 'stopper' | 'plate'): void;
}

interface Plate {
  /** Twice for each fish: once as it is laid, and once as its answer is read. */
  count: number;
  /** The night of the last fish. */
  night: number;
}

/**
 * The bowls that rain fills, Doubtful Isle and the foot of the rainbow, as the room keeps
 * them (`packages/shared/src/fleeting.ts`). How full the bowls are is forgotten when the room
 * closes. When an isle goes, whoever is there is set down in the sea or on the grass, once
 * they have no fish on, and has everything they had.
 */
export class Fleeting {
  private readonly room: Around;
  private readonly rules: FleetingRules;
  private readonly host: FleetingHost;
  private bowls: Bowl[];
  private shownBowls = '';
  private hourWas: number | undefined;
  private readonly plates = new Map<string, Plate>();
  /** The night whose end everybody on Doubtful Isle has been told of. */
  private warned: number | undefined;
  /** When each boat last went into the fog, or out of it. */
  private readonly through = new Map<string, number>();

  constructor(room: Around, rules: FleetingRules, host: FleetingHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.bowls = rules.bowls.bowls.map(() => ({ level: 0, plugged: false }));
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === PLATE_RECORD);
    this.plates.set(seat.id, { count: saved?.count ?? 0, night: Number(saved?.found[0] ?? 0) });
  }

  left({ id }: Seat): void {
    this.plates.delete(id);
    this.through.delete(id);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'bowls', bowls: this.bowls });
    this.tell(seat, { type: 'plate', state: this.plateOf(seat) });
  }

  /** Once a second. */
  tick(): void {
    this.rain();
    this.keepDoubtful();
    this.keepBright();
  }

  /** What a water of theirs is now, or nothing where it is gone. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    spot: { x: number; z: number },
  ): W | undefined {
    return fleetingWater(this.rules, water, spot, {
      hour: this.host.hour(),
      age: this.host.age(),
      bowls: this.bowls.map(({ level }) => level),
    });
  }

  // ------------------------------------------------------------ the bowls

  private rain(): void {
    const hour = this.host.hour();
    const gone = this.hourWas === undefined ? 0 : (hour - this.hourWas + 24) % 24;
    this.hourWas = hour;
    if (gone > 0 && gone <= LEAP) {
      const rains = isRainy(this.rules.bowls, this.host.weather());
      this.bowls = this.bowls.map((bowl) => bowlAfter(this.rules.bowls, bowl, gone, rains));
    }
    this.showBowls();
  }

  private showBowls(): void {
    const shown = this.bowls
      .map(({ level, plugged }) => `${Math.ceil(level * STEPS)}${plugged ? 'p' : ''}`)
      .join();
    if (shown === this.shownBowls) return;
    this.shownBowls = shown;
    for (const seat of this.room.seats()) this.tell(seat, { type: 'bowls', bowls: this.bowls });
  }

  /** Development tools: every bowl is this full. */
  fill(level: number): void {
    this.bowls = this.bowls.map(() => ({ level: Math.min(1, Math.max(0, level)), plugged: false }));
    this.showBowls();
  }

  stopper(seat: Seat): MidwayProblem | undefined {
    const { x, z } = seat.placed;
    const at = bowlAt(this.rules.bowls, x, z, this.rules.bowls.reach + SLACK);
    const bowl = at === undefined ? undefined : this.bowls[at];
    if (at === undefined || !bowl) return 'away';
    if (bowl.plugged) return 'stopped';
    if (bowl.level < this.rules.bowls.least) return 'dry';
    this.bowls = this.bowls.map((one, i) => (i === at ? { ...one, plugged: true } : one));
    this.showBowls();
    this.host.did(seat, 'stopper');
    return undefined;
  }

  // ------------------------------------------------------------ Doubtful Isle

  /** Where it is now, or nothing while it is nowhere. */
  get spot(): { x: number; z: number } | undefined {
    const { host } = this;
    return doubtfulNow(this.rules.doubtful, {
      hour: host.hour(),
      weather: host.weather(),
      day: host.day(),
      moonless: host.moonless(),
    });
  }

  /** Whether a page still speaks of where its boat was before the fog took it, or let it go. */
  isOld(ownerId: string, to: Pose): boolean {
    const at = this.room.fleet.of(ownerId)?.at;
    const since = this.host.now() - (this.through.get(ownerId) ?? Number.NEGATIVE_INFINITY);
    return at !== undefined && since < LATE && Math.hypot(at.x - to.x, at.z - to.z) > OLD;
  }

  /** A boat has sailed: into the fog, or out of it. Says whether it is somewhere else now. */
  sailed(seat: Seat): boolean {
    const at = this.room.fleet.of(seat.id)?.at;
    const { spot } = this;
    if (!at || !spot) return false;
    const { doubtful } = this.rules;
    const middle = this.middle;
    if (this.host.roomAt(at.x, at.z) === doubtful.room) {
      if (Math.hypot(at.x - middle.x, at.z - middle.z) <= doubtful.leaves) return false;
      return this.carry(seat, doubtfulOut(doubtful, spot, at.facing), 'out');
    }
    if (Math.hypot(at.x - spot.x, at.z - spot.z) > doubtful.enters) return false;
    const { x, z, facing } = doubtful.arrives;
    const inside = { x: middle.x + x, z: middle.z + z, facing: (facing / 180) * Math.PI };
    return this.carry(seat, inside, 'in');
  }

  private get middle(): { x: number; z: number } {
    const at = INSIDE_ROOMS.find(({ room }) => room.id === this.rules.doubtful.room)?.sea;
    return at ?? { x: 0, z: 0 };
  }

  private carry(owner: Seat, to: Pose, did: 'in' | 'out' | 'gone'): boolean {
    const aboard = this.host.aboardOf(owner.id);
    if (aboard.some((one) => one.host.busy)) return false;
    this.room.fleet.carry(owner.id, to, performance.now());
    this.through.set(owner.id, this.host.now());
    this.host.moved(owner);
    for (const one of aboard) this.tell(one, { type: 'doubtful', did });
    return true;
  }

  private isThere(seat: Seat): boolean {
    const { room } = this.rules.doubtful;
    if (this.host.roomOf(seat) === room) return true;
    const at = seat.aboard && this.room.fleet.of(seat.aboard.ownerId)?.at;
    return at !== undefined && this.host.roomAt(at.x, at.z) === room;
  }

  private keepDoubtful(): void {
    const { doubtful } = this.rules;
    const { spot } = this;
    if (spot) {
      const night = this.host.day();
      if (this.warned === night || !isDoubtfulGoing(doubtful, this.host.hour())) return;
      this.warned = night;
      for (const seat of this.room.seats()) {
        if (this.isThere(seat)) this.tell(seat, { type: 'doubtful', did: 'warns' });
      }
      return;
    }
    // It has gone. Boats lie where they came from, and whoever left theirs there is in it.
    for (const seat of this.room.seats()) {
      const at = this.room.fleet.of(seat.id)?.at;
      if (!at || this.host.roomAt(at.x, at.z) !== doubtful.room) continue;
      const isAshore = this.host.roomOf(seat) === doubtful.room;
      if (isAshore && seat.host.busy) continue;
      if (isAshore) this.host.board(seat);
      this.carry(seat, this.lastOut(at.facing), 'gone');
    }
    for (const seat of this.room.seats()) {
      if (seat.host.busy || this.host.roomOf(seat) !== doubtful.room) continue;
      this.host.putOut(seat, doubtful.room);
      this.tell(seat, { type: 'doubtful', did: 'gone' });
    }
  }

  /** Beside where it stood tonight, though it is morning. */
  private lastOut(facing: number): Pose {
    const { doubtful } = this.rules;
    return doubtfulOut(doubtful, doubtfulSpot(doubtful, this.host.day()), facing);
  }

  // ------------------------------------------------------------ the plate

  private plateOf(seat: Seat): PlateState {
    const plate = this.plates.get(seat.id);
    // An even count: the last answer has been read.
    if (!plate || plate.count % 2 === 0) return 'empty';
    return plateState(plate.night, this.host.day());
  }

  /** Reads the answer that lies on the plate, or leaves a fish on it. */
  plate(seat: Seat): MidwayProblem | undefined {
    const kept = this.plates.get(seat.id);
    const { doubtful } = this.rules;
    const { x, z } = seat.placed;
    const middle = this.middle;
    const away = Math.hypot(middle.x + doubtful.plate.x - x, middle.z + doubtful.plate.z - z);
    if (!kept || away > doubtful.plate.reach + SLACK) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    const state = this.plateOf(seat);
    if (state === 'left') return 'full';
    if (state === 'answered') return this.readAnswer(seat, kept);
    // The last fish caught that is nothing special: the page says which before it is laid.
    const fish = seat.bag.list
      .filter((one) => {
        const kind = this.room.content.fish.find(({ id }) => id === one.fishId);
        return kind && doubtful.takes.includes(kind.rarity) && mayLay(one);
      })
      .at(-1);
    if (!fish) return 'spare';
    seat.bag.handOver([fish.id]);
    this.keep(seat, { count: kept.count + 1, night: this.host.day() }, { given: [fish.id] });
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'plate', state: 'left', laid: fish.fishId });
    this.host.did(seat, 'plate');
    return undefined;
  }

  private readAnswer(seat: Seat, kept: Plate): undefined {
    const { answers } = this.rules.doubtful;
    const took = Math.min(answers.length - 1, (kept.count - 1) / 2);
    const answer = answers[took];
    if (!answer) return undefined;
    const { coins, xp, bait } = answer;
    seat.bag.refund(coins);
    const { bait: pieces } = seat.bag.keep({ coins: 0, bait });
    this.keep(seat, { ...kept, count: kept.count + 1 }, { pay: { coins, xp, bait: pieces } });
    seat.host.gainXp(xp);
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'plate', state: 'empty', took });
    return undefined;
  }

  private keep(seat: Seat, plate: Plate, more: { given?: string[]; pay?: Pay }): void {
    this.plates.set(seat.id, plate);
    const record = {
      ...newQuest(PLATE_RECORD),
      count: plate.count,
      found: [String(plate.night)],
    };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true, ...more }));
  }

  /** Development tools: the fish on the player's plate was laid on another night. */
  answer(seat: Seat): void {
    const kept = this.plates.get(seat.id);
    if (!kept) return;
    this.plates.set(seat.id, { ...kept, night: this.host.day() - 1 });
    this.tell(seat, { type: 'plate', state: this.plateOf(seat) });
  }

  // ------------------------------------------------------------ Brightfoot

  private keepBright(): void {
    const { bright } = this.rules;
    if (this.host.weather() === bright.weather) return;
    for (const seat of this.room.seats()) {
      if (seat.host.busy || this.host.roomOf(seat) !== bright.room) continue;
      this.host.putOut(seat, bright.room);
      this.tell(seat, { type: 'faded' });
    }
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
