import type { AreaId, OutlineId } from '@fishly/content';
import type { Content, Haunt, PasserOdds } from '@fishly/content/secret';
import {
  type CatchConditions,
  isBeside,
  kindsOf,
  memberAt,
  outlineRule,
  outlineShares,
  type Passer,
  type PasserSeen,
  type PassersMessage,
  passerAt,
  type SwimsAt,
  type WalkMap,
} from '@fishly/shared';

/** The sky over a spot, as the fish there have it. */
export type SkyOver = Pick<
  CatchConditions,
  'time' | 'weather' | 'season' | 'past' | 'awake' | 'borrowed'
>;

/** Somebody who can see the water: a player on their feet, or aboard. */
export interface Eye {
  id: string;
  x: number;
  z: number;
  /** The way they sail, while their boat is under way. */
  sails?: number;
}

/** What the room tells it of the world. */
export interface PasserWorld {
  /** Whether any come by themselves. If not, only those that are called. */
  comes: () => boolean;
  /** Whose water is at a spot just now, or nothing where there is none. */
  waterAt: (x: number, z: number) => { area: AreaId; habitat: string } | undefined;
  skyAt: (x: number, z: number) => SkyOver;
  /** Metres from a spot to the nearest thing they flee: the side of a boat under way, or the reach of a great fish. */
  dangerFrom: (x: number, z: number) => number;
}

/** One fish of those that swim by, as somebody who hunts it is told. */
export interface NearFish extends SwimsAt {
  id: number;
  fish: number;
  kind: OutlineId;
  water: { area: AreaId; habitat: string };
  away: number;
}

interface Swim {
  passer: Passer;
  water: { area: AreaId; habitat: string };
  since: number;
  until: number;
  taken: Set<number>;
  /** Fish that a line has, by whose it is. `down` is when the bobber lies on the water. */
  turned: Map<number, { seat: string; x: number; z: number; down: number; told: boolean }>;
}

type FishWord = NonNullable<PassersMessage['fish']>[number];

/** Those whose beat is this near somebody, in metres, are the ones they have about them. */
const ABOUT = 21;
/** One this far from everybody is forgotten, in metres past where it is told of. */
const FORGOTTEN = 12;
/** Where one comes to somebody: no nearer than this and no farther, in metres. */
const COMES = { ashore: { least: 3.5, most: 14 }, sailing: { least: 14, most: 32 } };
/** What a metre farther off counts for, beside where it likes to be. */
const NEARER = 0.12;
const TRIES = 18;
/** Of the spots that would do, so many are looked at, and the one it likes best is taken. */
const CHOOSES = 4;
/** Room left between its beat and a shore: more by the sea, which is shallow there. */
const SHORE = 1.3;
const RIM = 0.4;
/** Of those twelve ways, so many may be under a dock. */
const SHADE = 5;
/** A pool on the land is no place for a wide beat. */
const POOL_ROAM = 2.1;
/** Whoever has none at all about them waits no longer than this for the first, in seconds. */
const SOON = 3;
/** A school of fewer than this breaks up. */
const SCHOOL = 3;
/** One larger than small fry swims in a school only where its beat is so many times its length. */
const SCHOOL_ROAM = 2.4;
/** For every so many players about a spot, one more. */
const CROWD = 5;
const CROWD_MOST = 2;
/** And never more in a room than this. */
const MOST = 80;
/** Twelve ways round. */
const ROUND = Array.from({ length: 12 }, (_, i) => {
  const turn = (i * Math.PI) / 6;
  return { x: Math.sin(turn), z: Math.cos(turn) };
});

const between = ({ least, most }: { least: number; most: number }, roll: number): number =>
  least + (most - least) * roll;

/**
 * The fish that one sees swim by, for everybody in a room alike. There are some only
 * where somebody is, two or three about each player. Each keeps to its beat until it
 * goes, and where it is follows from its seed (`passers.ts` in packages/shared), so a
 * page is told once of each that is near, and then only of what happens to it.
 *
 * It never knows a fish. What takes the bait is rolled by the caster's own `FishingHost`,
 * who is told the outline and no more. So nothing it could be asked for, or send, says
 * more than what is drawn: not how long one stays, nor when a bobber will be taken.
 * Times are in seconds, on any clock that only goes forward.
 */
