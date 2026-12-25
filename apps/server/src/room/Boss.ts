import { randomUUID } from 'node:crypto';
import type { Boss as BossData, BossPrize, RodStats } from '@fishly/content';
import type { BossSecret, Content } from '@fishly/content/secret';
import {
  type BossEvent,
  BossFight,
  type BossMessage,
  comesBy,
  type FightBoat,
  type HeldWater,
  isOnGround,
  type NaveFloor,
  type NaveSide,
  naveHeld,
  readBossRequest,
  Stir,
  takesPart,
} from '@fishly/shared';
import { BossFighterState, type BossState } from './BossState.ts';

/** A player as the boss sees them. */
export interface BossPlayer {
  id: string;
  /** Where the room has them, in the sea. */
  x: number;
  z: number;
  /** On their own feet, not aboard a boat or in an aquarium hall. */
  onFoot: boolean;
  /** The boat they are aboard, if it is a player's. */
  boat?: FightBoat | undefined;
  rod: Pick<RodStats, 'control' | 'calm'>;
}

/** What one fight brought one player. */
export interface BossOutcome {
  boss: BossData;
  /** The fight's own id: it is paid for once. */
  fight: string;
  won: boolean;
  /** Whether they did enough to be paid. */
  helped: boolean;
  prize: BossPrize;
  hits: number;
  seconds: number;
  fighters: number;
}

/** What the boss asks of the room it is in. */
export interface BossHost {
  players(): BossPlayer[];
  tell(id: string, message: BossMessage): void;
  /** Usual fishing ends for a player: it is awake where they fish. */
  bringIn(id: string): void;
  /** Stands a player who was knocked out where they wake. */
  wake(id: string): void;
  /** The floor went from under a player: puts them on another piece of it. */
  put(id: string, spot: { x: number; z: number }): void;
  /** On ice: it begins to come, or its light goes from one spot to another and takes the snow with it. */
  rises?(): void;
  shines?(from: { x: number; z: number }, to: { x: number; z: number }): void;
  /** In the Nave: the side that the song has left dry, which it takes. */
  side?(): NaveSide;
  /** A player's line is on it, near this spot, or is in again: for the others to see. */
  line(id: string, at: { x: number; z: number } | undefined): void;
  /** Pays somebody, once, and tells them. */
  pay(id: string, outcome: BossOutcome): void;
}

/** How often its place in time is written into the shared state, in seconds. */
const WRITE_EVERY = 1;
/** Waves sent and not yet acknowledged that are remembered. */
const MOST_SENT = 12;

/**
 * The great boss of a room: the meter that wakes it, the call, the fight, and
 * its end. The rules of a fight are in `BossFight`, which knows nothing of
 * rooms; this gives it the time and where players stand, passes on what it
 * says, and keeps the shared state. Of a room that closes only the meter is
 * kept, for the next one (`SeaKeeping`).
 */
export class Boss {
  readonly boss: BossData;
  readonly stir: Stir;
  /** Whether a player can fight it from where they are. */
  private readonly canFight = ({ x, z, onFoot, boat }: BossPlayer): boolean =>
    (onFoot || boat !== undefined) && takesPart(this.boss, { x, z }, boat ? 'boat' : 'foot');
  private readonly secret: BossSecret;
  private readonly content: Content;
  private readonly host: BossHost;
  private readonly state: BossState;
  private readonly seed: () => number;
  private readonly now: () => number;
  /** What a player is told who throws a line where it is up. */
  private readonly holdsWords: string;

