import type { AreaId, Rod, RodStats, Season, TimeOfDay, Weather } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  baitKept,
  type Catch,
  type CaughtFish,
  type ClientMessage,
  castLanding,
  coatBoost,
  type Fight,
  type LandedIn,
  type Loadout,
  levelAt,
  loadoutStats,
  markOf,
  masterySale,
  masteryTier,
  pageFinished,
  quickReels,
  type ReelResult,
  type ReelSetup,
  replayReel,
  rollCatch,
  rollNibbles,
  rollVariant,
  type ServerMessage,
  type Standing,
  saleValue,
  startFight,
  stream,
  type Tell,
  tellOf,
  variantPrices,
  weatherKind,
} from '@fishly/shared';
import type { FightTrace } from '../watching/signs.ts';
import type { WatchSight } from '../watching/Watch.ts';
import { readClientMessage } from './readMessage.ts';

/** Seconds of the fish's path the browser is given ahead of time. */
const LEAD_SECONDS = 1.5;
/** How often more of the path is sent, in milliseconds. */
const STREAM_MS = 500;
/**
 * A fight cannot be played faster than time passes. This many seconds are
 * allowed for clocks that disagree a little.
 */
const EARLY_SECONDS = 0.5;
/** After the longest a fight can last, the server waits this long for the browser to report. */
const OVERDUE_SECONDS = 10;
/**
 * How far behind real time a reel press may arrive, in seconds. On a slow
 * connection presses arrive late, and a cheat could slow its clock to get
 * longer to react; past this the fish is lost. The owner chose 2 seconds.
 */
export const LATE_SECONDS = 2;

/** The water where a bobber landed, and the conditions over it. */
export interface Water {
  area: AreaId;
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  /** Where fish bite sooner: what the wait for a bite is multiplied by. */
  wait?: number;
  /** What the player is told of why they do: a shoal, or the drifting light. */
  shoal?: boolean;
  light?: boolean;
  /** Whether the Spirit Bell has the past standing: some fish bite only then. */
  past?: boolean;
}

/**
 * What other players may see of this player's fishing. Nothing here names a
 * fish until `landed`, which comes after the player's own reveal.
 */
export type Sight =
  /** A bobber is on the water here. */
  | { type: 'out'; x: number; z: number }
  | { type: 'bite'; tell: Tell }
  | { type: 'fight' }
  /** The line is in, however the cast ended. */
  | { type: 'stowed' }
  /** `level`: the level the catch took the player to, when it raised it. */
  | { type: 'landed'; fish: CaughtFish; level?: number };

/** Where a player stood when they joined, from the database. */
export interface Progress {
  xp: number;
  /** Every species caught before, how many of each, and how many since its last Shiny one. */
  book: Iterable<{ fishId: string; catches: number; sinceShiny: number }>;
  rodId: string;
}

/** Something to save. The host keeps its own count; the room writes these to the database. */
export type Change =
  | { type: 'catch'; fish: CaughtFish; water?: LandedIn; owedBy?: string }
  | { type: 'rod'; rodId: string };

export interface HostOptions {
  content: Content;
  send: (message: ServerMessage) => void;
  /** Runs a task after some milliseconds, and gives a way to call it off. */
  later: (task: () => void, ms: number) => () => void;
  /** Milliseconds since any fixed moment. */
  now: () => number;
  /** A fresh whole-number seed from real randomness. */
  seed: () => number;
  /** The water at a spot, or nothing where a bobber thrown from `from` cannot be fished. */
  waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
  /** Told what others may see, for the room to show them. */
  show?: (sight: Sight) => void;
  /** Where the player starts. A new player, or one nothing is saved for, starts at nothing. */
  progress?: Progress;
  /** Told of each change worth saving. */
  save?: (change: Change) => void;
  /** Whether the fish bag has no room: a cast is refused until it has. */
  bagFull?: () => boolean;
  /** The bait and charms in use now, taken at each cast. Without this, none. */
  loadout?: () => Loadout;
  /** Told that a bite has taken a piece of this bait. */
  baitTaken?: (baitId: string) => void;
  /** Why nothing can be cast just now, in words for the player, such as on a moving boat. */
  held?: () => string | undefined;
  /** A coat the next fish is owed, and by which boss, whatever else it would have worn. */
  owedCoat?: () => { coat: string; boss: string } | undefined;
  /** Whether the player owns a rod. Without this, every rod may be taken up. */
  owns?: (rodId: string) => boolean;
  /**
   * Where the room has the player standing. A cast from farther than
   * `CAST_REACH` from there is refused, so nobody casts from where they are
   * not. Without this, a cast is taken from where it says.
   */
  standing?: () => { x: number; z: number };
  /** Told how the player casts, strikes and reels. It decides nothing here. */
  watch?: WatchSight;
}

