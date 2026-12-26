import type { Boat, HalfPintRules, PintLayer } from '@fishly/content';
import {
  type PintCharm,
  type PintDrift,
  type PintHull,
  type PintMessage,
  type PintRequest,
  type Pose,
  pintEntryAt,
  pintLayer,
  pintLies,
  pintPieces,
  pintStep,
  pintTurns,
  pintWhalesAt,
  pintWide,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Carrier } from '../boats/Boats';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { CameraRig } from '../render/CameraRig';
import type { LampSpot } from '../sky/lamps';
import type { RoomLight } from '../sky/Sky';
import type { SeaMark } from '../ui/SeaMarks';
import { dressHull, PintDeep } from './PintDeep';
import { PintPanel } from './PintPanel';
import { PintWindow } from './PintWindow';
import { atHand, boardable, heard, hullId, hullIndex, PINT_REFUSED, type Spot } from './state';

type PintSound = 'pintDive' | 'pintRise' | 'pintHatch' | 'pintFound' | 'pintKnock' | 'whaleSong';

/** Seconds that it is dark on the way in, down and up. */
const DARK = 0.7;
/** Seconds between two words to the room of where she is and where the light falls. */
const TELLS_EVERY = 0.1;
/** Metres on foot and at sea from which her models are fetched, and buoys and hulls are drawn. */
const NEAR = 130;
/** An arrow shows to a buoy from so far, for whoever has her. */
const MARKED = 420;
/** How the ground is squeezed on the picture by the camera's tilt: the sine of it. */
const SQUEEZED = 0.53;
/** Pixels of brass at least on every side of the window. */
const LEAST = 4;
/** Without a lamp there is a little light from above, and it is dimmer farther out. */
const DIM = 0.75;
/** Metres at which others are put where the room has them at once, not slid there. */
const JUMPS = 6;
/** Metres that her own place may differ from what comes back of it. */
const ECHO = 1.5;

/** Metres that see across the hall. */
const HALL = 40;

const fromSpot = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

export interface PintStage {
  rules: HalfPintRules;
  models: ModelLibrary;
  /** Both are made after her. */
  rig: () => CameraRig;
  canvas: () => HTMLCanvasElement;
  ask: (request: PintRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: PintSound) => void;
  announce: (heading: string, title: string, lines: string[]) => void;
  darken: (seconds: number) => void;
  /** Puts away whatever is in hand before she is asked for something. */
  before: () => void;
  nameOf: (id: string) => string | undefined;
  ownId: () => string | undefined;
  /** Whether they have done the errand of her yard. */
  isEarned: () => boolean;
}

export interface PintUse {
  label: string;
  away: number;
  use: () => void;
  also?: { label: string; use: () => void };
}

/** One of them as `Boats` has it: something that carries players and that nobody sails on the sea. */
class Hull implements Carrier {
  readonly at: Pose = { x: 0, z: -4000, facing: 0 };
  readonly root = new THREE.Group();
  readonly id: string;
  isKnown = false;
  goes = false;
  readonly parts = 0;
  /** Where she is in her layer, as shown and as last heard, and the light from her middle. */
  readonly shown: Spot = { x: 0, z: 0 };
  heard: PintDrift = { x: 0, z: 0, vx: 0, vz: 0 };
  heardAt = 0;
  light: Spot = { x: 0, z: 0 };
  view: PintHull | undefined;
  private dressed: { key: string; group: THREE.Group } | undefined;

  constructor(
    index: number,
    readonly boat: Boat,
  ) {
    this.id = hullId(index);
    this.root.visible = false;
  }

  covers(): boolean {
    return false;
  }

  hitched(): Pose {
    return this.at;
  }

  dress(models: ModelLibrary, has: readonly string[]): void {
    const key = has.join();
    if (this.dressed?.key === key) return;
    if (this.dressed) this.root.remove(this.dressed.group);
    this.dressed = { key, group: dressHull(models, has) };
    this.root.add(this.dressed.group);
  }
}