  private fight: BossFight | undefined;
  private fightId = '';
  /** When it comes up, once it is called. */
  private risesAt: number | undefined;
  private hurried = false;
  private emptySince: number | undefined;
  private warmUntil = Number.NEGATIVE_INFINITY;
  private moodAt = 0;
  private wroteAt = Number.NEGATIVE_INFINITY;
  /** Who went through the gate while it stood open: it lets them out again. */
  private readonly passed = new Set<string>();
  /** For each player, the waves of marks sent to them and when. */
  private readonly sent = new Map<string, Map<number, number>>();
  /** Who has been told how its floor is, whether or not they fight. */
  private readonly watching = new Set<string>();
  private light: { x: number; z: number } | undefined;
  /** How the Nave stands, as it was last told. */
  private nave: NaveFloor | undefined;

  constructor(options: {
    content: Content;
    id: string;
    state: BossState;
    seed: () => number;
    /** Seconds on the clock that `tick` is called with. */
    now: () => number;
    host: BossHost;
  }) {
    const { content, id, state, seed, now, host } = options;
    const boss = content.bosses.find((one) => one.id === id);
    const secret = content.bossSecrets[id];
    if (!boss || !secret) throw new Error(`The game data has no boss called ${id}`);
    this.content = content;
    this.boss = boss;
    this.secret = secret;
    this.state = state;
    this.seed = seed;
    this.now = now;
    this.host = host;
    this.stir = new Stir(boss, secret);
    this.holdsWords = `${boss.name} is here. Nothing else bites in this water.`;
  }

  // -------------------------------------------------------------- the meter

  /** A fish was landed in some area's waters. */
  caught(id: string, area: string, now: number, times = 1): void {
    if (area !== this.boss.area || this.awake) return;
    this.stir.caught(id, now, times);
    this.stirred(now);
  }

  /** Somebody rubbed so many squares of ice clear, or lit the lantern of its area. */
  rubbed(id: string, squares: number, now: number): void {
    if (this.awake) return;
    this.stir.rubbed(id, squares, now);
    this.stirred(now);
  }

  lit(now: number): void {
    if (this.awake) return;
    this.stir.lit();
    this.stirred(now);
  }

  /** What the meter comes to if the sea has to close now. A fight cut short is as good as not begun. */
  get filled(): { stir: number; gifted: number } {
    if (this.fight?.isOver) return { stir: 0, gifted: 0 };
    return { stir: this.stir.share, gifted: this.stir.given };
  }

  /** Adds what the sea before this one had filled. */
  add({ stir, gifted }: { stir: number; gifted: number }): void {
    if (this.awake || stir <= 0) return;
    this.stir.add(stir, gifted);
    this.stirred(this.now());
  }

  /** How much of the meter is still open to gifts now, from 0 to a third. */
  get gifts(): number {
    return this.awake ? 0 : this.stir.mayGive(this.now());
  }

  /**
   * An offering at the shrine, worth a share of the meter from 0 to 1. False
   * when it takes no more gifts: they fill a third at most, and none is taken
   * while it is awake or for a while after a fight.
   */
  offer(share: number): boolean {
    if (this.awake) return false;
    const now = this.now();
    const taken = this.stir.give(share, now);
    this.stirred(now);
    return taken > 0;
  }

  private stirred(now: number): void {
    this.state.stir = Math.round(this.stir.share * 1000) / 1000;
    if (this.stir.share >= 1) this.call(now);
  }

  // -------------------------------------------------------------- what the room asks

  /** From the call until the water is still again. */
  get awake(): boolean {
    return this.state.mood !== 'asleep';
  }

  /** Whether nobody freezes where it is: while it is awake, and for a while after a fight. */
  get warms(): boolean {
    return this.awake || this.now() < this.warmUntil;
  }

  /** Whether the gate stands open to a player: while it is awake, and on the way out after that. */
  opens(id: string): boolean {
    return this.awake || this.passed.has(id);
  }

  /** Why a player may not fish as usual, if they may not. */
  holds(x: number, z: number): string | undefined {
    // Beside some of them others go on fishing, and everywhere there until it has come.
    if (this.isBeside) {
      return this.fightsAt(x, z, 'foot') ? this.holdsWords : undefined;
    }
    return this.awake && isOnGround(this.boss, { x, z }) ? this.holdsWords : undefined;
  }

