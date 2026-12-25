import { type Boat, QUESTS, TOWNSFOLK, type Townsperson } from '@fishly/content';
import { type QuestRecord, type RideNow, ridesNow, shareOfWay, whereAbouts } from '@fishly/shared';

/** Somebody stays where they were seen until the player is this far off, in metres, or half way to where they go. */
const LINGERS = 12;
/** Seconds between two things that a passenger says. */
const BETWEEN = 7;
/** How long a line stays on the screen. */
const LASTS = 6;
/** This much of the boat's best speed, for so many seconds, is too fast for some. */
const FAST = { share: 0.85, for: 4 } as const;

export interface RideShowOptions {
  /** Stands somebody where their game data has them now, turned some way in radians. */
  stand: (person: string, turn: number) => void;
  /** Whether somebody is about at all for this player. */
  about: (person: string, isAbout: boolean) => void;
  say: (words: string, lasts?: number) => void;
}

interface Spot {
  x: number;
  z: number;
}

/**
 * Whoever goes somewhere else for this player (`rideTypes.ts`): moved for good by a quest,
 * put somewhere by a step of one, or taken along by boat, and then what they say on the way.
 * The room says who is aboard; the boats draw them (`Boats.ts`).
 */
export class RideShow {
  private readonly movers = TOWNSFOLK.people
    .filter(({ later, travels, called }) => later || travels || called)
    .map((person) => ({
      live: person,
      home: { ...person },
      next: undefined as Townsperson | undefined,
      here: true,
    }));
  private rides: readonly RideNow[] = [];
  /** How many lines of the ride under way have been said, by its quest. */
  private said: { quest: string; lines: number; told: boolean } | undefined;
  private saidAt = Number.NEGATIVE_INFINITY;
  private fastFor = 0;

  constructor(
    private readonly options: RideShowOptions,
    /** Everybody's place is another object, so that a test may have its own. */
    private readonly quests = QUESTS,
  ) {}

  /** The quest somebody waits at a landing for, to be helped into the boat. */
  waiting(person: string): string | undefined {
    return this.rides.find(({ task, aboard }) => !aboard && task.person === person)?.quest.id;
  }

  /** Whether somebody is not to be talked to where they are seen: they are only still there. */
  isLeaving(person: string): boolean {
    const mover = this.movers.find(({ live }) => live.id === person);
    return mover !== undefined && (!mover.here || mover.next !== undefined);
  }

  /** How things stand with the player's quests. */
  set(records: readonly QuestRecord[], player: Spot): void {
    const before = this.rides;
    this.rides = ridesNow(this.quests, records);
    for (const { quest, task } of before.filter(({ aboard }) => aboard)) {
      const now = this.rides.find((one) => one.quest.id === quest.id);
      if (now && !now.aboard) {
        this.options.say(`${nameOf(task.person)} is waiting at the landing again.`, LASTS);
      }
    }
    for (const mover of this.movers) {
      const { live, home } = mover;
      const now = whereAbouts<Townsperson>(home, this.quests, records);
      mover.next = undefined;
      if (!now) {
        mover.here = false;
        this.options.about(live.id, false);
        continue;
      }
      const moves = live.x !== now.x || live.z !== now.z;
      if (moves && mover.here && this.sees(live, now, player)) mover.next = now;
      else this.put(mover, now);
    }
  }

  private sees(live: Spot, next: Spot, player: Spot): boolean {
    const near = Math.min(LINGERS, Math.hypot(next.x - live.x, next.z - live.z) / 2);
    return Math.hypot(player.x - live.x, player.z - live.z) < near;
  }

  private put(mover: (typeof this.movers)[number], { x, y, z, turn }: Townsperson): void {
    const { live } = mover;
    mover.next = undefined;
    if (live.x !== x || live.z !== z || live.y !== y || live.turn !== turn) {
      // The same object, moved: names, marks and buttons all look at it.
      Object.assign(live, { x, y, z, turn });
      this.options.stand(live.id, (turn * Math.PI) / 180);
    }
    if (!mover.here) {
      mover.here = true;
      this.options.about(live.id, true);
    }
  }

  /** `own` is the player's own boat, if it is out. */
  update(
    delta: number,
    seconds: number,
    player: Spot,
    own: { at: Spot; speed: number; boat: Boat } | undefined,
  ): void {
    for (const mover of this.movers) {
      if (mover.next && !this.sees(mover.live, mover.next, player)) this.put(mover, mover.next);
    }
    const ride = this.rides.find(({ aboard }) => aboard);
    if (!ride || !own) {
      if (!ride) this.said = undefined;
      return;
    }
    const { task, quest } = ride;
    const share = shareOfWay(task, own.at);
    if (this.said?.quest !== quest.id) {
      // Come back to in the middle of the way, what was said before is not said again.
      const lines = task.says.filter(({ at }) => at < share - 0.15).length;
      this.said = { quest: quest.id, lines, told: false };
      this.saidAt = seconds - BETWEEN + 1.5;
      this.fastFor = 0;
    }
    this.fastFor = own.speed > own.boat.speed * FAST.share ? this.fastFor + delta : 0;
    if (seconds - this.saidAt < BETWEEN) return;
    const next = task.says[this.said.lines];
    if (next && (share >= next.at || this.said.lines === 0)) {
      this.said.lines += 1;
      this.tell(task.person, next.line, seconds);
    } else if (task.fast && !this.said.told && this.fastFor > FAST.for) {
      this.said.told = true;
      this.tell(task.person, task.fast, seconds);
    }
  }

  private tell(person: string, line: string, seconds: number): void {
    this.saidAt = seconds;
    this.options.say(`${nameOf(person)}: "${line}"`, LASTS);
  }
}

const nameOf = (id: string): string =>
  TOWNSFOLK.people.find((person) => person.id === id)?.name ?? '';
