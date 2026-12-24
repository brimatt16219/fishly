import { type Boat, INSIDE_ROOMS, PETS, type PetKind, type TimeOfDay } from '@fishly/content';
import {
  deckSpots,
  insideAt,
  type LineSight,
  nearPet,
  type PetMessage,
  type PetRequest,
  type PetView,
  petKind,
  petLevel,
  petSpot,
  readPets,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Heel, type Step } from './Heel';
import { PetFigure } from './PetFigure';
import { calledPet, PET_PROBLEMS, voiceOf } from './petWords';

/** Seen within so many metres. */
const SEEN = 60;
/** Seconds after its player has come to rest until it lies down and sleeps. */
const DOZES = 24;
/** How near somebody wakes one that sleeps aboard, in metres. */
const WAKES = 2.4;
/** One is stroked from so near, and by whoever faces it as nearly as this, in radians. */
const HAND = 1.9;
const FACED = 0.9;
/** Its distance counts for this much beside a person's: something small is easily talked past. */
const SMALL = 0.6;
/** Seconds a player stands still before a stroke is offered, and before it is offered again. */
const RESTS = 0.8;
const AGAIN = 5;
/** Metres a second at which one that leads runs on ahead. */
const RUNS = 6;
/** Hearts: how many go up, how far apart in seconds, how long each lasts and how high it goes. */
const HEARTS = { count: 3, apart: 0.28, lasts: 1.1, high: 0.9 };
/** The room asks about animals once a second, so a page says a shy one's line no oftener than this. */
const SAYS_AGAIN = 40;
const NOTE = 6;
/** How deep the pup lies in the water, in metres. */
const FLOATS = 0.24;

const oneTurn = (way: number): number => Math.atan2(Math.sin(way), Math.cos(way));
/** One of sixteen ways, so that a small shape does not crawl as it turns. */
const sixteenth = (way: number): number => (Math.round((way * 8) / Math.PI) * Math.PI) / 8;

/** Somebody with animals, as they are drawn. */
export interface PetKeeper {
  id: string;
  /** Their own page's player. */
  mine?: true;
  /** The one that goes along and those aboard, as the room writes them. */
  pet: string;
  pets: string;
  /** Where they stand, and the way they face. */
  at: Step;
  facing: number;
  visible: boolean;
  /** Whose boat they are aboard, or empty, and which room they are in, or empty. */
  aboard: string;
  inside: string;
  line: LineSight;
  bobber: { x: number; z: number } | undefined;
}

export interface PetFrame {
  seconds: number;
  delta: number;
  camera: THREE.Camera;
  time: TimeOfDay;
  keepers: readonly PetKeeper[];
}

export interface PetShowOptions {
  models: ModelLibrary;
  ownId: () => string | undefined;
  /** How high the ground is, or nothing where none is built. */
  groundAt: (x: number, z: number) => number | undefined;
  /** The same, but only where there is room to stand. */
  roomAt: (x: number, z: number) => number | undefined;
  waveAt: (x: number, z: number) => number;
  boatOf: (ownerId: string) => Boat | undefined;
  /** Something that carries people and is no boat, such as the rafts: there one goes at the heel as ashore. */
  isCarrier: (ownerId: string) => boolean;
  deckAt: (
    ownerId: string,
    x: number,
    z: number,
    facing: number,
    out: THREE.Vector3,
  ) => number | undefined;
  play: (effect: Effect) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: PetRequest) => void;
  /** Something about the player's own animals has changed. */
  changed: () => void;
  /** One has just come to be the player's own, and wants a name. */
  won: (kind: PetKind) => void;
}

/** What the button offers about an animal that is near. */
export interface PetUse {
  label: string;
  use: () => void;
  also?: { label: string; use: () => void };
  away: number;
}

interface Drawn {
  figure: PetFigure;
  heel: Heel;
  kind: string;
  name: string;
  /** Whose it is, and whether it lies on their boat rather than going along. */
  of: string;
  aboard: boolean;
  /** Since when nothing has gone on about it. */
  restsSince: number;
  line: LineSight;
  /** Where it was carried last: another deck or room is somewhere else altogether. */
  where: string;
}

interface Wild {
  kind: PetKind;
  figure: PetFigure;
  at: THREE.Vector3;
  facing: number;
  /** It is on its way to the next spot. */
  runs: boolean;
  placed: boolean;
  saidAt: number;
  wasNear: boolean;
}