  /** Whether whoever takes no part in it goes on fishing beside it: in the Nave, and at the Bedside. */
  private get isBeside(): boolean {
    return this.boss.ground === 'nave' || this.boss.ground === 'bed';
  }

  /** What it does to the water of its hall, if it is one that does. */
  held(now: number): HeldWater | undefined {
    const { boss, nave } = this;
    return boss.ground === 'nave' && nave ? naveHeld(boss, nave, now) : undefined;
  }

  /** Whether a spot is in its lair, where nobody goes while it sleeps. */
  isLair(x: number, z: number): boolean {
    return isOnGround(this.boss, { x, z });
  }

  /** Whether it fights whoever is here now, on their feet or aboard a boat. */
  fightsAt(x: number, z: number, stands: 'foot' | 'boat'): boolean {
    const { fight } = this;
    if (!fight || fight.isOver) return false;
    if (this.isBeside) return stands === 'foot' && fight.claims({ x, z });
    return takesPart(this.boss, { x, z }, stands);
  }

  /** Whether it draws somebody's boat along now. */
  tows(boat: string): boolean {
    return this.fight?.tows(boat) === true;
  }

  /** Whether a player lies knocked out, and does not move. */
  isHeld(id: string): boolean {
    const { fight } = this;
    if (!fight || fight.isOver) return false;
    return fight.fighter(id)?.downUntil !== undefined;
  }

  request(id: string, raw: unknown, now: number): void {
    const request = readBossRequest(raw);
    if (!request) return;
    const { fight } = this;
    if (request.type === 'cast') fight?.cast(id, now, request.out);
    else if (request.type === 'press') {
      fight?.press(id, request.turn, request.step, request.held);
    } else if (request.type === 'saw') fight?.saw(id, request.facing, now);
    else if (request.type === 'work') fight?.work(id, request.what, now);
    else {
      const at = this.sent.get(id)?.get(request.id);
      if (at !== undefined) fight?.setLag(id, now - at);
    }
  }

  dropped(id: string): void {
    this.fight?.drop(id);
  }

  left(id: string): void {
    this.fight?.remove(id);
    this.passed.delete(id);
    this.sent.delete(id);
    this.watching.delete(id);
    this.state.fighters.delete(id);
  }

  // -------------------------------------------------------------- its life

  /** The meter is full: the whole server is told, and has a while to get there. */
  call(now: number): void {
    if (this.awake) return;
    this.risesAt = now + this.boss.seconds.called;
    this.hurried = false;
    this.emptySince = undefined;
    this.enter('called', now);
    this.write(now);
    if (this.isBeside) return;
    for (const { id, x, z } of this.host.players()) {
      if (isOnGround(this.boss, { x, z })) this.host.bringIn(id);
    }
  }

  /** Lets time pass. Call many times a second. */
  tick(now: number): void {
    this.letOut();
    if (this.state.mood === 'called') this.wait(now);
    if (this.fight) this.play(this.fight, now);
    if (this.awake && now - this.wroteAt >= WRITE_EVERY) this.write(now);
  }

  /** Development: fills the meter, calls it, has it rise, breaks its mask, or sends it to sleep. */
  force(what: unknown, now: number): void {
    if (typeof what === 'number' && what >= 0 && what <= 1 && !this.awake) {
      this.stir.share = what;
      this.stirred(now);
    } else if (what === 'call' || what === 'rise') {
      this.call(now);
      if (what === 'rise' && this.risesAt !== undefined) this.risesAt = now;
    } else if (what === 'break' && this.fight) {
      this.fight.strength = 0;
    } else if (what === 'sleep' && this.awake) this.sleep(false, now);
  }

