import { type Boat, PLAYTEST, type PoolStrength, type TowWay } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  createRandom,
  DRIFT,
  goesDown,
  oneTurn,
  type PlaytestMessage,
  type Pose,
  readPlaytestRequest,
  type Sailing,
  swirled,
  TowBot,
  type TowChoice,
  type TowEvent,
  TowFight,
  TowPage,
  type TowStretch,
  Whirlpool,
} from '@fishly/shared';
import type { Drawn, Fleet } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';

/**
 * The room's side of two rough tests of milestone 5: three boats on one great
 * thing, and a whirlpool. A development server makes one of these and a
 * public one never does. The rules are in `packages/shared/src/playtest`,
 * where the real things can grow out of them; this only lends boats, passes
 * on what is said and puts everybody back afterwards.
 */
export interface PlaytestHost {
  readonly content: Content;
  readonly fleet: Fleet;
  seat(id: string): Seat | undefined;
  tell(id: string, message: PlaytestMessage): void;
  /** Puts a boat out, whose boat it is, and shows it. */
  float(ownerId: string, boat: Boat, at: Pose): void;
  /** Takes it off the water, once nobody is aboard. */
  sink(ownerId: string): void;
  /** Shows where a boat has got to, and those aboard with it. */
  show(ownerId: string): void;
  /** Tells a boat's owner that it lies where the room has it. */
  put(ownerId: string): void;
  board(seat: Seat, ownerId: string, on: Pose): void;
  ashore(seat: Seat, spot: { x: number; z: number }): void;
  seed(): number;
}

/** Somebody who takes part. */
interface Player {
  id: string;
  /** Whose boat they are on: their own, or one that steers itself. */
  boat: string;
  /** Where they stood before it. */
  from: { x: number; z: number };
  heardAt: number;
  /** Seconds that what their page says is old, as it gets here. */
  age: number;
}

interface TowRun {
  kind: 'tow';
  fight: TowFight;
  way: TowWay;
  bots: { id: string; bot: TowBot; throwsAt: number }[];
  /** When it is over and everybody goes back, once it has ended. */
  until: number | undefined;
}

interface PoolRun {
  kind: 'pool';
  water: Whirlpool;
  strength: PoolStrength;
  suits: Set<string>;
  bots: { id: string; boat: Boat; sailing: Sailing }[];
  /** Where each boat began, and where it is put when it is out again. */
  starts: Map<string, { boat: Boat; at: Pose }>;
  down: Map<string, { at: number; from: Pose }>;
}

/** Times a second that it is called. */
export const PLAYTEST_TICK_MS = 50;
const TOLD_EVERY = 0.2;
const SHOWN_EVERY = 0.1;
/** Seconds between the end of a tow and everybody's way back. */
const LINGERS = 9;
/** A page is silent after so long, and its boat lets go. */
const SILENT = 2;
/** A boat that steers itself waits for a player's line, but not for ever. */
const WAITS = 20;
/** How much faster than itself a boat may be towed. */
export const TOWED_FASTER = 13;
const MOST_BOATS = 3;
/** How far to the side of the first boat each one lies at the start. */
const BESIDE = [0, -13, 13];

export class Playtest {
  private readonly host: PlaytestHost;
  private readonly players = new Map<string, Player>();
  private run: TowRun | PoolRun | undefined;
  private told = 0;
  private shown = 0;
  private last = 0;

  constructor(host: PlaytestHost) {
    this.host = host;
  }

  private readonly rules = PLAYTEST;

  /** Whether somebody takes part in one of these. */
  has(id: string): boolean {
    return this.players.has(id);
  }

  // ------------------------------------------------------------ starting and ending