export interface PintFrame {
  seconds: number;
  delta: number;
  /** What the player is aboard, by its id, and where they stand. */
  aboard: string | undefined;
  player: Spot;
  /** Keys and stick, over the world, up to 1. */
  push: Spot;
  /** A line is out, or something is on it: she lies still. */
  isFishing: boolean;
  isBusy: boolean;
}

/**
 * The Half-Pint at this page: what there is to press, the helm and the lamp, what
 * the room says of her, and the picture through her window. The room decides all of
 * it (`apps/server/src/room/HalfPint.ts`).
 */
export class HalfPintDesk {
  /** Hulls and buoys at the surface, and the layers under it. */
  readonly group = new THREE.Group();
  readonly window = new PintWindow();
  readonly panel: PintPanel;
  /** Opens the list of her parts, for as long as one sits in her. */
  readonly button = document.createElement('button');
  /** What `Boats` takes players to be aboard of. */
  readonly hulls: readonly Hull[];
  readonly lamps: LampSpot[] = [];
  private readonly deep: PintDeep;
  private readonly buoys: THREE.Group[] = [];
  private readonly idle = new THREE.Group();
  private idleKey: string | undefined;
  /** What stands in the hall for whoever has not had it. */
  private readonly pane = new THREE.Group();
  private found: readonly string[] = [];
  private wasLent = false;
  private views: readonly PintHull[] = [];
  /** The card for the whales, which waits until the last of them has gone by. */
  private afterWhales?: (() => void) | undefined;
  private charms: readonly (PintCharm | null)[] = [];
  /** The room's clock less the page's. */
  private ahead = 0;
  private seconds = 0;
  /** The one the player sits in. */
  private index: number | undefined;
  private player: Spot = { x: 0, z: 0 };
  private drift: PintDrift = { x: 0, z: 0, vx: 0, vz: 0 };
  private before: Spot = { x: 0, z: 0 };
  private over = 0;
  private lamp: Spot = { x: 0, z: 0 };
  private toldAt = 0;
  private wasStill = true;
  private slid: Spot | undefined;
  private wasSinging = false;
  private down: number | undefined;
  private counted: PintHull | undefined;

  constructor(private readonly stage: PintStage) {
    const { rules, models } = stage;
    this.hulls = Array.from({ length: rules.most }, (_, i) => new Hull(i, rules.body));
    this.deep = new PintDeep(rules, models);
    this.panel = new PintPanel({
      rules,
      state: () => ({
        found: this.found,
        has: this.has,
        layer: this.view?.layer,
        mayDive: this.view !== undefined && !this.view.layer && this.isHelm,
      }),
      dive: (layer) => this.ask({ type: 'dive', layer }),
    });
    this.button.id = 'pint-parts';
    this.button.type = 'button';
    this.button.hidden = true;
    this.button.addEventListener('click', () => {
      this.button.blur();
      this.stage.before();
      this.panel.open();
    });
    this.group.add(this.deep.group, this.idle, this.pane, ...this.hulls.map(({ root }) => root));
  }

  // ------------------------------------------------------------ what is so

  private get isLent(): boolean {
    return this.wasLent || this.stage.isEarned();
  }

  private get own(): Hull | undefined {
    return this.index === undefined ? undefined : this.hulls[this.index];
  }

  private get view(): PintHull | undefined {
    return this.own?.view;
  }

  private get has(): readonly string[] {
    return this.view?.has ?? pintPieces(this.found);
  }

  /** Whether the player sits in one of them, up or down: they are not seen, and walk nowhere. */
  get isIn(): boolean {
    return this.index !== undefined;
  }

  /** The layer they are in. */
  get layer(): PintLayer | undefined {
    return pintLayer(this.stage.rules, this.view?.layer);
  }

  get isHelm(): boolean {
    return this.view?.helm !== undefined && this.view.helm === this.stage.ownId();
  }

  private get isLamp(): boolean {
    return this.view?.lamp !== undefined && this.view.lamp === this.stage.ownId();
  }

