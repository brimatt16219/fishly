import { randomUUID } from 'node:crypto';
import { type AreaId, type Boat, GREAT_PAGE, type Hunt, kindOf } from '@fishly/content';
import {
  type CaughtFish,
  type Due,
  fromShore,
  HuntCalls,
  type HuntMessage,
  type HuntPart,
  type HuntRecord,
  type HuntRod,
  HuntRun,
  liesAfloat,
  nudgedOff,
  type Pose,
  placeWords,
  ROOM,
  readHuntRequest,
  startOf,
  wayOf,
} from '@fishly/shared';
import type { HuntMet, Pay, SavedHuntRecord } from '../db/PlayerStore.ts';
import { BAG_FULL, type GreatWater } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import { HuntState } from './HuntState.ts';
import type { Seat } from './IslandRoom.ts';
import type { Dream } from './Night.ts';

/** What a great fish that everybody lands for themselves makes of the water it is in. */
export interface HuntedWater {
  area: AreaId;
  habitat: string;
  lone: true;
  hunt: GreatWater;
}

/** What the hunts ask of the room they are in. */
export interface HuntHost {
  state: { set(id: string, one: HuntState): unknown; delete(id: string): unknown };
  /** What the page's player reels with, and how far they throw. */
  rod(seat: Seat): HuntRod;
  casts(seat: Seat): number;
  /** They stand still enough to throw: not indoors, nor aboard a boat under way. */
  isReady(seat: Seat): boolean;
  /** A great boss is awake there. */
  isTaken(area: AreaId): boolean;
  /** The holes that are sawn in the ice of an area now. */
  holes(area: AreaId): readonly { id: number; x: number; z: number }[];
  seed(): number;
  /** A player's line is on it, near this spot, or is in again: for the others to see. */
  line(seat: Seat, at: { x: number; z: number } | undefined): void;
  /** They have one of its fish, though it never took a hook of theirs. */
  land(seat: Seat, water: Pick<HuntedWater, 'area' | 'habitat' | 'hunt'>): void;
  /** Coins and XP for having helped, in one write with their record. */
  pay(seat: Seat, met: HuntMet, pay: Pay): Pay;
  /** Somebody had a part in one: for their jobs of the week and their area's boss. */
  met(seat: Seat, hunt: Hunt, landed: boolean): void;
  week(): number;
}

/** Seconds between two looks at what is due, and two writes of where one is. */
const LOOKS_EVERY = 1;
const WRITES_EVERY = 2;
/** More turns at the line than any of them takes: none counts into the turns of the next one. */
const PULLS_EACH = 1000;
/** Pages this near its body are sent the bar's path, in metres. They need not have a line out. */
const HEARS_WITHIN = 48;
/** How long a bobber flies, in seconds, about. */
const FLIGHT = 0.6;
/** How many the notice board tells of. */
const ON_BOARD = 4;
/** Something no other visit is called. */
const newName = (): string => randomUUID();

/** Seconds until a dream that is over is gone: the next one is on its way. */
const DREAM_FADES = 5;

const FAR = 'Get nearer. Your line would not reach it from here.';
const NOT_NOW = 'It holds no line just now.';

interface Visit {
  hunt: Hunt;
  /** Its place in the list of the game data, which pages near it are told. */
  kind: number;
  visit: string;
  /** Seconds of the room's clock at which it comes up. */
  comesAt: number;
  run: HuntRun | undefined;
  /** Which of its visits it is, and where it will come up, in metres along its way. */
  turn: number;
  starts: number;
  /** How it was going when that was last written. */
  going: HuntRun['going'] | undefined;
  shown: HuntState;
  /** The seats that know which it is, and those that are sent its bar. */
  told: Set<string>;
  hears: Set<string>;
  wroteAt: number;
  isPaid: boolean;
  /** It is one of the Unquiet Night: it counts for nothing out in the world, and that pays for it. */
  dream: Dream | undefined;
}

/** A cast into the water of a great fish, from the throw until the line is in. */
interface Thrown {
  visit: Visit;
  x: number;
  z: number;
  /** The one it is to have, and then has. */
  one: number;
  isOn: boolean;
}

/**
 * The hunts of a room: when a great fish comes, who has a part in it, and what
 * each has of it afterwards. What a visit does is in `HuntRun`, which knows
 * nothing of rooms; this gives it the time and where players are, passes on
 * what it says, and keeps the shared state. A room that empties forgets all but
 * the clock, which is the same on every server.
 */
