import { type AreaId, CLAMS, SCHOOL_NET } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  calendarDay,
  clamAt,
  clamStands,
  emptyClams,
  type HauledFish,
  netDries,
  newQuest,
  PEARLS_RECORD,
  type Pearls,
  pearlsFound,
  pearlsLeft,
  type QuestRecord,
  ROOM,
  readPearls,
  readShoreRequest,
  SCHOOLS_RECORD,
  type ShoreMessage,
  type ShoreProblem,
  schoolFish,
  takePearl,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { Passers, SkyOver } from './Passers.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;
/** Seconds longer that a clam is open for the room, since a press takes a moment to come. */
const LATE = 1;
/** Farther than any fish of a school is from another, in metres. */
const WHOLE = 14;

export interface ShoreWorld {
  content: () => Content;
  passers: () => Passers;
  /** Seconds, on the clock the passers go by, and milliseconds since 1970. */
  now: () => number;
  clock: () => number;
  seed: () => number;
  skyAt: (x: number, z: number) => SkyOver;
  isLava: (x: number, z: number) => boolean;
  /** Whether what they are aboard of is under way, or they have a line out or a great fish on. */
  isBusy: (seat: Seat) => boolean;
  /** Puts a school into the bag and the book, and saves it with when the net was thrown. */
  keep: (
    seat: Seat,
    fish: readonly HauledFish[],
    record: QuestRecord,
    at: { x: number; z: number },
  ) => void;
}

interface Kept {
  pearls: Pearls;
  /** Schools ever, and when the net was thrown last. */
  schools: number;
  thrown: number;
}

/**
 * What a player takes from the shore by hand: a pearl out of a clam, one a day from each, and
 * a whole school in the net. The room rolls both, and saves each with the count that stops it
 * from being had twice.
 */
export class Shore {
  private readonly room: Around;
  private readonly world: ShoreWorld;
  private readonly kept = new Map<string, Kept>();
  private day = '';

  constructor(room: Around, world: ShoreWorld) {
    this.room = room;
    this.world = world;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const pearls = quests.find(({ quest }) => quest === PEARLS_RECORD);
    const schools = quests.find(({ quest }) => quest === SCHOOLS_RECORD);
    const thrown = Number(schools?.found[0] ?? 0);
    this.kept.set(seat.id, {
      pearls: readPearls(pearls?.count ?? 0, pearls?.found ?? []),
      schools: schools?.count ?? 0,
      thrown: Number.isFinite(thrown) ? thrown : 0,
    });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    this.tell(seat, {
      type: 'shore',
      empty: [...emptyClams(kept.pearls, calendarDay(this.world.clock()))],
      sure: pearlsLeft(CLAMS, kept.pearls),
      dries: netDries(SCHOOL_NET, kept.thrown, this.world.clock()),
      now: this.world.clock(),
    });
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
  }