  /** Whether keys and stick move her, so that a line out is called in by them. */
  get steers(): boolean {
    return this.layer !== undefined && this.isHelm;
  }

  /** Whether somebody aboard one of them is out of sight: everybody is. */
  hides(aboard: string | undefined): boolean {
    return hullIndex(aboard) !== undefined;
  }

  /** Where a line out of her comes down. */
  get lands(): Spot | undefined {
    const { layer, own } = this;
    return layer && own && { x: layer.x + own.shown.x, z: layer.z + own.shown.z };
  }

  /** Where on the chart whoever is under water is: where she went down. */
  get outside(): Spot | undefined {
    if (!this.layer) return undefined;
    const entry = this.stage.rules.entries.find(({ id }) => id === this.view?.entry);
    return entry && { x: entry.x, z: entry.z };
  }

  /** The light down there, as a room's. */
  get light(): RoomLight | undefined {
    const look = this.layer?.look;
    return (
      look && {
        ...{ light: look.light.color, strength: look.light.strength, lamps: 0.6 },
        ...{ above: look.soft.above, below: look.soft.below, ambient: look.soft.strength },
      }
    );
  }

  /** What to know just now, where the goal's line stands. */
  get goal(): string | undefined {
    const { view, layer } = this;
    if (!view) return undefined;
    if (!layer) return this.isHelm ? undefined : 'Another hand is on the helm';
    if (this.isHelm)
      return this.own?.goes ? layer.name : `${layer.name}. Lie still over a fish, and cast`;
    return this.isLamp ? 'You turn the light. A fish stops for it' : 'Cast when she lies still';
  }

  /** Files to have ready near one of her entries, down there, and in the hall. */
  get packs(): readonly string[] {
    const isNear =
      this.isNear(this.player, NEAR) || fromSpot(this.stage.rules.hall, this.player) < HALL;
    return this.isIn || isNear ? ['half-pint', 'inside-half-pint'] : [];
  }

  /** The rooms that a way out of this layer goes to. */
  get near(): readonly string[] {
    return (this.layer?.ways ?? []).flatMap(({ to }) => ('room' in to ? [to.room] : []));
  }

  private isNear({ x, z }: Spot, most: number): boolean {
    return this.stage.rules.entries.some((one) => Math.hypot(one.x - x, one.z - z) < most);
  }

  /** Arrows to where she goes down, for whoever has her and sails by. */
  marks(x: number, z: number): SeaMark[] {
    if (!this.isLent || this.isIn) return [];
    return this.stage.rules.entries.slice(1).flatMap((one) => {
      const away = Math.hypot(one.x - x, one.z - z);
      return away < MARKED && away > 40 ? [{ name: one.name, x: one.x, z: one.z, away }] : [];
    });
  }

  // ------------------------------------------------------------ what the room says

