import { type ActId, type AreaId, COPPERWOOD, type CopperRules } from '@fishly/content';
import {
  type CopperClock,
  copperAt,
  copperDay,
  copperHeard,
  copperStrikes,
  copperTreeAt,
  copperWater,
  type MidwayMessage,
  type MidwayProblem,
  ROOM,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;

export interface CopperHost {
  hour(): number;
  /** From 0 up to 1. */
  roll(): number;
  /** Somebody listened at a tree, guessed one rightly, or stood by it as it was struck. */
  did(seat: Seat, act: Extract<ActId, 'listen' | 'guess' | 'struck'>): void;
}

/**
 * The lightning of Copperwood in one room. In which order the trees are struck is told to
 * nobody: a page hears of a tree when it hums, and then no guess is taken any more. Nothing
 * of this is saved.
 */
export class Copper {
  private readonly room: Around;
  private readonly host: CopperHost;
  private readonly rules: CopperRules;
  private today: number[];
  private tomorrow: number[];
  private clock: CopperClock;
  /** What each player has said will be next, and who said the last one rightly. */
  private readonly guesses = new Map<string, number>();
  private readonly called = new Set<string>();
  /** The trees that each has listened at since the last strike, so that one tree counts once. */
  private readonly heard = new Map<string, Set<number>>();
  /** Who has been told how it stands since they came. */
  private readonly told = new Set<string>();

  constructor(room: Around, host: CopperHost, rules: CopperRules = COPPERWOOD) {
    this.room = room;
    this.host = host;
    this.rules = rules;
    this.today = copperDay(rules, host.roll);
    this.tomorrow = copperDay(rules, host.roll, this.today.at(-1));
    this.clock = copperAt(rules, host.hour());
  }

  /** The tree that was struck last, and the one that is next. Only for the room and its tests. */
  get struck(): number {
    return this.today[this.clock.strike] ?? 0;
  }

  get next(): number {
    return this.after(1);
  }

  /** The tree of so many strikes on. */
  private after(ahead: number): number {
    const at = this.clock.strike + ahead;
    return this.today[at] ?? this.tomorrow[at - this.today.length] ?? 0;
  }

  private near(): Seat[] {
    const { x, z, radius } = this.rules;
    return [...this.room.seats()].filter(
      ({ inside, placed }) => !inside && Math.hypot(placed.x - x, placed.z - z) <= radius,
    );
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }

  private tellNow(
    seat: Seat,
    extra: Partial<Extract<MidwayMessage, { type: 'copper' }>> = {},
  ): void {
    const guess = this.guesses.get(seat.id);
    this.tell(seat, {
      type: 'copper',
      struck: this.struck,
      ...(this.clock.hums && { next: this.next }),
      ...(guess !== undefined && { guess }),
      ...(this.called.has(seat.id) && { called: true }),
      ...extra,
    });
  }

  /** Once a second. */
  tick(): void {
    const before = this.clock;
    this.clock = copperAt(this.rules, this.host.hour());
    const all = copperStrikes(this.rules);
    const on = (this.clock.strike - before.strike + all) % all;
    const isMidnight = this.clock.strike < before.strike;
    if (isMidnight) {
      this.today = this.tomorrow;
      this.tomorrow = copperDay(this.rules, this.host.roll, this.today.at(-1));
    }
    const near = this.near();
    // A leap of the clock is a development tool's: whatever was said before it is void.
    if (on === 1) this.strike(near, isMidnight);
    else if (on > 1) {
      this.guesses.clear();
      this.called.clear();
      this.heard.clear();
      this.told.clear();
    }
    const isHumming = this.clock.hums && (!before.hums || on > 0);
    for (const seat of near) {
      if (!this.told.has(seat.id)) this.tellNow(seat);
      else if (isHumming) this.tellNow(seat, { did: 'hums' });
      this.told.add(seat.id);
    }
    for (const id of this.told) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
  }

  private strike(near: readonly Seat[], isMidnight: boolean): void {
    const { struck, rules } = this;
    this.called.clear();
    this.heard.clear();
    for (const seat of near) {
      const guess = this.guesses.get(seat.id);
      this.guesses.delete(seat.id);
      const isRight = guess === struck;
      if (isRight) this.called.add(seat.id);
      this.tellNow(seat, {
        did: 'strikes',
        ...(guess !== undefined && { right: isRight }),
        ...(isMidnight && { midnight: true }),
      });
      this.told.add(seat.id);
      if (isRight) this.host.did(seat, 'guess');
      const by = !seat.aboard && copperTreeAt(rules, seat.placed, rules.stands + SLACK);
      if (by === struck) this.host.did(seat, 'struck');
    }
    // Whoever walked off has nothing coming.
    this.guesses.clear();
  }

  /** Puts an ear to the tree that the player stands by. */
  listen(seat: Seat): MidwayProblem | undefined {
    const tree = copperTreeAt(this.rules, seat.placed, this.rules.reach + SLACK);
    if (tree === undefined) return 'away';
    let ahead = 1;
    while (this.after(ahead) !== tree && ahead < this.today.length) ahead++;
    this.tell(seat, { type: 'copper-heard', tree, how: copperHeard(this.rules, ahead) });
    const heard = this.heard.get(seat.id) ?? new Set();
    this.heard.set(seat.id, heard);
    if (heard.has(tree)) return undefined;
    heard.add(tree);
    this.host.did(seat, 'listen');
    return undefined;
  }

  /** Says that the tree the player stands by is struck next, in place of any other they said. */
  guess(seat: Seat): MidwayProblem | undefined {
    const tree = copperTreeAt(this.rules, seat.placed, this.rules.reach + SLACK);
    if (tree === undefined) return 'away';
    // By the hour, and not by the last tick: a page has seen it hum by then.
    if (copperAt(this.rules, this.host.hour()).hums || this.clock.hums) return 'hums';
    this.guesses.set(seat.id, tree);
    this.tellNow(seat, { did: 'guess' });
    return undefined;
  }

  /** What one of its pools is for whoever casts into it, or for everybody alike. */
  water<W extends { area: AreaId; habitat: string }>(
    seat: Seat | undefined,
    water: W,
    spot: { x: number; z: number },
  ): W {
    return copperWater(this.rules, water, spot, {
      struck: this.struck,
      awake: this.clock.awake,
      called: seat !== undefined && this.called.has(seat.id),
    });
  }

  greet({ id }: Seat): void {
    this.told.delete(id);
  }

  left({ id }: Seat): void {
    for (const all of [this.guesses, this.called, this.heard, this.told]) all.delete(id);
  }

  /** For looking at it: this tree is struck next, in place of whichever it was, which has its turn. */
  force(tree: number): void {
    // The same word may have moved the clock.
    this.tick();
    const last = this.today.length - 1;
    const swap = (day: number[], at: number): void => {
      const was = day[at];
      const k = day.indexOf(tree, at + 1);
      if (was === undefined || was === tree) return;
      day[at] = tree;
      if (k >= 0) day[k] = was;
    };
    if (this.clock.strike < last) swap(this.today, this.clock.strike + 1);
    else swap(this.tomorrow, 0);
  }
}
