import { BOAT_WAKES, BOATS, type Boat, RIDER_NECKS, TOWNSFOLK, WAKES } from '@fishly/content';
import {
  actOf,
  deckHeight,
  oneTurn,
  type Pose,
  readHitch,
  riderSeat,
  toBoat,
  toSea,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { LampBoat } from '../candle/CandleShow';
import type { AuraHolder, GearAuras } from '../effects/auras/GearAuras';
import { boatAura } from '../effects/auras/wearing';
import { CrestFlag } from '../guild/crestThings';
import { flagDesign } from '../guild/crewFlag';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { BoatView } from '../online/Connection';
import { Glide } from '../online/Glide';
import { modelOfPerson } from '../scene/folkModels';
import { SternNet } from '../traps/SternNet';
import { ACT_SECONDS, leanOf } from './acts';
import { coatPennant, wearCoat } from './coats';
import { cutaway } from './cutaway';
import { Follow } from './Follow';
import { GhostShips } from './ghost';
import { rideSwell } from './swell';
import { Wake } from './Wake';

/** The model file the spirit lantern is in. */
/** The rail of a stern over its deck, about. */
const STERN_RAIL = 0.36;
const LANTERN_PACK = 'islet-mistmere-fen';
/** A boat this much from where it was has been called somewhere, not sailed there. */
const CALLED_FAR = 6;
/** Sails go up over this speed, in metres a second, and come down under the lower one. */
const SAILS_UP = 0.8;
const SAILS_DOWN = 0.25;
/** Over this speed a boat counts as under way. The room has its own say. */
const UNDER_WAY = 0.12;
/** Metres sailed between one patch of foam and the next. */
const FOAM_EVERY = 0.4;
/** Seconds a called boat takes to come up, and from how deep, in metres. */
const RISE_SECONDS = 0.55;
const RISE_FROM = 1.6;
/** How far a boat with sails leans as it turns, in radians for each radian a second. */
const HEEL = 0.09;

export interface BoatsWorld {
  models: ModelLibrary;
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** Where what goes about the grander boats is drawn. */
  gearAuras?: GearAuras;
  /** A boat has begun what it alone does. */
  acted?: (boat: Boat, at: Pose) => void;
  /** The look of the water behind a player's boat, if they have chosen one (`WAKES`). */
  wakeOf?: (ownerId: string) => string | undefined;
}

/** Seconds a boat takes to come round to where it is tied up beside a carrier. */
const TIE_SECONDS = 2.6;

/** A place that carries players as a boat does, though nobody sails it: the Dawdler and Raftmarket. */
export interface Carrier {
  id: string;
  boat: Boat;
  at: Pose;
  root: THREE.Object3D;
  isKnown: boolean;
  /** How many times something has been built onto it. */
  parts: number;
  /** Whether it walks, so that nobody casts from it: the beasts of Old Daylight. */
  goes?: boolean;
  covers(x: number, z: number): boolean;
  hitched(boat: Boat, spot: number): Pose;
}

/** One boat on the water, as drawn. */
class Afloat {
  readonly root = new THREE.Group();
  readonly at: Pose = { x: 0, z: 0, facing: 0 };
  glide = new Glide();
  follow = new Follow();
  boat: Boat;
  /** Metres a second and radians a second, as drawn. */
  speed = 0;
  turning = 0;
  /** Seconds since it was called. */
  risen = 0;
  heel = 0;
  sinceFoam = 0;
  placed = false;
  /** Metres it lies under where it would float, on its way down a whirlpool. */
  sunk = 0;
  /** Whether the mist lets it through, as the room has it. */
  letIn = false;
  lit = false;
  /** What it is tied up beside, and at which spot, as one number (`hitchCode`), or 0. */
  hitch = 0;
  /** Where it lay when it was tied up, on the carrier's own ground, and for how long it has been. */
  tiedFrom: Pose | undefined;
  tiedFor = 0;
  /** The spirit lantern at its bow, once it has had one. */
  private lantern: THREE.Object3D | undefined;
  private flag: CrestFlag | undefined;
  /** The lamp from under the eighth bench of Turnturtle, over the stern. */
  private homeLamp: THREE.Object3D | undefined;
  /** The lamp of Candlemouth that hangs from it, by its id. `candle/CandleShow.ts` draws it. */
  lamp = '';
  /** Somebody taken along for a quest. */
  private rider: { id: string; figure: THREE.Object3D } | undefined;
  private flown = '';
  /** The coat its sails wear, or the pennant of one without a sail. */
  private coat = '';
  private pennant: THREE.Object3D | undefined;
  /** How often it has done its act, as last heard, and for how long it has been at it. */
  acts: number | undefined;
  acting = Number.POSITIVE_INFINITY;
  /** The net over its stern or behind it, if its owner has one on. */
  private net: { id: string; drawn: SternNet } | undefined;
  /** What goes about it, for the grander ones. */
  aura: AuraHolder | undefined;
  private set: THREE.Object3D | undefined;
  private furled: THREE.Object3D | undefined;

  constructor(boat: Boat, models: ModelLibrary, ghosts: GhostShips) {
    this.boat = boat;
    // Turned first, then tipped, so a boat pitches about its own beam.
    this.root.rotation.order = 'YXZ';
    this.root.add(models.spawn(`boat-${boat.id}`));
    if (boat.sails) {
      this.set = models.spawn(`boat-${boat.id}-set`);
      this.furled = models.spawn(`boat-${boat.id}-furled`);
      this.set.visible = false;
      this.root.add(this.set, this.furled);
    }
    if (boat.ghost) ghosts.haunt(this.root, boat);
  }

  /** Hangs a spirit lantern at the bow, or takes it in. It is in the Fen's own file, sent for when needed. */
  hang(lit: boolean, models: ModelLibrary): void {
    if (lit && !this.lantern) {
      models.fetch(LANTERN_PACK);
      if (!models.holds(LANTERN_PACK)) return;
      this.lantern = models.spawn('spirit-lantern', 1);
      const bow = this.boat.length / 2 - 0.5;
      const { helm } = this.boat;
      const deck =
        deckHeight(this.boat, 0, bow - 0.3, 0.6) ?? deckHeight(this.boat, helm.x, helm.z);
      this.lantern.position.set(0, deck ?? 0.4, bow);
      this.root.add(this.lantern);
    }
    if (this.lantern) this.lantern.visible = lit;
  }

  /** Hangs the owner's own lamp over the stern, beside the flag. */
  light(lit: boolean, models: ModelLibrary): void {
    if (lit && !this.homeLamp) {
      this.homeLamp = models.spawn('home-lamp');
      const stern = -this.boat.length / 2 + 0.35;
      const { helm, beam } = this.boat;
      const aside = beam * 0.24;
      const deck =
        deckHeight(this.boat, aside, stern + 0.4, 0.6) ?? deckHeight(this.boat, helm.x, helm.z);
      this.homeLamp.position.set(aside, deck ?? 0.4, stern);
      this.root.add(this.homeLamp);
    }
    if (this.homeLamp) this.homeLamp.visible = lit;
  }

  /** Has somebody whom the owner takes along sit on the deck, or nobody. */
  take(id: string, models: ModelLibrary): void {
    if ((this.rider?.id ?? '') === id) return;
    this.rider?.figure.removeFromParent();
    this.rider = undefined;
    const person = id && TOWNSFOLK.people.find((one) => one.id === id);
    if (!person) return;
    const figure = models.spawn(`rider-${id}`);
    const head = models.spawn(`${modelOfPerson(person)}-head`);
    head.position.y = RIDER_NECKS[id] ?? 1;
    figure.add(head);
    const { x, z } = riderSeat(this.boat);
    figure.position.set(x, deckHeight(this.boat, x, z) ?? 0.4, z);
    this.rider = { id, figure };
    this.root.add(figure);
  }

  /** Flies the owner's flag at the stern, or takes it in. */
  fly(flag: string, models: ModelLibrary): void {
    if (flag === this.flown) return;
    this.flown = flag;
    this.flag?.drop();
    this.flag = undefined;
    if (!flag) return;
    this.flag = new CrestFlag(models, flagDesign(flag === 'plain' ? '' : flag));
    const { helm, length } = this.boat;
    const stern = -length / 2 + 0.35;
    // On the deck if it goes that far, or as high as the helm stands.
    const deck =
      deckHeight(this.boat, 0, stern + 0.3, 0.6) ?? deckHeight(this.boat, helm.x, helm.z);
    this.flag.object.position.set(0, deck ?? 0.4, stern);
    this.root.add(this.flag.object);
  }

  /** Dyes the sails in the colours of a fish's coat. A boat that has none flies a pennant. */
  dye(coat: string, models: ModelLibrary): void {
    if (coat === this.coat) return;
    this.coat = coat;
    if (this.set && this.furled) {
      wearCoat(this.set, coat);
      wearCoat(this.furled, coat);
      return;
    }
    this.pennant?.removeFromParent();
    this.pennant = undefined;
    if (!coat) return;
    this.pennant = coatPennant(models, coat);
    const { helm, length, beam } = this.boat;
    const [aside, stern] = [-beam * 0.26, -length / 2 + 0.35];
    const deck =
      deckHeight(this.boat, aside, stern + 0.3, 0.6) ?? deckHeight(this.boat, helm.x, helm.z);
    this.pennant.position.set(aside, deck ?? 0.4, stern);
    this.root.add(this.pennant);
  }

  /** Moves what the wind moves. */
  wave(seconds: number): void {
    this.flag?.update(seconds, Math.min(1, this.speed / 6));
  }

  /** Hangs a net over the stern, or with no name takes it off. */
  carry(netId: string, isTowed: boolean, models: ModelLibrary): void {
    if ((this.net?.id ?? '') !== netId) {
      this.net?.drawn.root.removeFromParent();
      this.net = netId ? { id: netId, drawn: new SternNet(this.boat, netId, models) } : undefined;
      if (this.net) this.root.add(this.net.drawn.root);
    }
    if (this.net) this.net.drawn.isTowed = isTowed;
  }

  setSails(up: boolean): void {
    if (!this.set || !this.furled) return;
    this.set.visible = up;
    this.furled.visible = !up;
  }

  get sailsUp(): boolean {
    return this.set?.visible ?? false;
  }
}

/**
 * Every boat on the water, one for each player who has called one. Others'
 * boats glide between the room's reports; the player's own, while they are
 * aboard, is drawn where their own page has sailed it. Players on deck are
 * placed by `deckAt`, so they go where the drawn boat goes.
 */
export class Boats {
  readonly group = new THREE.Group();
  readonly wake = new Wake();
  private readonly boats = new Map<string, Afloat>();
  /** The net each player has on, by their id in the room, whether or not their boat is out. */
  private readonly nets = new Map<string, { id: string; isTowed: boolean }>();
  /** The boat the player is aboard, seen through where it hides them. */
  private seenThrough: string | undefined;
  private readonly cut = cutaway();
  private readonly ghosts = new GhostShips(this.cut.hides);
  private readonly point = new THREE.Vector3();
  /** Where the room's reports put the boat being drawn. */
  private readonly reported: Pose = { x: 0, z: 0, facing: 0 };

  constructor(
    private readonly world: BoatsWorld,
    /** In the order the room counts them by. */
    private readonly carriers: readonly Carrier[] = [],
  ) {
    this.group.add(this.wake.mesh);
  }

  get list(): string[] {
    return [...this.boats].map(([ownerId, { boat }]) => `${ownerId} ${boat.id}`);
  }

  /** Takes the room's latest word on a player's boat. */
  apply(ownerId: string, view: BoatView, now: number): void {
    let afloat = this.boats.get(ownerId);
    if (afloat?.boat.id !== view.kind) {
      this.depart(ownerId);
      const boat = BOATS.find((entry) => entry.id === view.kind);
      if (!boat) return;
      afloat = new Afloat(boat, this.world.models, this.ghosts);
      // Known at once to whoever is put aboard in the same moment, before it is first drawn.
      Object.assign(afloat.at, { x: view.x, z: view.z, facing: view.facing });
      this.boats.set(ownerId, afloat);
      this.group.add(afloat.root);
      afloat.aura = boatAura(this.world.gearAuras, boat, afloat.root);
      if (this.seenThrough === ownerId) this.cut.apply(afloat.root, true);
    }
    const { x, z, facing } = view;
    if (view.hitch !== afloat.hitch) {
      // Tied up or cast off, where it was before says nothing of where it goes.
      afloat.hitch = view.hitch;
      afloat.glide = new Glide();
      afloat.tiedFor = 0;
      afloat.tiedFrom = undefined;
      const carrier = this.hitchedTo(view.hitch);
      if (carrier && afloat.placed) {
        const lay = toBoat(carrier.at, afloat.at.x, afloat.at.z);
        afloat.tiedFrom = { ...lay, facing: oneTurn(afloat.at.facing - carrier.at.facing) };
      }
    }
    if (afloat.placed && !view.hitch && Math.hypot(x - afloat.at.x, z - afloat.at.z) > CALLED_FAR) {
      afloat.glide = new Glide();
      afloat.follow = new Follow();
      afloat.placed = false;
    }
    afloat.letIn = view.letIn || view.lantern;
    afloat.lit = view.lantern;
    afloat.fly(view.flag, this.world.models);
    afloat.lamp = view.lamp ?? '';
    afloat.light(view.homeLamp === true, this.world.models);
    afloat.take(view.rider ?? '', this.world.models);
    afloat.dye(view.sail ?? '', this.world.models);
    if (afloat.acts !== undefined && afloat.acts !== (view.acts ?? 0)) {
      afloat.acting = 0;
      if (afloat.placed) this.world.acted?.(afloat.boat, afloat.at);
    }
    afloat.acts = view.acts ?? 0;
    afloat.glide.push(now, { x, z, facing });
  }

  /** Every boat on the water with the lamp that hangs from it. */
  *hung(): Generator<LampBoat> {
    for (const [ownerId, { boat, at, root, lamp, placed }] of this.boats) {
      if (!placed) continue;
      const bow = deckHeight(boat, 0, boat.length / 2 - 0.8, 0.6);
      const deck = bow ?? deckHeight(boat, boat.helm.x, boat.helm.z) ?? 0.4;
      yield { ownerId, boat, at, root, deck, lamp };
    }
  }

  depart(ownerId: string): void {
    const afloat = this.boats.get(ownerId);
    if (!afloat) return;
    this.group.remove(afloat.root);
    if (afloat.aura) this.world.gearAuras?.letGo(afloat.aura);
    this.boats.delete(ownerId);
    this.world.splash(afloat.at.x, afloat.at.z, 12, 1.2);
    this.world.ripple(afloat.at.x, afloat.at.z);
  }

  /** Draws a boat so many metres down in the water. */
  sink(ownerId: string, metres: number): void {
    const afloat = this.boats.get(ownerId);
    if (afloat) afloat.sunk = metres;
  }

  clear(): void {
    for (const ownerId of [...this.boats.keys()]) this.depart(ownerId);
  }

  /** A player's boat and where it is drawn. */
  /** What net a player has on their stern, and whether it is in the water. */
  carry(ownerId: string, id: string, isTowed: boolean): void {
    this.nets.set(ownerId, { id, isTowed });
  }

  of(ownerId: string): { boat: Boat; at: Pose } | undefined {
    return this.carrying(ownerId) ?? this.boats.get(ownerId);
  }

  /** A player's own boat with how fast it goes, for whoever sits in it. */
  sailing(ownerId: string | undefined): { boat: Boat; at: Pose; speed: number } | undefined {
    return ownerId === undefined ? undefined : this.boats.get(ownerId);
  }

  /** Whether an id is that of something that carries people and is no boat. */
  isCarrier(ownerId: string): boolean {
    return this.carriers.some(({ id }) => id === ownerId);
  }

  /** The carrier whose id it is, if its place is known. */
  private carrying(ownerId: string): Carrier | undefined {
    return this.carriers.find(({ id, isKnown }) => isKnown && id === ownerId);
  }

  private hitchedTo(hitch: number): Carrier | undefined {
    return this.carriers[readHitch(hitch)?.carrier ?? -1];
  }

  /** What carries whoever is aboard along: they are on it, or on a boat tied up to it. */
  carrierOf(ownerId: string): Carrier | undefined {
    return this.carrying(ownerId) ?? this.hitchedTo(this.boats.get(ownerId)?.hitch ?? 0);
  }

  isCarried(ownerId: string): boolean {
    return this.carrierOf(ownerId) !== undefined;
  }

  /** Where a player's boat lies tied up beside a carrier, or nothing if it is not. */
  tiedAt(ownerId: string): Pose | undefined {
    const afloat = this.boats.get(ownerId);
    return afloat && this.tied(afloat);
  }

  /** The boats tied up beside a carrier, by their owners' ids. */
  tiedTo(id: string): string[] {
    return [...this.boats]
      .filter(([, { hitch }]) => this.hitchedTo(hitch)?.id === id)
      .map(([ownerId]) => ownerId);
  }

  /** Where a boat that is tied up lies now: over from where it lay, on the carrier's own ground. */
  private tied({ boat, hitch, tiedFrom, tiedFor }: Afloat): Pose | undefined {
    const carrier = this.hitchedTo(hitch);
    if (!carrier?.isKnown) return undefined;
    const lies = carrier.hitched(boat, readHitch(hitch)?.spot ?? 0);
    const t = tiedFor / TIE_SECONDS;
    if (!tiedFrom || t >= 1) return lies;
    const share = t * t * (3 - 2 * t);
    const from = { ...toSea(carrier.at, tiedFrom.x, tiedFrom.z) };
    return {
      x: from.x + (lies.x - from.x) * share,
      z: from.z + (lies.z - from.z) * share,
      facing: oneTurn(lies.facing + tiedFrom.facing * (1 - share)),
    };
  }

  /** Whether the mist lets a player's boat through. */
  letIn(ownerId: string): boolean {
    return this.boats.get(ownerId)?.letIn ?? false;
  }

  underWay(ownerId: string): boolean {
    const carrier = this.carrying(ownerId);
    if (carrier?.goes) return true;
    // Beside a carrier, or on it, it is the sea that goes by.
    return !this.isCarried(ownerId) && (this.boats.get(ownerId)?.speed ?? 0) > UNDER_WAY;
  }

  /** Whether a spot on the sea is under a boat's hull, where no bobber can lie. As the room has it. */
  covers(ownerId: string, x: number, z: number): boolean {
    const carrier = this.carrying(ownerId);
    if (carrier) return carrier.covers(x, z);
    const afloat = this.boats.get(ownerId);
    if (!afloat) return false;
    const spot = toBoat(afloat.at, x, z);
    const { beam, length } = afloat.boat;
    return Math.abs(spot.x) < beam / 2 && Math.abs(spot.z) < length / 2;
  }

  /**
   * Where a spot on a deck is in the world, on the boat as it is drawn.
   * Gives the way someone facing `facing` aboard faces, or nothing if there
   * is no such boat.
   */
  deckAt(
    ownerId: string,
    x: number,
    z: number,
    facing: number,
    out: THREE.Vector3,
  ): number | undefined {
    const carrier = this.carrying(ownerId);
    if (carrier) {
      out.set(x, this.deckOver(carrier.boat, x, z), z).applyMatrix4(carrier.root.matrix);
      return oneTurn(carrier.at.facing + facing);
    }
    const afloat = this.boats.get(ownerId);
    if (!afloat?.placed) return undefined;
    out.set(x, this.deckOver(afloat.boat, x, z), z).applyMatrix4(afloat.root.matrix);
    return oneTurn(afloat.at.facing + facing);
  }

  /** How high a deck is over a still sea, for a camera that does not bob. */
  /** Whether anybody's boat lies over a spot, where a buoy would come up through its deck. */
  isOver(x: number, z: number): boolean {
    for (const ownerId of this.boats.keys()) if (this.covers(ownerId, x, z)) return true;
    return false;
  }

  /** Metres from a spot to the side of the nearest boat. */
  roomAt(x: number, z: number): number {
    let least = Number.POSITIVE_INFINITY;
    for (const { boat, at, placed } of this.boats.values()) {
      if (!placed) continue;
      const spot = toBoat(at, x, z);
      const [aside, along] = [Math.abs(spot.x) - boat.beam / 2, Math.abs(spot.z) - boat.length / 2];
      least = Math.min(least, Math.hypot(Math.max(0, aside), Math.max(0, along)));
    }
    return least;
  }

  /** The rail at a boat's stern, where a bird sits while it sails: puts it into `out` and gives the way the boat goes. */
  sternOf(ownerId: string, out: THREE.Vector3): number | undefined {
    const { boat } = this.boats.get(ownerId) ?? {};
    if (!boat) return undefined;
    const stern = -boat.length / 2 + 0.3;
    this.deckAt(ownerId, 0, stern + 0.6, 0, out);
    const rail = out.y + STERN_RAIL;
    const way = this.deckAt(ownerId, boat.beam * 0.26, stern, 0, out);
    out.y = rail;
    return way;
  }

  deckOver(boat: Boat, x: number, z: number): number {
    return deckHeight(boat, x, z, 0.3) ?? deckHeight(boat, boat.helm.x, boat.helm.z) ?? 0;
  }

  /** Names the boat the player is aboard, or none, which is cut away where it hides them. */
  cutAway(ownerId: string | undefined): void {
    if (ownerId === this.seenThrough) return;
    const was = this.rootOf(this.seenThrough);
    if (was) this.cut.apply(was, false);
    this.seenThrough = ownerId;
    const now = this.rootOf(ownerId);
    if (now) this.cut.apply(now, true);
    this.dressed = this.carriers.find(({ id }) => id === ownerId)?.parts ?? 0;
  }

  private dressed = 0;
  private rootOf(ownerId: string | undefined): THREE.Object3D | undefined {
    if (ownerId === undefined) return undefined;
    return (this.carriers.find(({ id }) => id === ownerId) ?? this.boats.get(ownerId))?.root;
  }

  /** Where the player is, for the cut. `toCamera` points from the island to the camera. */
  cutRound(player: THREE.Vector3, toCamera: THREE.Vector3): void {
    // What was built onto a carrier since is cut as the rest of it is.
    const carrier = this.carriers.find(({ id }) => id === this.seenThrough);
    if (carrier && carrier.parts !== this.dressed) {
      this.dressed = carrier.parts;
      this.cut.apply(carrier.root, true);
    }
    this.cut.round(player, toCamera);
  }

  /** `own`: the player's own boat, sailed by this page while they are aboard. */
  update(delta: number, seconds: number, now: number, own?: { id: string; at: Pose }): void {
    for (const [ownerId, afloat] of this.boats) {
      const { at } = afloat;
      const was = { ...at };
      if (own?.id === ownerId) {
        Object.assign(at, own.at);
        if (afloat.placed) afloat.follow.take(was, at, delta);
      } else if (afloat.hitch > 0) {
        afloat.tiedFor += delta;
        const lies = this.tied(afloat);
        if (!lies) continue;
        // The rafts are at another berth, and the boat with them: it did not sail there.
        if (Math.hypot(lies.x - at.x, lies.z - at.z) > CALLED_FAR) {
          afloat.follow = new Follow();
          Object.assign(was, lies);
          afloat.speed = 0;
          afloat.turning = 0;
        }
        Object.assign(at, lies);
        afloat.follow.take(was, at, delta);
      } else {
        if (!afloat.glide.at(now, this.reported)) continue;
        if (afloat.placed) afloat.follow.step(at, this.reported, delta);
        else Object.assign(at, this.reported);
      }
      if (!afloat.placed) this.arrive(afloat);
      else if (delta > 0) {
        const speed = Math.hypot(at.x - was.x, at.z - was.z) / delta;
        const turning = oneTurn(at.facing - was.facing) / delta;
        // Evened out: another player's reports do not come at even times.
        afloat.speed += (speed - afloat.speed) * Math.min(1, delta * 10);
        afloat.turning += (turning - afloat.turning) * Math.min(1, delta * 4);
      }
      // Towed along, it needs no sail.
      if (afloat.speed > SAILS_UP && afloat.hitch === 0) afloat.setSails(true);
      else if (afloat.speed < SAILS_DOWN || afloat.hitch > 0) afloat.setSails(false);
      afloat.hang(afloat.lit, this.world.models);
      const net = this.nets.get(ownerId);
      afloat.carry(net?.id ?? '', net?.isTowed ?? false, this.world.models);
      afloat.wave(seconds);
      this.lay(afloat, delta, seconds);
      this.leaveFoam(ownerId, afloat, delta);
    }
    this.wake.update(delta, seconds);
  }

  private arrive(afloat: Afloat): void {
    afloat.placed = true;
    afloat.speed = 0;
    afloat.turning = 0;
    afloat.risen = 0;
    const { boat, at } = afloat;
    for (const share of [-0.4, 0, 0.4]) {
      const spot = toSea(at, 0, boat.length * share);
      this.world.splash(spot.x, spot.z, 8, 1.4);
      this.world.ripple(spot.x, spot.z);
    }
  }

  /** Puts a boat on the waves, tipped as they tip it. */
  private lay(afloat: Afloat, delta: number, seconds: number): void {
    const { boat, at, root } = afloat;
    const swell = rideSwell(boat, at, seconds);
    afloat.risen += delta;
    const under = Math.max(0, 1 - afloat.risen / RISE_SECONDS);
    if (afloat.acting < ACT_SECONDS) afloat.acting += delta;
    const act = leanOf(actOf(boat.id)?.moves ?? 'none', afloat.acting);
    root.position.set(at.x, swell.lift - under * under * RISE_FROM - afloat.sunk + act.y, at.z);
    const lean = boat.sails ? afloat.turning * HEEL : 0;
    afloat.heel += (lean - afloat.heel) * Math.min(1, delta * 3);
    root.rotation.set(
      swell.pitch + act.pitch,
      at.facing + act.turn,
      swell.roll + afloat.heel + act.roll,
    );
    root.updateMatrix();
  }

  /** White water thrown aside at the bow and churned up astern. */
  private leaveFoam(ownerId: string, afloat: Afloat, delta: number): void {
    const { boat, at, speed } = afloat;
    if (speed < 0.6) return;
    afloat.sinceFoam += speed * delta;
    if (afloat.sinceFoam < FOAM_EVERY) return;
    afloat.sinceFoam %= FOAM_EVERY;
    const hard = Math.min(1, speed / 9);
    const colors = WAKES[this.world.wakeOf?.(ownerId) ?? ''] ?? BOAT_WAKES[boat.id];
    const cos = Math.cos(at.facing);
    const sin = Math.sin(at.facing);
    for (const side of [-1, 1]) {
      const bow = toSea(at, side * boat.beam * 0.24, boat.length * 0.34);
      const out = side * (0.6 + speed * 0.16);
      const life = 1.2 + hard * 0.8;
      this.wake.add(bow.x, bow.z, cos * out, -sin * out, 0.4, 0.9 + hard * 0.5, life, colors);
      const spread = side * boat.beam * (0.12 + Math.random() * 0.16);
      const stern = toSea(at, spread, -boat.length * 0.47);
      this.wake.add(stern.x, stern.z, 0, 0, 0.6, 1 + hard * 0.8, 1.4 + hard * 1.4, colors);
    }
  }

  /** The boats a player ashore could step onto, with how far each deck is. For the page's button. */
  *nearby(
    x: number,
    z: number,
    reach: number,
  ): Generator<{ ownerId: string; boat: Boat; at: Pose }> {
    for (const [ownerId, { boat, at, placed }] of this.boats) {
      if (!placed) continue;
      this.point.set(at.x - x, 0, at.z - z);
      if (this.point.length() < boat.length / 2 + reach) yield { ownerId, boat, at };
    }
  }
}