  /** What the developer asked for with the clock. */
  choose(seat: Seat, choice: TowChoice, now: number): void {
    const { tow, whirlpool } = choice;
    if (tow === false || whirlpool === false) {
      this.stop(now);
      return;
    }
    if (tow === undefined && whirlpool === undefined) return;
    if (seat.inside || seat.host.busy) return;
    const boat = this.boatFor(seat, choice.boat);
    if (tow !== undefined) this.startTow(seat, tow === true ? 'swing' : tow, choice, boat, now);
    else if (whirlpool && whirlpool in this.rules.whirl.strengths) {
      this.startPool(seat, whirlpool, choice, boat, now);
    }
  }

  private boatFor(seat: Seat, asked: string | undefined): Boat {
    const { boats } = this.host.content;
    const own = this.players.has(seat.id) ? undefined : this.host.fleet.of(seat.id)?.boat;
    const boat =
      boats.find(({ id }) => id === asked) ??
      own ??
      boats.find(({ id }) => id === this.rules.lends);
    if (!boat) throw new Error('There is no boat to lend');
    return boat;
  }

  private startTow(seat: Seat, way: TowWay, choice: TowChoice, boat: Boat, now: number): void {
    if (way !== 'swing' && way !== 'haul') return;
    const { run } = this;
    // A second player comes along in place of a boat that steers itself.
    if (run?.kind === 'tow' && run.way === way && !run.until && !this.players.has(seat.id)) {
      const place = run.bots.find(({ id }) => !this.isRiddenBy(id));
      if (place) {
        const { sailing } = place.bot;
        run.bots = run.bots.filter((one) => one !== place);
        run.fight.leave(place.id);
        this.host.sink(place.id);
        this.lend(seat, boat, sailing, now);
        run.fight.join(seat.id, boat, sailing, now);
        run.fight.board(seat.id, seat.id);
        this.tellTow(seat.id, run, now);
        return;
      }
    }
    this.stop(now);
    const { at, tow, standIns } = this.rules;
    const count = Math.max(1, Math.min(MOST_BOATS, Math.round(choice.boats ?? MOST_BOATS)));
    const seed = this.host.seed();
    const fight = new TowFight(tow, way, at, count, seed, now, {
      x: at.x,
      z: at.z + 27,
      facing: Math.PI / 2,
    });
    const bots: TowRun['bots'] = [];
    const isGuest = choice.guest === true;
    const boats = [boat, ...standIns.flatMap((id) => this.boatOf(id))].slice(0, count);
    boats.forEach((one, i) => {
      const lies: Pose = { x: at.x + (BESIDE[i] ?? 0), z: at.z - (i === 0 ? 0 : 3), facing: 0 };
      if (i === 0 && !isGuest) {
        this.lend(seat, one, lies, now);
        fight.join(seat.id, one, lies, now);
        return;
      }
      const id = `stand-in-${i}`;
      this.host.float(id, one, lies);
      fight.join(id, one, lies, now);
      fight.board(id, id);
      const page = new TowPage(tow, way, id, id);
      const bot = new TowBot(page, one, lies, createRandom(seed + i + 1));
      bots.push({ id, bot, throwsAt: WAITS });
    });
    const first = bots[0];
    if (isGuest && first) this.ride(seat, first.id, first.bot.boat, now);
    this.run = { kind: 'tow', fight, way, bots, until: undefined };
    const player = this.players.get(seat.id);
    if (player) fight.board(seat.id, player.boat);
    for (const one of bots) one.throwsAt += now;
    for (const { bot } of bots) bot.page.hear(this.towMessage(this.run, bot.page.boatId, now), now);
    this.tellTow(seat.id, this.run, now);
  }

