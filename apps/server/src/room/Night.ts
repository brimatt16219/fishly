import { type Hunt, type HuntPay, INSIDE_ROOMS, NIGHT, NIGHT_DREAMS } from '@fishly/content';
import { type HuntSecret, NIGHT_SECRETS } from '@fishly/content/secret';
import {
  type HuntPart,
  type NightMessage,
  type NightPhase,
  type NightProblem,
  nightOrder,
  nightProblem,
  ROOM,
  readNightRequest,
  watchName,
  watchPay,
} from '@fishly/shared';
import type { HuntMet } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** One great fish that is dreamt: who runs it is told how, and says how it went. */
export interface Dream {
  hunt: Hunt;
  secret: HuntSecret;
  /** How many dream it. */
  players: number;
  over: (won: boolean, partOf: (seat: Seat) => HuntPart, now: number) => void;
}

/** What the night asks of the room it is in. */
export interface NightHost {
  /** Has one come up (`Hunts.dream`), and gives what ends it early. */
  dream(dream: Dream, now: number): () => void;
  /** Stands somebody somewhere, with their line in, and tells their page. */
  put(seat: Seat, at: { x: number; z: number; facing: number }): void;
  /** Coins and XP, in one write with the record that says they were paid. Gives what they came to. */
  pay(seat: Seat, met: HuntMet, pay: HuntPay): HuntPay;
  level(seat: Seat): number;
  week(): number;
}

/** Everybody who lay down together. */
interface Party {
  /** Which of the rooms they are in. */
  room: number;
  /** Flames, by seat. */
  sleepers: Map<string, number>;
  phase: NightPhase;
  /** When that is over, if the clock says so. */
  until: number;
  watch: number;
  fish: number;
  /** The order of the week in which they lay down: midnight on Sunday changes nothing for them. */
  week: number;
  order: number[][];
  /** Ends the great fish that is there now. */
  wake: (() => void) | undefined;
}

const REACH_SLACK = 0.6;
/** Where they stand up in the dream, on the bank, one after another. */
const ANGLES = [0.35, -0.35, 0.7, -0.7];
const BANK = 14.6;

/**
 * The Unquiet Night: who sleeps on the pillow, which great fish they dream of, their
 * flames, and what a watch brings each. The great fish themselves are run by `Hunts`,
 * as those out in the world are.
 */
export class Night {
  private readonly room: Around;
  private readonly host: NightHost;
  private readonly parties: Party[] = [];

  constructor(room: Around, host: NightHost) {
    this.room = room;
    this.host = host;
  }

  private tell(seat: Seat, message: NightMessage): void {
    this.room.send(seat, ROOM.night, message);
  }

  /** The party somebody sleeps with. */
  private of(seat: Seat): Party | undefined {
    return this.parties.find(({ sleepers }) => sleepers.has(seat.id));
  }

  /** Whether a spot is in one of the rooms of the night: ordinary fish have no business there. */
  static isIn(x: number, z: number): boolean {
    return roomAt(x, z) >= 0;
  }

  // -------------------------------------------------------------- lying down

  receive(seat: Seat, raw: unknown, now: number): void {
    if (!readNightRequest(raw)) return;
    const { pillow } = NIGHT;
    let problem: NightProblem | undefined;
    if (this.room.isOff('hunts')) problem = 'off';
    else if (!this.room.stands(seat, pillow, pillow.reach + REACH_SLACK)) problem = 'away';
    else if (this.room.isTrading(seat)) problem = 'trading';
    else problem = nightProblem(NIGHT, this.host.level(seat), seat);
    if (problem) {
      this.tell(seat, { type: 'refused', problem });
      return;
    }
    const party = this.gathering() ?? this.begin(now);
    if (!party) {
      this.tell(seat, { type: 'refused', problem: 'full' });
      return;
    }
    this.join(party, seat, now);
  }

  private gathering(): Party | undefined {
    return this.parties.find(
      ({ phase, sleepers }) => phase === 'gathers' && sleepers.size < NIGHT.party,
    );
  }

