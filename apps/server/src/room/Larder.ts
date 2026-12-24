import type { LarderRules } from '@fishly/content';
import {
  type CaveDeeds,
  type CaveMessage,
  type CaveProblem,
  hasAllPieces,
  iceLeft,
  isOnHull,
  mayTurn,
  nextWarm,
  type TurtleNow,
  turnLasts,
  turtleAt,
  turtleWays,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** What the caves keep of each player, for the rules that have a file of their own here. */
export interface CaveBook {
  room: Around;
  of(seat: Seat): CaveDeeds;
  keep(seat: Seat, deeds: CaveDeeds): void;
  tell(seat: Seat, message: CaveMessage): void;
  /** Whether a player is about with their hands full. */
  whyBusy(seat: Seat): CaveProblem | undefined;
}

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;

/** The rod in the ice of the larder: seven warm things from seven places, each held to it for a while. */
export class Larder {
  private readonly book: CaveBook;
  /** What the giant of Emberjaw dreams for a player now, by the word for it. */
  private readonly dreamOf: (seat: Seat) => string | undefined;
  /** Gives a rod, in one write with the record that says so. */
  private readonly win: (seat: Seat, deeds: CaveDeeds, won: { rod: string; xp: number }) => void;
  /** Who holds something to the ice, what, and for how many seconds of one alone. */
  private readonly held = new Map<string, { thing: string; done: number }>();

  constructor(book: CaveBook, dreamOf: Larder['dreamOf'], win: Larder['win']) {
    this.book = book;
    this.dreamOf = dreamOf;
    this.win = win;
  }

  private get rules(): LarderRules {
    return this.book.room.content.caves.larder;
  }

  leave(seat: Seat): void {
    this.held.delete(seat.id);
  }

  private isBy(seat: Seat): boolean {
    const { block } = this.rules;
    return this.book.room.stands(seat, block, block.reach + REACH_SLACK);
  }

  /** Somebody takes a warm thing where it is to be had. It is nothing to them before they have seen the ice. */
  take(seat: Seat, id: string): CaveProblem | undefined {
    const { things, door } = this.rules;
    const thing = things.find((one) => one.id === id);
    if (!thing || !this.book.room.stands(seat, thing, thing.reach + REACH_SLACK)) return 'away';
    if (thing.dream !== undefined && this.dreamOf(seat) !== thing.dream) return 'away';
    const deeds = this.book.of(seat);
    if (!deeds.opened.includes(door)) return 'unasked';
    if (deeds.warm.includes(id)) return 'free';
    this.book.keep(seat, { ...deeds, warm: [...deeds.warm, id] });
    this.book.tell(seat, { type: 'took', thing: id });
    return undefined;
  }

  /** Somebody holds the next thing to the ice, or takes it away: then it has to begin again. */
  thaw(seat: Seat, on: boolean): CaveProblem | undefined {
    if (!on) {
      this.drop(seat);
      return undefined;
    }
    if (!this.isBy(seat)) return 'away';
    const { caves } = this.book.room.content;
    const deeds = this.book.of(seat);
    if (iceLeft(caves, deeds) <= 0) return 'free';
    const thing = nextWarm(caves, deeds)?.id;
    if (thing === undefined) return 'nothing';
    if (!this.held.has(seat.id)) this.held.set(seat.id, { thing, done: 0 });
    this.show(seat);
    return undefined;
  }

  /** Somebody takes the rod that has come free. */
  takeRod(seat: Seat): CaveProblem | undefined {
    if (!this.isBy(seat)) return 'away';
    const deeds = this.book.of(seat);
    if (deeds.rod) return 'free';
    if (iceLeft(this.book.room.content.caves, deeds) > 0) return 'ice';
    const { rod, xp } = this.rules;
    this.win(seat, { ...deeds, rod: true }, { rod, xp });
    this.book.tell(seat, { type: 'rod', rod, xp });
    return undefined;
  }

  /** How many players stand by the block, whatever they do there: two keep each other warm. */
  private get company(): number {
    return [...this.book.room.seats()].filter((seat) => this.isBy(seat)).length;
  }

  /** Once a second. */
  tick(): void {
    if (this.held.size === 0) return;
    const { caves } = this.book.room.content;
    const pace = this.company > 1 ? 2 : 1;
    for (const [id, now] of this.held) {
      const seat = this.book.room.seat(id);
      if (!seat || !this.isBy(seat) || this.book.whyBusy(seat)) {
        this.held.delete(id);
        if (seat) this.show(seat);
        continue;
      }
      now.done += pace;
      if (now.done >= this.rules.seconds) {
        const deeds = this.book.of(seat);
        const next = { ...deeds, thawed: [...deeds.thawed, now.thing] };
        this.book.keep(seat, next);
        // The next one goes to the ice by itself.
        const thing = nextWarm(caves, next)?.id;
        if (thing === undefined) this.held.delete(id);
        else this.held.set(id, { thing, done: 0 });
      }
      this.show(seat);
    }
  }

  private drop(seat: Seat): void {
    if (this.held.delete(seat.id)) this.show(seat);
  }

  private show(seat: Seat): void {
    const now = this.held.get(seat.id);
    this.book.tell(seat, {
      type: 'thaw',
      thing: now?.thing ?? '',
      done: now?.done ?? 0,
      of: this.rules.seconds,
      hands: now ? Math.max(1, this.company) : 0,
    });
  }
}

/** Seconds that neither set of her walls is held against anybody, either side of the moment she changes. */
const SLACK = 1.5;

/**
 * Turnturtle, as the room keeps her: one boat for the whole sea. How she lies
 * follows from when her oars were last pulled through.
 */
export class Turtle {
  private readonly book: CaveBook;
  private readonly now: () => number;
  private readonly putDown: (seat: Seat) => void;
  /** Who pulls, and how far they are, in seconds of one pair of hands. */
  private readonly hands = new Set<string>();
  private pulled = 0;
  /** When she was pulled over, in seconds on the room's clock, and by whom. */
  private turnedAt: number | undefined;
  private by = '';
  private wasUp = false;
  /** When she last changed under people's feet. */
  private changedAt: number | undefined;

  /** `putDown` stands somebody who was on her where they may stand in her. */
  constructor(book: CaveBook, now: () => number, putDown: (seat: Seat) => void) {
    this.book = book;
    this.now = now;
    this.putDown = putDown;
  }

  private get rules() {
    return this.book.room.content.caves.turtle;
  }

  private get since(): number | undefined {
    return this.turnedAt === undefined ? undefined : this.now() - this.turnedAt;
  }

  get at(): TurtleNow {
    return turtleAt(this.rules, this.since);
  }

  /** Which of her walls stand, for the walk map: the room holds neither close to the moment she changes. */
  get ways(): 'lies' | 'up' | 'either' {
    return turtleWays(this.rules, this.since, SLACK);
  }

  /** Whether a water is there now: her well is not, while she lies. */
  isThere(habitat: string): boolean {
    return habitat !== this.rules.habitat || this.at.isUp;
  }

  leave(seat: Seat): void {
    this.hands.delete(seat.id);
  }

  /** Tells a page how she lies, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const { since } = this;
    if (since === undefined || since >= turnLasts(this.rules)) return;
    this.book.tell(seat, { type: 'turned', ago: Math.round(since * 100) / 100, by: this.by });
  }

  private isAtOar(seat: Seat): boolean {
    const { oars, reach } = this.rules;
    return oars.some((oar) => this.book.room.stands(seat, oar, reach + REACH_SLACK));
  }

  /** Somebody sets the five pieces in. For them she is whole from then on. */
  mend(seat: Seat): CaveProblem | undefined {
    if (!this.isAtOar(seat)) return 'away';
    const deeds = this.book.of(seat);
    if (deeds.mended) return 'free';
    if (!hasAllPieces(this.book.room.content.caves, deeds)) return 'pieces';
    this.book.keep(seat, { ...deeds, mended: true });
    this.book.tell(seat, { type: 'mended' });
    return undefined;
  }

  pull(seat: Seat, on: boolean): CaveProblem | undefined {
    if (!on) {
      if (this.hands.delete(seat.id)) this.show(seat);
      return undefined;
    }
    if (!this.isAtOar(seat)) return 'away';
    if (this.at.phase !== 'lies') return 'up';
    this.hands.add(seat.id);
    this.showAll();
    return undefined;
  }

  /** The first of those who pull who may turn her over today. */
  private get able(): Seat | undefined {
    const day = this.book.room.content.world.dayLengthSeconds * 1000;
    for (const id of this.hands) {
      const seat = this.book.room.seat(id);
      if (seat && mayTurn(this.book.of(seat), Date.now(), day)) return seat;
    }
    return undefined;
  }

  /** Once a second. */
  tick(): void {
    this.heave();
    const { isUp } = this.at;
    if (isUp !== this.wasUp) {
      this.wasUp = isUp;
      this.changedAt = this.now();
    }
    // By now every page has stood its player where they may stand; whoever did not is put there.
    if (this.changedAt === undefined || this.now() - this.changedAt < SLACK - 0.5) return;
    this.changedAt = undefined;
    if (!isUp) return;
    for (const seat of this.book.room.seats()) {
      const { x, z } = seat.placed;
      if (!seat.aboard && !seat.inside && isOnHull(this.rules, x, z)) this.putDown(seat);
    }
  }

  private heave(): void {
    if (this.hands.size === 0) {
      this.pulled = 0;
      return;
    }
    for (const id of this.hands) {
      const seat = this.book.room.seat(id);
      if (seat && this.isAtOar(seat) && !this.book.whyBusy(seat)) continue;
      this.hands.delete(id);
      if (seat) this.show(seat);
    }
    const { able } = this;
    // Without somebody who has set her right she only creaks.
    this.pulled = able ? this.pulled + this.hands.size : 0;
    if (!able || this.pulled < this.rules.seconds) {
      this.showAll();
      return;
    }
    this.book.keep(able, { ...this.book.of(able), turnedAt: Date.now() });
    const crew = [...this.hands];
    this.hands.clear();
    this.pulled = 0;
    for (const id of crew) {
      const seat = this.book.room.seat(id);
      if (seat) this.show(seat);
    }
    this.turn(this.book.room.player(able.id)?.name ?? '');
  }

  /** Over she goes, for everybody. */
  private turn(by: string): void {
    this.turnedAt = this.now();
    this.by = by;
    for (const seat of this.book.room.seats()) this.greet(seat);
  }

  /** Development tools: has her go over now, go back now, or lie as she was. */
  force(what: unknown): void {
    if (what === 'up') this.turn('Somebody');
    else if (what === 'back' && this.turnedAt !== undefined) {
      const { stirs, rolls, up } = this.rules;
      this.turnedAt = this.now() - (stirs + rolls + up - 6);
      for (const seat of this.book.room.seats()) this.greet(seat);
    } else if (what === 'lies') {
      this.turnedAt = undefined;
      for (const seat of this.book.room.seats()) this.book.tell(seat, { type: 'unturned' });
    }
  }

  private showAll(): void {
    for (const id of this.hands) {
      const seat = this.book.room.seat(id);
      if (seat) this.show(seat);
    }
  }

  private show(seat: Seat): void {
    this.book.tell(seat, {
      type: 'oars',
      done: Math.min(this.rules.seconds, this.pulled),
      of: this.rules.seconds,
      hands: this.hands.has(seat.id) ? this.hands.size : 0,
      able: this.able !== undefined,
    });
  }
}