  private startPool(
    seat: Seat,
    strength: PoolStrength,
    choice: TowChoice,
    boat: Boat,
    now: number,
  ): void {
    this.stop(now);
    const { at, whirl } = this.rules;
    const pool = whirl.strengths[strength];
    const docks = this.host.content.boatDocks;
    const water = new Whirlpool(whirl, pool, at, docks, this.host.seed(), now);
    const run: PoolRun = {
      kind: 'pool',
      water,
      strength,
      suits: new Set(choice.suit ? [seat.id] : []),
      bots: [],
      starts: new Map(),
      down: new Map(),
    };
    // Out of its reach, at anchor, with the bow towards it.
    const lies: Pose = { x: at.x, z: at.z - pool.curl - whirl.berth - 14, facing: 0 };
    if (choice.guest) {
      const id = 'stand-in-1';
      this.host.float(id, boat, lies);
      this.ride(seat, id, boat, now);
      run.bots.push({ id, boat, sailing: { ...lies, vx: 0, vz: 0, spin: 0 } });
    } else this.lend(seat, boat, lies, now);
    const id = this.players.get(seat.id)?.boat ?? seat.id;
    run.starts.set(id, { boat, at: lies });
    water.join(id, boat, lies, now);
    this.run = run;
    water.tick(now);
    this.tellPool(seat.id, run, now);
  }

  /** Ends whatever runs, and puts everybody back where they stood. */
  stop(now: number): void {
    const { run } = this;
    if (!run) return;
    this.run = undefined;
    for (const player of [...this.players.values()]) this.sendBack(player, now);
    for (const { id } of run.bots) this.host.sink(id);
  }

  private sendBack({ id, boat, from }: Player, now: number): void {
    this.players.delete(id);
    const seat = this.host.seat(id);
    if (seat) this.host.ashore(seat, from);
    if (boat === id) this.host.sink(id);
    this.host.tell(id, { now, type: 'over' });
  }

  private lend(seat: Seat, boat: Boat, at: Pose, now: number): void {
    this.enter(seat, seat.id, now);
    this.host.float(seat.id, boat, at);
    this.host.board(seat, seat.id, { ...boat.helm, facing: 0 });
  }

  /** On the deck of a boat that steers itself, a little before its helm. */
  private ride(seat: Seat, id: string, boat: Boat, now: number): void {
    this.enter(seat, id, now);
    const [minX, minZ, maxX, maxZ] = boat.deck[0] ?? [0, 0, 0, 0];
    this.host.board(seat, id, { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 + 0.6, facing: 0 });
  }

  private enter(seat: Seat, boat: string, now: number): void {
    const { x, z } = seat.placed;
    const dock = seat.aboard ? this.host.fleet.nearestDock(x, z) : undefined;
    const from = { x: dock?.x ?? x, z: dock?.z ?? z };
    this.players.set(seat.id, { id: seat.id, boat, from, heardAt: now, age: 0.05 });
  }

  private boatOf(id: string): Boat[] {
    return this.host.content.boats.filter((boat) => boat.id === id);
  }

  private isRiddenBy(boat: string): boolean {
    return [...this.players.values()].some((player) => player.boat === boat);
  }

  // ------------------------------------------------------------ what the pages say

  receive(seat: Seat, raw: unknown, now: number): void {
    const request = readPlaytestRequest(raw);
    const player = this.players.get(seat.id);
    const { run } = this;
    if (!request || !player || !run) return;
    if (request.type === 'hand') {
      player.heardAt = now;
      const age = Math.max(0, Math.min(1, now - request.t));
      player.age += (age - player.age) * 0.2;
      if (run.kind === 'tow') run.fight.hand(seat.id, request, now);
      else if (player.boat === seat.id) run.water.heard(seat.id, request.idle, now);
    } else if (run.kind === 'tow') {
      if (request.type === 'throw') run.fight.throw(seat.id, now);
      else if (request.type === 'letGo') {
        if (player.boat === seat.id) run.fight.letGo(seat.id);
        else {
          run.fight.dropHand(seat.id);
          run.fight.board(seat.id, player.boat);
        }
      }
    } else if (request.type === 'jump' && player.boat !== seat.id && !run.down.has(player.boat)) {
      this.sendBack(player, now);
      if (this.players.size === 0) this.stop(now);
    }
  }

