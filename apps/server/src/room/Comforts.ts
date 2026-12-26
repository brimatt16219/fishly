import { type ComfortRules, GREAT_PAGE, isWonder, RARITY_IDS } from '@fishly/content';
import type { Plenty } from '@fishly/content/secret';
import {
  breakOff,
  type CaughtFish,
  CLEAN_RECORD,
  type ComfortMessage,
  type ComfortProblem,
  type ComfortRequest,
  calendarDay,
  countsForSea,
  DUSK_HOUR,
  fillShore,
  goodLeft,
  type HalfDay,
  halfDay,
  mayLay,
  newQuest,
  piecesFound,
  type QuestRecord,
  ROOM,
  readComfortRequest,
  readPieces,
  readShore,
  rollFindings,
  SEA_RECORD,
  type SeaCatch,
  SHORE_RECORD,
  type Shore,
  STAR_RECORD,
  type StarPieces,
  seaGoalOf,
  shoreFound,
  type WeatherNow,
  weekAt,
} from '@fishly/shared';
import { keepDayCatch, SeaGoals, WEEKS_KNOWN } from '../db/seaGoals.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How many shoals a player has called, kept so that the fish that went for each go in one write with it. */
const BUCKET_RECORD = 'shoal-bucket';
/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;
/** Those this near hear of a shoal that was called, in metres. */
const HEARD = 45;

/** What is asked of the room besides what everything in it may ask. */
export interface ComfortsRoom {
  hour(): number;
  weather(): string;
  /** Seconds on a clock that only goes forward. */
  now(): number;
  seed(): number;
  addDecor(seat: Seat, id: string): void;
  /** What anybody has called or let go is shown to all at once. */
  shoalsChanged(): void;
  clock?: () => number;
}

interface Called {
  id: string;
  x: number;
  z: number;
  fish: string;
  until: number;
}

interface Kept {
  star: StarPieces;
  shore: Shore;
  /** Things picked up on beaches, ever. */
  washed: number;
  buckets: number;
  /** The weeks they helped in and were not thanked for yet, and how often they were thanked. */
  helped: number[];
  thanked: number;
  run: number;
  best: number;
  savedBest: number;
  /** The heaviest they landed today. */
  heaviest: { day: string; grams: number };
}

/** The goals of all seas, one for all the rooms of a server. By their database, so that two in one process do not mix. */
const goalsOf = new WeakMap<object, SeaGoals>();

const RARE = RARITY_IDS.indexOf('rare');

/**
 * A star that comes down, three finds a day on shores one knows, a bucket that
 * calls a shoal, the goal of all seas and one's run of clean catches
 * (`packages/content/src/comforts.ts`). What is a player's own is kept as
 * quests without an end, and the database pays each of them once.
 */
export class Comforts {
  private readonly room: Around;
  private readonly host: ComfortsRoom;
  private readonly kept = new Map<string, Kept>();
  private star: { x: number; z: number; place: string } | undefined;
  private called: Called[] = [];
  private made = 0;
  /** When each player may call the next shoal, by who they are: leaving and coming back changes nothing. */
  private readonly rests = new Map<string, number>();
  private goals: SeaGoals | undefined;
  /** Until when it is a good day whatever was reached, for looking at one. */
  private feigned: number | undefined;

  constructor(room: Around, host: ComfortsRoom) {
    this.room = room;
    this.host = host;
  }

  private get rules(): ComfortRules {
    return this.room.content.comforts;
  }

  private get clock(): number {
    return this.host.clock?.() ?? Date.now();
  }

  private get seas(): SeaGoals {
    if (this.goals) return this.goals;
    const db = this.room.store?.db;
    const known = db && goalsOf.get(db);
    this.goals = known ?? new SeaGoals(db, this.rules.everySea, () => this.clock);
    if (db && !known) goalsOf.set(db, this.goals);
    return this.goals;
  }

  /** The most clean catches a player has had in a row. */
  cleanRun(seat: Seat): number {
    return this.kept.get(seat.id)?.best ?? 0;
  }