  private wait(now: number): void {
    if (this.risesAt === undefined) return;
    const players = this.host.players();
    const there = players.filter(this.canFight);
    // With everybody on the server there already, nobody has to wait.
    if (!this.hurried && there.length > 0 && there.length === players.length) {
      this.hurried = true;
      this.risesAt = Math.min(this.risesAt, now + this.boss.seconds.ready);
      this.write(now);
    }
    if (now < this.risesAt) return;
    if (there.length === 0) {
      // Nobody came. It looks about for a while, and goes.
      this.emptySince ??= now;
      if (now - this.emptySince > this.boss.seconds.alone) this.sleep(false, now);
      return;
    }
    this.risesAt = undefined;
    this.fightId = randomUUID();
    this.fight = new BossFight({
      boss: this.boss,
      secret: this.secret,
      moves: this.content.fight,
      seed: this.seed(),
      now,
      side: this.host.side?.() ?? 1,
    });
    this.light = undefined;
    this.watching.clear();
    this.enter('entrance', now);
    this.host.rises?.();
    if (!this.isBeside) return;
    for (const { id, x, z } of players) if (this.fight.claims({ x, z })) this.host.bringIn(id);
  }

  private play(fight: BossFight, now: number): void {
    const wasOver = fight.isOver;
    for (const player of this.host.players()) {
      const { id, x, z, onFoot, boat, rod } = player;
      if (boat && this.boss.ground === 'sea') fight.put(id, x, z, rod, now, boat);
      // Somebody aboard a boat is nowhere near any other.
      else if (onFoot) fight.put(id, x, z, rod, now);
      else if (fight.fighter(id)?.there) fight.put(id, this.boss.arena.x, 0, rod, now);
    }
    for (const { to, event } of fight.tick(now)) this.pass(event, to, now);
    this.showGround(fight);
    if (fight.stage === 'entrance' && this.boss.ground === 'ice') {
      // It runs once round under the floor, and what it runs under is clear after that.
      const since = now - fight.stageAt;
      this.host.shines?.(comesBy(this.boss, Math.max(0, since - 0.1)), comesBy(this.boss, since));
    }
    if (fight.stage !== this.state.mood) this.enter(fight.stage, now);
    this.show(fight, now);
    if (fight.isOver && !wasOver) this.reward(fight, now);
    if (fight.isOver && now - fight.stageAt >= this.boss.seconds.end) {
      this.sleep(fight.stage === 'won', now);
    }
  }

  /** Passes on what the fight says, to one player or to everybody in it. */
  private pass(event: BossEvent, to: string | undefined, now: number): void {
    const { fight } = this;
    if (!fight) return;
    if (event.type === 'wakes') this.host.wake(event.to);
    if (event.type === 'lifted') this.host.put(event.to, event);
    if (event.type === 'nave') this.nave = event;
    if (event.type === 'floor') {
      const { heart } = event;
      const from = this.light ?? heart;
      if (!this.light || from.x !== heart.x || from.z !== heart.z) this.host.shines?.(from, heart);
      this.light = { ...heart };
    }
    const all = to === undefined ? this.hearers(event) : [to];
    for (const id of all) {
      this.host.tell(id, event);
      if (event.type !== 'marks') continue;
      const last = event.marks.at(-1)?.id ?? 0;
      const waves = this.sent.get(id) ?? new Map<number, number>();
      waves.set(last, now);
      const [oldest] = waves.keys();
      if (waves.size > MOST_SENT && oldest !== undefined) waves.delete(oldest);
      this.sent.set(id, waves);
    }
  }

  /**
   * Who hears what is said to everybody: whoever is in the fight, and of a floor
   * that changes also whoever only stands by, for they may walk out on to it.
   */
  private hearers(event: BossEvent): string[] {
    const fighters = this.fight?.everybody().map(({ id }) => id) ?? [];
    if (event.type === 'path') return fighters;
    return [...new Set([...fighters, ...this.watching])];
  }