  /** What draws a player's boat along now, or nothing at all. False while it is not theirs to sail. */
  drawn(id: string, now: number): Drawn | false | undefined {
    const { run } = this;
    const player = this.players.get(id);
    if (!run || player?.boat !== id) return undefined;
    if (run.kind === 'tow') {
      return run.fight.isOn(id) ? { x: 0, z: 0, more: TOWED_FASTER } : undefined;
    }
    if (run.down.has(id)) return false;
    const at = this.host.fleet.of(id)?.at;
    return at && { ...run.water.carries(id, at, now), more: 1.5 };
  }

  /** A player's own page has sailed their boat somewhere, and the room has let it. */
  sailed(id: string, at: Pose, now: number): void {
    const { run } = this;
    const player = this.players.get(id);
    if (!run || player?.boat !== id) return;
    if (run.kind === 'tow') run.fight.sailed(id, at, now - player.age, now);
    else this.taken(run, run.water.sailed(id, at, now - player.age, now), now);
  }

  dropped(id: string): void {
    const { run } = this;
    const player = this.players.get(id);
    if (!player || run?.kind !== 'tow') return;
    run.fight.dropHand(id);
    run.fight.board(id, player.boat);
  }

  returned(id: string, now: number): void {
    const { run } = this;
    if (!this.players.has(id) || !run) return;
    if (run.kind === 'tow') this.tellTow(id, run, now);
    else this.tellPool(id, run, now);
  }

  left(id: string, now: number): void {
    const player = this.players.get(id);
    const { run } = this;
    if (!player || !run) return;
    this.players.delete(id);
    if (run.kind === 'tow') {
      run.fight.dropHand(id);
      if (player.boat === id) run.fight.leave(id);
    } else if (player.boat === id) run.water.leave(id);
    if (this.players.size === 0) this.stop(now);
  }

  // ------------------------------------------------------------ time

  tick(now: number): void {
    const { run } = this;
    const seconds = Math.min(0.2, now - this.last);
    this.last = now;
    if (!run) return;
    if (run.kind === 'tow') this.tickTow(run, now, seconds);
    else this.tickPool(run, now, seconds);
  }

  private get isShowing(): boolean {
    return this.last - this.shown >= SHOWN_EVERY;
  }

  private tickTow(run: TowRun, now: number, seconds: number): void {
    const { fight, bots } = run;
    if (run.until !== undefined && now > run.until) {
      this.stop(now);
      return;
    }
    const all = this.host.fleet;
    for (const { id, boat, heardAt } of this.players.values()) {
      if (id === boat && now - heardAt > SILENT) fight.letGo(id);
    }
    const isShowing = this.isShowing;
    if (isShowing) this.shown = now;
    const hasBegun = fight.begun !== undefined;
    for (const one of bots) {
      const { id, bot } = one;
      const others = [...bots.map((other) => other.id), ...this.players.keys()]
        .filter((other) => other !== id)
        .flatMap((other) => all.of(other) ?? []);
      bot.step(now, seconds, others);
      const { x, z, facing } = bot.sailing;
      all.carry(id, { x, z, facing }, performance.now());
      fight.sailed(id, { x, z, facing }, now, now);
      fight.hand(id, { t: now, held: bot.held, backs: bot.backs }, now);
      if (hasBegun) one.throwsAt = Math.min(one.throwsAt, now + 1.2);
      if (bot.wantsLine && now >= one.throwsAt) {
        one.throwsAt = now + 1;
        fight.throw(id, now);
      }
      if (isShowing) this.host.show(id);
    }
    for (const event of fight.tick(now)) this.passOn(run, event, now);
    if (now - this.told < TOLD_EVERY) return;
    this.told = now;
    this.say({ now, type: 'lines', ...fight.view() }, run);
  }

  private passOn(run: TowRun, event: TowEvent, now: number): void {
    this.say({ now, ...event }, run);
    if (event.type === 'ended') run.until = now + LINGERS;
  }