  private begin(now: number): Party | undefined {
    const room = NIGHT.rooms.findIndex((_, i) => this.parties.every((one) => one.room !== i));
    if (room < 0) return undefined;
    const week = this.host.week();
    const party: Party = {
      room,
      sleepers: new Map(),
      phase: 'gathers',
      until: now + NIGHT.gathers,
      watch: 0,
      fish: 0,
      week,
      order: nightOrder(NIGHT, NIGHT_DREAMS[room]?.length ?? 0, week),
      wake: undefined,
    };
    this.parties.push(party);
    return party;
  }

  private join(party: Party, seat: Seat, now: number): void {
    const { x, z } = middleOf(party.room);
    const angle = ANGLES[party.sleepers.size % ANGLES.length] ?? 0;
    party.sleepers.set(seat.id, NIGHT.flames);
    this.host.put(seat, {
      x: x + Math.sin(angle) * BANK,
      z: z + Math.cos(angle) * BANK,
      facing: Math.atan2(-Math.sin(angle), -Math.cos(angle)),
    });
    this.show(party, now);
  }

  // -------------------------------------------------------------- getting up

  /** Their page has come back, and has forgotten how the night stands. */
  returned(seat: Seat, now: number): void {
    const party = this.of(seat);
    if (party) this.show(party, now);
  }

  left(seat: Seat, now: number): void {
    const party = this.of(seat);
    if (party) this.remove(party, seat.id, now);
  }

  private remove(party: Party, id: string, now: number): void {
    party.sleepers.delete(id);
    if (party.sleepers.size > 0) {
      this.show(party, now);
      return;
    }
    this.parties.splice(this.parties.indexOf(party), 1);
    party.wake?.();
  }

  private getUp(party: Party, seat: Seat, why: 'flames' | 'over', now: number): void {
    this.remove(party, seat.id, now);
    this.host.put(seat, NIGHT.pillow.wakes);
    this.tell(seat, { type: 'woke', why });
  }

  // -------------------------------------------------------------- time

  /** Lets time pass. Call many times a second. */
  tick(now: number): void {
    for (const seat of this.room.seats()) {
      const { x, z } = seat.placed;
      const party = this.of(seat);
      const at = roomAt(x, z);
      if (party && at !== party.room) {
        // Out by the window.
        this.remove(party, seat.id, now);
        this.tell(seat, { type: 'woke', why: 'left' });
      } else if (!party && at >= 0) {
        // Back after so long that the others slept on, or from a visit whose night is over.
        this.host.put(seat, NIGHT.pillow.wakes);
        this.tell(seat, { type: 'woke', why: 'over' });
      }
    }
    for (const party of [...this.parties]) if (now >= party.until) this.next(party, now);
  }

  private next(party: Party, now: number): void {
    switch (party.phase) {
      case 'gathers':
        // A watch somebody has slept through this week they need not begin again, unless another has not.
        party.watch = Math.min(...this.seatsOf(party).map((seat) => this.slept(seat, party.week)));
        if (party.watch >= NIGHT.watches.length || !Number.isFinite(party.watch)) party.watch = 0;
        this.enter(party, 'between', NIGHT.between, now);
        break;
      case 'between':
        this.comeUp(party, now);
        break;
      case 'rests':
        party.watch++;
        party.fish = 0;
        this.enter(party, 'between', NIGHT.between, now);
        break;
      case 'ends':
        for (const seat of this.seatsOf(party)) this.getUp(party, seat, 'over', now);
        break;
      default:
        break;
    }
  }

  private enter(party: Party, phase: NightPhase, seconds: number, now: number): void {
    party.phase = phase;
    party.until = now + seconds;
    this.show(party, now);
  }