  hear(message: PintMessage): void {
    const { say, play, darken, announce, rules } = this.stage;
    switch (message.type) {
      case 'found':
        this.found = message.found;
        this.wasLent = message.lent;
        this.panel.turned();
        return;
      case 'hulls': {
        this.views = message.hulls;
        for (const [index, hull] of this.hulls.entries())
          hull.view = message.hulls.find((one) => one.index === index);
        this.panel.turned();
        return;
      }
      case 'moves':
        this.keepTime(message.now);
        for (const [index, x, z, vx, vz, lightX, lightZ] of message.at) {
          const hull = this.hulls[index];
          if (!hull) continue;
          hull.heard = { x, z, vx, vz };
          hull.heardAt = this.seconds;
          if (index !== this.index || !this.isLamp) hull.light = { x: lightX, z: lightZ };
          if (Math.hypot(hull.shown.x - x, hull.shown.z - z) > JUMPS)
            Object.assign(hull.shown, { x, z });
          // What this page said a moment ago comes back a little late: only a real step is followed.
          const off = Math.hypot(this.drift.x - x, this.drift.z - z);
          if (index === this.index && this.wasStill && off > ECHO) this.putAt(hull.heard);
        }
        return;
      case 'charms':
        this.keepTime(message.now);
        this.charms = message.charms;
        return;
      case 'put':
        this.putAt({ x: message.x, z: message.z, vx: 0, vz: 0 });
        return;
      case 'went': {
        darken(DARK);
        this.panel.close();
        const layer = pintLayer(rules, message.layer);
        play(
          message.to === 'down'
            ? 'pintDive'
            : message.to === 'up' || message.to === 'pipe'
              ? 'pintRise'
              : 'pintHatch',
        );
        if (message.to === 'down') {
          this.charms = [];
          this.putAt({ x: 0, z: 0, vx: 0, vz: 0 });
          if (layer) say(layer.says, 6);
        } else if (message.to === 'in' && !layer) say('In you go. Mind the duck.', 4);
        else if (message.to === 'pipe') say('Up a pipe, round a bend, and out at a sink.', 6);
        else if (message.to === 'hall') say('She waits in the pool. Somebody is counting.', 6);
        return;
      }
      case 'got': {
        const piece = rules.pieces.find(({ id }) => id === message.id);
        const finds = [...rules.layers.flatMap(({ finds }) => finds), rules.hall.find];
        const find = finds.find(({ id }) => id === message.id);
        play(find?.needs ? 'pintKnock' : 'pintFound');
        if (!find) return;
        const card = () =>
          announce(piece ? 'A part for the Half-Pint' : 'Found below', find.name, [
            piece?.does ?? find.says,
            `+${message.xp.toLocaleString('en')} XP`,
          ]);
        if (rules.layers.some(({ whales }) => whales?.find === find.id)) this.afterWhales = card;
        else card();
        if (piece) say(find.says, 7);
        return;
      }
      case 'refused':
        say(PINT_REFUSED[message.problem], 5);
    }
  }

  private showWhaleCard(): void {
    this.afterWhales?.();
    this.afterWhales = undefined;
  }

  /** The connection is gone: whoever is under water waits in the dark for the room to have them back. */
  left(): void {
    this.views = [];
    this.index = undefined;
    this.button.hidden = true;
    this.panel.close();
    for (const hull of this.hulls) {
      hull.view = undefined;
      hull.isKnown = false;
      hull.root.visible = false;
    }
    this.window.hide();
    this.deep.update(undefined);
  }

  private keepTime(now: number): void {
    const ahead = now - this.seconds;
    // A message that took long would set the clock back: only a real step is followed at once.
    this.ahead = Math.abs(ahead - this.ahead) > 0.4 ? ahead : Math.max(ahead, this.ahead);
  }

  private putAt(at: PintDrift): void {
    this.drift = { ...at };
    this.before = { x: at.x, z: at.z };
    if (this.own) Object.assign(this.own.shown, { x: at.x, z: at.z });
  }

  private ask(request: PintRequest): void {
    this.stage.before();
    this.stage.ask(request);
  }

  // ------------------------------------------------------------ what there is to press

  use(): PintUse | undefined {
    const { rules, say, nameOf } = this.stage;
    const { view, layer, own } = this;
    if (view && own) {
      if (!layer) {
        const [first] = rules.layers;
        const out = { label: 'Climb out', use: () => this.ask({ type: 'out' }) };
        if (!this.isHelm || !first) return { ...out, away: 0 };
        return {
          label: `Down into ${first.name.replace('The ', 'the ')}`,
          ...{ away: 0, use: () => this.ask({ type: 'dive', layer: first.id }), also: out },
        };
      }
      const hand = atHand(rules, layer, own.shown, {
        ...{ has: this.has, found: this.found, isHelm: this.isHelm },
      });
      const up = this.isHelm && {
        label: 'Come up',
        use: () => this.ask({ type: 'up' }),
      };
      if (!hand) return up ? { ...up, away: 0 } : undefined;
      const { type, id, label, without } = hand;
      return {
        ...{ label, away: 0 },
        use: () => (without === undefined ? this.ask({ type, id }) : say(without, 5)),
        ...(up && { also: up }),
      };
    }
    const { x, z } = this.player;
    const { hall } = rules;
    const fromPool = Math.hypot(hall.x - x, hall.z - z);
    if (fromPool <= hall.reach)
      return { label: 'Back into her', away: fromPool, use: () => this.ask({ type: 'back' }) };
    const { find } = hall;
    const fromFind = Math.hypot(find.x - x, find.z - z);
    if (fromFind <= rules.takes - 0.6 && !this.found.includes(find.id))
      return {
        label: 'Take the round window',
        ...{ away: fromFind, use: () => this.ask({ type: 'take', id: find.id }) },
      };
    return this.entering(x, z, nameOf);
  }