export class Passers {
  private readonly swims = new Map<number, Swim>();
  /** What each player's cast now being thrown would have, between asking for its water and throwing. */
  private readonly tempted = new Map<string, { id: number; fish: number }>();
  /** Which each page has been told of. */
  private readonly knows = new Map<string, Set<number>>();
  /** When the next one may come to somebody, and where they were when that was settled. */
  private readonly due = new Map<string, { at: number; x: number; z: number }>();
  private readonly frights = new Set<number>();
  private words: FishWord[] = [];
  private readonly shares = new Map<string, ReturnType<typeof outlineShares>>();
  private made = 0;

  private readonly content: Content;
  private readonly walk: WalkMap;
  private readonly world: PasserWorld;
  private readonly random: () => number;

  constructor(content: Content, walk: WalkMap, world: PasserWorld, random: () => number) {
    this.content = content;
    this.walk = walk;
    this.world = world;
    this.random = random;
  }

  /** Time passes, with these players looking on. */
  tick(now: number, eyes: readonly Eye[]): void {
    const { told, boat } = this.content.passerOdds;
    for (const swim of [...this.swims.values()]) {
      const { passer, turned } = swim;
      const at = passerAt(this.content.passers, passer, now - swim.since);
      const away = Math.min(...eyes.map(({ x, z }) => Math.hypot(x - at.x, z - at.z)));
      if (away > told + FORGOTTEN) this.remove(swim);
      else if (
        this.world.dangerFrom(at.x, at.z) <
        boat + outlineRule(this.content.passers, passer.kind).spread / 2
      ) {
        this.remove(swim, true);
      } else if (!this.isWater(swim, passer.x, passer.z)) this.remove(swim, true);
      else if (now >= swim.until && turned.size === 0) this.remove(swim);
      for (const [fish, line] of turned) {
        if (line.told || now < line.down) continue;
        line.told = true;
        this.words.push({ id: passer.id, fish, to: { x: line.x, z: line.z } });
      }
    }
    const here = new Set(eyes.map(({ id }) => id));
    for (const id of [...this.due.keys()]) if (!here.has(id)) this.due.delete(id);
    if (this.world.comes()) for (const eye of eyes) this.keepUp(eye, eyes, now);
  }

  /** What each page near is to be told since this was last asked. */
  news(now: number, eyes: readonly Eye[]): Map<string, PassersMessage> {
    const { told } = this.content.passerOdds;
    const news = new Map<string, PassersMessage>();
    const here = new Set(eyes.map(({ id }) => id));
    for (const id of [...this.knows.keys()]) if (!here.has(id)) this.knows.delete(id);
    for (const { id: eye, x, z } of eyes) {
      const knows = this.knows.get(eye) ?? new Set<number>();
      this.knows.set(eye, knows);
      const came: PasserSeen[] = [];
      const gone: NonNullable<PassersMessage['gone']> = [];
      const fish = this.words.filter(({ id }) => knows.has(id));
      for (const id of [...knows]) {
        const swim = this.swims.get(id);
        const far = swim && Math.hypot(x - swim.passer.x, z - swim.passer.z) > told + 4;
        if (swim && !far) continue;
        knows.delete(id);
        gone.push({ id, ...(this.frights.has(id) && { fright: true }) });
      }
      for (const [id, swim] of this.swims) {
        if (knows.has(id) || Math.hypot(x - swim.passer.x, z - swim.passer.z) > told) continue;
        knows.add(id);
        came.push(seenOf(swim, now));
      }
      if (came.length + gone.length + fish.length === 0) continue;
      news.set(eye, {
        type: 'passers',
        ...(came.length > 0 && { came }),
        ...(gone.length > 0 && { gone }),
        ...(fish.length > 0 && { fish }),
      });
    }
    this.words = [];
    this.frights.clear();
    return news;
  }

  /** A page that has lost its place, or a player who is gone: it is told all anew. */
  forget(eye: string): void {
    this.knows.delete(eye);
  }

