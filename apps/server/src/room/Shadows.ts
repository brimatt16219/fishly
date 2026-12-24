import type { SeaPlace, ShadowKind, ShadowKindId, ShadowOdds, ShadowRules } from '@fishly/content';
import {
  castAmong,
  frightens,
  type ShadowAt,
  type ShadowDoes,
  type ShadowMove,
  type ShadowsMessage,
  shadowKind,
} from '@fishly/shared';

/** How far back somebody's steps are looked at to tell how fast they go, in seconds. */
const LOOKS_BACK = 0.6;
/** A jump longer than this between two looks is no walking: they were put somewhere. */
const JUMP = 4;
/** One that shies away does so no sooner than this after the last time, in seconds. */
const SHIES_AGAIN = 0.8;
const SHIES_FAR = 2.5;
/** None comes in nearer to anybody than this, in metres. */
const FROM_PLAYERS = 7;
/** Whoever has a bobber out has the shadow at it after this share of the wait. */
const THERE_AFTER = 0.6;
const TRIES = 14;

interface Shadow {
  id: number;
  kind: ShadowKindId;
  does: ShadowDoes;
  /** The stretch it is on: from where to where, and when. */
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  from: number;
  until: number;
  heading: number;
  /** When it sets off again. */
  wakes: number;
  shied: number;
  /** Over the edge once this stretch is done. */
  leaving: boolean;
  /** The seat whose bobber it has turned to. It is theirs alone until that line is in. */
  by?: string;
}

/** Somebody at the flats, as the shadows know them. */
export interface Walker {
  id: string;
  x: number;
  z: number;
}

interface Landing {
  seat: string;
  x: number;
  z: number;
  at: number;
  bites: number;
  shadow?: number;
}

/**
 * The shadows of Skyglass Flats, for everybody in the room alike. It keeps
 * where each is, sends off those that somebody runs at or drops a bobber on, and
 * gives one to a cast that lands ahead of it, and to no other.
 *
 * It never knows a fish. A shadow is one of three outlines; what takes the bait
 * is rolled by the caster's own `FishingHost`, from the water that outline
 * stands for. So nothing it could be asked for, or send, says more than what
 * is drawn. Times are in seconds, on any clock that only goes forward.
 */
export class Shadows {
  private readonly shadows = new Map<number, Shadow>();
  private readonly changed = new Set<number>();
  private gone: number[] = [];
  private due: number[] = [];
  private landings: Landing[] = [];
  /** What each seat's cast now being thrown would have, between asking for its water and throwing. */
  private readonly tempted = new Map<string, number>();
  private readonly steps = new Map<string, { x: number; z: number; at: number }[]>();
  private made = 0;
  private busy = false;

  private readonly rules: ShadowRules;
  private readonly odds: ShadowOdds;
  private readonly place: Pick<SeaPlace, 'x' | 'z' | 'radius'>;
  private readonly random: () => number;

  constructor(
    rules: ShadowRules,
    odds: ShadowOdds,
    place: Pick<SeaPlace, 'x' | 'z' | 'radius'>,
    random: () => number,
  ) {
    this.rules = rules;
    this.odds = odds;
    this.place = place;
    this.random = random;
  }

  /** Time passes, with these players on foot at the flats. With nobody there, there are no shadows. */
  tick(now: number, walkers: readonly Walker[]): void {
    const here = walkers.filter(({ x, z }) => this.fromMiddle(x, z) <= this.place.radius);
    if (here.length === 0) {
      if (this.busy) this.clear();
      return;
    }
    const speeds = new Map(here.map((walker) => [walker.id, this.speedOf(walker, now)]));
    for (const id of [...this.steps.keys()]) if (!speeds.has(id)) this.steps.delete(id);
    this.keepUp(now, here);
    this.landed(now);
    for (const shadow of [...this.shadows.values()]) {
      if (shadow.by === undefined) this.mind(shadow, here, speeds, now);
      if (now < shadow.until) continue;
      if (shadow.leaving) this.remove(shadow);
      else if (shadow.by === undefined && now >= shadow.wakes) this.wander(shadow, now);
    }
  }