  private entering(x: number, z: number, nameOf: PintStage['nameOf']): PintUse | undefined {
    const { rules, ownId } = this.stage;
    const entry = pintEntryAt(rules, { x, z });
    if (!entry) return undefined;
    // On the water at the yard, and on foot at a buoy, there is nothing to climb into.
    const away = Math.hypot(entry.x - x, entry.z - z);
    const [friend] = boardable(this.views, entry.id, ownId(), rules.body.places);
    const theirs = friend !== undefined && {
      label: `In with ${nameOf(friend) ?? 'a friend'}`,
      use: () => this.ask({ type: 'in', owner: friend }),
    };
    if (!this.isLent) return theirs ? { ...theirs, away } : undefined;
    return {
      label: 'Into the Half-Pint',
      ...{ away, use: () => this.ask({ type: 'in' }) },
      ...(theirs && { also: theirs }),
    };
  }

  // ------------------------------------------------------------ as time passes

  /** Before the boats are drawn: where all of them are, and the helm and the lamp of this one. */
  walk({ seconds, delta, aboard, player, push, isFishing, isBusy }: PintFrame): void {
    const { rules, models } = this.stage;
    this.seconds = seconds;
    this.player = { x: player.x, z: player.z };
    const index = hullIndex(aboard);
    if (index !== this.index) {
      this.index = index;
      this.wasStill = true;
      if (this.own) this.putAt(this.own.heard);
    }
    const { own, layer } = this;
    if (this.button.hidden !== !own || own?.view !== this.counted) {
      this.button.hidden = !own;
      this.counted = own?.view;
      this.button.textContent = `Her parts ${this.has.length}/${rules.pieces.length}`;
    }
    if (own && layer) {
      const still = { x: 0, z: 0 };
      if (this.isHelm) this.steer(own, layer, isFishing || isBusy ? still : push, delta);
      else if (this.isLamp) this.shine(own, push, delta);
      this.down = isFishing ? Math.min(1, (this.down ?? 0) + delta / 0.6) : undefined;
    }
    const isReady = models.holds('half-pint');
    for (const hull of this.hulls) {
      const { view, at, root } = hull;
      const entry = rules.entries.find(({ id }) => id === view?.entry);
      hull.isKnown = view !== undefined;
      root.visible = false;
      if (!view || !entry) continue;
      const under = pintLayer(rules, view.layer);
      if (under) {
        if (hull !== own || !this.isHelm) this.follow(hull, delta);
        Object.assign(at, { x: under.x + hull.shown.x, z: under.z + hull.shown.z, facing: 0 });
        root.position.set(at.x, 0, at.z);
      } else {
        Object.assign(at, pintLies(entry, view.place ?? 0));
        hull.goes = false;
        root.visible = isReady && Math.hypot(at.x - player.x, at.z - player.z) < NEAR;
        if (root.visible) hull.dress(models, view.has);
        root.position.set(at.x, Math.sin(seconds * 1.5 + view.index) * 0.07, at.z);
      }
      root.rotation.y = at.facing;
      root.updateMatrix();
    }
    this.float(isReady && !layer, seconds, player);
  }

