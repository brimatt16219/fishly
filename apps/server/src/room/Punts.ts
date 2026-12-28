import type { PuntRules } from '@fishly/content';
import {
  isOpenCloud,
  nearLadder,
  type Pose,
  type PuntDrift,
  type PuntMessage,
  type PuntProblem,
  type PuntRequest,
  puntFits,
  puntId,
  ROOM,
  readPuntRequest,
  sheetFor,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { Carrier } from './Carrier.ts';
import type { Afloat } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 1.2;
/** How much nearer an isle a punt may be than its page lets it, for what rounding leaves. */
const SIDE_SLACK = 0.05;
/** Seconds between two tellings of where they are, while one is under way. */
const TELLS_EVERY = 0.1;
/** Seconds without a word from the pole after which a punt lies still. */
const SILENT = 1;
/** How far from the middle of the isles anybody still hears where the punts are, in metres. */
const HEARD = 160;

export interface PuntsHost {
  /** Seconds, on the room's clock. */
  now(): number;
  /** Sits a player down in one, at a spot of its deck. */
  board(seat: Seat, ownerId: string, on: Pose): void;
  putAshore(seat: Seat, spot: { x: number; z: number }, why: string): void;
  /** What they are in has moved. */
  carried(seat: Seat): void;
  did(seat: Seat, act: 'sheet'): void;
}

/** One of the three. */
interface Punt {
  at: PuntDrift;
  heardAt: number;
  /** When anybody in it last did anything at all. */
  usedAt: number;
  /** Whoever is in it, by their ids, in the order they came. */
  crew: string[];
}

/** One of them as whoever sits in it has it: something that carries them, as the Dawdler does. */
class PuntBack extends Carrier {
  private readonly pose: () => PuntDrift;
  private readonly isGoing: () => boolean;

  constructor(rules: PuntRules, index: number, pose: () => PuntDrift, isGoing: () => boolean) {
    super({
      id: puntId(rules, index),
      name: rules.body.name,
      note: rules.body.description,
      radius: 0,
      area: rules.area,
      body: rules.body,
      girths: [],
      climb: -1,
      ledge: -1,
      hitches: [],
      bell: { x: 0, z: 0, reach: -1 },
      people: [],
    });
    this.pose = pose;
    this.isGoing = isGoing;
  }

  override get at(): Pose {
    const { x, z, facing } = this.pose();
    return { x, z, facing };
  }

  /** What bites under it is the cloud's, wherever a line comes down (`Punts.water`). */
  override waterAt(): undefined {
    return undefined;
  }

  override covers(): boolean {
    return false;
  }

  override get afloat(): Afloat {
    const movedAt = this.isGoing() ? performance.now() : Number.NEGATIVE_INFINITY;
    return { ...super.afloat, movedAt };
  }

  override canClimb(): boolean {
    return false;
  }

  override atBell(): boolean {
    return false;
  }
}

/**
 * The three punts on the sea of clouds, as the room keeps them: who sits in which and has the
 * pole, and where it is. Nobody can be stranded out there. One with nobody in it is back at the
 * jetty at once, its people can have the cloud put them there from anywhere, and it does so by
 * itself with whoever has gone away from the page or lost the connection.
 */
export class Punts {
  readonly backs: readonly PuntBack[];
  private readonly room: Around;
  private readonly rules: PuntRules;
  private readonly host: PuntsHost;
  private readonly punts: Punt[];
  private readonly heldSince = new Map<string, number>();
  private said = '';
  private toldAt = 0;

  constructor(room: Around, rules: PuntRules, host: PuntsHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.punts = rules.moors.map((moor) => ({ at: still(moor), heardAt: 0, usedAt: 0, crew: [] }));
    this.backs = this.punts.map(
      (punt, i) =>
        new PuntBack(
          rules,
          i,
          () => punt.at,
          () => paceOf(punt) > rules.still,
        ),
    );
  }

  // ------------------------------------------------------------ what the room asks

  private indexOf(seat: Seat | undefined): number {
    const id = seat?.aboard?.ownerId;
    return id === undefined ? -1 : this.backs.findIndex((back) => back.id === id);
  }

  isIn(seat: Seat | undefined): boolean {
    return this.indexOf(seat) >= 0;
  }

  /** Where on the sea somebody belongs who is in one: under the isles. */
  outside(seat: Seat): { x: number; z: number } | undefined {
    return this.isIn(seat) ? this.rules.outside : undefined;
  }

  /** What a line out of one comes down in. Null on an isle, and nothing for whoever is in none. */
  water(
    seat: Seat | undefined,
    x: number,
    z: number,
  ): Pick<PuntRules, 'area' | 'habitat'> | null | undefined {
    if (!this.isIn(seat)) return undefined;
    const { area, habitat } = this.rules;
    return isOpenCloud(this.rules, { x, z }) ? { area, habitat } : null;
  }

  greet(seat: Seat): void {
    this.heldSince.delete(seat.id);
    this.tell(seat, this.words());
  }

  left({ id }: Seat): void {
    this.heldSince.delete(id);
    for (const punt of this.punts) punt.crew = punt.crew.filter((one) => one !== id);
    this.settle();
  }

  // ------------------------------------------------------------ what players ask

  receive(seat: Seat, raw: unknown): void {
    const request = readPuntRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: PuntRequest): PuntProblem | undefined {
    this.settle();
    const punt = this.punts[this.indexOf(seat)];
    if (request.type === 'helm') {
      if (punt) this.poled(seat, punt, request);
      return undefined;
    }
    if (seat.host.busy || this.room.isTrading(seat) || this.room.isHeld(seat)) return 'busy';
    if (request.type === 'in') return this.getIn(seat, request.punt);
    if (!punt) return 'away';
    punt.usedAt = this.host.now();
    switch (request.type) {
      case 'out':
        if (!nearLadder(this.rules, punt.at, REACH_SLACK)) return 'away';
        this.toJetty(seat, 'You climb up the ladder.');
        return undefined;
      case 'home':
        this.toJetty(seat, 'The cloud closes round you, and opens again.');
        return undefined;
      case 'sheet': {
        const { sheets } = this.rules;
        const sheet = sheetFor(this.rules, seat.quests.taken);
        if (!sheet) return 'away';
        const away = Math.hypot(sheet.x - punt.at.x, sheet.z - punt.at.z);
        if (away > sheets.reach + REACH_SLACK) return 'away';
        this.host.did(seat, sheets.act);
        return undefined;
      }
    }
  }

  private getIn(seat: Seat, index: number | undefined): PuntProblem | undefined {
    const { board } = this.rules;
    if (seat.aboard || !this.room.stands(seat, board, board.reach + REACH_SLACK)) return 'away';
    if (index === undefined) {
      const free = this.punts.find(({ crew }) => crew.length === 0);
      if (!free) return 'none';
      this.sit(seat, free);
      return undefined;
    }
    const theirs = this.punts[index];
    if (!theirs || theirs.crew.length === 0 || !nearLadder(this.rules, theirs.at, REACH_SLACK))
      return 'away';
    if (theirs.crew.length >= this.rules.body.places) return 'full';
    const others = theirs.crew.flatMap((id) => this.room.seat(id) ?? []);
    if (others.some((one) => this.room.apart(one, seat))) return 'apart';
    this.sit(seat, theirs);
    return undefined;
  }

  private sit(seat: Seat, punt: Punt): void {
    const back = this.backs[this.punts.indexOf(punt)];
    if (!back) return;
    const { helm } = this.rules.body;
    const on = punt.crew.length === 0 ? helm : { x: 0, z: -0.4 };
    punt.crew.push(seat.id);
    punt.usedAt = this.host.now();
    punt.heardAt = this.host.now();
    this.host.board(seat, back.id, { ...on, facing: 0 });
    this.show();
  }

  private toJetty(seat: Seat, why: string, because?: 'idle'): void {
    this.host.putAshore(seat, this.rules.off, why);
    this.tell(seat, { type: 'back', ...(because && { why: because }) });
    this.settle();
    this.show();
  }

  /** Whoever has the pole says where it is. */
  private poled(seat: Seat, punt: Punt, { x, z, vx, vz, facing }: PuntDrift): void {
    if (this.poleOf(punt) !== seat.id) return;
    const now = this.host.now();
    const { speed, still: lies } = this.rules;
    const passed = Math.max(0.05, Math.min(1, now - punt.heardAt));
    const moved = Math.hypot(x - punt.at.x, z - punt.at.z);
    const isFar = moved > speed * 1.4 * passed + 0.8 || Math.hypot(vx, vz) > speed * 1.4;
    // Whoever has a fish on is not pulled away from it.
    const holds = moved > 0.05 && this.aboard(punt).some(({ host }) => host.busy);
    punt.heardAt = now;
    if (isFar || holds || !puntFits(this.rules, { x, z }, SIDE_SLACK)) {
      punt.at = still(punt.at);
      this.tell(seat, { type: 'put', ...punt.at });
      return;
    }
    if (moved > 0.01) punt.usedAt = now;
    punt.at = { x, z, vx, vz, facing: facing % (Math.PI * 2) };
    if (paceOf(punt) > lies * 2)
      for (const one of this.aboard(punt)) one.host.pullIn('The punt is under way.');
  }

  /** The first who came, or the next while that one has no connection. */
  private poleOf(punt: Punt): string | undefined {
    return punt.crew.find((id) => !this.room.seat(id)?.held);
  }

  private aboard(punt: Punt): Seat[] {
    return punt.crew.flatMap((id) => this.room.seat(id) ?? []);
  }

  // ------------------------------------------------------------ as time passes

  tick(): void {
    const now = this.host.now();
    const { idle, held } = this.rules;
    this.settle();
    for (const punt of this.punts) {
      if (now - punt.heardAt > SILENT) punt.at = { ...punt.at, vx: 0, vz: 0 };
      const crew = this.aboard(punt);
      if (crew.some(({ host }) => !host.idle)) punt.usedAt = now;
      for (const seat of crew) {
        if (!seat.held) this.heldSince.delete(seat.id);
        else if (!this.heldSince.has(seat.id)) this.heldSince.set(seat.id, now);
        const isGone = now - (this.heldSince.get(seat.id) ?? now) >= held;
        if (!isGone && now - punt.usedAt < idle) {
          this.host.carried(seat);
          continue;
        }
        this.heldSince.delete(seat.id);
        this.toJetty(seat, 'The cloud has taken you back.', 'idle');
      }
    }
    if (now - this.toldAt < TELLS_EVERY && now >= this.toldAt) return;
    this.toldAt = now;
    this.show();
  }

  /** Whatever took somebody out of one, they are its crew no more; and one without any is back. */
  private settle(): void {
    this.punts.forEach((punt, i) => {
      const id = this.backs[i]?.id;
      punt.crew = punt.crew.filter((one) => this.room.seat(one)?.aboard?.ownerId === id);
      const moor = this.rules.moors[i];
      if (punt.crew.length === 0 && moor) punt.at = still(moor);
    });
  }

  private words(): PuntMessage {
    const punts = this.punts.flatMap(({ at, crew }, index) => {
      if (crew.length === 0) return [];
      const [x = 0, z = 0, vx = 0, vz = 0, facing = 0] = [at.x, at.z, at.vx, at.vz, at.facing].map(
        rounded,
      );
      const pole = this.poleOf({ at, crew, heardAt: 0, usedAt: 0 });
      const first = pole === undefined ? crew : [pole, ...crew.filter((one) => one !== pole)];
      return [[index, x, z, vx, vz, facing, first] as const];
    });
    return { type: 'out', punts };
  }

  /** Whoever is up there hears of them as they go, and of nothing while they lie still. */
  private show(): void {
    const message = this.words();
    const said = JSON.stringify(message);
    if (said === this.said) return;
    this.said = said;
    const { middle } = this.rules;
    for (const seat of this.room.seats()) {
      const { x, z } = seat.placed;
      if (Math.hypot(x - middle.x, z - middle.z) <= HEARD) this.tell(seat, message);
    }
  }

  private tell(seat: Seat, message: PuntMessage): void {
    this.room.send(seat, ROOM.punt, message);
  }

  /** Development: puts a player into one that is free, at a spot round the middle of the isles. */
  put(seat: Seat, [x, z]: readonly [number, number]): void {
    const at = { x: this.rules.middle.x + x, z: this.rules.middle.z + z };
    const own = this.punts[this.indexOf(seat)];
    const punt = own ?? this.punts.find(({ crew }) => crew.length === 0);
    if (!punt || !puntFits(this.rules, at)) return;
    punt.at = still({ ...at, facing: punt.at.facing });
    if (own) this.host.carried(seat);
    else this.sit(seat, punt);
    this.tell(seat, { type: 'put', ...punt.at });
    this.show();
  }
}

const still = ({ x, z, facing }: Pose): PuntDrift => ({ x, z, vx: 0, vz: 0, facing });
const paceOf = ({ at }: Punt): number => Math.hypot(at.vx, at.vz);
const rounded = (value: number): number => Math.round(value * 100) / 100;