/**
 * How far from where the room has a player a cast may start, in metres: the
 * room hears of each step a moment after the browser takes it.
 */
export const CAST_REACH = 1.5;

/** What the player is told when a full bag stops a cast. */
export const BAG_FULL = 'Your bag is full. Sell fish at the merchant, or let one go.';

/** A trace while it is being written. */
type Traced = {
  -readonly [K in keyof FightTrace]: FightTrace[K] extends readonly (infer T)[]
    ? T[]
    : FightTrace[K];
};

type Stage = 'idle' | 'waiting' | 'biting' | 'fighting';

interface Hooked {
  seed: number;
  fish: Catch;
  /** The water, the hour and the weather it was cast in. */
  water: Water;
  /** The bait and charms it was cast with, and the rod's stats with theirs and the weather's added. */
  loadout: Loadout;
  stats: RodStats;
  /** The coat the rod it was cast with can give. */
  rodCoat: Rod['coat'];
}

interface Fighting {
  setup: ReelSetup;
  /** The path as it is sent to the browser. The replay makes its own. */
  stream: Fight['path'];
  /** Steps of the path sent so far. */
  sent: number;
  startedAt: number;
  toggles: number[];
  /** Milliseconds from the bite to the press that began it. */
  strike: number;
}

/**
 * One player's fishing, as the server runs it: it rolls the catch, keeps it
 * to itself, times the nibbles and the bite, sends the fish's path a little
 * ahead during the fight, and decides the result by replaying the player's
 * input. The browser is told the species only in the result.
 *
 * It knows nothing about how messages travel or how time is kept: those are
 * handed in, so the game room runs it unchanged and tests can move the
 * clock by hand.
 */
export class FishingHost {
  private readonly options: HostOptions;
  private stage: Stage = 'idle';
  private rod: Rod;
  private totalXp = 0;
  /** Catches of each species, by fish id. */
  private readonly caught = new Map<string, number>();
  /** Catches of each species since its last Shiny one, by fish id. */
  private readonly sinceShiny = new Map<string, number>();
  private hooked: Hooked | undefined;
  private fighting: Fighting | undefined;
  private pending: (() => void)[] = [];
  /** When the bite was sent, and when the last line came in. */
  private bittenAt = 0;
  private stowedAt: number | undefined;

  constructor(options: HostOptions) {
    this.options = options;
    const first = options.content.rods[0];
    if (!first) throw new Error('The game data has no rods');
    this.rod = first;
    const progress = options.progress;
    if (progress) {
      this.totalXp = progress.xp;
      for (const { fishId, catches, sinceShiny } of progress.book) {
        this.caught.set(fishId, catches);
        this.sinceShiny.set(fishId, sinceShiny);
      }
      // A rod since taken out of the game leaves the first one in hand.
      this.rod = options.content.rods.find((rod) => rod.id === progress.rodId) ?? first;
    }
  }

  /** Greets a browser that has just connected. */
  start(): void {
    this.options.send({ type: 'welcome', rodId: this.rod.id, standing: this.standing() });
  }

  /** Takes whatever a browser sent. Anything not understood is dropped. */
  receive(raw: unknown): void {
    const message = readClientMessage(raw);
    if (message) this.handle(message);
  }

  /** Stops every timer. Call when the browser goes away. */
  close(): void {
    this.reset();
  }

  /**
   * The browser's connection dropped. Whatever was on the line is gone; the
   * browser, cut off, cannot be told, and works it out for itself.
   */
  drop(): void {
    this.reset();
  }

  /** A fish is at the hook or on the line: the player must not be moved under it. */
  get busy(): boolean {
    return this.stage === 'biting' || this.stage === 'fighting';
  }

  /** The line is in, and nothing is being cast. */
  get idle(): boolean {
    return this.stage === 'idle';
  }