  /**
   * What takes a bobber thrown now by a seat, if a shadow will be there to see it
   * land `flight` seconds from now. It is theirs only once `thrown` says so.
   */
  tempt(seat: string, x: number, z: number, now: number, flight: number): ShadowKind | undefined {
    this.tempted.delete(seat);
    const free = [...this.shadows.values()]
      .filter(({ by, does, leaving }) => by === undefined && does === 'swims' && !leaving)
      .map((shadow) => ({ id: shadow.id, kind: shadow.kind, at: this.at(shadow, now + flight) }));
    const { takes } = castAmong(this.rules, free, x, z);
    if (!takes) return undefined;
    this.tempted.set(seat, takes.id);
    return shadowKind(this.rules, takes.kind);
  }

  /** The cast is good, and its bobber lands in `flight` seconds and is taken `bites` seconds from now. */
  thrown(seat: string, x: number, z: number, now: number, flight: number, bites: number): void {
    this.left(seat, now);
    if (this.fromMiddle(x, z) > this.place.radius) return;
    const shadow = this.shadows.get(this.tempted.get(seat) ?? -1);
    this.tempted.delete(seat);
    if (shadow) shadow.by = seat;
    this.landings.push({
      seat,
      x,
      z,
      at: now + flight,
      bites: now + bites,
      ...(shadow && { shadow: shadow.id }),
    });
  }

  /** The bait is taken: what was a shadow is a fish on a hook. */
  bitten(seat: string): void {
    for (const shadow of this.shadows.values()) if (shadow.by === seat) this.remove(shadow);
    this.landings = this.landings.filter((landing) => landing.seat !== seat);
  }

  /** A seat's line is in, or its player is gone. Whatever was on its way to it takes fright. */
  left(seat: string, now: number): void {
    this.landings = this.landings.filter((landing) => landing.seat !== seat);
    for (const shadow of this.shadows.values()) {
      if (shadow.by !== seat) continue;
      delete shadow.by;
      // One that had not yet turned to the bobber goes its way.
      if (shadow.does === 'comes') this.flee(shadow, shadow.toX, shadow.toZ, now);
    }
  }

  /**
   * Has the nearest that is free come up to a spot and hang there with its nose
   * to it, as to a hole that light falls through. Says whether one does.
   */
  draw(x: number, z: number, within: number, now: number): boolean {
    let nearest: Shadow | undefined;
    let least = within;
    for (const shadow of this.shadows.values()) {
      if (shadow.by !== undefined || shadow.does !== 'swims' || shadow.leaving) continue;
      const at = this.at(shadow, now);
      const away = Math.hypot(x - at.x, z - at.z);
      const { spooked, sees, length } = shadowKind(this.rules, shadow.kind);
      // One that hangs there already is enough.
      if (away <= sees && away >= spooked && now >= shadow.until) return false;
      if (away < least && away > length * 0.5) [nearest, least] = [shadow, away];
    }
    if (!nearest) return false;
    const kind = shadowKind(this.rules, nearest.kind);
    const from = this.at(nearest, now);
    const share = Math.max(0, least - kind.length * 0.62) / least;
    const [toX, toZ] = [from.x + (x - from.x) * share, from.z + (z - from.z) * share];
    if (!this.isClear(from.x, from.z, toX, toZ)) return false;
    const takes = Math.max(0.2, (least * share) / (kind.speed * 1.8));
    this.setOff(nearest, { does: 'swims', toX, toZ, takes, rests: 5 }, now);
    return true;
  }

  /** What has changed since this was last asked, or nothing. */
  news(now: number): ShadowsMessage | undefined {
    if (this.changed.size === 0 && this.gone.length === 0) return undefined;
    const moves = [...this.changed].flatMap((id) => {
      const shadow = this.shadows.get(id);
      return shadow ? [this.moveOf(shadow, now)] : [];
    });
    const message: ShadowsMessage = { type: 'shadows', moves, gone: this.gone };
    this.changed.clear();
    this.gone = [];
    return message;
  }