  /** The buoys, and one of her at the slip for whoever comes to the yard. */
  private float(isShown: boolean, seconds: number, player: Spot): void {
    const { rules, models } = this.stage;
    const { find } = rules.hall;
    const isByFind = isShown && !this.found.includes(find.id) && fromSpot(find, player) < HALL;
    if (isByFind && find.model && this.pane.children.length === 0) {
      this.pane.add(models.spawn(find.model));
      this.pane.position.set(find.x, 0, find.z);
    }
    this.pane.visible = isByFind;
    const [yard, ...rest] = rules.entries;
    if (isShown && this.buoys.length === 0 && yard) {
      for (const { x, z } of rest) {
        const buoy = models.spawn('pint-buoy');
        buoy.position.set(x, 0, z);
        this.buoys.push(buoy);
        this.group.add(buoy);
        this.lamps.push(new THREE.Vector3(x, 2.55, z));
      }
      const { x, z, facing } = pintLies(yard, 0);
      this.idle.position.set(x, 0, z);
      this.idle.rotation.y = facing;
    }
    const sees = ({ x, z }: Spot): boolean =>
      isShown && Math.hypot(x - player.x, z - player.z) < NEAR;
    this.buoys.forEach((buoy, i) => {
      buoy.visible = sees(buoy.position);
      buoy.position.y = Math.sin(seconds * 1.2 + i) * 0.08;
      buoy.rotation.z = Math.sin(seconds * 0.9 + i) * 0.05;
    });
    const isTaken = this.views.some(
      ({ entry, layer, place }) => entry === yard?.id && !layer && !place,
    );
    this.idle.visible = !isTaken && sees(this.idle.position);
    const has = this.isLent ? pintPieces(this.found) : [];
    if (this.idle.visible && this.idleKey !== has.join()) {
      this.idleKey = has.join();
      this.idle.clear();
      this.idle.add(dressHull(models, has));
    }
    this.idle.position.y = Math.sin(seconds * 1.5) * 0.07;
  }

  private steer(own: Hull, layer: PintLayer, push: Spot, delta: number): void {
    const { rules, ask } = this.stage;
    const step = 1 / rules.steps;
    this.over = Math.min(this.over + delta, 0.25);
    while (this.over >= step) {
      this.over -= step;
      this.before = { x: this.drift.x, z: this.drift.z };
      this.drift = pintStep(rules, layer.radius, this.drift, push);
    }
    const share = this.over / step;
    own.shown.x = this.before.x + (this.drift.x - this.before.x) * share;
    own.shown.z = this.before.z + (this.drift.z - this.before.z) * share;
    const pace = Math.hypot(this.drift.vx, this.drift.vz);
    own.goes = pace > rules.still * 0.8;
    const isStill = pace < 0.02;
    if (this.seconds - this.toldAt < TELLS_EVERY || (isStill && this.wasStill)) return;
    this.toldAt = this.seconds;
    this.wasStill = isStill;
    if (isStill) this.drift = { ...this.drift, vx: 0, vz: 0 };
    ask({ type: 'helm', ...this.drift });
  }

  private shine(own: Hull, push: Spot, delta: number): void {
    const { rules, ask } = this.stage;
    if (push.x === 0 && push.z === 0) return;
    const x = own.light.x + push.x * rules.lamp.speed * delta;
    const z = own.light.z + push.z * rules.lamp.speed * delta;
    const far = Math.max(1, Math.hypot(x, z) / pintTurns(rules, this.has));
    own.light = { x: x / far, z: z / far };
    if (this.seconds - this.toldAt < TELLS_EVERY) return;
    this.toldAt = this.seconds;
    ask({ type: 'lamp', ...own.light });
  }

  /** Those that others steer: where they were last heard of, and on by how fast they went. */
  private follow(hull: Hull, delta: number): void {
    const { heard: last, shown } = hull;
    const since = Math.min(0.3, Math.max(0, this.seconds - hull.heardAt));
    const share = Math.min(1, delta * 9);
    shown.x += (last.x + last.vx * since - shown.x) * share;
    shown.z += (last.z + last.vz * since - shown.z) * share;
    hull.goes = Math.hypot(last.vx, last.vz) > this.stage.rules.still * 0.8;
  }