  /** Brings the line in for a reason that is not the player's, and tells them. */
  pullIn(reason: string): void {
    const { stage } = this;
    if (stage === 'idle') return;
    this.reset();
    // Each in the way the page already takes the end of that stage.
    if (stage === 'fighting') this.options.send({ type: 'result', outcome: 'escaped' });
    else if (stage === 'biting') this.options.send({ type: 'missed' });
    else this.options.send({ type: 'refused', reason });
  }

  private handle(message: ClientMessage): void {
    switch (message.type) {
      case 'cast':
        this.cast(message.x, message.z, message.facing, message.power);
        break;
      case 'hook':
        if (this.stage !== 'biting') break;
        this.options.watch?.strike(this.options.now() - this.bittenAt);
        // Only now, with the fish hooked, may the browser learn it was one they have mastered.
        if (this.quickReels()) this.land(true, true);
        else this.startFight();
        break;
      case 'input':
        this.input(message.step);
        break;
      case 'done':
        if (this.stage === 'fighting') this.decide();
        break;
      case 'cancel':
        this.reset();
        break;
      case 'equip':
        this.equip(message.rodId);
        break;
    }
  }

  private cast(x: number, z: number, facing: number, power: number): void {
    // A new cast ends whatever the last one was doing.
    this.reset();
    const { content, send } = this.options;
    if (this.options.bagFull?.()) {
      send({ type: 'refused', reason: BAG_FULL });
      return;
    }
    const held = this.options.held?.();
    if (held) {
      send({ type: 'refused', reason: held });
      return;
    }
    const standing = this.options.standing?.();
    if (standing && Math.hypot(x - standing.x, z - standing.z) > CAST_REACH) {
      send({ type: 'refused', reason: 'Cast from where you are standing.' });
      return;
    }
    const spot = castLanding(x, z, facing, power, content.cast);
    const water = this.options.waterAt(spot.x, spot.z, { x, z });
    if (!water) {
      send({ type: 'refused', reason: 'The bobber did not land in water.' });
      return;
    }
    const seed = this.options.seed();
    const loadout = this.options.loadout?.() ?? { charms: [] };
    const sky = weatherKind(content.weather, water.weather);
    const stats = loadoutStats(this.rod.stats, loadout, water.time, sky, water.area);
    const bait = loadout.bait?.id;
    const fish = rollCatch(content, { ...water, rod: stats, ...(bait && { bait }) }, seed);
    if (!fish) {
      send({ type: 'refused', reason: 'Every fish in this water is too heavy for this rod.' });
      return;
    }
    this.hooked = { seed, fish, water, loadout, stats, rodCoat: this.rod.coat };
    this.stage = 'waiting';
    const { stowedAt } = this;
    const pause = stowedAt === undefined ? undefined : this.options.now() - stowedAt;
    this.options.watch?.cast(power, pause);
    const { habitat, shoal, light } = water;
    send({ type: 'fishing', habitat, ...(shoal && { shoal }), ...(light && { light }) });
    this.options.show?.({ type: 'out', x: spot.x, z: spot.z });

    // The wait starts when the bobber lands.
    const flight = content.cast.flightSeconds * 1000;
    for (const at of rollNibbles(seed, fish.waitMs, content.rules)) {
      this.after(flight + at, () => send({ type: 'nibble' }));
    }
    this.after(flight + fish.waitMs, () => this.bite());
  }

  private bite(): void {
    const { content, send } = this.options;
    const hooked = this.hooked;
    if (!hooked) return;
    const secret = content.secrets[hooked.fish.fishId];
    if (!secret) throw new Error(`Fish ${hooked.fish.fishId} has no secret half`);
    this.clearTimers();
    this.stage = 'biting';
    const tell = tellOf(hooked.fish.grams, secret.fight.behaviours, content.rules);
    send({ type: 'bite', tell });
    this.bittenAt = this.options.now();
    this.options.show?.({ type: 'bite', tell });
    // The bite takes the bait, whatever becomes of the fish. Pulled in before this, it is kept.
    const { bait } = hooked.loadout;
    if (bait && stream(hooked.seed, 'bait kept')() >= baitKept(hooked.loadout)) {
      this.options.baitTaken?.(bait.id);
    }
    // The player's window on their own screen, and time for the connection both ways.
    this.after((content.cast.hookSeconds + content.rules.bite.lateSeconds) * 1000, () => {
      this.reset();
      send({ type: 'missed' });
    });
  }