interface Heart {
  model: THREE.Group;
  at: THREE.Vector3;
  from: number;
}

/**
 * Every animal won by kindness that is to be seen: those that still wait somewhere for this
 * player, the one at each player's heel, and those that lie about on the boats. The room
 * has decided whose they are and who may stroke them; how they walk, doze and look about
 * is each page's own.
 */
export class PetShow {
  readonly group = new THREE.Group();
  pets: PetView[] = [];
  hats: string[] = [];
  private heardAt = 0;
  private readonly led = new Map<string, number>();
  private readonly drawn = new Map<string, Drawn>();
  private readonly wild = new Map<string, Wild>();
  private readonly hearts: Heart[] = [];
  private readonly spots = new Map<string, { x: number; z: number }[]>();
  private seconds = 0;
  private strokedAt = Number.NEGATIVE_INFINITY;
  private readonly point = new THREE.Vector3();

  constructor(private readonly options: PetShowOptions) {
    this.group.name = 'pets';
    for (const kind of PETS.kinds) {
      const figure = new PetFigure(options.models);
      figure.root.visible = false;
      this.group.add(figure.root);
      this.wild.set(kind.id, {
        kind,
        figure,
        at: new THREE.Vector3(),
        facing: 0,
        runs: false,
        placed: false,
        saidAt: Number.NEGATIVE_INFINITY,
        wasNear: false,
      });
    }
  }

  // ---------------------------------------------------------------- the room's word

  viewOf(kind: string): PetView | undefined {
    return this.pets.find((pet) => pet.kind === kind);
  }

  /** Milliseconds until a meal counts for one again, as of now. */
  fullFor(kind: string): number {
    const { full = 0 } = this.viewOf(kind) ?? {};
    return Math.max(0, full - (this.seconds - this.heardAt) * 1000);
  }