  /** So many times nearer the camera comes, that the window takes up what there is of the screen. */
  get zoom(): number {
    const { width, height } = this.stage.rig().span;
    const wide = pintWide(this.stage.rules, this.has);
    return Math.max(1, Math.floor((Math.min(width, height) * 16 - LEAST * 2) / (wide * 16)));
  }

  /** The deep and the window, after the camera has been set. `lines` are of those who sit in her. */
  draw(delta: number, pull: { sink: number; aside: number }): void {
    const { rules, play } = this.stage;
    const [rig, canvas] = [this.stage.rig(), this.stage.canvas()];
    const { layer, own, view, seconds } = this;
    if (!layer || !own || !view) {
      this.window.hide();
      this.deep.update(undefined);
      this.slid = undefined;
      this.showWhaleCard();
      const [first] = rules.layers;
      if (view && first) this.deep.prepare(first);
      return;
    }
    const now = seconds + this.ahead;
    const sees = pintWide(rules, this.has) / 2;
    const whales = pintWhalesAt(layer, now);
    const isSinging = whales.length > 0;
    if (isSinging && !this.wasSinging) play('whaleSong');
    this.wasSinging = isSinging;
    // Half of the longest of them reaches further than her middle does.
    const { x: atX, z: atZ } = own.shown;
    const isNear = whales.some(
      ({ x, z, long }) => Math.hypot(x - atX, z - atZ) < sees + long / 2 + 1,
    );
    if (!isNear) this.showWhaleCard();
    const hasLamp = this.has.includes('lamp');
    this.deep.update({
      ...{ layer, seconds, now, hasLamp, sees, whales },
      ...{ at: own.shown, light: own.light, charms: this.charms, found: this.found },
      others: this.hulls.flatMap((one, index) =>
        one !== own && one.view?.layer === layer.id
          ? [
              {
                ...{ index, x: one.shown.x, z: one.shown.z, has: one.view.has },
                ...{ vx: one.heard.vx, vz: one.heard.vz },
                ...(one.view.has.includes('lamp') && { light: one.light }),
              },
            ]
          : [],
      ),
      lines: this.down === undefined ? [] : [{ down: this.down, ...pull }],
    });
    const { width, height } = rig.span;
    const [pixelsWide, pixelsHigh] = [Math.round(width * 16), Math.round(height * 16)];
    const perMetre = rig.pixelsPerMetre;
    const most = Math.floor(Math.min(pixelsWide, pixelsHigh) / 2) - LEAST;
    const [sin, cos] = [Math.sin(rig.yawAngle), Math.cos(rig.yawAngle)];
    const onPicture = ({ x, z }: Spot): { x: number; y: number } => ({
      x: (x * cos - z * sin) * perMetre,
      y: (x * sin + z * cos) * SQUEEZED * perMetre,
    });
    const lamp = onPicture(own.light);
    this.window.draw({
      ...{ width: pixelsWide, height: pixelsHigh, dark: layer.look.dark },
      radius: Math.min(most, Math.round(sees * perMetre)),
      lamp: {
        ...{ x: Math.round(lamp.x), y: Math.round(lamp.y) },
        radius: Math.round(rules.lamp.radius * perMetre * (hasLamp ? 0.85 : DIM * 0.6)),
      },
    });
    this.window.lay(
      Math.max(1, Math.round((canvas.clientWidth * devicePixelRatio) / (pixelsWide - 2))),
    );
    const slid = onPicture(own.shown);
    const was = this.slid ?? { x: slid.x, z: slid.y };
    this.slid = { x: slid.x, z: slid.y };
    const rings = this.has.includes('ear')
      ? heard(rules, layer, this.charms, whales, now, own.shown, sees).map((ring) => {
          const to = onPicture(ring);
          return { turn: Math.atan2(to.y, to.x), rings: ring.rings, isWhale: ring.isWhale };
        })
      : [];
    this.window.drift(
      layer.look.flakes,
      { x: slid.x - was.x, y: slid.y - was.z },
      { passed: Math.min(0.1, delta), seconds, perMetre },
      rings,
    );
  }
}