  /**
   * The outline beside which a bobber thrown now would come down, `flight` seconds from
   * now. The fish that turns to it is theirs only once `thrown` says so.
   */
  tempt(seat: string, x: number, z: number, now: number, flight: number): OutlineId | undefined {
    this.tempted.delete(seat);
    const { passers } = this.content;
    let best: { swim: Swim; away: number } | undefined;
    for (const swim of this.swims.values()) {
      // No hook is anything to a skimmer.
      if (swim.passer.kind === 'skim') continue;
      if (swim.taken.size + swim.turned.size >= swim.passer.count) continue;
      const at = passerAt(passers, swim.passer, now + flight - swim.since);
      const away = Math.hypot(x - at.x, z - at.z);
      if (!isBeside(passers, swim.passer.kind, at, x, z) || away >= (best?.away ?? Infinity))
        continue;
      best = { swim, away };
    }
    if (!best) return undefined;
    const { swim } = best;
    const fish = this.nearest(swim, x, z, now + flight);
    if (fish === undefined) return undefined;
    this.tempted.set(seat, { id: swim.passer.id, fish });
    return swim.passer.kind;
  }

  /** The cast is good, and its bobber lands in `flight` seconds. */
  thrown(seat: string, x: number, z: number, now: number, flight: number): void {
    this.left(seat);
    const meant = this.tempted.get(seat);
    this.tempted.delete(seat);
    const swim = meant && this.swims.get(meant.id);
    if (!swim || swim.taken.has(meant.fish) || swim.turned.has(meant.fish)) return;
    swim.turned.set(meant.fish, { seat, x, z, down: now + flight, told: false });
  }

  /** The bait is taken: what had turned to it is seen no more, whatever is on the hook. */
  bitten(seat: string): void {
    for (const swim of [...this.swims.values()]) {
      for (const [fish, line] of [...swim.turned]) if (line.seat === seat) this.lose(swim, fish);
    }
  }

  /** A seat's line is in, or its player is gone. What had turned to it goes back to the rest. */
  left(seat: string): void {
    for (const { passer, turned } of this.swims.values()) {
      for (const [fish, line] of [...turned]) {
        if (line.seat !== seat) continue;
        turned.delete(fish);
        if (line.told) this.words.push({ id: passer.id, fish });
      }
    }
  }

  // ---------------------------------------------------------- for whatever hunts or calls them

  /** Every fish within so many metres of a spot that no line has, the nearest first. */
  near(x: number, z: number, now: number, within: number): NearFish[] {
    const found: NearFish[] = [];
    for (const { passer, water, since, taken, turned } of this.swims.values()) {
      if (Math.hypot(x - passer.x, z - passer.z) > within + passer.roam) continue;
      for (let fish = 0; fish < passer.count; fish++) {
        if (taken.has(fish) || turned.has(fish)) continue;
        const at = memberAt(this.content.passers, passer, fish, now - since);
        const away = Math.hypot(x - at.x, z - at.z);
        if (away > within) continue;
        found.push({ id: passer.id, fish, kind: passer.kind, water, away, ...at });
      }
    }
    return found.sort((a, b) => a.away - b.away);
  }

  /** The outlines of the schools about a spot, for what lives on them. */
  schoolsNear(x: number, z: number, now: number): OutlineId[] {
    const { passers, hunters } = this.content;
    const found = new Set<OutlineId>();
    for (const { passer, since, taken } of this.swims.values()) {
      if (passer.count - taken.size < SCHOOL) continue;
      const at = passerAt(passers, passer, now - since);
      if (Math.hypot(x - at.x, z - at.z) <= hunters.within) found.add(passer.kind);
    }
    return [...found];
  }

  /** Takes one fish out of the water, for good. False if it is there no more, or a line has it. */
  take(id: number, fish: number): boolean {
    const swim = this.swims.get(id);
    if (!swim || fish >= swim.passer.count || swim.taken.has(fish) || swim.turned.has(fish))
      return false;
    this.lose(swim, fish);
    return true;
  }

  /** Sends one off in fright, whole school and all, unless somebody's line has a fish of it. Says whether it went. */
  flee(id: number): boolean {
    const swim = this.swims.get(id);
    if (!swim || swim.turned.size > 0) return false;
    this.remove(swim, true);
    return true;
  }

  /** Sends off all whose middle is within so many metres of a spot. */
  scare(x: number, z: number, within: number, now: number): void {
    for (const swim of [...this.swims.values()]) {
      const at = passerAt(this.content.passers, swim.passer, now - swim.since);
      if (Math.hypot(x - at.x, z - at.z) <= within) this.remove(swim, true);
    }
  }

