import { POD, type PodRules, type SwallowRules } from '@fishly/content';
import { WAKE_WAIT } from '@fishly/content/secret';
import {
  type ClockChange,
  newQuest,
  POD_RECORD,
  type PodMessage,
  PodRoad,
  podMinutes,
  type QuestRecord,
  ROOM,
} from '@fishly/shared';
import type { Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** What is asked of a stretch of water before it can be their wake. */
type Asked = Partial<Pick<Water, 'hunt' | 'lone'>> & Pick<Water, 'area'>;

export interface PodWorld {
  /** Milliseconds since 1970. */
  now(): number;
  /** Somebody has been beside them for another whole minute: saved, with what it earns. */
  kept(seat: Seat, record: QuestRecord): void;
  /** They are somewhere else than the pages think. */
  changed(): void;
}

/** One road for each pair of rules: it takes a moment to measure, and never changes. */
const roads = new WeakMap<PodRules, PodRoad>();
const roadOf = (rules: PodRules, swallow: SwallowRules): PodRoad => {
  const road = roads.get(rules) ?? new PodRoad(rules, swallow);
  roads.set(rules, road);
  return road;
};

/** Seconds that count at most for one look, so that a room that stood still counts nothing for it. */
const MOST = 5;

/**
 * The travelling whales, as the room keeps them (`packages/shared/src/pod.ts`): where they are,
 * which water is their wake, and how long each player has sailed or lain beside them.
 */
export class Pod {
  readonly road: PodRoad;
  /** Development tools: seconds they have been moved on by. */
  private shift = 0;
  private lookedAt: number | undefined;
  /** How long each has been beside them: whole minutes that are saved, and seconds toward the next. */
  private readonly beside = new Map<string, { minutes: number; seconds: number }>();

  private readonly room: Around;
  private readonly world: PodWorld;

  constructor(room: Around, world: PodWorld) {
    this.room = room;
    this.world = world;
    this.road = roadOf(POD, room.content.swallow);
  }

  /** Seconds into their clock, which the pages are told now and then. */
  get seconds(): number {
    const { seconds } = this.road;
    return (((this.world.now() / 1000 + this.shift) % seconds) + seconds) % seconds;
  }

  /** What a line finds behind them, where fish wait for so much of the usual time as it is. */
  water(water: Asked, x: number, z: number, wait = 1) {
    if (!this.covers(water, x, z)) return {};
    return { wait: Math.min(wait, WAKE_WAIT) };
  }

  /** Their own fish, for a line that comes down behind them. */
  visitors(water: Asked, x: number, z: number): readonly string[] {
    return this.covers(water, x, z) ? POD.fish : [];
  }

  private covers({ hunt, lone, area }: Asked, x: number, z: number) {
    return !hunt && !lone && area === 'open-sea' && this.road.inWake(this.seconds, x, z);
  }

  // ------------------------------------------------------------ who keeps them company

  minutes(seat: Seat): number {
    return this.beside.get(seat.id)?.minutes ?? 0;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.beside.set(seat.id, { minutes: podMinutes(quests), seconds: 0 });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tell(seat, { minutes: this.minutes(seat) });
  }

  left(seat: Seat): void {
    this.beside.delete(seat.id);
  }

  /** Every second or so: whoever is out on a boat beside them has been so for a little longer. */
  tick(): void {
    const { seconds } = this;
    const passed = Math.min(MOST, Math.max(0, seconds - (this.lookedAt ?? seconds)));
    this.lookedAt = seconds;
    if (passed === 0 || !this.road.at(seconds)) return;
    for (const seat of this.room.seats()) {
      const own = this.beside.get(seat.id);
      if (!own || !seat.aboard || seat.inside) continue;
      const away = this.road.away(seconds, seat.placed.x, seat.placed.z);
      if (away === undefined || away > POD.beside) continue;
      own.seconds += passed;
      if (own.seconds < 60) continue;
      own.seconds -= 60;
      own.minutes++;
      this.world.kept(seat, { ...newQuest(POD_RECORD), count: own.minutes });
      this.tell(seat, { minutes: own.minutes, passed: true });
    }
  }

  // ------------------------------------------------------------ development

  /** Development tools: a crossing that is so many seconds old, or minutes that a player has been beside them. */
  choose(seat: Seat | undefined, change: NonNullable<ClockChange['pod']>): void {
    const { crossing = 0, into, minutes } = change;
    if (typeof into === 'number' && POD.roads[crossing]) {
      this.shift += this.road.into(crossing, into) - this.seconds;
      this.lookedAt = undefined;
      this.world.changed();
    }
    const own = seat && this.beside.get(seat.id);
    if (!seat || !own || typeof minutes !== 'number') return;
    // The next second beside them makes it a whole one.
    Object.assign(own, { minutes: Math.max(0, Math.floor(minutes) - 1), seconds: 59 });
    this.greet(seat);
  }

  private tell(seat: Seat, message: PodMessage): void {
    this.room.send(seat, ROOM.pod, message);
  }
}