  /** All there are, for somebody who has just come near. */
  all(now: number): ShadowsMessage {
    const moves = [...this.shadows.values()].map((shadow) => this.moveOf(shadow, now));
    return { type: 'shadows', all: true, moves, gone: [] };
  }

  /** For tests and development: where each is now. */
  seen(now: number): ({ id: number; kind: ShadowKindId; does: ShadowDoes } & ShadowAt)[] {
    return [...this.shadows.values()].map((shadow) => ({
      id: shadow.id,
      kind: shadow.kind,
      does: shadow.does,
      ...this.at(shadow, now),
    }));
  }

  /** For tests and development: one hanging still at a spot, pointing somewhere. */
  put(kind: ShadowKindId, x: number, z: number, heading: number, now: number, rests = 20): number {
    const id = ++this.made;
    const still = { fromX: x, fromZ: z, toX: x, toZ: z, from: now, until: now };
    const rest = { wakes: now + rests, shied: 0, leaving: false } as const;
    this.shadows.set(id, { id, kind, does: 'swims', heading, ...still, ...rest });
    this.changed.add(id);
    this.busy = true;
    return id;
  }

  private at(shadow: Shadow, now: number): ShadowAt {
    const { fromX, fromZ, toX, toZ, from, until, heading } = shadow;
    const share = until <= from ? 1 : Math.min(1, Math.max(0, (now - from) / (until - from)));
    return { x: fromX + (toX - fromX) * share, z: fromZ + (toZ - fromZ) * share, heading };
  }

  private moveOf(shadow: Shadow, now: number): ShadowMove {
    const { id, kind, does } = shadow;
    const { x, z } = this.at(shadow, now);
    // Still, it says which way it points by a hair's breadth ahead.
    const isStill = shadow.until <= now;
    const toX = isStill ? x + Math.sin(shadow.heading) * 0.02 : shadow.toX;
    const toZ = isStill ? z + Math.cos(shadow.heading) * 0.02 : shadow.toZ;
    const takes = Math.max(0, shadow.until - now);
    const round = (value: number): number => Math.round(value * 100) / 100;
    return {
      id,
      kind,
      does,
      x: round(x),
      z: round(z),
      toX: round(toX),
      toZ: round(toZ),
      takes: round(takes),
    };
  }

  private fromMiddle(x: number, z: number): number {
    return Math.hypot(x - this.place.x, z - this.place.z);
  }

  private between({ least, most }: { least: number; most: number }): number {
    return least + (most - least) * this.random();
  }

  private speedOf({ id, x, z }: Walker, now: number): number {
    const steps = (this.steps.get(id) ?? []).filter(({ at }) => now - at <= LOOKS_BACK + 0.05);
    const last = steps.at(-1);
    if (last && Math.hypot(x - last.x, z - last.z) > JUMP) steps.length = 0;
    steps.push({ x, z, at: now });
    this.steps.set(id, steps);
    const [first] = steps;
    if (!first || now - first.at < LOOKS_BACK / 3) return 0;
    return Math.hypot(x - first.x, z - first.z) / (now - first.at);
  }

  /** As many as there are players for. The first are there already when somebody comes; later ones swim in. */
  private keepUp(now: number, here: readonly Walker[]): void {
    const { least, each, most } = this.odds.count;
    const wanted = Math.min(most, Math.round(least + each * (here.length - 1)));
    if (!this.busy) {
      this.busy = true;
      while (this.shadows.size < wanted) this.come(now, here, true);
      return;
    }
    while (this.shadows.size + this.due.length < wanted) {
      this.due.push(now + this.between(this.odds.back));
    }
    const ready = this.due.filter((at) => at <= now);
    this.due = this.due.filter((at) => at > now);
    for (const _ of ready) if (this.shadows.size < wanted) this.come(now, here, false);
  }