  /** Whether the fish on the hook is one this player lands without a fight. */
  private quickReels(): boolean {
    const { content } = this.options;
    const species = content.fish.find((entry) => entry.id === this.hooked?.fish.fishId);
    if (!species) return false;
    return quickReels(species.rarity, this.caught.get(species.id) ?? 0, content.book);
  }

  private startFight(): void {
    const { content, send, now } = this.options;
    const hooked = this.hooked;
    if (!hooked) return;
    this.clearTimers();
    const { setup, path } = startFight(content, hooked.fish.fishId, hooked.stats, hooked.seed);
    const fighting: Fighting = {
      setup,
      stream: path,
      sent: 0,
      startedAt: now(),
      toggles: [],
      strike: now() - this.bittenAt,
    };
    this.fighting = fighting;
    this.stage = 'fighting';
    send({ type: 'fight', setup, path: this.take(fighting, this.lead(setup)) });
    this.options.show?.({ type: 'fight' });
    this.after(STREAM_MS, () => this.sendPath());
    // A browser that never reports back has lost the fish.
    this.after((setup.mostSteps / setup.stepsPerSecond + OVERDUE_SECONDS) * 1000, () => {
      this.reset();
      send({ type: 'result', outcome: 'escaped' });
    });
  }

  /** Sends the path far enough to stay a little ahead of the fight. */
  private sendPath(): void {
    const fighting = this.fighting;
    if (!fighting) return;
    const { setup } = fighting;
    const played = ((this.options.now() - fighting.startedAt) / 1000) * setup.stepsPerSecond;
    const wanted = Math.min(setup.mostSteps, Math.ceil(played) + this.lead(setup));
    if (wanted > fighting.sent) {
      const from = fighting.sent;
      this.options.send({ type: 'path', from, path: this.take(fighting, wanted - from) });
    }
    if (fighting.sent < setup.mostSteps) this.after(STREAM_MS, () => this.sendPath());
  }

  private lead(setup: ReelSetup): number {
    return Math.round(LEAD_SECONDS * setup.stepsPerSecond);
  }

  private take(fighting: Fighting, count: number): number[] {
    const steps: number[] = [];
    for (let i = 0; i < count; i++) steps.push(fighting.stream.next());
    fighting.sent += count;
    return steps;
  }

  private input(step: number): void {
    const fighting = this.fighting;
    if (!fighting) return;
    const last = fighting.toggles[fighting.toggles.length - 1] ?? -1;
    // Out of order, or on a step whose fish has not been sent yet: not a record this game makes.
    if (step <= last || step >= fighting.sent) {
      this.lose();
      return;
    }
    if (this.behind(fighting, step) > LATE_SECONDS) {
      this.lose(true);
      return;
    }
    fighting.toggles.push(step);
  }

  /** Replays the fight from the player's input and says how it ended. */
  private decide(): void {
    const { content, now } = this.options;
    const hooked = this.hooked;
    const fighting = this.fighting;
    if (!hooked || !fighting) return;
    const { setup } = fighting;
    // A fresh path from the same seed: the one sent to the browser has moved on.
    const fresh = startFight(content, hooked.fish.fishId, hooked.stats, hooked.seed).path;
    const trace = { setup, fish: [], bar: [], speed: [], held: [] } as Traced;
    let result: ReelResult;
    try {
      result = replayReel(setup, fresh, fighting.toggles, setup.mostSteps, (state, fish, held) => {
        trace.fish.push(markOf(fish));
        trace.bar.push(state.bar);
        trace.speed.push(state.barSpeed);
        trace.held.push(held);
      });
    } catch {
      this.lose();
      return;
    }
    this.options.watch?.fight(trace, {
      fishId: hooked.fish.fishId,
      seed: hooked.seed,
      rod: hooked.stats,
      toggles: [...fighting.toggles],
      strike: Math.round(fighting.strike),
      landed: result.outcome === 'landed',
    });
    const passed = ((now() - fighting.startedAt) / 1000 + EARLY_SECONDS) * setup.stepsPerSecond;
    if (result.outcome !== 'landed' || result.steps > passed) {
      this.lose();
      return;
    }
    // Played slower than real time: the end came too long after it should have.
    if (this.behind(fighting, result.steps) > LATE_SECONDS) {
      this.lose(true);
      return;
    }
    this.land(result.clean, false);
  }