  hear(message: PetMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'pets':
        this.pets = message.pets;
        this.hats = message.hats;
        this.heardAt = this.seconds;
        options.changed();
        return;
      case 'leads': {
        this.led.set(message.kind, message.led);
        const wild = this.wild.get(message.kind);
        if (wild?.placed) {
          wild.runs = true;
          wild.figure.hop(this.seconds);
          options.play(voiceOf(message.kind));
        }
        return;
      }
      case 'met': {
        const wild = this.wild.get(message.kind);
        if (!wild) return;
        options.say(wild.kind.meets.met, NOTE);
        options.play(voiceOf(message.kind));
        wild.figure.hop(this.seconds);
        this.love(wild.at);
        return;
      }
      case 'fed': {
        const kind = petKind(PETS, message.kind);
        const at = this.placeOf(options.ownId() ?? '', message.kind);
        options.play('petEats');
        if (at) this.love(at);
        if (message.won && kind) options.won(kind);
        return;
      }
      case 'grew': {
        const { name = '' } = this.viewOf(message.kind) ?? {};
        const called = calledPet(petKind(PETS, message.kind), name);
        options.say(`${called.replace(/^./, (one) => one.toUpperCase())}: level ${message.level}.`);
        const own = this.find(options.ownId() ?? '', message.kind);
        own?.figure.hop(this.seconds, 3);
        if (own) this.love(own.figure.root.position);
        return;
      }
      case 'stroked':
        this.strokes(message);
        return;
      case 'refused':
        options.say(PET_PROBLEMS[message.problem]);
    }
  }

  private strokes({ of, kind, by }: Extract<PetMessage, { type: 'stroked' }>): void {
    // One's own hand was seen at once.
    const isOwn = by === this.options.ownId();
    const one = this.find(of, kind);
    if (!one?.figure.root.visible || isOwn) return;
    this.pet(one);
    const { x, z } = one.figure.root.position;
    this.options.playAt(voiceOf(kind), x, z);
  }

  private pet(one: Drawn): void {
    one.restsSince = this.seconds;
    one.figure.stroke(this.seconds);
    this.love(one.figure.root.position);
  }

  private find(of: string, kind: string): Drawn | undefined {
    return this.drawn.get(`${of} ${kind}`);
  }

  private placeOf(of: string, kind: string): THREE.Vector3 | undefined {
    const own = this.find(of, kind)?.figure.root;
    if (own?.visible) return own.position;
    const wild = this.wild.get(kind);
    return wild?.figure.root.visible ? wild.at : undefined;
  }

  /** The connection is gone, and with it everybody's animals. */
  forget(): void {
    this.pets = [];
    this.led.clear();
    for (const { figure } of this.drawn.values()) figure.root.removeFromParent();
    this.drawn.clear();
  }

  // ---------------------------------------------------------------- hearts

  private love(at: THREE.Vector3): void {
    if (!this.options.models.ready('pet-heart')) return;
    for (let i = 0; i < HEARTS.count; i++) {
      const model = this.options.models.spawn('pet-heart');
      model.visible = false;
      this.group.add(model);
      const side = (i - 1) * 0.28;
      this.hearts.push({
        model,
        at: new THREE.Vector3(at.x + side, at.y + 0.75, at.z),
        from: this.seconds + i * HEARTS.apart,
      });
    }
  }

  private raiseHearts(camera: THREE.Camera): void {
    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const heart = this.hearts[i];
      if (!heart) continue;
      const share = (this.seconds - heart.from) / HEARTS.lasts;
      if (share >= 1) {
        heart.model.removeFromParent();
        this.hearts.splice(i, 1);
        continue;
      }
      heart.model.visible = share >= 0;
      heart.model.quaternion.copy(camera.quaternion);
      // Up by steps, as pixel art goes.
      heart.model.position.copy(heart.at);
      heart.model.position.y += (Math.round(Math.max(0, share) * 10) / 10) * HEARTS.high;
    }
  }

  // ---------------------------------------------------------------- each frame

  update({ seconds, delta, camera, time, keepers }: PetFrame): void {
    this.seconds = seconds;
    const mine = keepers.find((one) => one.mine);
    const seen = new Set<string>();
    /** On each boat, who has been given a place on its deck already. */
    const lying = new Map<string, number>();
    const placeOn = (ownerId: string): { x: number; z: number } | undefined => {
      const boat = this.options.boatOf(ownerId);
      if (!boat) return undefined;
      const all = this.spots.get(boat.id) ?? deckSpots(boat, PETS.kinds.length + 4);
      this.spots.set(boat.id, all);
      const taken = lying.get(ownerId) ?? 0;
      lying.set(ownerId, taken + 1);
      return all[taken];
    };
    // Those with somebody aboard come first: they have come along to look out.
    for (const keeper of keepers) {
      const [one] = readPets(keeper.pet);
      if (one) this.goAlong(keeper, one, placeOn, seen, delta, mine);
    }
    for (const keeper of keepers) {
      if (!keeper.pets || !this.options.boatOf(keeper.id)) continue;
      for (const one of readPets(keeper.pets)) {
        const drawn = this.drawnOf(keeper, one, true, seen);
        const spot = placeOn(keeper.id);
        if (!drawn || !spot) {
          if (drawn) drawn.figure.root.visible = false;
          continue;
        }
        this.layOn(drawn, keeper.id, spot, mine);
      }
    }
    for (const [key, one] of this.drawn) {
      if (seen.has(key)) continue;
      one.figure.root.removeFromParent();
      this.drawn.delete(key);
    }
    for (const one of this.wild.values()) this.wait(one, time, delta, mine);
    this.raiseHearts(camera);
  }

  private drawnOf(
    { id }: PetKeeper,
    { kind, hat, name }: { kind: string; hat: string; name: string },
    aboard: boolean,
    seen: Set<string>,
  ): Drawn | undefined {
    const key = `${id} ${kind}`;
    seen.add(key);
    let one = this.drawn.get(key);
    if (!one) {
      const figure = new PetFigure(this.options.models);
      this.group.add(figure.root);
      const restsSince = this.seconds;
      const rest = { restsSince, line: 'stowed', where: '' } as const;
      one = { figure, heel: new Heel(), kind, name, of: id, aboard, ...rest };
      this.drawn.set(key, one);
    }
    if (one.aboard !== aboard) one.heel.lose();
    Object.assign(one, { name, aboard });
    if (one.figure.wear(kind, hat)) return one;
    one.figure.root.visible = false;
    return undefined;
  }

  private goAlong(
    keeper: PetKeeper,
    seen: { kind: string; hat: string; name: string },
    placeOn: (ownerId: string) => { x: number; z: number } | undefined,
    all: Set<string>,
    delta: number,
    mine: PetKeeper | undefined,
  ): void {
    const one = this.drawnOf(keeper, seen, false, all);
    if (!one) return;
    const { root } = one.figure;
    const { at, aboard, inside, line } = keeper;
    root.visible = keeper.visible;
    // What goes on at the line goes on for it, too.
    if (line !== one.line) {
      if (line === 'bite') one.figure.hop(this.seconds);
      if (one.line === 'fight' && line === 'stowed') one.figure.hop(this.seconds, 2);
      one.line = line;
      one.restsSince = this.seconds;
    }
    const where = `${aboard} ${inside}`;
    if (where !== one.where) {
      one.where = where;
      one.heel.lose();
    }
    if (aboard && !this.options.isCarrier(aboard)) {
      const spot = placeOn(aboard);
      if (spot) this.layOn(one, aboard, spot, mine, keeper);
      else root.visible = false;
      return;
    }
    const { heel } = one;
    heel.update(delta, at, keeper.facing, this.options.roomAt);
    root.position.set(heel.at.x, heel.at.y, heel.at.z);
    if (heel.walks) {
      one.restsSince = this.seconds;
      root.rotation.y = sixteenth(heel.facing);
      one.figure.update(this.seconds, 'walks');
      return;
    }
    this.rest(one, keeper.bobber ?? at, keeper.bobber !== undefined);
  }

  /** At rest: it sits and looks at whatever there is, and after a while it lies down and sleeps. */
  private rest(one: Drawn, look: { x: number; z: number }, watches: boolean): void {
    const { root } = one.figure;
    if (watches && one.line !== 'stowed')
      one.restsSince = Math.max(one.restsSince, this.seconds - DOZES / 2);
    const asleep = this.seconds - one.restsSince > DOZES;
    const way = Math.atan2(look.x - root.position.x, look.z - root.position.z) - root.rotation.y;
    // Too far round for a neck, it turns about.
    if (!asleep && Math.abs(oneTurn(way)) > 1.6) root.rotation.y += sixteenth(oneTurn(way));
    one.figure.update(this.seconds, asleep ? 'lies' : 'sits', way, asleep);
  }

  /** On a deck, where it has a place. The one that came along looks out ahead, or at the line. */
  private layOn(
    one: Drawn,
    ownerId: string,
    spot: { x: number; z: number },
    mine: PetKeeper | undefined,
    keeper?: PetKeeper,
  ): void {
    const { root } = one.figure;
    const facing = this.options.deckAt(ownerId, spot.x, spot.z, 0, this.point);
    if (facing === undefined) {
      root.visible = false;
      return;
    }
    root.position.copy(this.point);
    root.visible = keeper ? keeper.visible : true;
    root.rotation.y = facing;
    const near =
      mine !== undefined &&
      Math.hypot(mine.at.x - this.point.x, mine.at.z - this.point.z) < WAKES &&
      mine.at.y - this.point.y < 2;
    const look = keeper?.bobber ?? (near ? mine.at : undefined);
    const way = look ? Math.atan2(look.x - this.point.x, look.z - this.point.z) - facing : 0;
    // Those that were left to themselves sleep until somebody comes by.
    const asleep = !keeper && !near && !one.figure.isStroked(this.seconds);
    one.figure.update(this.seconds, asleep ? 'lies' : 'sits', way, asleep);
  }

  // ---------------------------------------------------------------- those that wait

  private wait(one: Wild, time: TimeOfDay, delta: number, mine: PetKeeper | undefined): void {
    const { kind, figure, at } = one;
    const { root } = figure;
    const view = this.viewOf(kind.id);
    const isLast = view !== undefined;
    const led = isLast ? kind.meets.spots.length - 1 : (this.led.get(kind.id) ?? 0);
    const spot = view?.won ? undefined : petSpot(kind, time, led);
    const away =
      spot && mine ? Math.hypot(spot.x - mine.at.x, spot.z - mine.at.z) : Number.POSITIVE_INFINITY;
    const inRoom = mine !== undefined && insideAt(INSIDE_ROOMS, mine.at.x, mine.at.z) !== undefined;
    if (!spot || !mine || away > SEEN || inRoom || !figure.wear(kind.id, '')) {
      root.visible = false;
      one.placed = false;
      one.wasNear = false;
      return;
    }
    const floats = kind.meets.asks.by === 'boat';
    const ground = (x: number, z: number): number | undefined =>
      floats ? this.options.waveAt(x, z) - FLOATS : this.options.groundAt(x, z);
    if (one.runs) {
      const [dx, dz] = [spot.x - at.x, spot.z - at.z];
      const long = Math.hypot(dx, dz);
      const share = Math.min(1, (RUNS * delta) / Math.max(long, 0.001));
      at.x += dx * share;
      at.z += dz * share;
      at.y = ground(at.x, at.z) ?? at.y;
      one.facing = Math.atan2(dx, dz);
      if (share >= 1) {
        one.runs = false;
        one.facing = Math.atan2(mine.at.x - at.x, mine.at.z - at.z);
      }
    } else {
      const y = ground(spot.x, spot.z);
      // Its place is not built yet.
      if (y === undefined) {
        root.visible = false;
        return;
      }
      at.set(spot.x, y, spot.z);
      if (!one.placed) one.facing = (spot.turn * Math.PI) / 180;
      one.placed = true;
    }
    root.visible = true;
    root.position.copy(at);
    root.rotation.y = sixteenth(one.facing);
    const near = nearPet(kind, spot, mine.at.x, mine.at.z);
    if (one.runs) figure.update(this.seconds, 'walks');
    else if (isLast) {
      const way = Math.atan2(mine.at.x - at.x, mine.at.z - at.z) - root.rotation.y;
      if (near && Math.abs(oneTurn(way)) > 1.6) one.facing += oneTurn(way);
      figure.update(this.seconds, 'sits', near ? way : 0);
    } else {
      // The shy ones do not look at anybody. One hides, until the backs are turned.
      const hides = kind.meets.asks.by === 'back' && near;
      figure.update(this.seconds, hides ? 'lies' : 'sits', 0, hides);
      if (near && !one.wasNear && this.seconds - one.saidAt > SAYS_AGAIN) {
        one.saidAt = this.seconds;
        this.options.say(kind.meets.shy, NOTE);
      }
    }
    one.wasNear = near;
  }

  // ---------------------------------------------------------------- the hand

  /**
   * What there is to do with an animal before the player: one that waits here is given
   * something, and anybody's that they face is stroked. `still` is for how many seconds
   * they have stood.
   */
  use(
    mine: Pick<PetKeeper, 'at' | 'facing' | 'aboard'>,
    still: number,
    open: (kind: string, food: boolean) => void,
  ): PetUse | undefined {
    for (const { kind, figure, at, runs } of this.wild.values()) {
      const view = this.viewOf(kind.id);
      if (!view || view.won || runs || !figure.root.visible) continue;
      const away = Math.hypot(at.x - mine.at.x, at.z - mine.at.z);
      if (away > kind.meets.reach) continue;
      return { label: `Feed the ${kind.name}`, use: () => open(kind.id, true), away: away * SMALL };
    }
    if (still < RESTS || this.seconds - this.strokedAt < AGAIN) return undefined;
    let best: { one: Drawn; away: number } | undefined;
    for (const one of this.drawn.values()) {
      const { root } = one.figure;
      if (!root.visible) continue;
      const [dx, dz] = [root.position.x - mine.at.x, root.position.z - mine.at.z];
      const away = Math.hypot(dx, dz);
      const isFaced = away < 0.5 || Math.abs(oneTurn(Math.atan2(dx, dz) - mine.facing)) < FACED;
      if (away > HAND || !isFaced || (best && best.away <= away)) continue;
      if (one.aboard && mine.aboard !== one.of) continue;
      best = { one, away };
    }
    if (!best) return undefined;
    const { one, away } = best;
    const called = calledPet(petKind(PETS, one.kind), one.name);
    const isOwn = one.of === this.options.ownId();
    return {
      label: `Stroke ${called}`,
      // Last of all there is to do: it is always about.
      away: away + 50,
      use: () => {
        this.strokedAt = this.seconds;
        this.pet(one);
        this.options.play(voiceOf(one.kind));
        this.options.ask({ type: 'stroke', of: one.of, kind: one.kind });
      },
      ...(isOwn && { also: { label: 'Your animals', use: () => open(one.kind, false) } }),
    };
  }

  /** What is drawn now, for tests. */
  get list(): { kind: string; of: string; x: number; y: number; z: number; shown: boolean }[] {
    const all = [...this.drawn.values()].map(({ kind, of, figure }) => ({ kind, of, figure }));
    const wild = [...this.wild.values()].map(({ kind, figure }) => ({
      kind: kind.id,
      of: '',
      figure,
    }));
    return [...all, ...wild].map(({ kind, of, figure: { root } }) => {
      const { x, y, z } = root.position;
      return { kind, of, x, y, z, shown: root.visible };
    });
  }

  /** The level of one of the player's own. */
  levelOf(kind: string): number {
    return petLevel(PETS, this.viewOf(kind)?.grown ?? 0).level;
  }
}