  private come(now: number, here: readonly Walker[], anywhere: boolean): void {
    const { within } = this.rules;
    let spot = { x: this.place.x, z: this.place.z - within };
    for (let i = 0; i < TRIES; i++) {
      const angle = this.random() * Math.PI * 2;
      const out = anywhere ? Math.sqrt(this.random()) * within : within;
      const x = this.place.x + Math.sin(angle) * out;
      const z = this.place.z + Math.cos(angle) * out;
      spot = { x, z };
      const near = here.some((one) => Math.hypot(one.x - x, one.z - z) < FROM_PLAYERS);
      if (!near && this.isClear(x, z, x, z)) break;
    }
    const heading = Math.atan2(this.place.x - spot.x, this.place.z - spot.z);
    const turn = anywhere ? this.random() * Math.PI * 2 : heading;
    const id = this.put(this.rollKind(), spot.x, spot.z, turn, now, 0);
    const shadow = this.shadows.get(id);
    if (shadow) this.wander(shadow, now);
  }

  private rollKind(): ShadowKindId {
    const { shares } = this.odds;
    const { kinds } = this.rules;
    let roll = this.random() * kinds.reduce((sum, { id }) => sum + (shares[id] ?? 0), 0);
    for (const { id } of kinds) {
      roll -= shares[id] ?? 0;
      if (roll < 0) return id;
    }
    return kinds[0]?.id ?? 'dart';
  }

  private remove({ id }: Shadow): void {
    this.shadows.delete(id);
    this.changed.delete(id);
    this.gone.push(id);
  }

  private clear(): void {
    for (const shadow of [...this.shadows.values()]) this.remove(shadow);
    this.due = [];
    this.landings = [];
    this.steps.clear();
    this.tempted.clear();
    this.busy = false;
  }

  /** Whether a straight way goes round everything that stands in the water. */
  private isClear(fromX: number, fromZ: number, toX: number, toZ: number): boolean {
    const dx = toX - fromX;
    const dz = toZ - fromZ;
    const long = dx * dx + dz * dz;
    return this.rules.avoid.every(({ x, z, radius }) => {
      const px = this.place.x + x - fromX;
      const pz = this.place.z + z - fromZ;
      const share = long === 0 ? 0 : Math.min(1, Math.max(0, (px * dx + pz * dz) / long));
      return Math.hypot(px - dx * share, pz - dz * share) >= radius;
    });
  }

  private setOff(
    shadow: Shadow,
    way: { does: ShadowDoes; toX: number; toZ: number; takes: number; rests: number },
    now: number,
  ): void {
    const { x, z } = this.at(shadow, now);
    const { does, toX, toZ, takes, rests } = way;
    if (Math.hypot(toX - x, toZ - z) > 0.01) shadow.heading = Math.atan2(toX - x, toZ - z);
    const until = now + takes;
    const leg = { fromX: x, fromZ: z, toX, toZ, from: now, until, wakes: until + rests };
    Object.assign(shadow, { does, ...leg });
    this.changed.add(shadow.id);
  }

  /** The next stretch of its way: more or less on, within the flat, and round what stands there. */
  private wander(shadow: Shadow, now: number): void {
    const kind = shadowKind(this.rules, shadow.kind);
    const { x, z } = this.at(shadow, now);
    const long = this.between(kind.leg);
    // With no way on at all it stays, and looks again after its rest.
    let to = { x, z };
    for (let i = 0; i < TRIES * 3; i++) {
      // It turns a little, and farther only if there is no way on.
      const swing = (this.random() * 2 - 1) * Math.min(Math.PI, 0.7 + i * 0.25);
      const far = long * (i < TRIES ? 1 : 0.4);
      const toX = x + Math.sin(shadow.heading + swing) * far;
      const toZ = z + Math.cos(shadow.heading + swing) * far;
      if (this.fromMiddle(toX, toZ) > this.rules.within || !this.isClear(x, z, toX, toZ)) continue;
      to = { x: toX, z: toZ };
      break;
    }
    const takes = Math.hypot(to.x - x, to.z - z) / kind.speed;
    const rests = this.between(kind.rests);
    this.setOff(shadow, { does: 'swims', toX: to.x, toZ: to.z, takes, rests }, now);
  }