  /**
   * Calls one to a spot, of an outline or of any that the water has, and says which it
   * is by its id. Nothing if there is no room for it there.
   */
  call(
    x: number,
    z: number,
    now: number,
    { kind, count, lasts }: { kind?: OutlineId; count?: number; lasts?: number } = {},
  ): number | undefined {
    const water = this.world.waterAt(x, z);
    if (!water) return undefined;
    const rolled = kind ?? this.rollKind(water, x, z);
    if (!rolled || !kindsOf(this.content, water.area, water.habitat)[rolled]) return undefined;
    const roam = this.roamAt(water, x, z, rolled);
    if (roam === undefined) return undefined;
    return this.put(rolled, water, { x, z, roam }, now, { count, lasts });
  }

  /** For tests and development: what swims now, and where its middle is. */
  seen(now: number): (PasserSeen & { at: SwimsAt })[] {
    return [...this.swims.values()].map((swim) => ({
      ...seenOf(swim, now),
      at: passerAt(this.content.passers, swim.passer, now - swim.since),
    }));
  }

  // ---------------------------------------------------------------- how they come and go

  /** Two or three about each player: the first are there already when somebody comes, later ones swim in. */
  private keepUp(eye: Eye, eyes: readonly Eye[], now: number): void {
    const { rest } = this.content.passerOdds;
    const about = [...this.swims.values()].filter(
      ({ passer }) =>
        passer.kind !== 'skim' && Math.hypot(eye.x - passer.x, eye.z - passer.z) <= ABOUT,
    ).length;
    const due = this.due.get(eye.id);
    const isNew = !due || Math.hypot(due.x - eye.x, due.z - eye.z) > ABOUT * 2;
    const wanted = this.wantedBy(eye, eyes);
    const next = (at: number): void => void this.due.set(eye.id, { at, x: eye.x, z: eye.z });
    if (about >= wanted) {
      next(now + between(rest, this.random()));
      return;
    }
    if (isNew && eye.sails === undefined) {
      for (let i = about; i < wanted; i++) this.come(eye, now, true);
      next(now + between(rest, this.random()));
      return;
    }
    const at = Math.min(due?.at ?? now, about === 0 ? now + SOON : Number.POSITIVE_INFINITY);
    if (now < at) {
      if (due && at !== due.at) this.due.set(eye.id, { ...due, at });
      return;
    }
    this.come(eye, now, false);
    next(now + between(rest, this.random()));
  }

  private wantedBy(eye: Eye, eyes: readonly Eye[]): number {
    const { about: usual, stir } = this.content.passerOdds;
    const about = this.clearBy(eye)?.about ?? usual;
    const { time, weather, season } = this.world.skyAt(eye.x, eye.z);
    const times =
      (stir.time[time] ?? 1) * (stir.weather[weather] ?? 1) * (stir.season[season] ?? 1);
    const here = Math.round(about.usual * times);
    const others = eyes.filter(({ x, z }) => Math.hypot(x - eye.x, z - eye.z) <= ABOUT).length - 1;
    const more = Math.min(CROWD_MOST, Math.floor(others / CROWD));
    return Math.max(about.least, Math.min(about.most, here)) + more;
  }

  /** The rules of the clear water that somebody stands beside, if there is any within a few steps of them. */
  private clearBy({ x, z }: Eye): PasserOdds['clear'][string] | undefined {
    const { clear } = this.content.passerOdds;
    for (const way of ROUND) {
      for (const out of [3, 6]) {
        const water = this.world.waterAt(x + way.x * out, z + way.z * out);
        const rules = water && clear[water.habitat];
        if (rules) return rules;
      }
    }
    return undefined;
  }