  /** Once a second: a new day fills the clams. */
  tick(): void {
    const today = calendarDay(this.world.clock());
    if (today === this.day) return;
    const isFirst = this.day === '';
    this.day = today;
    if (!isFirst) for (const seat of this.room.seats()) this.greet(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readShoreRequest(raw);
    const kept = this.kept.get(seat.id);
    if (!request || !kept) return;
    const problem = this.room.isTrading(seat)
      ? 'trading'
      : request.type === 'clam'
        ? this.reach(seat, kept)
        : this.throwNet(seat, kept);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** For looking at it: the clams full, the net dry, the best pearl next, or a school, with a net for it. */
  force(seat: Seat, what: string): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    if (what === 'full') kept.pearls = { ...kept.pearls, day: '', clams: [] };
    if (what === 'sure') kept.pearls = { ...kept.pearls, since: CLAMS.by - 1 };
    if (what === 'dry') kept.thrown = 0;
    if (what === 'school') {
      const { x, z } = seat.placed;
      const { passers, now, content } = this.world;
      const { kinds } = content().nets;
      const [net] = kinds;
      if (net && !kinds.some(({ id }) => seat.bag.ownsMade('net', id))) {
        seat.bag.made('net', net.id, 1);
        this.room.bagChanged(seat);
      }
      for (let i = 0; i < 48; i++) {
        const [turn, far] = [i * 0.8, 3 + (i % 4)];
        const at = { x: x + Math.sin(turn) * far, z: z + Math.cos(turn) * far };
        if (passers().call(at.x, at.z, now(), { kind: 'fry', count: 9 }) !== undefined) break;
      }
    }
    this.greet(seat);
  }

  // -------------------------------------------------------------- clams

  private reach(seat: Seat, kept: Kept): ShoreProblem | undefined {
    const { x, z } = seat.placed;
    const clam = clamAt(CLAMS, x, z, SLACK);
    if (!clam) return 'away';
    const now = this.world.clock();
    const today = calendarDay(now);
    if (emptyClams(kept.pearls, today).includes(clam.id)) return 'had';
    if (clamStands(CLAMS, clam.id, now) <= 0 && clamStands(CLAMS, clam.id, now - LATE * 1000) <= 0)
      return 'shut';
    const taken = takePearl(CLAMS, kept.pearls, clam.id, today, this.world.seed());
    if (!taken) return 'had';
    const { pearl, after } = taken;
    kept.pearls = after;
    const stock = seat.bag.pouch.add({ [pearl]: 1 });
    const record = { ...newQuest(PEARLS_RECORD), count: after.count, found: pearlsFound(after) };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins: 0, xp: 0, stock } }),
    );
    this.room.bagChanged(seat);
    this.greet(seat);
    this.tell(seat, {
      type: 'pearl',
      clam: clam.id,
      pearl,
      sure: pearlsLeft(CLAMS, after),
      ...(after.count === 1 && { first: true as const }),
    });
    return undefined;
  }

  // ------------------------------------------------------------- schools

  private throwNet(seat: Seat, kept: Kept): ShoreProblem | undefined {
    const { passers, now, clock, content, skyAt, isLava, seed, keep, isBusy } = this.world;
    if (!content().nets.kinds.some(({ id }) => seat.bag.ownsMade('net', id))) return 'net';
    if (isBusy(seat)) return 'busy';
    const when = clock();
    if (netDries(SCHOOL_NET, kept.thrown, when) > 0) return 'wet';
    const { room } = seat.bag;
    if (room < 1) return 'bag';
    const { x, z } = seat.placed;
    const about = passers().near(x, z, now(), SCHOOL_NET.reach + WHOLE);
    const nearest = about.find(
      (one) =>
        one.away <= SCHOOL_NET.reach + SLACK &&
        one.kind !== 'skim' &&
        !isLava(one.x, one.z) &&
        about.filter(({ id }) => id === one.id).length >= SCHOOL_NET.least,
    );
    if (!nearest) return 'none';
    const school = about.filter(({ id }) => id === nearest.id).slice(0, room);
    const water: { area: AreaId; habitat: string } = nearest.water;
    const { time, weather, season } = skyAt(nearest.x, nearest.z);
    const fish = schoolFish(
      content(),
      { ...water, time, weather, season },
      nearest.kind,
      school.length,
      seed(),
    );
    if (fish.length === 0) return 'rare';
    // Out of the water first: what has been in one net is in no other.
    const caught = school.filter((one) => passers().take(one.id, one.fish)).length;
    if (caught === 0) return 'none';
    kept.schools++;
    kept.thrown = when;
    const record = { ...newQuest(SCHOOLS_RECORD), count: kept.schools, found: [`${when}`] };
    keep(seat, fish.slice(0, caught), record, { x: nearest.x, z: nearest.z });
    this.greet(seat);
    return undefined;
  }

  private tell(seat: Seat, message: ShoreMessage): void {
    this.room.send(seat, ROOM.shore, message);
  }
}