  /** Somebody near sends it off or keeps it away, by how fast they go. */
  private mind(
    shadow: Shadow,
    here: readonly Walker[],
    speeds: ReadonlyMap<string, number>,
    now: number,
  ): void {
    if (shadow.does !== 'swims') return;
    const kind = shadowKind(this.rules, shadow.kind);
    const { x, z } = this.at(shadow, now);
    let shies: Walker | undefined;
    for (const one of here) {
      const away = Math.hypot(one.x - x, one.z - z);
      const fright = frightens(this.rules, kind, away, speeds.get(one.id) ?? 0);
      if (fright === 'bolts') {
        this.flee(shadow, one.x, one.z, now);
        return;
      }
      if (fright === 'shies') shies = one;
    }
    if (!shies || now - shadow.shied < SHIES_AGAIN) return;
    shadow.shied = now;
    const way = Math.atan2(x - shies.x, z - shies.z) + (this.random() - 0.5) * 0.8;
    const toX = x + Math.sin(way) * SHIES_FAR;
    const toZ = z + Math.cos(way) * SHIES_FAR;
    if (this.fromMiddle(toX, toZ) > this.rules.within || !this.isClear(x, z, toX, toZ)) return;
    const takes = SHIES_FAR / (kind.speed * 1.5);
    this.setOff(shadow, { does: 'swims', toX, toZ, takes, rests: 0.3 }, now);
  }

  /** Off, away from a spot, and over the edge if it comes to it. */
  private flee(shadow: Shadow, fromX: number, fromZ: number, now: number): void {
    const { speed, far } = this.rules.flees;
    const { x, z } = this.at(shadow, now);
    const straight =
      Math.hypot(x - fromX, z - fromZ) < 0.05
        ? this.random() * Math.PI * 2
        : Math.atan2(x - fromX, z - fromZ);
    let way = straight;
    let long = far * (0.9 + this.random() * 0.4);
    for (let i = 0; i < TRIES * 2; i++) {
      // More and more aside, and less and less far, until the way is clear.
      const tried = straight + (this.random() * 2 - 1) * Math.min(1.8, i * 0.15);
      const farAs = long * (1 - (i / (TRIES * 2)) * 0.7);
      if (!this.isClear(x, z, x + Math.sin(tried) * farAs, z + Math.cos(tried) * farAs)) continue;
      way = tried;
      long = farAs;
      break;
    }
    const toX = x + Math.sin(way) * long;
    const toZ = z + Math.cos(way) * long;
    shadow.leaving = this.fromMiddle(toX, toZ) > this.rules.within + 1;
    this.setOff(shadow, { does: 'flees', toX, toZ, takes: long / speed, rests: 1.2 }, now);
  }

  /** Bobbers that have come down since: each frightens what it nearly hit, and is seen by the one it is for. */
  private landed(now: number): void {
    const down = this.landings.filter(({ at }) => at <= now);
    if (down.length === 0) return;
    this.landings = this.landings.filter(({ at }) => at > now);
    for (const { seat, x, z, bites, shadow: id } of down) {
      const free = [...this.shadows.values()].filter(
        ({ by, does }) => by === undefined && does === 'swims',
      );
      const near = free.map((one) => ({ one, kind: one.kind, at: this.at(one, now) }));
      for (const { one } of castAmong(this.rules, near, x, z).flee) this.flee(one, x, z, now);
      const shadow = id === undefined ? undefined : this.shadows.get(id);
      if (!shadow || shadow.by !== seat) continue;
      const kind = shadowKind(this.rules, shadow.kind);
      const from = this.at(shadow, now);
      const away = Math.hypot(x - from.x, z - from.z);
      // Its nose comes to the bobber, not its middle.
      const share = away === 0 ? 0 : Math.max(0, away - kind.length * 0.5) / away;
      const toX = from.x + (x - from.x) * share;
      const toZ = from.z + (z - from.z) * share;
      const takes = Math.max(0.3, (bites - now) * THERE_AFTER);
      this.setOff(shadow, { does: 'comes', toX, toZ, takes, rests: 0 }, now);
    }
  }
}