  /** One comes to somebody, in water within a cast or so, to the spot it likes best of a few. */
  private come(eye: Eye, now: number, already: boolean): void {
    if (this.swims.size >= MOST) return;
    let best:
      | { x: number; z: number; roam: number; kind: OutlineId; water: Swim['water']; likes: number }
      | undefined;
    let looked = 0;
    for (let i = 0; i < TRIES && looked < CHOOSES; i++) {
      const isSailing = eye.sails !== undefined;
      const turn = isSailing
        ? (eye.sails ?? 0) + (this.random() - 0.5) * 2.2
        : this.random() * Math.PI * 2;
      const far = between(isSailing ? COMES.sailing : COMES.ashore, this.random());
      const x = eye.x + Math.sin(turn) * far;
      const z = eye.z + Math.cos(turn) * far;
      const water = this.world.waterAt(x, z);
      if (!water) continue;
      const kind = this.rollKind(water, x, z);
      if (!kind) continue;
      const roam = this.roamAt(water, x, z, kind);
      if (roam === undefined || !this.isFree(x, z, roam)) continue;
      if (this.world.dangerFrom(x, z) < roam + this.content.passerOdds.boat) continue;
      looked++;
      // Of two it likes alike, the one nearer to whoever is there to see it.
      const likes = this.likes(kind, x, z, roam) - (isSailing ? 0 : far * NEARER);
      if (!best || likes > best.likes) best = { x, z, roam, kind, water, likes };
    }
    if (!best) return;
    const { lasts } = this.content.passerOdds;
    const stays = between(lasts, this.random());
    const been = already ? this.random() * stays * 0.5 : 0;
    this.put(best.kind, best.water, best, now - been, { lasts: stays });
  }

  private put(
    kind: OutlineId,
    water: Swim['water'],
    { x, z, roam }: { x: number; z: number; roam: number },
    since: number,
    { count, lasts }: { count?: number | undefined; lasts?: number | undefined },
  ): number {
    const { schools, lasts: usual } = this.content.passerOdds;
    const school = schools[kind];
    // A small pool has room for a small school of small fish, and for one that is larger.
    const hasRoom =
      kind === 'fry' || roam >= outlineRule(this.content.passers, kind).length * SCHOOL_ROAM;
    const isSchool = school !== undefined && hasRoom && this.random() < school.share;
    const fits = Math.round(3 + roam * 4);
    const many = isSchool
      ? Math.max(5, Math.min(fits, Math.round(between(school, this.random()))))
      : 1;
    const id = ++this.made;
    const round = (value: number): number => Math.round(value * 100) / 100;
    const passer: Passer = {
      id,
      kind,
      count: count ?? many,
      x: round(x),
      z: round(z),
      roam: round(roam),
      seed: Math.floor(this.random() * 2 ** 31),
    };
    const until = since + (lasts ?? between(usual, this.random()));
    this.swims.set(id, { passer, water, since, until, taken: new Set(), turned: new Map() });
    return id;
  }

  private remove({ passer: { id } }: Swim, inFright = false): void {
    this.swims.delete(id);
    if (inFright) this.frights.add(id);
  }

  private lose(swim: Swim, fish: number): void {
    const { passer, taken, turned } = swim;
    turned.delete(fish);
    taken.add(fish);
    this.words.push({ id: passer.id, fish, taken: true });
    const left = passer.count - taken.size;
    // What is left of a school goes, but not from under another's line.
    if (left < (passer.count > 1 ? SCHOOL : 1) && turned.size === 0) swim.until = 0;
  }

  /** The fish of it nearest a spot that no line has. */
  private nearest(
    { passer, since, taken, turned }: Swim,
    x: number,
    z: number,
    when: number,
  ): number | undefined {
    let best: { fish: number; away: number } | undefined;
    for (let fish = 0; fish < passer.count; fish++) {
      if (taken.has(fish) || turned.has(fish)) continue;
      const at = memberAt(this.content.passers, passer, fish, when - since);
      const away = Math.hypot(x - at.x, z - at.z);
      if (away < (best?.away ?? Infinity)) best = { fish, away };
    }
    return best?.fish;
  }

  private rollKind(water: Swim['water'], x: number, z: number): OutlineId | undefined {
    const isHunted = this.hasSchool(x, z);
    const shares = this.sharesOf(water, this.world.skyAt(x, z)).map(({ id, share }) => ({
      id,
      // What is great comes to where it can eat.
      share: id === 'great' && isHunted ? share * this.content.hunters.comes : share,
    }));
    let roll = this.random() * shares.reduce((sum, { share }) => sum + share, 0);
    for (const { id, share } of shares) {
      roll -= share;
      if (roll < 0) return id;
    }
    return undefined;
  }

  /** Whether a school of small ones swims somewhere about a spot. */
  private hasSchool(x: number, z: number): boolean {
    return [...this.swims.values()].some(
      ({ passer }) =>
        passer.count >= SCHOOL &&
        passer.kind !== 'skim' &&
        Math.hypot(x - passer.x, z - passer.z) <= ABOUT,
    );
  }

