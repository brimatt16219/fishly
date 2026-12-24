import { type BirdRules, INSIDE_ROOMS, type OutlineId } from '@fishly/content';
import {
  BIRD_RECORD,
  type BirdKept,
  type BirdMessage,
  type BirdProblem,
  type BirdRequest,
  type BirdView,
  birdFish,
  birdLooks,
  birdRecord,
  birdRested,
  birdSpent,
  callFell,
  type DivedInto,
  type DiveEnd,
  diveUnder,
  type HauledFish,
  insideAt,
  type QuestRecord,
  ROOM,
  readBird,
  readBirdRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { Passers, SkyOver } from './Passers.ts';

/** How much farther off than its page thinks a bird may be let go, in metres: its keeper may have been carried on. */
const REACH_SLACK = 1.5;
/** One skimmer is enough within so many metres of a player. */
const SKIMS_APART = 26;
/** Spots looked at for one, before it is left for the next second. */
const TRIES = 6;

/** What the room does for it. */
export interface BirdWorld {
  passers: () => Passers;
  /** Seconds, on the clock the passers go by. */
  now: () => number;
  /** The water at a spot as everybody has it, and the sky over it. */
  waterAt: (x: number, z: number) => { area: DivedInto['area']; habitat: string } | undefined;
  skyAt: (x: number, z: number) => SkyOver;
  isLava: (x: number, z: number) => boolean;
  isStorm: () => boolean;
  /** Whether fish come by themselves. */
  swims: () => boolean;
  seed: () => number;
  later: (task: () => void, ms: number) => () => void;
  /** Whether a player is under way, or where a boss fights. */
  isMoving: (seat: Seat) => boolean;
  isFighting: (seat: Seat) => boolean;
  /** Puts what it brought into the bag and the book, and saves it with the bird's own record. */
  keep: (seat: Seat, fish: HauledFish, record: QuestRecord) => void;
}

interface Dive {
  seed: number;
  x: number;
  z: number;
  /** Falling, under water with something or nothing in its bill yet, or shining. */
  stage: 'falls' | 'under' | 'shines';
  shineAt: number;
  fish?: HauledFish;
  stop: () => void;
}

interface Owned {
  kept: BirdKept;
  dive?: Dive;
  /** What the page was last told, so that it is told again only of news. */
  told?: string;
}

/**
 * Everybody's diving birds (`packages/shared/src/bird.ts`): where one may be let go, which
 * fish it comes down on, when the water shines and whether the press came in time. The
 * page is told that a bird drops, that its own has something, and how it ended: never what
 * it has before it is up, nor when the shine will come. One dive is all decided by its seed.
 */
export class Birds {
  private readonly room: Around;
  private readonly world: BirdWorld;
  private readonly birds = new Map<string, Owned>();
  /** How often each school has been dived into. */
  private readonly dips = new Map<number, number>();
  /** When a skimmer next comes by each player. */
  private readonly due = new Map<string, number>();

  constructor(room: Around, world: BirdWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): BirdRules {
    return this.room.content.bird;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === BIRD_RECORD);
    this.birds.set(seat.id, { kept: readBird(this.rules, record) });
    this.tell(seat);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const own = this.birds.get(seat.id);
    if (own) delete own.told;
    this.tell(seat);
  }

  gone(seat: Seat): void {
    const own = this.birds.get(seat.id);
    this.birds.delete(seat.id);
    this.due.delete(seat.id);
    if (!own?.dive) return;
    own.dive.stop();
    // The dive was one all the same.
    this.save(seat, own.kept);
  }

  /** Whether a player has it: for good, or for as long as an errand lends it to them. */
  has(seat: Seat): BirdView['has'] | undefined {
    const { id, tale } = this.rules;
    if (seat.bag.ownsMade('key', id)) return 'own';
    const at = seat.quests.stepOf(tale.quest);
    return at && at.record.step >= tale.from ? 'lent' : undefined;
  }

  /** The plumage others see on a player's shoulder, or nothing. */
  private shown(seat: Seat, kept: BirdKept): string {
    return this.has(seat) && kept.out ? kept.look : '';
  }

  view(seat: Seat): BirdView | null {
    const has = this.has(seat);
    const own = this.birds.get(seat.id);
    if (!has || !own) return null;
    const { kept } = own;
    const { name, look, out, brought } = kept;
    const { left, next } = birdRested(this.rules, kept, Date.now());
    return { has, name, look, looks: this.looks(seat, kept), out, brought, left, next };
  }

  private looks(seat: Seat, { brought }: BirdKept): string[] {
    const page = this.room.content.fish.filter(
      ({ id, area }) => area === this.rules.only.area && (seat.book.get(id)?.catches ?? 0) > 0,
    ).length;
    return birdLooks(this.rules, brought, page);
  }

  /** Tells the page of its bird if anything is new, and everybody what sits on the shoulder. */
  tell(seat: Seat): void {
    const own = this.birds.get(seat.id);
    if (!own) return;
    const player = this.room.player(seat.id);
    const shown = this.shown(seat, own.kept);
    if (player && player.bird !== shown) player.bird = shown;
    const bird = this.view(seat);
    // How long until the next dive goes down by itself on the page.
    const word = JSON.stringify({ ...bird, next: bird?.next == null });
    if (word === own.told) return;
    own.told = word;
    this.send(seat, { type: 'bird', bird });
  }

  private send(seat: Seat, message: BirdMessage): void {
    this.room.send(seat, ROOM.bird, message);
  }

  private sendAll(message: BirdMessage): void {
    for (const seat of this.room.seats()) this.send(seat, message);
  }

  private save(seat: Seat, kept: BirdKept): void {
    const record = birdRecord(kept);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  // ---------------------------------------------------------------- what its keeper asks

  receive(seat: Seat, raw: unknown): void {
    const request = readBirdRequest(raw);
    const own = this.birds.get(seat.id);
    if (!request || !own) return;
    // Nothing may come into the bag while it is being traded out of, not even off a dive under way.
    const problem = this.room.isTrading(seat)
      ? 'trading'
      : this.has(seat)
        ? this.handle(seat, own, request)
        : 'unknown';
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, own: Owned, request: BirdRequest): BirdProblem | undefined {
    switch (request.type) {
      case 'dive':
        return this.letGo(seat, own, request);
      case 'call':
        this.call(seat, own);
        return undefined;
      default:
        break;
    }
    // Until it is theirs it has the name it came with, and goes nowhere else.
    if (this.has(seat) !== 'own') return 'unknown';
    const { kept } = own;
    if (request.type === 'name') {
      if (!this.rules.names.includes(request.name)) return 'unknown';
      own.kept = { ...kept, name: request.name };
    } else if (request.type === 'look') {
      if (!this.looks(seat, kept).includes(request.look)) return 'unknown';
      own.kept = { ...kept, look: request.look };
    } else {
      if (own.dive) return undefined;
      own.kept = { ...kept, out: request.out };
    }
    this.save(seat, own.kept);
    this.tell(seat);
    return undefined;
  }

  /** Why it will not go, whatever is under it. */
  private whyNot(seat: Seat, own: Owned, { x, z }: { x: number; z: number }) {
    const { room, world } = this;
    const { placed } = seat;
    if (!own.kept.out) return 'unknown';
    if (seat.inside || insideAt(INSIDE_ROOMS, placed.x, placed.z)) return 'indoors';
    if (world.isStorm()) return 'storm';
    if (world.isFighting(seat)) return 'fight';
    if (world.isMoving(seat)) return 'moving';
    if (!seat.host.idle) return 'fishing';
    if (Math.hypot(x - placed.x, z - placed.z) > this.rules.reach.most + REACH_SLACK) return 'far';
    if (world.isLava(x, z)) return 'lava';
    if (insideAt(INSIDE_ROOMS, x, z) || !world.waterAt(x, z)) return 'water';
    return seat.bag.full ? 'bag' : undefined;
  }

  private letGo(seat: Seat, own: Owned, at: { x: number; z: number }): BirdProblem | undefined {
    if (own.dive) return undefined;
    const problem = this.whyNot(seat, own, at);
    if (problem) return problem;
    const spent = birdSpent(this.rules, own.kept, Date.now());
    if (!spent) return 'tired';
    own.kept = spent;
    const { fall } = this.rules;
    own.dive = {
      seed: this.world.seed(),
      x: at.x,
      z: at.z,
      stage: 'falls',
      shineAt: 0,
      stop: this.world.later(() => this.splash(seat, own), fall * 1000),
    };
    this.sendAll({ type: 'dives', by: seat.id, x: at.x, z: at.z });
    this.tell(seat);
    return undefined;
  }

  private splash(seat: Seat, own: Owned): void {
    const { dive } = own;
    if (!dive) return;
    const { world, rules } = this;
    const { birdOdds: odds } = this.room.content;
    const { x, z, seed } = dive;
    const now = world.now();
    const passers = world.passers();
    const near = passers.near(x, z, now, rules.strike);
    const under = near.find(({ kind }) => kind !== 'great');
    if (!under) {
      if (near.length === 0) this.frighten(x, z, now);
      this.end(seat, own, near.length > 0 ? 'great' : 'nothing');
      return;
    }
    const fish = birdFish(
      this.room.content,
      { ...under.water, ...world.skyAt(x, z) },
      under.kind,
      seed,
    );
    // All that lives there is too heavy, or somebody else's line was quicker.
    if (!fish || !passers.take(under.id, under.fish)) {
      this.end(seat, own, fish ? 'nothing' : 'great');
      return;
    }
    const dips = (this.dips.get(under.id) ?? 0) + 1;
    this.dips.set(under.id, dips);
    if (dips >= odds.bears && passers.flee(under.id)) this.dips.delete(under.id);
    if (this.dips.size > 200) this.dips.clear();
    const seconds = diveUnder(odds, seed);
    dive.stage = 'under';
    dive.fish = fish;
    dive.shineAt = now + seconds;
    dive.stop = world.later(() => this.shine(seat, own), seconds * 1000);
  }

  /** What a splash that hit nothing sends off: whatever lay just beside it. */
  private frighten(x: number, z: number, now: number): void {
    const passers = this.world.passers();
    const { frightens } = this.room.content.birdOdds;
    const ids = passers
      .near(x, z, now, frightens)
      .flatMap(({ id, kind }) => (kind === 'great' ? [] : id));
    for (const id of new Set(ids)) passers.flee(id);
  }

  private shine(seat: Seat, own: Owned): void {
    const { dive, dive: { stage } = {} } = own;
    if (!dive || stage !== 'under') return;
    dive.stage = 'shines';
    dive.shineAt = this.world.now();
    const waits = this.rules.shines + this.room.content.birdOdds.late;
    dive.stop = this.world.later(() => this.end(seat, own, 'eaten'), waits * 1000);
    this.send(seat, { type: 'shines' });
  }

  private call(seat: Seat, own: Owned): void {
    const { dive } = own;
    // A second press as it drops is a slip of the thumb.
    if (!dive || dive.stage === 'falls') return;
    const after = dive.stage === 'shines' ? this.world.now() - dive.shineAt : -1;
    const fell = callFell(this.rules, this.room.content.birdOdds, after);
    this.end(seat, own, fell === 'late' ? 'eaten' : fell);
  }

  private end(seat: Seat, own: Owned, end: DiveEnd): void {
    const { dive } = own;
    if (!dive) return;
    dive.stop();
    delete own.dive;
    // The bag was filled meanwhile by something else: the bird has found a place for it.
    const isCaught = end === 'caught' && dive.fish !== undefined && !seat.bag.full;
    this.sendAll({ type: 'up', by: seat.id, end: end === 'caught' && !isCaught ? 'eaten' : end });
    if (isCaught && dive.fish) {
      own.kept = { ...own.kept, brought: own.kept.brought + 1 };
      this.world.keep(seat, dive.fish, birdRecord(own.kept));
    } else this.save(seat, own.kept);
    this.tell(seat);
  }

  // ---------------------------------------------------------------- what only it can catch

  /** Once a second: birds rest, and skimmers come by whoever is about, sooner for a bird that is ready. */
  tick(): void {
    for (const seat of this.room.seats()) {
      this.tell(seat);
      if (this.world.swims()) this.skim(seat);
    }
  }

  private skim(seat: Seat): void {
    if (seat.inside || this.world.isMoving(seat)) return;
    const { skims } = this.room.content.birdOdds;
    const now = this.world.now();
    const bird = this.view(seat);
    const between = ({ least, most }: { least: number; most: number }): number =>
      least + (most - least) * Math.random();
    const next = between(bird?.out && bird.left > 0 ? skims.ready : skims.every);
    const at = this.due.get(seat.id);
    if (at === undefined || at - now > next * 2) this.due.set(seat.id, now + next);
    if (at === undefined || now < at) return;
    const passers = this.world.passers();
    const { x, z } = seat.placed;
    const isThere = passers
      .seen(now)
      .some(
        ({ kind, at: its }) => kind === 'skim' && Math.hypot(its.x - x, its.z - z) < SKIMS_APART,
      );
    if (!isThere) {
      const kind: OutlineId = 'skim';
      const count = Math.random() < skims.alone ? 1 : skims.several;
      let came = false;
      for (let i = 0; i < TRIES && !came; i++) {
        const turn = Math.random() * Math.PI * 2;
        const off = between(skims.off);
        const spot = { x: x + Math.sin(turn) * off, z: z + Math.cos(turn) * off };
        const lasts = between(skims.lasts);
        came = passers.call(spot.x, spot.z, now, { kind, count, lasts }) !== undefined;
      }
      // Far from any water it is tried again, but not every second.
      if (!came) {
        this.due.set(seat.id, now + 5);
        return;
      }
    }
    this.due.set(seat.id, now + next);
  }

  // ---------------------------------------------------------------- development

  /** Rests a bird at once. */
  rest(seat: Seat): void {
    const own = this.birds.get(seat.id);
    if (!own) return;
    own.kept = { ...own.kept, left: this.rules.dives };
    this.tell(seat);
  }
}