export class Hunts {
  private readonly room: Around;
  private readonly host: HuntHost;
  private readonly calls: HuntCalls;
  private visits: Visit[] = [];
  private lookedAt = Number.NEGATIVE_INFINITY;
  private made = 0;
  /** Between asking for the water and the throw, and then until the line is in; by seat. */
  private readonly tempted = new Map<string, Thrown>();
  private readonly thrown = new Map<string, Thrown>();
  /** What a player is told once their fish has been shown to them. */
  private readonly toTell = new Map<string, () => void>();

  constructor(room: Around, host: HuntHost, keepsTime: boolean) {
    this.room = room;
    this.host = host;
    this.calls = new HuntCalls(room.content.hunts, newName, keepsTime);
  }

  private tell(seat: Seat, message: HuntMessage): void {
    this.room.send(seat, ROOM.hunt, message);
  }

  /** Who they are for as long as a visit lasts, also if they leave the room and come back to it. */
  private keyOf(seat: Seat): string {
    return seat.playerId ?? seat.id;
  }

  // -------------------------------------------------------------- coming and going

  arrived(seat: Seat): void {
    this.greet(seat);
  }

  /** Back after a drop: the page has forgotten what it knew. */
  returned(seat: Seat): void {
    this.forget(seat);
    this.greet(seat);
  }

  dropped(seat: Seat): void {
    for (const { run } of this.visits) run?.drop(this.keyOf(seat));
    this.stowed(seat.id);
  }

  left(seat: Seat): void {
    this.dropped(seat);
    this.forget(seat);
    this.tempted.delete(seat.id);
    this.thrown.delete(seat.id);
    this.toTell.delete(seat.id);
  }

  private forget(seat: Seat): void {
    for (const { told, hears } of this.visits) {
      told.delete(seat.id);
      hears.delete(seat.id);
    }
  }

  private greet(seat: Seat): void {
    const records = seat.hunts.map(publicRecord);
    this.tell(seat, { type: 'records', records });
  }

  // -------------------------------------------------------------- what brings one

  /** A fish was landed in some area's waters, on a bait for which it counts so many times. */
  caught(seat: Seat, area: string, counts = 1): void {
    this.calls.caught(this.keyOf(seat), area, Date.now(), counts);
  }

  /** Something was done that may bring one, such as a lullaby sung to its end. */
  deed(deed: string): void {
    this.calls.deed(deed, Date.now());
  }

  /** Development: one comes at once, by its id, with so many seconds' notice; or it goes. */
  force(what: unknown, now: number): void {
    if (typeof what === 'string' && this.calls.force(what, Date.now())) this.lookedAt = -99;
    const strength = typeof what === 'number' ? what : undefined;
    for (const { run } of this.visits) {
      if (what === 'gone') run?.finish(false, now);
      if (strength !== undefined && run?.pull) run.strength = Math.min(run.strength, strength);
    }
  }

  private look(now: number): void {
    this.lookedAt = now;
    for (const { hunt, run, dream } of this.visits) {
      // A great boss has woken where it swims: it knows when to go.
      if (run && !dream && !run.isOver && this.host.isTaken(hunt.area)) run.finish(false, now);
    }
    if (this.room.isOff('hunts')) return;
    const { hunts: rules } = this.room.content;
    if ([...this.room.seats()].length === 0) return;
    const free = (hunt: Hunt): boolean =>
      // One that only those near by hear of takes no place of the others.
      (hunt.tells !== undefined ||
        this.visits.filter((one) => one.hunt.tells === undefined).length < rules.most) &&
      this.visits.every(({ hunt: other, dream }) => dream || other.area !== hunt.area) &&
      !this.host.isTaken(hunt.area);
    for (const due of this.calls.due(Date.now(), free)) this.begin(due, now);
  }

  /** The weather over the sea has turned. */
  sky(weather: Parameters<HuntCalls['sky']>[0]): void {
    this.calls.sky(weather, Date.now());
  }

  /**
   * One of the Unquiet Night comes up, for those in its room alone. It is no visit of the great
   * fish itself, which may be out in the world meanwhile. Gives what ends it early.
   */
  dream(dream: Dream, now: number): () => void {
    const due = { hunt: dream.hunt, visit: newName(), comes: 0, turn: 0 };
    const one = this.begin(due, now, dream);
    return () => {
      if (!this.visits.includes(one)) return;
      one.isPaid = true;
      this.stow(one);
      this.end(one);
    };
  }