  private sharesOf(water: Swim['water'], sky: SkyOver): ReturnType<typeof outlineShares> {
    const { time, weather, season, past, awake = [], borrowed = {} } = sky;
    const lent = [borrowed.time, borrowed.weather, borrowed.season];
    const key = [
      water.area,
      water.habitat,
      time,
      weather,
      season,
      past === true,
      ...awake,
      ...lent,
    ].join();
    const known = this.shares.get(key);
    if (known) return known;
    if (this.shares.size > 400) this.shares.clear();
    const { area, habitat } = water;
    const shares = outlineShares(this.content, { area, habitat, ...sky });
    this.shares.set(key, shares);
    return shares;
  }

  private isWater({ water }: Pick<Swim, 'water'>, x: number, z: number): boolean {
    const found = this.world.waterAt(x, z);
    if (found) return found.area === water.area && found.habitat === water.habitat;
    return this.isUnderDock(x, z);
  }

  /** A dock has water under it, and fish go through below. */
  private isUnderDock(x: number, z: number): boolean {
    return this.walk.onWalkway(x, z) && !this.walk.onLand(x, z);
  }

  /** How wide a beat there is room for round a spot, or nothing if there is none. */
  private roamAt(water: Swim['water'], x: number, z: number, kind: OutlineId): number | undefined {
    const { roam } = outlineRule(this.content.passers, kind);
    const pool = this.walk.poolAt(x, z);
    // Where one is under boards nobody sees it: only what likes the shade goes there, and never for long.
    const shade = this.content.passerOdds.haunts[kind].includes('shade') ? SHADE : 0;
    const most = pool ? Math.max(roam.least, Math.min(roam.most, POOL_ROAM)) : roam.most;
    for (const wide of [most, (most + roam.least) / 2, roam.least]) {
      const suits = [
        { out: wide + (pool ? RIM : SHORE), all: ROUND },
        { out: wide * 0.7, all: ROUND },
        { out: wide * 0.35, all: ROUND.filter((_, i) => i % 2 === 0) },
      ].every(({ out, all }) =>
        all.every((way) => {
          const [px, pz] = [x + way.x * out, z + way.z * out];
          return this.isWater({ water }, px, pz) && this.walk.poolAt(px, pz) === pool;
        }),
      );
      const under = ROUND.filter((way) =>
        this.isUnderDock(x + way.x * wide * 0.8, z + way.z * wide * 0.8),
      );
      if (suits && under.length <= shade) return wide;
    }
    return undefined;
  }

  /** Whether the beat keeps clear of the others'. */
  private isFree(x: number, z: number, roam: number): boolean {
    for (const { passer } of this.swims.values()) {
      if (Math.hypot(x - passer.x, z - passer.z) < (roam + passer.roam) * 0.8) return false;
    }
    return true;
  }

  private likes(kind: OutlineId, x: number, z: number, roam: number): number {
    const { haunts, falls } = this.content.passerOdds;
    const some = (out: number, is: (x: number, z: number) => boolean): boolean =>
      ROUND.some((way) => is(x + way.x * out, z + way.z * out));
    const has: Readonly<Record<Haunt, () => boolean>> = {
      edge: () => some(roam + 3, (px, pz) => this.walk.onLand(px, pz)),
      open: () => !some(roam + 6, (px, pz) => this.walk.onLand(px, pz)),
      shade: () => some(roam * 0.8, (px, pz) => this.walk.onWalkway(px, pz)),
      fall: () => falls.some((fall) => Math.hypot(x - fall.x, z - fall.z) <= roam + 2.5),
    };
    const list = haunts[kind];
    const at = list.findIndex((haunt) => has[haunt]());
    // The first it likes is liked best, and chance decides between the rest.
    return (at < 0 ? 0 : list.length - at) + this.random() * 0.9;
  }
}

function seenOf({ passer, since, taken, turned }: Swim, now: number): PasserSeen {
  return {
    ...passer,
    age: Math.round((now - since) * 100) / 100,
    taken: [...taken],
    turned: [...turned].flatMap(([fish, { x, z, told }]) => (told ? [{ fish, x, z }] : [])),
  };
}