  private comeUp(party: Party, now: number): void {
    const hunt = NIGHT_DREAMS[party.room]?.[party.order[party.watch]?.[party.fish] ?? -1];
    const secret = hunt && NIGHT_SECRETS[hunt.id];
    if (!hunt || !secret) throw new Error(`Nothing is dreamt in watch ${party.watch}`);
    party.wake = this.host.dream(
      {
        hunt,
        secret,
        players: party.sleepers.size,
        over: (won, partOf, at) => this.over(party, won, partOf, at),
      },
      now,
    );
    this.enter(party, 'fights', Number.POSITIVE_INFINITY, now);
  }

  /**
   * One of them is over. If it got away that costs each a flame, and it comes again. If it
   * was landed, only whoever did nothing at all for it loses one.
   */
  private over(party: Party, won: boolean, partOf: (seat: Seat) => HuntPart, now: number): void {
    party.wake = undefined;
    if (!this.parties.includes(party)) return;
    if (won) party.fish++;
    const out: Seat[] = [];
    for (const seat of this.seatsOf(party)) {
      const slept = won && partOf(seat) === 'none';
      const lost = !won || slept;
      const flames = (party.sleepers.get(seat.id) ?? 0) - (lost ? 1 : 0);
      party.sleepers.set(seat.id, flames);
      this.tell(seat, { type: 'fish', won, lost, slept });
      if (flames <= 0) out.push(seat);
    }
    for (const seat of out) this.getUp(party, seat, 'flames', now);
    if (party.sleepers.size === 0) return;
    if (party.fish < NIGHT.watch) {
      this.enter(party, 'between', NIGHT.between, now);
      return;
    }
    for (const seat of this.seatsOf(party)) {
      this.pay(party, seat);
      const flames = party.sleepers.get(seat.id) ?? 0;
      party.sleepers.set(seat.id, Math.min(NIGHT.flames, flames + 1));
    }
    const isLast = party.watch + 1 >= NIGHT.watches.length;
    this.enter(party, isLast ? 'ends' : 'rests', isLast ? NIGHT.ends : NIGHT.rests, now);
  }

  private seatsOf({ sleepers }: Party): Seat[] {
    return [...sleepers.keys()].flatMap((id) => this.room.seat(id) ?? []);
  }

  // -------------------------------------------------------------- what it brings

  /** How many watches of a week somebody has slept through already, one after another. */
  private slept(seat: Seat, week: number): number {
    const first = NIGHT.watches.findIndex((id) => !this.isPaid(seat, id, week));
    return first < 0 ? NIGHT.watches.length : first;
  }

  private isPaid(seat: Seat, id: string, week: number): boolean {
    return seat.hunts.some(({ hunt, lastVisit }) => hunt === id && lastVisit === watchName(week));
  }

  private pay(party: Party, seat: Seat): void {
    const { watch, week } = party;
    const id = NIGHT.watches[watch];
    if (id === undefined) return;
    let paid: HuntPay = { coins: 0, xp: 0 };
    if (!this.isPaid(seat, id, week)) {
      const company = party.sleepers.size;
      const met = { hunt: id, visit: watchName(week), landed: true, company };
      paid = this.host.pay(seat, met, watchPay(NIGHT, this.host.level(seat)));
    }
    this.tell(seat, { type: 'watch', watch, coins: paid.coins, xp: paid.xp });
  }

  private show(party: Party, now: number): void {
    const { phase, watch, fish, until } = party;
    const sleepers = [...party.sleepers].map(([id, flames]) => ({ id, flames }));
    const left = Number.isFinite(until) ? Math.max(0, Math.round(until - now)) : 0;
    for (const seat of this.seatsOf(party)) {
      this.tell(seat, { type: 'state', phase, left, watch, fish, sleepers });
    }
  }
}

const ROOMS = NIGHT.rooms.map((id) => {
  const place = INSIDE_ROOMS.find(({ room }) => room.id === id);
  if (!place) throw new Error(`No room ${id}`);
  return place.sea;
});
const middleOf = (room: number): { x: number; z: number } => ROOMS[room] ?? { x: 0, z: 0 };
const roomAt = (px: number, pz: number): number =>
  ROOMS.findIndex(({ x, z, radius }) => Math.hypot(px - x, pz - z) < radius);