  private begin({ hunt, visit, comes, turn }: Due, now: number, dream?: Dream): Visit {
    const shown = new HuntState();
    const starts = startOf(hunt, turn);
    shown.says = placeWords(hunt, starts).news;
    shown.tells = hunt.tells ?? 0;
    shown.along = roundTo(starts, 100);
    shown.level = hunt.level;
    const one: Visit = {
      hunt,
      kind: kindOf(hunt),
      visit,
      comesAt: now + comes,
      run: undefined,
      turn,
      starts,
      going: undefined,
      shown,
      told: new Set(),
      hears: new Set(),
      wroteAt: Number.NEGATIVE_INFINITY,
      isPaid: false,
      dream,
    };
    this.visits.push(one);
    this.write(one, now);
    this.host.state.set(String(++this.made), shown);
    this.names.set(one, String(this.made));
    return one;
  }
  private readonly names = new Map<Visit, string>();

  private comeUp(one: Visit, now: number): void {
    const { hunt, dream } = one;
    const { content } = this.room;
    const secret = dream?.secret ?? content.huntSecrets[hunt.id];
    const species = content.fish.find(({ id }) => id === hunt.fish);
    if (!secret || !species) throw new Error(`The game data has not all of the hunt ${hunt.id}`);
    one.run = new HuntRun({
      hunt,
      secret,
      rules: content.hunts,
      moves: content.fight,
      seed: this.host.seed(),
      now,
      players: dream?.players ?? [...this.room.seats()].length,
      kg: species.weight.min,
      late: Math.max(0, now - one.comesAt),
      turn: one.turn,
      firstPull: Number(this.names.get(one) ?? 0) * PULLS_EACH,
    });
  }

  private end(one: Visit): void {
    this.visits.splice(this.visits.indexOf(one), 1);
    if (!one.dream) this.calls.gone(one.hunt, one.run?.won ?? false, Date.now());
    const name = this.names.get(one);
    this.names.delete(one);
    if (name) this.host.state.delete(name);
  }

  // -------------------------------------------------------------- time

  /** Lets time pass. Call many times a second. */
  tick(now: number): void {
    if (now - this.lookedAt >= LOOKS_EVERY) this.look(now);
    for (const one of [...this.visits]) {
      if (!one.run && now >= one.comesAt) this.comeUp(one, now);
      const { run } = one;
      if (run) this.play(one, run, now);
      this.tellNear(one, now);
      this.write(one, now);
      if (run?.isOver) this.settle(one, run, now);
      const isGone = one.dream && run?.overAt !== undefined && now - run.overAt > DREAM_FADES;
      if (isGone || run?.isDone(now)) this.end(one);
    }
  }

  private play(one: Visit, run: HuntRun, now: number): void {
    const { hears } = one;
    const byKey = new Map<string, Seat>();
    if (one.hunt.thing.kind === 'candle') run.holes = this.host.holes(one.hunt.area);
    for (const seat of this.room.seats()) {
      const key = this.keyOf(seat);
      byKey.set(key, seat);
      const { x, z } = seat.placed;
      const near = !seat.inside && !run.isOver && this.away(one, x, z, now) <= HEARS_WITHIN;
      if (!near && !run.player(key)) continue;
      const had = run.pull?.has(key) === true;
      const ready = near && !seat.held && this.host.isReady(seat);
      const rod = this.host.rod(seat);
      run.put({ id: key, x, z, rod, casts: this.host.casts(seat), ready, near });
      if (had && !ready) run.drop(key);
      if (near && !hears.has(seat.id)) {
        hears.add(seat.id);
        run.pull?.catchUp(key, now);
      } else if (!near) hears.delete(seat.id);
    }
    for (const { to, event } of run.tick(now)) {
      const seat = to === undefined ? undefined : byKey.get(to);
      if (seat) this.tell(seat, 'to' in event ? { ...event, to: seat.id } : event);
      else if (to === undefined) {
        for (const id of hears) {
          const other = this.room.seat(id);
          if (other) this.tell(other, event);
        }
      }
    }
    // Lines that have gone out or come in, for everybody to see.
    for (const [key, seat] of byKey) {
      const has = run.pull?.has(key) === true;
      if (has === this.lined.has(seat.id)) continue;
      if (has) {
        this.lined.add(seat.id);
        const { x, z } = run.at(now);
        this.host.line(seat, { x, z });
      } else {
        this.lined.delete(seat.id);
        this.host.line(seat, undefined);
      }
    }
  }
  private readonly lined = new Set<string>();