  private tickPool(run: PoolRun, now: number, seconds: number): void {
    const { water, bots } = run;
    const isShowing = this.isShowing;
    if (isShowing) this.shown = now;
    for (const event of water.tick(now)) {
      if (event.type === 'drifts') this.say({ now, ...event });
      else if (event.type === 'free') this.say({ now, ...event });
      else if (event.type === 'out') this.out(run, event.boat, now);
    }
    const mid = water.course.at(now);
    if (!mid) return;
    for (const one of bots) {
      if (run.down.has(one.id)) continue;
      const off = oneTurn(Math.atan2(mid.x - one.sailing.x, mid.z - one.sailing.z) + 0.5);
      const turn = Math.max(-1, Math.min(1, -oneTurn(off - one.sailing.facing) * 2));
      const { whirl } = this.rules;
      const pool = whirl.strengths[run.strength];
      // It goes about it slowly: whoever rides along is to see all of it.
      const steer = { ahead: 0.6, turn };
      one.sailing = swirled(whirl, pool, mid, one.boat, one.sailing, steer, seconds);
      const { x, z, facing } = one.sailing;
      this.host.fleet.carry(one.id, { x, z, facing }, performance.now());
      water.heard(one.id, 0, now);
      if (isShowing) this.host.show(one.id);
      this.taken(run, water.sailed(one.id, { x, z, facing }, now, now), now);
    }
    if (!isShowing) return;
    for (const [id, { at, from }] of run.down) {
      const { x, z, facing } = goesDown(this.rules.whirl, from, mid, now - at);
      this.host.fleet.carry(id, { x, z, facing }, performance.now());
      this.host.show(id);
    }
  }

  private taken(run: PoolRun, event: ReturnType<Whirlpool['sailed']>, now: number): void {
    if (event?.type !== 'taken') return;
    run.down.set(event.boat, { at: event.at, from: event.from });
    this.say({ now, ...event });
  }

  /** Out again, at anchor where they began, to try it once more. */
  private out(run: PoolRun, id: string, now: number): void {
    run.down.delete(id);
    const start = run.starts.get(id);
    if (!start) return;
    // The whirlpool may have wandered: they lie on the far side of where they began, if need be.
    const mid = run.water.course.at(now);
    const { whirl } = this.rules;
    const clear = whirl.strengths[run.strength].curl + whirl.berth + 10;
    const at = { ...start.at };
    if (mid && Math.hypot(at.x - mid.x, at.z - mid.z) < clear) at.z = mid.z - clear;
    this.host.fleet.carry(id, at, performance.now());
    run.water.join(id, start.boat, at, now);
    for (const bot of run.bots) {
      if (bot.id === id) bot.sailing = { ...at, ...DRIFT_NOWHERE };
    }
    this.host.show(id);
    this.host.put(id);
    this.say({ now, type: 'out' });
  }

  // ------------------------------------------------------------ telling

  /** To everybody in the test, and to the boats that steer themselves, which know no more than that. */
  private say(message: PlaytestMessage, run?: TowRun): void {
    for (const id of this.players.keys()) this.host.tell(id, message);
    for (const { bot } of run?.bots ?? []) bot.page.hear(message, message.now);
  }

  private towMessage({ fight, way }: TowRun, boat: string, now: number): PlaytestMessage {
    const stretches = fight.course.all as readonly TowStretch[];
    return { now, type: 'tow', way, boat, stretches, marks: fight.marks };
  }

  private tellTow(id: string, run: TowRun, now: number): void {
    const boat = this.players.get(id)?.boat ?? id;
    this.host.tell(id, this.towMessage(run, boat, now));
    this.host.tell(id, { now, type: 'lines', ...run.fight.view() });
  }

  private tellPool(id: string, run: PoolRun, now: number): void {
    const boat = this.players.get(id)?.boat ?? id;
    const { water, strength, suits } = run;
    const stretches = water.course.all;
    this.host.tell(id, { now, type: 'pool', strength, boat, suit: suits.has(id), stretches });
    this.host.tell(id, { now, type: 'free', boats: water.freed });
  }
}

const DRIFT_NOWHERE = { vx: 0, vz: 0, spin: DRIFT.turn };