  // ------------------------------------------------------------ coming and going

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = (id: string): Pick<QuestRecord, 'count' | 'found'> =>
      quests.find(({ quest }) => quest === id) ?? { count: 0, found: [] };
    const star = saved(STAR_RECORD);
    const shore = saved(SHORE_RECORD);
    const sea = saved(SEA_RECORD);
    const { count: best } = saved(CLEAN_RECORD);
    const oldest = weekAt(this.clock).week - WEEKS_KNOWN;
    this.kept.set(seat.id, {
      star: readPieces(star.count, star.found),
      shore: readShore(this.rules.shore, shore.found),
      washed: shore.count,
      buckets: saved(BUCKET_RECORD).count,
      helped: sea.found.map(Number).filter((week) => Math.abs(week) >= oldest),
      thanked: sea.count,
      run: 0,
      best,
      savedBest: best,
      heaviest: { day: '', grams: 0 },
    });
    this.fill(seat);
    this.greet(seat);
  }

  /** Tells a page all of it, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    this.tell(seat, { type: 'star', at: this.star ?? null });
    this.tell(seat, { type: 'shore', lies: kept.shore.lies });
    this.tell(seat, { type: 'run', run: kept.run, best: kept.best });
    this.tellSea(seat, kept);
  }

  left(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (kept) this.keepBest(seat, kept);
    this.kept.delete(seat.id);
  }

  /** Once a second. */
  tick(): void {
    this.moveStar();
    const now = this.host.now();
    const before = this.called.length;
    this.called = this.called.filter(({ until }) => until > now);
    if (this.called.length < before) this.host.shoalsChanged();
    const { week } = weekAt(this.clock);
    const looks = this.seas.tick(week);
    if (looks) this.room.run('counting the goal of all seas', () => looks);
    for (const seat of this.room.seats()) {
      this.fill(seat);
      this.thank(seat);
    }
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readComfortRequest(raw);
    const kept = this.kept.get(seat.id);
    if (!request || !kept) return;
    if (request.type === 'everySea') {
      this.tellSea(seat, kept);
      return;
    }
    const problem = this.room.isTrading(seat) ? 'trading' : this.does(seat, kept, request);
    if (!problem) return;
    const wait = (this.rests.get(this.ownerOf(seat)) ?? 0) - this.host.now();
    const seconds = problem === 'rests' ? { seconds: Math.ceil(wait) } : {};
    this.tell(seat, { type: 'refused', problem, ...seconds });
  }

  private does(seat: Seat, kept: Kept, request: ComfortRequest): ComfortProblem | undefined {
    if (request.type === 'star') return this.takePiece(seat, kept);
    if (request.type === 'shore') return this.pickUp(seat, kept, request.spot);
    if (request.type === 'bucket') return this.throwIn(seat, kept, request);
    return undefined;
  }

  // ------------------------------------------------------------ the star

  /** What the weather is at a dusk or a dawn: stars fall every night of a good day, unless somebody has wished for something else. */
  turned(half: HalfDay, due: WeatherNow, shown: WeatherNow): WeatherNow {
    const wished = shown.weather !== due.weather;
    if (half !== 'night' || wished || this.goodSeconds() <= 0) return shown;
    return { ...shown, weather: this.rules.star.weather };
  }

  private goodSeconds(): number {
    const now = this.clock;
    const feigned = Math.max(0, (this.feigned ?? 0) - now);
    const left = goodLeft(this.rules.everySea, this.seas.lastReached, now);
    return Math.ceil(Math.max(feigned, left) / 1000);
  }

  private moveStar(): void {
    const { star } = this.rules;
    const hour = this.host.hour();
    const since = (hour - DUSK_HOUR + 24) % 24;
    const falls =
      this.host.weather() === star.weather && halfDay(hour) === 'night' && since >= star.after;
    if (falls === (this.star !== undefined)) return;
    if (!falls) this.star = undefined;
    else {
      const spot = star.spots[Math.floor(Math.random() * star.spots.length)];
      const place = this.room.content.sea.places.find(({ id }) => id === spot?.place);
      if (!spot || !place) return;
      this.star = { x: place.x + spot.x, z: place.z + spot.z, place: place.id };
    }
    for (const seat of this.room.seats()) {
      this.tell(seat, { type: 'star', at: this.star ?? null, ...(falls && { falls }) });
    }
  }

  private takePiece(seat: Seat, kept: Kept): ComfortProblem | undefined {
    const { star } = this.rules;
    if (!this.star) return 'gone';
    if (!this.room.stands(seat, this.star, star.reach + SLACK)) return 'away';
    const now = breakOff(this.rules, kept.star, this.clock);
    if (typeof now === 'string') return now;
    kept.star = now;
    const decor = now.pieces === star.gift.at ? star.gift.decor : undefined;
    const stock = seat.bag.pouch.add({ [star.part]: 1 });
    if (decor) this.host.addDecor(seat, decor);
    const record = { ...newQuest(STAR_RECORD), count: now.pieces, found: piecesFound(now) };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        pay: { coins: 0, xp: 0, stock },
        things: decor ? [{ kind: 'decor', id: decor }] : [],
      }),
    );
    this.room.bagChanged(seat);
    this.tell(seat, {
      type: 'piece',
      part: star.part,
      pieces: now.pieces,
      ...(decor && { decor }),
    });
    return undefined;
  }

  // ------------------------------------------------------------ the shore

  /** The shores a player knows are filled on the first look of a day. */
  private fill(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    const day = calendarDay(this.clock);
    if (!kept || kept.shore.day >= day) return;
    kept.shore = fillShore(this.rules.shore, kept.shore, seat.visited, day, this.host.seed());
    const record = this.shoreRecord(kept);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'shore', lies: kept.shore.lies });
  }

  private shoreRecord({ shore, washed }: Kept): QuestRecord {
    return {
      ...newQuest(SHORE_RECORD),
      count: washed,
      found: shoreFound(this.rules.shore, shore),
    };
  }

  private pickUp(seat: Seat, kept: Kept, asked: number): ComfortProblem | undefined {
    const { shore } = this.rules;
    const find = kept.shore.lies.find(({ spot }) => spot === asked);
    const spot = shore.spots[asked];
    const place = this.room.content.sea.places.find(({ id }) => id === spot?.place);
    if (!find || !spot || !place) return 'gone';
    const at = { x: place.x + spot.x, z: place.z + spot.z };
    if (!this.room.stands(seat, at, shore.reach + SLACK)) return 'away';
    kept.shore = { ...kept.shore, lies: kept.shore.lies.filter((one) => one !== find) };
    kept.washed++;
    const { level } = seat.host;
    const { coins, bait } = seat.bag.keep(
      rollFindings(this.room.content, 'crate', level, this.host.seed()),
    );
    const record = this.shoreRecord(kept);
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins, xp: 0, bait } }),
    );
    this.room.bagChanged(seat);
    this.tell(seat, { type: 'shore', lies: kept.shore.lies });
    this.tell(seat, { type: 'washed', kind: find.kind, coins, bait });
    return undefined;
  }

  // ------------------------------------------------------------ the bucket

  private ownerOf({ playerId, id }: Seat): string {
    return playerId ?? id;
  }

  private throwIn(
    seat: Seat,
    kept: Kept,
    { fish: ids, x, z }: Extract<ComfortRequest, { type: 'bucket' }>,
  ): ComfortProblem | undefined {
    const { bucket } = this.rules;
    const { content, walk } = this.room;
    const now = this.host.now();
    if ((this.rests.get(this.ownerOf(seat)) ?? 0) > now) return 'rests';
    const fish = ids.map((id) => seat.bag.fishOf(id));
    const [first] = fish;
    const rarity = content.fish.find(({ id }) => id === first?.fishId)?.rarity;
    const isRight = fish.every(
      (one) =>
        one !== undefined &&
        one.fishId === first?.fishId &&
        one.grams <= bucket.mostGrams &&
        mayLay(one),
    );
    if (ids.length !== bucket.fish || !first || !isRight) return 'fish';
    if (!rarity || !bucket.rarities.includes(rarity)) return 'fish';
    const { placed } = seat;
    if (seat.inside || Math.hypot(placed.x - x, placed.z - z) > bucket.far + SLACK) return 'away';
    const water = walk.waterAt(x, z);
    if (!water || water.liquid === 'lava' || !walk.castReaches(placed.x, placed.z, x, z)) {
      return 'water';
    }
    const clear = bucket.radius * 2;
    if (this.called.some((one) => Math.hypot(one.x - x, one.z - z) < clear)) return 'near';
    this.rests.set(this.ownerOf(seat), now + bucket.rests);
    this.made++;
    this.called.push({
      id: `called-${this.made}`,
      x,
      z,
      fish: first.fishId,
      until: now + bucket.lasts,
    });
    kept.buckets++;
    seat.bag.handOver(ids);
    const record = { ...newQuest(BUCKET_RECORD), count: kept.buckets };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { given: ids }));
    this.room.bagChanged(seat);
    this.host.shoalsChanged();
    const by = this.room.player(seat.id)?.name ?? '';
    for (const one of this.room.seats()) {
      if (one.id !== seat.id && this.room.apart(seat, one)) continue;
      if (Math.hypot(one.placed.x - x, one.placed.z - z) > HEARD) continue;
      this.tell(one, { type: 'called', by, ...(one.id === seat.id && { own: true }) });
    }
    return undefined;
  }

  /** The shoals that were called and are still about. */
  get shoals(): readonly { id: string; x: number; z: number; radius: number }[] {
    const { radius } = this.rules.bucket;
    return this.called.map(({ id, x, z }) => ({ id, x, z, radius }));
  }

  /** What a line that comes down in one of them finds there. */
  water(x: number, z: number, wait = 1): { plenty?: Plenty; wait?: number } {
    const { bucket } = this.rules;
    const one = this.called.find((shoal) => Math.hypot(shoal.x - x, shoal.z - z) <= bucket.radius);
    if (!one) return {};
    return {
      plenty: { fish: one.fish, times: bucket.times, lift: bucket.lift },
      wait: Math.min(wait, bucket.wait),
    };
  }

  // ------------------------------------------------------------ what is landed

  /** A fish came in on a player's own line. */
  landed(seat: Seat, fish: CaughtFish): void {
    const kept = this.kept.get(seat.id);
    const species = this.room.content.fish.find(({ id }) => id === fish.fishId);
    if (!kept || !species) return;
    // One that lands at once was no fight, so it neither adds to a run nor ends one.
    if (!fish.quick) this.count(seat, kept, fish.clean);
    const weather = this.host.weather();
    this.help(seat, kept, {
      clean: fish.clean,
      night: halfDay(this.host.hour()) === 'night',
      wet: weather === 'rain' || weather === 'storm',
      rare: isWonder(species.rarity) || RARITY_IDS.indexOf(species.rarity) >= RARE,
    });
    if (species.area !== GREAT_PAGE) this.weigh(seat, kept, fish);
  }

  /** A fish got away. */
  lost(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    if (kept) this.count(seat, kept, false);
  }

  private count(seat: Seat, kept: Kept, clean: boolean): void {
    if (!clean && kept.run === 0) return;
    kept.run = clean ? kept.run + 1 : 0;
    kept.best = Math.max(kept.best, kept.run);
    if (!clean) this.keepBest(seat, kept);
    this.tell(seat, { type: 'run', run: kept.run, best: kept.best });
  }

  private keepBest(seat: Seat, kept: Kept): void {
    if (kept.best <= kept.savedBest) return;
    kept.savedBest = kept.best;
    const record = { ...newQuest(CLEAN_RECORD), count: kept.best };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  private weigh(seat: Seat, kept: Kept, { fishId, grams }: CaughtFish): void {
    const day = calendarDay(this.clock);
    if (kept.heaviest.day === day && kept.heaviest.grams >= grams) return;
    kept.heaviest = { day, grams };
    this.room.write(seat, (store, who) => keepDayCatch(store.db, who, day, { fishId, grams }));
  }

  // ------------------------------------------------------------ every sea

  private help(seat: Seat, kept: Kept, fish: SeaCatch): void {
    const { week } = weekAt(this.clock);
    if (!countsForSea(seaGoalOf(this.rules.everySea, week).kind, fish)) return;
    const isNew = !kept.helped.includes(week) && !this.wasThanked(kept, week);
    this.seas.add(week, 1, isNew);
    if (!isNew) return;
    kept.helped.push(week);
    this.write(seat, kept);
  }

  /** Thanked weeks are kept as numbers below nought, so that nobody is counted or paid twice. */
  private wasThanked({ helped }: Kept, week: number): boolean {
    return helped.includes(-week);
  }

  private write(seat: Seat, kept: Kept, options: { thanks?: boolean } = {}): void {
    const { bait, parts } = this.rules.everySea.thanks;
    const record = {
      ...newQuest(SEA_RECORD),
      count: kept.thanked,
      found: kept.helped.map(String),
    };
    if (!options.thanks) {
      this.room.write(seat, (store, who) => store.setQuest(who, record));
      return;
    }
    const { bait: had } = seat.bag.keep({ coins: 0, bait });
    const pay = { coins: 0, xp: 0, bait: had, stock: seat.bag.pouch.add({ ...parts }) };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true, pay }));
    this.room.bagChanged(seat);
  }

  /** Whoever helped with a goal that has been reached is thanked, now or at their next visit. */
  private thank(seat: Seat): void {
    const kept = this.kept.get(seat.id);
    const week = kept?.helped.find((one) => one > 0 && this.seas.row(one).reachedAt !== undefined);
    if (!kept || week === undefined) return;
    kept.helped = kept.helped.map((one) => (one === week ? -week : one));
    kept.thanked++;
    this.write(seat, kept, { thanks: true });
    this.tell(seat, { type: 'thanks', name: seaGoalOf(this.rules.everySea, week).name });
    this.tellSea(seat, kept);
  }

  private tellSea(seat: Seat, kept: Kept): void {
    const { week, secondsLeft } = weekAt(this.clock);
    const { count, needs, helpers } = this.seas.row(week);
    const good = this.goodSeconds();
    this.tell(seat, {
      type: 'everySea',
      now: {
        ...{ week, count, needs, helpers, left: secondsLeft },
        helped: kept.helped.includes(week) || this.wasThanked(kept, week),
        ...(good > 0 && { good }),
      },
    });
  }

  // ------------------------------------------------------------ development tools

  /**
   * `star`: a piece may be taken again at once. `shore`: the shores are filled as on a new
   * day. `everySea`: only so many are still missing. `good`: a good day for an hour.
   */
  force(seat: Seat, asked: { [key: string]: unknown }): void {
    const kept = this.kept.get(seat.id);
    if (!kept) return;
    if (asked.star === true) kept.star = { ...kept.star, day: '', today: 0, at: 0 };
    if (asked.shore === true) {
      kept.shore = { ...kept.shore, day: '' };
      this.fill(seat);
    }
    if (asked.bucket === true) this.rests.delete(this.ownerOf(seat));
    if (typeof asked.everySea === 'number') {
      this.seas.leave(weekAt(this.clock).week, asked.everySea);
    }
    if (asked.good === true) this.feigned = this.clock + 60 * 60_000;
    this.tellSea(seat, kept);
  }

  private tell(seat: Seat, message: ComfortMessage): void {
    this.room.send(seat, ROOM.comforts, message);
  }
}