  /** How far somebody is from it, or before it comes from where it will. */
  private away({ hunt, run, starts }: Visit, x: number, z: number, now: number): number {
    if (run && hunt.body.length > 0) return run.away(x, z, now);
    const at = run?.at(now) ?? wayOf(hunt).at(starts);
    const { thing } = hunt;
    if (thing.kind === 'flight') return fromShore(thing, x, z);
    if (thing.kind !== 'lanterns' || !run) return Math.hypot(at.x - x, at.z - z);
    // A chain is near if any of it is.
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < thing.most; i += 6) {
      const light = run.way.at(run.along(now) - i * thing.gap);
      least = Math.min(least, Math.hypot(light.x - x, light.z - z));
    }
    return least;
  }

  /** Which one it is, for those near enough to see for themselves. */
  private tellNear(one: Visit, now: number): void {
    const { near } = this.room.content.hunts;
    for (const seat of this.room.seats()) {
      if (one.told.has(seat.id) || seat.inside) continue;
      const { x, z } = seat.placed;
      if (this.away(one, x, z, now) > near) continue;
      one.told.add(seat.id);
      const visit = this.names.get(one) ?? '';
      this.tell(seat, { type: 'near', visit, kind: one.kind });
    }
  }

  private write(one: Visit, now: number): void {
    const { shown, run, hunt } = one;
    if (run && shown.mood !== run.mood) {
      shown.mood = run.mood;
      shown.since = 0;
    }
    if (run && one.going !== run.going) {
      one.going = run.going;
      shown.speed = roundTo(run.going.speed, 100);
      shown.along = roundTo(run.along(now), 100);
    }
    if (run) {
      // In steps, so that it is not sent afresh twenty times a second.
      const strength = Math.ceil(run.strength * 200) / 200;
      if (shown.strength !== strength) shown.strength = strength;
      const lines = run.pull?.count ?? 0;
      if (shown.lines !== lines) shown.lines = lines;
      const { count, taken, next } = run.thing.sight;
      if (shown.count !== count) shown.count = count;
      if (shown.next !== next) shown.next = next;
      if (
        shown.taken.length !== taken.length ||
        taken.some((light, i) => shown.taken[i] !== light)
      ) {
        shown.taken.splice(0, shown.taken.length, ...taken);
      }
    }
    if (now - one.wroteAt < WRITES_EVERY) return;
    one.wroteAt = now;
    const at = run?.at(now) ?? wayOf(hunt).at(one.starts);
    shown.x = Math.round(at.x);
    shown.z = Math.round(at.z);
    if (run) shown.along = roundTo(run.along(now), 100);
    shown.since = Math.min(65_535, Math.floor(now - (run?.moodAt ?? now)));
    const until = run ? run.endsAt : one.comesAt;
    shown.left = Math.max(0, Math.min(65_535, Math.ceil(until - now)));
  }

  /** Where a boat is moved to that lies where one has come up. */
  keepOff(boat: Boat, at: Pose, now: number): Pose | undefined {
    let there: Pose | undefined;
    for (const { hunt, run } of this.visits) {
      if (!run || hunt.body.length === 0 || !liesAfloat(run.mood)) continue;
      const { x, z, heading } = run.at(now);
      const body = { girths: hunt.body };
      there = nudgedOff(body, { x, z, facing: heading }, boat, there ?? at) ?? there;
    }
    return there;
  }

  // -------------------------------------------------------------- lines on it

  hasLine(id: string): boolean {
    return this.lined.has(id);
  }

  request(seat: Seat, raw: unknown, now: number): void {
    const request = readHuntRequest(raw);
    if (!request) return;
    if (request.type === 'board') {
      const { hunts } = this.room.content;
      if (hunts.hunts.length === 0) return;
      const where = (hunt: Hunt, turn: number): string =>
        placeWords(hunt, startOf(hunt, turn)).where;
      const list = this.calls.sightings(Date.now(), where, ON_BOARD);
      this.tell(seat, { type: 'sightings', list: this.room.isOff('hunts') ? [] : list });
      return;
    }
    const key = this.keyOf(seat);
    const { x, z } = seat.placed;
    const one = this.visits
      .filter(({ run }) => run && !run.isOver && (run.pull || request.type === 'work'))
      .sort((a, b) => this.away(a, x, z, now) - this.away(b, x, z, now))[0];
    const run = one?.run;
    if (!one || !run) return;
    switch (request.type) {
      case 'cast':
        this.cast(seat, one, run, now, request.out);
        break;
      case 'press':
        run.press(key, request.turn, request.step, request.held);
        break;
      case 'letGo':
        run.drop(key);
        break;
      case 'work': {
        const player = this.room.player(seat.id);
        const before = run.player(key)?.worked ?? 0;
        run.work(key, now);
        // Everybody sees them yawn.
        const good = (run.player(key)?.worked ?? 0) > before;
        if (good && one.hunt.thing.kind === 'yawn' && player && !seat.aboard) {
          player.pose = 'yawn';
          player.poses = (player.poses + 1) % 65_536;
        }
        break;
      }
    }
  }

  private cast(seat: Seat, one: Visit, run: HuntRun, now: number, out?: number): void {
    const why = this.whyNot(seat, one, run);
    if (why === undefined) {
      if (seat.host.busy || this.room.isTrading(seat)) return;
      seat.host.pullIn('You throw at something greater.');
      if (run.cast(this.keyOf(seat), now, out)) return;
    }
    const reason = why ?? run.refusal ?? (run.pull?.holds ? FAR : NOT_NOW);
    this.tell(seat, { type: 'refused', reason });
  }

  /** Why a throw would be for nothing, whatever it reached. */
  private whyNot(seat: Seat, one: Visit, run: HuntRun): string | undefined {
    if (!run.holds(this.host.rod(seat))) return one.hunt.words.weak;
    if (this.isHad(seat, one)) return 'You have had your part of this one.';
    return seat.bag.full && !one.dream ? BAG_FULL : undefined;
  }

  /** Whether they were paid for this very visit already, here or on another server. */
  private isHad(seat: Seat, { hunt, visit }: Visit): boolean {
    return seat.hunts.some((record) => record.hunt === hunt.id && record.lastVisit === visit);
  }

  /** What a bobber thrown to a spot now would land among, if it is one of those that everybody lands. */
  water(seat: Seat | undefined, x: number, z: number, now: number): HuntedWater | undefined {
    if (!seat) return undefined;
    this.tempted.delete(seat.id);
    for (const visit of this.visits) {
      const { hunt, run } = visit;
      if (!run || hunt.form !== 'each' || this.isHad(seat, visit)) continue;
      const one = run.thing.hold(x, z, now + FLIGHT, this.keyOf(seat));
      if (one === undefined) continue;
      this.tempted.set(seat.id, { visit, x, z, one, isOn: false });
      return { ...this.waterOf(visit), lone: true };
    }
    return undefined;
  }

  private waterOf({ hunt, visit }: Visit): Pick<HuntedWater, 'area' | 'habitat' | 'hunt'> {
    const secret = this.room.content.huntSecrets[hunt.id];
    return {
      area: GREAT_PAGE,
      habitat: hunt.id,
      hunt: {
        id: hunt.id,
        visit,
        bites: secret?.bites ?? { least: 0, most: 0 },
        baseXp: secret?.baseXp ?? 1,
        weak: hunt.words.weak,
        ...(hunt.thing.kind === 'flight' && {
          late: { seconds: hunt.thing.cools, fishId: hunt.thing.stone },
        }),
      },
    };
  }

  /** The cast that asked for its water is good. */
  cameDown(id: string): void {
    const thrown = this.tempted.get(id);
    this.tempted.delete(id);
    this.thrown.delete(id);
    if (thrown) this.thrown.set(id, thrown);
  }

  /** One of them is on the hook, and off the chain for all to see. */
  bitten(id: string, now: number): void {
    const thrown = this.thrown.get(id);
    if (!thrown || thrown.isOn) return;
    const { run } = thrown.visit;
    const seat = this.room.seat(id);
    const key = seat && this.keyOf(seat);
    thrown.one = run?.thing.hold(thrown.x, thrown.z, now, key) ?? thrown.one;
    run?.thing.take(thrown.one);
    thrown.isOn = true;
  }

  /** The line is in: what was on it is back with the others, unless it was landed. */
  stowed(id: string): void {
    const thrown = this.thrown.get(id);
    if (!thrown) return;
    if (thrown.isOn) thrown.visit.run?.thing.giveBack(thrown.one);
    thrown.isOn = false;
  }

  // -------------------------------------------------------------- what each has of it

  /**
   * A great fish is a player's: their record, and what the database writes of it with
   * the fish. `isFresh`: the first of its kind this week, which their guild counts.
   */
  keep(seat: Seat, { id, visit, cooled }: Pick<GreatWater, 'id' | 'visit' | 'cooled'>): HuntMet {
    const thrown = this.thrown.get(seat.id);
    const here = this.visits.find((one) => one.visit === visit);
    const key = this.keyOf(seat);
    if (thrown?.visit === here) here?.run?.thing.take(thrown?.one ?? 0);
    this.thrown.delete(seat.id);
    if (!cooled) here?.run?.landed(key);
    const company = Math.max(1, here?.run?.company ?? 1);
    const met = this.note(seat, id, visit, !cooled, company);
    const record = seat.hunts.find(({ hunt }) => hunt === id);
    const landings = record?.landings ?? 1;
    this.toTell.set(seat.id, () => {
      this.tell(seat, {
        type: 'over',
        hunt: id,
        // One that has cooled is theirs, and nothing they landed.
        part: cooled ? 'cooled' : 'lands',
        coins: 0,
        xp: 0,
        company,
        landings,
      });
      this.greet(seat);
      const hunt = this.room.content.hunts.hunts.find((one) => one.id === id);
      if (hunt) this.host.met(seat, hunt, !cooled);
    });
    return met;
  }

  /** Their fish has been shown to them: now the rest may be told. */
  revealed(seat: Seat): void {
    const tell = this.toTell.get(seat.id);
    this.toTell.delete(seat.id);
    tell?.();
  }

  /** Something is kept among a player's hunts that was no visit of one: a watch of the Unquiet Night. */
  record(seat: Seat, { hunt, visit, landed, company }: HuntMet): void {
    this.note(seat, hunt, visit, landed, company);
    this.greet(seat);
  }

  private note(seat: Seat, id: string, visit: string, landed: boolean, company: number): HuntMet {
    let record = seat.hunts.find(({ hunt }) => hunt === id);
    if (!record) {
      record = {
        hunt: id,
        met: 0,
        landings: 0,
        firstLanded: 0,
        company: 0,
        lastVisit: '',
        scoredWeek: 0,
      };
      seat.hunts.push(record);
    }
    record.met++;
    record.lastVisit = visit;
    const week = this.host.week();
    const scores = landed && record.scoredWeek !== week;
    if (scores) record.scoredWeek = week;
    if (landed) {
      if (record.landings === 0) record.company = company;
      record.landings++;
      record.firstLanded ||= Date.now();
    }
    return { hunt: id, visit, landed, company, ...(scores && { scores: week }) };
  }

  /** Every line on it is in. */
  private stow({ hears }: Visit): void {
    for (const id of hears) {
      const seat = this.room.seat(id);
      if (this.lined.delete(id) && seat) this.host.line(seat, undefined);
    }
  }

  /** One that everybody pulled at is over: each has their own part. */
  private settle(one: Visit, run: HuntRun, now: number): void {
    if (one.isPaid) return;
    one.isPaid = true;
    if (one.dream) {
      this.stow(one);
      one.dream.over(run.won, (seat) => run.partOf(this.keyOf(seat)), now);
      return;
    }
    const { company } = run;
    for (const seat of [...this.room.seats()]) {
      if (this.lined.delete(seat.id)) this.host.line(seat, undefined);
      if (this.isHad(seat, one)) continue;
      const part = run.partOf(this.keyOf(seat));
      // Where everybody lands their own, that was paid for as it came out of the water.
      if (one.hunt.form === 'each' && part === 'lands') continue;
      this.share(seat, one, part, company);
    }
  }

  private share(seat: Seat, one: Visit, part: HuntPart, company: number): void {
    const { hunt, visit } = one;
    if (part === 'none') return;
    if (part === 'lands') {
      this.host.land(seat, this.waterOf(one));
      return;
    }
    const due = part === 'helped' ? hunt.pays.helped : hunt.pays.gone;
    const met = this.note(seat, hunt.id, visit, false, company);
    const { coins, xp } = this.host.pay(seat, met, due);
    const landings = seat.hunts.find(({ hunt: id }) => id === hunt.id)?.landings ?? 0;
    this.tell(seat, { type: 'over', hunt: hunt.id, part, coins, xp, company, landings });
    this.greet(seat);
    this.host.met(seat, hunt, false);
  }

  /** Whether a landed fish is one of these. */
  static isGreat({ fishId }: Pick<CaughtFish, 'fishId'>, hunts: readonly Hunt[]): boolean {
    return hunts.some(({ fish }) => fish === fishId);
  }
}

const roundTo = (value: number, parts: number): number => Math.round(value * parts) / parts;

const publicRecord = ({
  hunt,
  met,
  landings,
  firstLanded,
  company,
}: SavedHuntRecord): HuntRecord => ({ hunt, met, landings, firstLanded, company });