  /** The hooked fish is the player's: counts it, saves it, and tells everyone. */
  private land(clean: boolean, quick: boolean): void {
    const { content, send } = this.options;
    if (!this.hooked) return;
    const { fish, seed, water, loadout, rodCoat } = this.hooked;
    const sinceShiny = this.sinceShiny.get(fish.fishId) ?? 0;
    const owed = this.options.owedCoat?.();
    const rolled = rollVariant(
      content,
      {
        area: water.area,
        time: water.time,
        weather: water.weather,
        season: water.season,
        clean,
        sinceShiny,
        coatBoost: coatBoost(loadout),
        ...(loadout.bait?.coat && { baitCoat: loadout.bait.coat }),
        ...(rodCoat && { rodCoat }),
      },
      seed,
    );
    const variant = owed ? { ...rolled, coat: owed.coat } : rolled;
    this.sinceShiny.set(fish.fishId, variant.shiny ? 0 : sinceShiny + 1);
    const xp = clean ? fish.cleanXp : fish.xp;
    const before = this.caught.get(fish.fishId) ?? 0;
    const catches = before + 1;
    const isNew = before === 0;
    const tier = masteryTier(catches, content.book);
    const levelBefore = this.level;
    this.caught.set(fish.fishId, catches);
    this.totalXp += xp;
    this.reset();
    const species = content.fish.find((entry) => entry.id === fish.fishId);
    const pageDone =
      isNew && species && pageFinished(content.fish, species.area, (id) => this.caught.has(id));
    const caught: CaughtFish = {
      fishId: fish.fishId,
      grams: fish.grams,
      size: fish.size,
      // As the merchant will pay, with what this very catch may have earned.
      value: species
        ? saleValue(species.pricePerKg, fish.grams, content.rules, [
            ...variantPrices(variant, content.variants),
            ...masterySale(catches, content.book),
          ])
        : fish.value,
      xp,
      clean,
      isNew,
      ...(pageDone && { pageDone: true }),
      ...(tier > masteryTier(before, content.book) && { tier }),
      ...(quick && { quick: true }),
      ...variant,
    };
    const { area, habitat, time, weather } = water;
    this.options.save?.({
      type: 'catch',
      fish: caught,
      water: { area, habitat, time, weather },
      ...(owed && { owedBy: owed.boss }),
    });
    const standing = this.standing();
    send({ type: 'result', outcome: 'landed', fish: caught, standing });
    this.options.show?.(
      standing.level > levelBefore
        ? { type: 'landed', fish: caught, level: standing.level }
        : { type: 'landed', fish: caught },
    );
  }

  /** Seconds between when a step of the fight was due and now. */
  private behind(fighting: Fighting, step: number): number {
    const due = fighting.startedAt + (step / fighting.setup.stepsPerSecond) * 1000;
    return (this.options.now() - due) / 1000;
  }

  /** The fish gets away; `late` says it was the connection, not the player. */
  private lose(late = false): void {
    this.reset();
    this.options.send(
      late
        ? { type: 'result', outcome: 'escaped', late: true }
        : { type: 'result', outcome: 'escaped' },
    );
  }

  private equip(rodId: string): void {
    if (this.stage !== 'idle') return;
    const rod = this.options.content.rods.find((entry) => entry.id === rodId);
    if (!rod || this.options.owns?.(rod.id) === false) return;
    this.rod = rod;
    this.options.save?.({ type: 'rod', rodId: rod.id });
    this.options.send({ type: 'equipped', rodId: rod.id });
  }

  /** The stats of the rod in hand. */
  get rodStats(): RodStats {
    return this.rod.stats;
  }

  /** XP from something other than a catch. The room saves it. */
  gainXp(xp: number): void {
    if (xp <= 0) return;
    this.totalXp += xp;
    this.options.send({ type: 'standing', standing: this.standing() });
  }

  /** The player's level now. */
  get level(): number {
    return this.standing().level;
  }

  private standing(): Standing {
    const { level, into, needed } = levelAt(this.totalXp, this.options.content.levels);
    return { level, into, needed, species: this.caught.size };
  }

  private after(ms: number, task: () => void): void {
    this.pending.push(this.options.later(task, ms));
  }

  private clearTimers(): void {
    for (const cancel of this.pending) cancel();
    this.pending = [];
  }

  private reset(): void {
    this.clearTimers();
    if (this.stage !== 'idle') {
      this.stowedAt = this.options.now();
      this.options.show?.({ type: 'stowed' });
    }
    this.stage = 'idle';
    this.hooked = undefined;
    this.fighting = undefined;
  }
}
