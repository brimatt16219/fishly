import type { AreaId, Note, UndertowRules } from '@fishly/content';
import {
  chainAfter,
  isLevel,
  type MidwayMessage,
  type MidwayProblem,
  type Rehearsed,
  ROOM,
  shipAt,
  shipHauled,
  strikePipe,
  swung,
  undertowWait,
  undertowWater,
  type Voice,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;

export interface UndertowHost {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** From 0 to 1. */
  roll(): number;
  /** The tune on the wall of the Rehearsal. */
  wall: readonly Note[];
  /** The room that somebody on foot is in. */
  roomOf(seat: Seat): string | undefined;
  /** Whether they have what it takes to breathe at this depth. */
  hasSuit(seat: Seat, grade: number): boolean;
  /** Moves somebody at once, with their line in. */
  setDown(seat: Seat, to: { x: number; z: number }, words: string): void;
  did(seat: Seat, act: 'plug' | 'tune' | 'dress'): void;
}

interface Singing {
  voice: Voice;
  until: number;
}

/**
 * The Plughole, the Rehearsal and the Upright Fleet, as the room keeps them
 * (`packages/shared/src/undertow.ts`). The chain and the ships are everybody's, and a tune is
 * one player's own. Nothing of it is saved: when the room closes, the plug is in and the ships
 * hang as they were found, and whoever comes back into the bed is set down on the landing.
 */
export class Undertow {
  private readonly room: Around;
  private readonly rules: UndertowRules;
  private readonly host: UndertowHost;

  private up = 0;
  private outUntil: number | undefined;
  private isWarned = false;

  private readonly tunes = new Map<string, Rehearsed & { at: number }>();
  private readonly voices = new Map<string, Singing>();

  private decks: number[];
  private dressedUntil: number | undefined;
  /** Lines that lie at a ship, by whose they are. */
  private readonly lines = new Map<string, number>();
  /** When each ship was hauled last. */
  private readonly hauledAt = new Map<number, number>();

  constructor(room: Around, rules: UndertowRules, host: UndertowHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.decks = rules.fleet.ships.map(({ deck }) => deck);
  }

  greet(seat: Seat): void {
    this.tell(seat, this.chain());
    this.tell(seat, this.ships());
    const sings = this.voices.get(seat.id);
    if (sings) this.tell(seat, this.voice(sings));
  }

  left({ id }: Seat): void {
    this.tunes.delete(id);
    this.voices.delete(id);
    this.lines.delete(id);
  }

  /** Once a second. */
  tick(): void {
    this.keepPlug();
    this.keepVoices();
    if (this.dressedUntil !== undefined && this.host.now() >= this.dressedUntil) {
      this.dressedUntil = undefined;
      this.decks = swung(this.rules.fleet, this.decks);
      this.tellAll({ ...this.ships(), over: true });
    }
  }

  // ------------------------------------------------------------ what a water is

  /** What a water of theirs is now, for whoever casts there. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    spot: { x: number; z: number },
    seat?: Seat,
  ): W {
    const sings = seat && this.voices.get(seat.id);
    return undertowWater(this.rules, water, spot, {
      ...(sings && { voice: sings.voice }),
      decks: this.decks,
      isDressed: this.dressedUntil !== undefined,
    });
  }

  wait(habitat: string): number | undefined {
    return undertowWait(this.rules, habitat, this.isOut);
  }

  /** A line lies here now, and one that is in again. */
  thrown(id: string, x: number, z: number): void {
    const ship = shipAt(this.rules.fleet, { x, z });
    if (ship !== undefined) this.lines.set(id, ship);
  }

  done(id: string): void {
    this.lines.delete(id);
  }

  // ------------------------------------------------------------ the plug

  /** Whether the bed is dry. */
  get isOut(): boolean {
    return this.outUntil !== undefined;
  }

  private chain(): Extract<MidwayMessage, { type: 'chain' }> {
    const { outUntil } = this;
    return {
      type: 'chain',
      up: this.up,
      ...(outUntil !== undefined && { stays: Math.max(0, outUntil - this.host.now()) }),
    };
  }

  /** A fish is landed out of the wall: so much less for the chain to hold. */
  landed(habitat: string): void {
    const up = chainAfter(this.rules.plug, { up: this.up, isOut: this.isOut }, habitat);
    if (up === this.up) return;
    this.up = up;
    this.tellAll(this.chain());
  }

  pull(seat: Seat): MidwayProblem | undefined {
    const { plug } = this.rules;
    if (!this.stands(seat, plug.chain)) return 'away';
    if (this.isOut) return 'pulled';
    if (this.up < plug.links) return 'short';
    this.up = 0;
    this.outUntil = this.host.now() + plug.lasts;
    this.isWarned = false;
    this.tellAll({ ...this.chain(), by: seat.id });
    this.host.did(seat, 'plug');
    return undefined;
  }

  /** On down the drain, for whoever can breathe where it comes out. */
  down(seat: Seat): MidwayProblem | undefined {
    const { plug } = this.rules;
    if (!this.stands(seat, plug.drain)) return 'away';
    if (seat.host.busy) return 'busy';
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.host.hasSuit(seat, 1)) return 'suit';
    this.host.setDown(seat, plug.drops, plug.words.through);
    this.tell(seat, { type: 'washed', to: 'fleet' });
    return undefined;
  }

  private keepPlug(): void {
    const { plug } = this.rules;
    if (this.outUntil !== undefined) {
      const left = this.outUntil - this.host.now();
      if (left > plug.warns) return;
      if (!this.isWarned) {
        this.isWarned = true;
        this.tellAll({ ...this.chain(), warns: true });
      }
      if (left > 0) return;
      this.outUntil = undefined;
      this.tellAll({ ...this.chain(), over: true });
    }
    // The water is back. Whoever has a fish on lands it first: it is only up to their knees.
    let i = 0;
    for (const seat of this.room.seats()) {
      if (seat.host.busy || this.host.roomOf(seat) !== plug.bed) continue;
      const to = plug.lifts[i++ % plug.lifts.length];
      if (!to) continue;
      this.host.setDown(seat, to, plug.words.back);
      this.tell(seat, { type: 'washed', to: 'landing' });
    }
  }

  // ------------------------------------------------------------ the tune

  private voice({ voice, until }: Singing): MidwayMessage {
    return { type: 'voice', voice, lasts: Math.max(0, until - this.host.now()) };
  }

  strike(seat: Seat, note: Note): MidwayProblem | undefined {
    const { tune } = this.rules;
    const pipe = tune.pipes.find((one) => one.note === note);
    if (!pipe || !this.stands(seat, pipe)) return 'away';
    const now = this.host.now();
    const before = this.tunes.get(seat.id);
    const rolls = Array.from({ length: tune.more }, () => this.host.roll());
    const { heard, now: next, voice } = strikePipe(before, note, this.host.wall, rolls);
    if (next) this.tunes.set(seat.id, { ...next, at: now });
    else this.tunes.delete(seat.id);
    for (const other of this.room.seats()) {
      if (other !== seat && this.host.roomOf(other) === tune.room) {
        this.tell(other, { type: 'struck', note });
      }
    }
    if (heard === 'asks' || heard === 'wrong') {
      this.tell(seat, { type: 'tune', notes: [...(next?.asks ?? [])], heard });
    } else if (heard === 'right') {
      this.tell(seat, { type: 'tune', notes: [], heard });
    }
    if (!voice) return undefined;
    const sings = { voice, until: now + tune.lasts };
    this.voices.set(seat.id, sings);
    this.tell(seat, this.voice(sings));
    this.host.did(seat, 'tune');
    return undefined;
  }

  private keepVoices(): void {
    const { tune } = this.rules;
    const now = this.host.now();
    for (const seat of this.room.seats()) {
      const asked = this.tunes.get(seat.id);
      const sings = this.voices.get(seat.id);
      if (!asked && !sings) continue;
      const isThere = this.host.roomOf(seat) === tune.room;
      if (asked && (!isThere || now - asked.at > tune.forgets)) {
        this.tunes.delete(seat.id);
        this.tell(seat, { type: 'tune', notes: [], heard: 'forgotten' });
      }
      if (sings && (!isThere || now >= sings.until)) {
        this.voices.delete(seat.id);
        this.tell(seat, { type: 'voice' });
      }
    }
  }

  // ------------------------------------------------------------ the fleet

  private ships(): Extract<MidwayMessage, { type: 'fleet' }> {
    const { dressedUntil } = this;
    return {
      type: 'fleet',
      decks: [...this.decks],
      ...(dressedUntil !== undefined && { stays: Math.max(0, dressedUntil - this.host.now()) }),
    };
  }

  haul(seat: Seat): MidwayProblem | undefined {
    const { fleet } = this.rules;
    const ship = fleet.ships.findIndex(({ capstan }) => this.stands(seat, capstan));
    if (ship < 0) return 'away';
    if (this.dressedUntil !== undefined) return 'dressed';
    const at = [...this.lines].filter(([, one]) => one === ship).map(([id]) => this.room.seat(id));
    if (at.some((one) => one?.host.busy)) return 'landing';
    // Or whoever fishes there would have their line pulled in again and again.
    const since = this.host.now() - (this.hauledAt.get(ship) ?? Number.NEGATIVE_INFINITY);
    if (since < fleet.rests && at.some((one) => one && one !== seat)) return 'landing';
    this.hauledAt.set(ship, this.host.now());
    for (const one of at) one?.host.pullIn('The ship is on the move.');
    this.decks = shipHauled(fleet, this.decks, ship);
    const isDressed = isLevel(this.decks);
    if (isDressed) this.dressedUntil = this.host.now() + fleet.lasts;
    this.tellAll({ ...this.ships(), hauled: ship, by: seat.id });
    if (isDressed) {
      // Whoever is down there has hauled, or waited while others did: it counts for all of them.
      for (const one of this.room.seats()) {
        if (one === seat || this.host.roomOf(one) === fleet.room) this.host.did(one, 'dress');
      }
    }
    return undefined;
  }

  // ------------------------------------------------------------ for development

  force(
    what: { links?: number; out?: number; voice?: Voice; decks?: number[] },
    seat?: Seat,
  ): void {
    if (what.links !== undefined) {
      this.up = Math.min(this.rules.plug.links, Math.max(0, what.links));
      this.tellAll(this.chain());
    }
    if (what.out !== undefined) {
      this.outUntil = this.host.now() + what.out;
      this.isWarned = false;
      this.tellAll(this.chain());
    }
    if (what.voice && seat) {
      const sings = { voice: what.voice, until: this.host.now() + this.rules.tune.lasts };
      this.voices.set(seat.id, sings);
      this.tell(seat, this.voice(sings));
    }
    if (what.decks?.length === this.decks.length) {
      this.decks = what.decks.map((deck) => Math.abs(deck) % this.rules.fleet.decks.length);
      this.dressedUntil = isLevel(this.decks)
        ? this.host.now() + this.rules.fleet.lasts
        : undefined;
      this.tellAll(this.ships());
    }
  }

  private stands(
    { placed }: Seat,
    { x, z, reach }: { x: number; z: number; reach: number },
  ): boolean {
    return Math.hypot(placed.x - x, placed.z - z) <= reach + SLACK;
  }

  private tellAll(message: MidwayMessage): void {
    for (const seat of this.room.seats()) this.tell(seat, message);
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