  /** Whoever comes near a floor that changes is told how it is. */
  private showGround(fight: BossFight): void {
    const { arena } = this.boss;
    if (!('told' in arena)) return;
    for (const { id, x, z } of this.host.players()) {
      const near = Math.hypot(x - arena.x, z - arena.z) <= arena.told;
      if (!near) this.watching.delete(id);
      else if (!this.watching.has(id)) {
        this.watching.add(id);
        for (const event of fight.news()) this.host.tell(id, event);
      }
    }
  }

  /** Everybody who helped is paid, each their own. Those who only looked on are told that it is over. */
  private reward(fight: BossFight, now: number): void {
    const won = fight.stage === 'won';
    // Whoever only stood by is told nothing: they were fishing.
    const fighters = fight.everybody().filter(({ id }) => fight.tookPart(id));
    for (const { id, hits } of fighters) {
      this.host.pay(id, {
        boss: this.boss,
        fight: this.fightId,
        won,
        helped: fight.helped(id),
        prize: won ? this.boss.prizes.won : this.boss.prizes.lost,
        hits,
        seconds: Math.round(now - fight.startedAt),
        fighters: fighters.length,
      });
    }
  }

  private sleep(won: boolean, now: number): void {
    if (this.fight) this.warmUntil = now + (this.boss.seconds.warm ?? 0);
    this.letGoOfWater(now);
    this.fight = undefined;
    this.risesAt = undefined;
    this.state.fighters.clear();
    this.sent.clear();
    this.stir.reset(won, now);
    this.state.stir = Math.round(this.stir.share * 1000) / 1000;
    this.enter('asleep', now);
  }

  /** Sent to sleep before its time, it leaves the water to the song as well. */
  private letGoOfWater(now: number): void {
    const { nave } = this;
    if (!nave || nave.holds.ends !== undefined) return;
    this.nave = { ...nave, now, holds: { ...nave.holds, ends: now } };
    for (const id of this.watching) this.host.tell(id, { type: 'nave', ...this.nave });
  }

  // -------------------------------------------------------------- the shared state

  private enter(mood: BossState['mood'], now: number): void {
    this.state.mood = mood;
    this.moodAt = now;
    this.state.since = 0;
    if (mood === 'called') {
      this.state.phase = 0;
      this.state.strength = 1;
      this.state.turn = 0;
      this.state.facing = this.boss.ground === 'ring' ? this.boss.arena.way.angle : 0;
    }
  }

  /** What changes by the second. */
  private write(now: number): void {
    this.wroteAt = now;
    const until = this.fight
      ? this.fight.startedAt + this.boss.seconds.stays
      : (this.risesAt ?? now);
    this.state.since = Math.min(65_535, Math.floor(now - this.moodAt));
    this.state.left = Math.max(0, Math.ceil(until - now));
  }

  private show(fight: BossFight, now: number): void {
    const { state } = this;
    state.phase = fight.phase;
    // In steps, so that it is not sent afresh twenty times a second.
    const strength = Math.max(0, Math.ceil(fight.strength * 400) / 400);
    if (strength !== state.strength) state.strength = strength;
    state.facing = fight.facing;
    state.turn = fight.turn;
    for (const { id, flames, downUntil } of fight.everybody()) {
      if (!fight.tookPart(id)) continue;
      const shown = state.fighters.get(id) ?? new BossFighterState();
      shown.flames = flames;
      const line = fight.hasLine(id);
      if (line !== shown.line) this.host.line(id, line ? fight.headAt() : undefined);
      shown.line = line;
      shown.down = downUntil !== undefined && now < downUntil;
      if (!state.fighters.has(id)) state.fighters.set(id, shown);
    }
  }

  /** Keeps who is inside the gate, so that it lets them out whatever happens. */
  private letOut(): void {
    if (!this.awake && this.passed.size === 0) return;
    for (const { id, x, z, onFoot } of this.host.players()) {
      if (onFoot && isOnGround(this.boss, { x, z })) this.passed.add(id);
      else this.passed.delete(id);
    }
  }
}
