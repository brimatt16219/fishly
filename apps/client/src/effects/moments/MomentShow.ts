import { type MomentLook, OLD_MOMENTS, type RodSight } from '@fishly/content';
import { twoOutOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { MomentEffect } from '../../audio/momentRecipes';
import type { EffectOptions } from '../../audio/recipes';
import { bitePull } from '../../fishing/bobberMotion';
import { PINNED } from '../../fishing/momentEvents';
import type { ModelLibrary } from '../../models/ModelLibrary';
import { PALETTE, type Paint } from '../../models/palette';
import { createRandom } from '../../util/random';
import type { Sparks } from '../Sparks';
import type { ShapeName } from '../sparkShapes';
import { type Piece, SCENES } from './looks';

/*
 * What a rod does at the reel, on the water and in the hand (task 5.136): the wave that
 * crosses, the shot and its fire, dumplings, lanterns, the lid, the hand and its ship, crumbs
 * and conkers, slippers, a second fish, a grapnel, five owls and their moon, and dreams. The
 * same for whoever fishes and for everybody near. What each `n` means: `fishing/momentEvents.ts`.
 *
 * Those of the older rods (task 5.145) are a list in `looks.ts`, which `look` plays.
 *
 * It is a look alone. A new kind is one more method here and one more in `moments`.
 */

export type ShownMoment = RodSight;

/** Where somebody's bobber lies and where the tip of their rod is, now. */
export interface AtTheReel {
  bobber: THREE.Vector3;
  tip: THREE.Vector3;
}

export interface MomentShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  /** `isOwn`: the player's own rod, and not that of somebody near. */
  sound: (name: MomentEffect, x: number, z: number, options: EffectOptions, isOwn: boolean) => void;
  /** Where somebody's line is, by their id. Nothing if it is in. */
  where: (who: string) => AtTheReel | undefined;
  /** Over somebody's head, by their id, whether they fish or not. */
  over: (who: string) => THREE.Vector3 | undefined;
  isWater: (x: number, z: number) => boolean;
  /** How high the water stands at a spot. */
  heightAt: (x: number, z: number) => number;
  /** To the right on the screen, along the ground. */
  right: () => THREE.Vector3;
  shake: (pixels: number, seconds: number) => void;
  /** Whoever wants less flashing sees no white fire. */
  isCalm: () => boolean;
}

interface Live {
  who: string;
  kind: ShownMoment;
  object: THREE.Object3D;
  age: number;
  lasts: number;
  /** Where the bobber was last, for what outlives the line. */
  at: AtTheReel;
  /** It belongs to whoever fishes and not to the line, which is in by now. */
  isOver?: true;
  move: (live: Live, delta: number) => void;
  /** Once, as its time is over. */
  ends?: () => void;
}

/** One of the models, whose file is sent for once somebody near holds a rod that needs it. */
const FIRST = 'moment-wave';
/** And one of those that only the older rods need. */
const FIRST_OLD = 'moment-pole';

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const FIRE = ramp('sparkWhite', 'sunGold', 'emberMid', 'emberDeep', 'iron');
const SMOKE = ramp('cloudWhite', 'cloudWhite', 'ghostCloth', 'iron');
const FOAM = ramp('sparkWhite', 'sparkAqua', 'stormShallow');
const LIGHTS = ramp('sparkWhite', 'lantern', 'windowLit', 'paintRed');
const GHOST = ramp('sparkWhite', 'spiritPale', 'reedGlow', 'steamGreen');
const GLASS_GREEN = ramp('sparkWhite', 'glassPale', 'glassGreen', 'emberRose');
const PURPLE = ramp('sparkWhite', 'snowViolet', 'paneViolet', 'nightViolet');
const DAWN = ramp('sparkWhite', 'glowDawnPale', 'glowDawn', 'glowViolet');
const THORN = ramp('sparkWhite', 'glowMagentaPale', 'glowMagenta', 'glowMagentaDeep');
const STEAM = ramp('sparkWhite', 'cloudWhite', 'cloudWhite', 'ghostCloth');
const SUNNY = ramp('sparkWhite', 'sunGold', 'lantern', 'emberMid');
const HUSK = ramp('sparkWhite', 'reedGlow', 'steamGreen', 'iron');
const NIGHT = ramp('sparkWhite', 'spiritPale', 'ghostCloth', 'iron');
const DOUGH = ramp('sparkWhite', 'porcelain', 'sunGold');

const ROSES = ramp('sparkWhite', 'dreamSeamHot', 'dreamRose', 'dreamRoseDeep');
const VOID = ramp('sparkWhite', 'dreamSeamHot', 'dreamSeam', 'dreamLilacDeep');
/** What flies as each colour comes. */
const EACH = (
  [
    'coralRed',
    'emberMid',
    'sunGold',
    'dreamTurf',
    'dreamWater',
    'canvasBlue',
    'dreamLilac',
  ] as const
).map((paint) => ramp('sparkWhite', paint, paint));

const random = createRandom(613);
const between = (least: number, most: number): number => least + random() * (most - least);
const share = (value: number): number => Math.min(1, Math.max(0, value));
/** Quick at first, and then at rest. */
const out = (t: number): number => 1 - (1 - share(t)) ** 3;
const turnTo = (x: number, z: number): number => Math.atan2(x, z);

/** Metres from the bobber that a front begins and ends, and seconds that it takes. */
const WAVE = { far: 3.6, seconds: 1.6 };
const SHOT = { flies: 0.3, burns: 3 };
const FALL = { from: 5.5, drops: 0.9, stays: 2.1 };
const RING = { lanterns: 9, radius: 1.7, stays: 9 };
const LID = { over: 3.4, waits: 5, drops: 0.16, lies: 0.9 };
const HAND = { waits: 4, shuts: 0.22 };
const CONKER = { from: 5.5, drops: 1.3 };
const SHOES = { stays: 7, radius: 0.95, step: 0.42 };
const SECOND = { stays: 90, radius: 1.5, jumps: 0.7 };
const GRAPNEL = { over: 2.6, waits: 4, flies: 0.2, hauls: 0.9 };
const OWLS = { count: 5, stays: 6, radius: 2.1, over: 1.9 };
const DREAM = { stays: 90, over: 2.7 };
const POSSER = { over: 0.75, stays: 1.6, dips: 0.2 };
const DRAPES = { waits: 5, wide: 1.9, stays: 1.7 };
const GLASS = { over: 0.75, stays: 5.5 };
const STONE = { flies: 1.5, high: 2.6, out: 1.5, sinks: 0.5 };
const STORM = { waits: 6, over: 3.3, strikes: 0.34, stays: 1.5 };
const TEMPEST = { over: 3.5, stays: 4, strikes: 0.36 };
const GATE = { apart: 0.95, waits: 6, shut: 2.6 };
const SPELL = { out: 1.35, over: 0.75, stays: 2.4 };
const AURORA = { over: 1.5, stays: 9 };
const BOMB = { lies: 1.6, out: 0.7 };
const PAGE = { over: 2.1, stays: 6 };
const PALE = { stays: 1.5, round: 1.1 };
const BEAMS = { apart: 1.7, warns: 2.2, strikes: 0.5 };
const WISH = { falls: 1.1, from: 7, stays: 2.4, out: 1.2 };
const HOLE = { stays: 2.2, size: 1.15, shuts: 0.25, pillar: 0.6 };
const TOPSY = { count: 6, stays: 2.4, high: 2.3, drops: 0.35 };
const SEAM = { stays: 3.2, sewn: 1.1, out: 1.5 };
const DOLL = { stays: 2.6, out: 1.5, rises: 0.35 };
const BOW = { stays: 7, whole: 2.6, rises: 0.45 };
const ANSWER = { stays: 3.2, over: 1.5 };
const HALF = { stays: 8, over: 2.9 };
const WHIRL = { stays: 4.4, size: 1.9, shuts: 0.5 };
const SPRAT = { flies: 0.42 };
const HOOP = { opens: 2.6, shuts: 0.55, over: 0.3 };
const HAMMER = { over: 3.2, falls: 0.14, stays: 0.75 };
const PIECES = { count: 4, out: 0.7, stays: 14, radius: 1.5 };
const PARCEL = { flies: 1.5, far: 6, back: 0.8 };
const WHISTLE = { stays: 2.6 };
const FOIL = { size: 1.4, over: 1.5, waits: 1.6, pins: 1.5 };
const BLOCK = { over: 3.6, waits: 6, drops: 0.2, lies: 1.4 };
/** Metres from the bobber of the shadow that has the bait and of the other, their sizes, and seconds until they move the same again. */
const TWO = { near: 0.85, far: 1.75, sizes: [0.65, 1, 1.5], again: 2.8 };
const SILVER = ramp('sparkWhite', 'cloudWhite', 'spiritPale', 'iron');
const DUST = ramp('sparkWhite', 'porcelain', 'ghostCloth', 'iron');
const INK = ramp('ghostCloth', 'iron', 'iron');
const BRASS = ramp('sparkWhite', 'crownGoldLight', 'crownGold', 'emberDeep');
const PETALS = ramp('sparkWhite', 'blossomLight', 'blossom');
const LEAVES = ramp('mapleGold', 'mapleOrange', 'maple');
const ICY = ramp('sparkWhite', 'sparkAqua', 'iceBlue');
const SIGNS = { stays: 6.4, apart: 1.35, out: 1.2 };
const SUN = { over: 2.7, waits: 5, dark: 2.8 };
const POST = { drops: 2.2, from: 7 };
const SHIP = { off: 5.2, rises: 1.8, stays: 7.5 };

const isLook = (kind: ShownMoment): kind is MomentLook => kind in SCENES;
/** The colours that fly in each of them. */
const LOOK_RAMPS = new Map<ShownMoment, THREE.Color[]>(
  Object.entries(SCENES).map(([look, scene]) => [look as MomentLook, ramp(...scene.ramp)]),
);

type OverHead = 'drink' | 'copy' | 'gift' | 'find';
const OVER_HEAD: Record<OverHead, { model: string; sound: MomentEffect; ramp: THREE.Color[] }> = {
  drink: { model: 'moment-drink', sound: 'momentDrink', ramp: FOAM },
  copy: { model: 'moment-copy', sound: 'momentCopy', ramp: STEAM },
  gift: { model: 'moment-gift', sound: 'momentGift', ramp: LIGHTS },
  find: { model: 'moment-find', sound: 'momentFind', ramp: SUNNY },
};

export class MomentShow {
  readonly group = new THREE.Group();
  private readonly live: Live[] = [];
  /** Who burns now, and until when. */
  private readonly burning = new Map<string, number>();
  /** Whose ship comes up, or whose dream is seen, as soon as their bobber lies on the water. */
  private readonly awaited = new Map<
    string,
    { kind: ShownMoment; n: number; isOwn: boolean; until: number }
  >();
  /** Which of two shadows is to have the bait, by whose they are. */
  private readonly chosen = new Map<string, 0 | 1>();
  /** Until when an owl hops, by whose it is and which. */
  private readonly hops = new Map<string, number>();
  private seconds = 0;
  private due = 0;

  constructor(private readonly options: MomentShowOptions) {
    this.group.name = 'rod-moments';
  }

  /** How many things are shown now, for tests and for looking. */
  get shown(): number {
    return this.live.length;
  }

  /** Sends for the models. Call when a rod that does such things comes near. */
  prepare(rod = ''): void {
    const first = OLD_MOMENTS[rod] ? FIRST_OLD : FIRST;
    if (this.options.models.has(first)) this.options.models.ready(first);
  }

  show(who: string, kind: ShownMoment, n: number, isOwn: boolean): void {
    if (!(kind in SCENES)) this.prepare();
    if (kind === 'drink' || kind === 'copy' || kind === 'gift' || kind === 'find') {
      this.overhead(who, kind, n, isOwn);
      return;
    }
    const at = this.options.where(who);
    if (!at) {
      // These are told of while the bobber is still on its way through the air.
      if (
        kind === 'ship' ||
        kind === 'dream' ||
        kind === 'half' ||
        kind === 'answer' ||
        kind === 'parcel' ||
        kind === 'two'
      ) {
        this.awaited.set(who, { kind, n, isOwn, until: this.seconds + 3 });
      }
      return;
    }
    const here = { bobber: at.bobber.clone(), tip: at.tip.clone() };
    switch (kind) {
      case 'wave':
        this.wave(who, n, here, isOwn);
        break;
      case 'charge':
        this.charge(who, n, here, isOwn);
        break;
      case 'falls':
        this.falls(who, n, here, isOwn);
        break;
      case 'lamps':
        this.lamps(who, n, here, isOwn);
        break;
      case 'slam':
        if (n >= 2) this.block(who, n - 2, here, isOwn);
        else this.slam(who, n, here, isOwn);
        break;
      case 'hand':
        this.hand(who, n, here, isOwn);
        break;
      case 'ship':
        this.ship(who, here, isOwn);
        break;
      case 'dodge':
        this.conker(who, n, here, isOwn);
        break;
      case 'tiptoe':
        this.slippers(who, n === 1, here, isOwn);
        break;
      case 'pair':
        this.second(who, n, here, isOwn);
        break;
      case 'grapnel':
        this.grapnel(who, n, here, isOwn);
        break;
      case 'tune':
        this.tune(who, n, here, isOwn);
        break;
      case 'dream':
        this.dream(who, n, here, isOwn);
        break;
      case 'taps':
        this.taps(who, n, here, isOwn);
        break;
      case 'drapes':
        this.drapes(who, n, here, isOwn);
        break;
      case 'whirl':
        this.whirl(who, n, here, isOwn);
        break;
      case 'shots':
        this.shot(who, n, here, isOwn);
        break;
      case 'half':
        this.half(who, here, isOwn);
        break;
      case 'ring':
        this.hoop(who, n, here, isOwn);
        break;
      case 'breaks':
        this.breaks(who, n, here, isOwn);
        break;
      case 'parry':
        this.parry(who, n, here, isOwn);
        break;
      case 'steam':
        this.vents(who, n, here, isOwn);
        break;
      case 'bounce':
        this.stone(who, n, here, isOwn);
        break;
      case 'bolt':
        this.storm(who, n, here, isOwn);
        break;
      case 'stabs':
        this.foil(who, n, here, isOwn);
        break;
      case 'decoy':
        this.dark(who, n, here, isOwn);
        break;
      case 'two':
        this.two(who, n, here, isOwn);
        break;
      case 'signs':
        this.signals(who, n, here, isOwn);
        break;
      case 'strikes':
        this.forks(who, n, here, isOwn);
        break;
      case 'grates':
        this.gates(who, n, here, isOwn);
        break;
      case 'temper':
        this.sound(n === 0 ? 'momentCross' : 'momentCalm', here, isOwn);
        if (n === 0) {
          this.flash(here, FIRE, 14);
          this.smoke(here.tip.x, here.tip.y, here.tip.z, 5);
        }
        break;
      case 'spells':
        this.spell(who, n, here, isOwn);
        break;
      case 'aurora':
        this.aurora(who, n, here, isOwn);
        break;
      case 'bombs':
        this.bomb(who, n, here, isOwn);
        break;
      case 'middle':
        this.sound(n === 0 ? 'momentMiddle' : 'momentKnock', here, isOwn);
        if (n > 0) break;
        this.flash(here, SUNNY, 12);
        this.options.ripple(here.bobber.x, here.bobber.z);
        this.spray(here.bobber.x, here.bobber.y + 0.3, here.bobber.z, 18, SUNNY, {
          up: 1.8,
          out: 1.8,
        });
        break;
      case 'kicks':
        this.sound(n === 2 ? 'momentHeld' : 'momentKick', here, isOwn);
        if (n === 2) this.flash(here, GLASS_GREEN, 12);
        else this.options.splash(here.bobber.x, here.bobber.z, 14, 1.8);
        break;
      case 'lines':
        this.page(who, n, here, isOwn);
        break;
      case 'echo':
        this.pale(who, here, isOwn);
        break;
      case 'three':
        this.beams(who, n, here, isOwn);
        break;
      case 'stars':
        this.wishes(who, n, here, isOwn);
        break;
      case 'hole':
        this.hole(who, n, here, isOwn);
        break;
      case 'upside':
        this.topsy(who, n, here, isOwn);
        break;
      case 'seams':
        this.seam(who, n, here, isOwn);
        break;
      case 'colours':
        this.bow(who, n, here, isOwn);
        break;
      case 'eclipse':
        this.eclipse(who, n, here, isOwn);
        break;
      case 'parcel':
        this.post(who, here, isOwn);
        break;
      case 'answer':
        this.answer(who, here, isOwn);
        break;
      default:
        this.look(who, kind, n, here, isOwn);
    }
  }

  /** Call every frame. */
  update(delta: number): void {
    this.seconds += delta;
    this.burn(delta);
    for (const [who, { kind, n, isOwn, until }] of this.awaited) {
      if (this.seconds <= until && !this.options.where(who)) continue;
      this.awaited.delete(who);
      if (this.seconds <= until) this.show(who, kind, n, isOwn);
    }
    for (let i = this.live.length - 1; i >= 0; i--) {
      const one = this.live[i];
      if (!one) continue;
      const now = one.isOver ? undefined : this.options.where(one.who);
      if (now) {
        one.at.bobber.copy(now.bobber);
        one.at.tip.copy(now.tip);
      } else if (one.kind !== 'ship' && !one.isOver) {
        // The line is in: what waited there for something goes under.
        one.lasts = Math.min(one.lasts, one.age + 0.5);
      }
      one.age += delta;
      if (one.age >= one.lasts) {
        this.group.remove(one.object);
        this.live.splice(i, 1);
        one.ends?.();
        continue;
      }
      one.move(one, delta);
    }
  }

  // ---------------------------------------------------------------- the older rods

  /** One beat of a moment out of the list. */
  private look(who: string, kind: ShownMoment, n: number, at: AtTheReel, isOwn: boolean): void {
    if (!isLook(kind)) return;
    const beat = SCENES[kind].beat(n);
    const colours = LOOK_RAMPS.get(kind) ?? FOAM;
    const { x, y, z } = at.bobber;
    this.sound(`${kind}${beat.isDone ? 'Does' : 'Comes'}`, at, isOwn, { note: beat.note ?? 0 });
    if (!beat.adds) {
      for (const one of this.live.filter((live) => live.who === who && live.kind === kind)) {
        this.drop(one);
      }
    }
    if (beat.flash) this.flash(at, colours, beat.flash);
    if (beat.spray) this.spray(x, y + 0.25, z, beat.spray, colours, { up: 2.2, out: 1.9 });
    if (beat.smoke) this.smoke(x, y + 0.3, z, beat.smoke);
    if (beat.splash) {
      this.options.splash(x, z, beat.splash, 1.2 + beat.splash * 0.03);
      this.options.ripple(x, z);
    }
    if (beat.shake && isOwn) this.options.shake(beat.shake, 0.16);
    for (const piece of beat.pieces ?? []) {
      this.add(who, kind, piece.model, piece.version ?? 0, piece.lasts, at, (live) =>
        this.moves(live, piece),
      );
    }
  }

  /** Where a thing out of the list is at its age. */
  private moves({ object, at: { bobber }, age, lasts }: Live, piece: Piece): void {
    const { moves, comes = 0.3, size = 1, over = 0, far = 1, turn = 0, z = 0 } = piece;
    const come = out(age / comes);
    const goes = share((lasts - age) / 0.35);
    const rocks = Math.sin(this.seconds * 1.7 + (piece.x ?? 0)) * 0.05;
    let x = piece.x ?? 0;
    let back = z;
    let high = over + rocks;
    let scale = size * goes;
    object.rotation.set(0, 0, 0);
    if (moves !== 'lies' && moves !== 'shrinks') this.faces(object);
    switch (moves) {
      case 'rises':
        high = over - (1 - Math.min(come, goes)) * 1.6;
        scale = size * Math.min(1, 0.4 + come * 0.6);
        break;
      case 'drops':
        high = over + (1 - come) * far - (1 - goes) * 1.4;
        scale = size;
        break;
      case 'hangs':
        scale = size * come * goes;
        break;
      case 'leans':
        // It tips once it is there, and stays so.
        object.rotateZ(out((age - comes) / 0.35) * 1.1);
        break;
      case 'swings':
        object.rotateZ(Math.sin(this.seconds * 4.4) * 0.3);
        scale = size * come * goes;
        break;
      case 'closes':
        x = far + (x - far) * come;
        high = -(1 - Math.min(1, age / 0.4, goes)) * 1.6;
        scale = size;
        break;
      case 'crosses': {
        const t = age / lasts;
        x = (t * 2 - 1) * far;
        high = over + Math.sin(t * 9) * 0.22;
        object.rotateZ(Math.sin(t * 9 + 1) * 0.2);
        scale = size * Math.min(1, age / 0.2, (lasts - age) / 0.2);
        break;
      }
      case 'round':
      case 'flees': {
        const angle = (turn + this.seconds * 0.12) * Math.PI * 2;
        const wide = moves === 'flees' ? far + age * 5 : far * (2.2 - come * 1.2);
        x = Math.cos(angle) * wide;
        back = Math.sin(angle) * wide;
        high = over + Math.sin(this.seconds * 2.3 + turn * 9) * 0.12;
        scale = size * come * goes;
        break;
      }
      case 'lies':
        high = 0.04;
        scale = size * goes * (far < 1 ? far + (1 - far) * come : come);
        break;
      case 'strikes':
        high = 0;
        break;
      case 'shrinks':
        high = 0.12 + rocks;
        object.rotation.y = this.seconds * 0.9;
        scale = size * goes * (far + (1 - far) * come);
        break;
    }
    const right = this.options.right();
    // The screen's right along the ground, and from there a quarter turn towards whoever looks.
    object.position.set(
      bobber.x + right.x * x - right.z * back,
      this.level(bobber) + high,
      bobber.z + right.z * x + right.x * back,
    );
    const most = Math.max(0.01, scale);
    object.scale.set(piece.flip ? -most : most, most, most);
    if (moves === 'strikes') object.scale.x = Math.max(0.01, 1 - (age / lasts) * 0.85);
  }

  // ---------------------------------------------------------------- the four of Gracefall

  /** Three lamps on floats behind the bobber, that are lit one by one in their order. */
  private signals(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const all = this.live.filter((one) => one.who === who && one.kind === 'signs');
    const float = (i: number, isLit: boolean, lasts: number, comes: boolean): void => {
      this.add(who, 'signs', 'moment-signal', i + (isLit ? 3 : 0), lasts, at, (live) => {
        live.object.userData.sign = i;
        const { bobber } = live.at;
        const right = this.options.right();
        const up = comes ? out(live.age / 0.35) : 1;
        const goes = share((live.lasts - live.age) / 0.35);
        const off = (i - 1) * SIGNS.apart;
        const x = bobber.x + right.x * off + right.z * SIGNS.out;
        const z = bobber.z + right.z * off - right.x * SIGNS.out;
        const y = Math.sin(this.seconds * 2 + i * 1.7) * 0.05 - (1 - Math.min(up, goes)) * 1.4;
        live.object.position.set(x, this.level(bobber) + y, z);
        this.faces(live.object);
      });
    };
    if (n === 0 || n === 8) {
      this.sound(n === 0 ? 'momentSigns' : 'momentKnock', at, isOwn);
      for (const one of all) this.drop(one);
      for (const i of [0, 1, 2]) float(i, false, SIGNS.stays, n === 0);
      return;
    }
    if (n < 8) {
      this.sound('momentSign', at, isOwn, { note: n });
      const dark = all.find(({ object }) => object.userData.sign === n - 1);
      if (dark) this.drop(dark);
      float(n - 1, true, SIGNS.stays, false);
      return;
    }
    this.sound('momentOrder', at, isOwn);
    this.flash(at, LIGHTS, 16);
    const { x, y, z } = at.bobber;
    this.spray(x, y + 0.6, z, 24, LIGHTS, { up: 3, out: 2.2 });
    this.options.ripple(x, z);
    if (isOwn) this.options.shake(1, 0.12);
    for (const one of all) one.lasts = Math.min(one.lasts, one.age + 0.9);
  }

  /** The moon comes up over the bobber, and goes before a sun that nobody had seen there. */
  private eclipse(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.filter((one) => one.who === who && one.kind === 'eclipse');
    if (n === 0 && hangs.length > 0) return;
    if (n === 2) {
      for (const one of hangs) one.lasts = Math.min(one.lasts, one.age + 0.4);
      return;
    }
    for (const one of hangs) this.drop(one);
    const isDark = n === 1;
    this.sound(isDark ? 'momentEclipse' : 'momentMoon', at, isOwn);
    if (isDark) {
      const { x, y, z } = at.bobber;
      this.flash(at, FIRE, 18);
      this.options.splash(x, z, 18, 1.6);
      this.options.ripple(x, z);
      this.spray(x, y + SUN.over, z, 30, FIRE, { up: 1.6, out: 3 });
      if (isOwn) this.options.shake(1, 0.18);
    }
    const lasts = isDark ? SUN.dark : SUN.waits;
    this.add(who, 'eclipse', 'moment-eclipse', isDark ? 1 : 0, lasts, at, (live, delta) => {
      const { bobber } = live.at;
      const up = out(live.age / (isDark ? 0.18 : 1.1));
      const goes = share((live.lasts - live.age) / 0.35);
      const over = isDark ? SUN.over : SUN.over * (0.45 + up * 0.55);
      live.object.position.set(bobber.x, this.level(bobber) + over, bobber.z);
      this.faces(live.object);
      const size = isDark ? 0.8 + up * 0.35 : 0.6 + up * 0.4;
      live.object.scale.setScalar(Math.max(0.01, size * goes * (isDark ? 1 : up)));
      if (isDark && random() < delta * 26 * this.options.sparks.share) {
        this.mote(live.object, FIRE);
      }
    });
  }

  /** A dark violet storm that stays over the bobber, and strikes it with a fork more each time. */
  private forks(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.find(
      (one) => one.who === who && one.kind === 'strikes' && one.object.userData.isCloud,
    );
    if (hangs) hangs.lasts = hangs.age + TEMPEST.stays;
    else {
      this.add(who, 'strikes', 'moment-tempest', 0, TEMPEST.stays, at, (live) => {
        live.object.userData.isCloud = true;
        const { bobber } = live.at;
        const come = out(live.age / 0.7);
        const goes = share((live.lasts - live.age) / 0.5);
        const over = this.level(bobber) + TEMPEST.over + Math.sin(this.seconds * 1.3) * 0.12;
        live.object.position.set(bobber.x, over + (1 - come) * 1.6, bobber.z);
        this.faces(live.object);
        live.object.scale.setScalar(Math.max(0.01, come * goes));
      });
    }
    this.sound(n === 0 ? 'momentGrumble' : 'momentFork', at, isOwn, { note: n });
    if (n === 0) return;
    const { x, y, z } = at.bobber;
    this.options.splash(x, z, 10 + n * 6, 1.4 + n * 0.3);
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, 8 + n * 6, PURPLE, { up: 2.4, out: 1.4 + n * 0.4 });
    if (n >= 3 && isOwn) this.options.shake(n >= 4 ? 2 : 1, 0.16);
    const right = this.options.right();
    for (let i = 0; i < n; i++) {
      // They stand in a fan with their feet round the bobber, and fade: nothing here flickers.
      const off = (i - (n - 1) / 2) * 0.62;
      this.add(who, 'strikes', 'moment-fork', i % 2, TEMPEST.strikes + i * 0.05, at, (live) => {
        const { bobber } = live.at;
        live.object.position.set(
          bobber.x + right.x * off,
          this.level(bobber),
          bobber.z + right.z * off,
        );
        this.faces(live.object);
        const t = live.age / live.lasts;
        live.object.scale.set(Math.max(0.01, 1 - t * 0.85), TEMPEST.over / 3, 1);
      });
    }
  }

  /** Two gates that hang over the water on either side of the bobber, and come down. */
  private gates(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hang = this.live.filter((one) => one.who === who && one.kind === 'grates');
    if (n === 2) {
      for (const one of hang) one.lasts = Math.min(one.lasts, one.age + 0.4);
      return;
    }
    if (n === 0 && hang.length > 0) return;
    for (const one of hang) this.drop(one);
    const isShut = n === 1;
    if (isShut) {
      this.sound('momentGate', at, isOwn);
      const right = this.options.right();
      for (const side of [-1, 1]) {
        const { x, z } = at.bobber;
        this.options.splash(
          x + right.x * side * GATE.apart,
          z + right.z * side * GATE.apart,
          12,
          1.4,
        );
      }
      if (isOwn) this.options.shake(1, 0.12);
    }
    for (const side of [-1, 1]) {
      const lasts = isShut ? GATE.shut : GATE.waits;
      this.add(who, 'grates', 'moment-bars', isShut ? 1 : 0, lasts, at, (live) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const up = out(live.age / (isShut ? 0.12 : 0.7));
        const goes = share((live.lasts - live.age) / 0.35);
        const drop = isShut ? (1 - up) * 0.5 : (up - 1) * 1.4;
        live.object.position.set(
          bobber.x + right.x * side * GATE.apart,
          this.level(bobber) + drop + (goes - 1) * 1.6,
          bobber.z + right.z * side * GATE.apart,
        );
        // Turned a little, so that one looks along them and at the fish between.
        live.object.rotation.y = turnTo(right.x * side, right.z * side) + side * 0.7;
      });
    }
  }

  /** A spell on the water beside the bobber: round as a flower, or all thorns. */
  private spell(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const lie = this.live.filter((one) => one.who === who && one.kind === 'spells');
    if (n >= 2) {
      for (const one of lie) {
        one.lasts = Math.min(one.lasts, one.age + (n === 4 ? 0.3 : 0.12));
        if (n === 4) continue;
        const { x, y, z } = one.object.position;
        this.spray(x, y, z, 16, n === 2 ? DAWN : THORN, { up: 1.8, out: 1.8 });
      }
      if (n < 4) this.sound(n === 2 ? 'momentBlessed' : 'momentCursed', at, isOwn);
      return;
    }
    for (const one of lie) this.drop(one);
    const side = random() < 0.5 ? -1 : 1;
    this.add(who, 'spells', 'moment-spell', n, SPELL.stays, at, (live) => {
      const { bobber } = live.at;
      const right = this.options.right();
      const size = Math.min(out(live.age / 0.35), share((live.lasts - live.age) / 0.25));
      live.object.position.set(
        bobber.x + right.x * side * SPELL.out,
        this.level(bobber) + SPELL.over + Math.sin(live.age * 2.4) * 0.08,
        bobber.z + right.z * side * SPELL.out,
      );
      this.faces(live.object);
      live.object.scale.setScalar(Math.max(0.01, size));
    });
  }

  /** Curtains of light over the bobber, one more each time, and one less after a slip. */
  private aurora(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hang = this.live.filter((one) => one.who === who && one.kind === 'aurora');
    const isMore = n > hang.length;
    for (const one of hang) one.lasts = Math.max(one.lasts, one.age + AURORA.stays);
    for (const one of hang.slice(n)) one.lasts = one.age + 0.7;
    if (!isMore) return;
    this.sound('momentAurora', at, isOwn, { note: n });
    this.flash(at, DAWN, 6 + n * 4);
    if (n >= 3) {
      const { x, y, z } = at.bobber;
      this.options.ripple(x, z);
      this.spray(x, y + 1.6, z, 26, DAWN, { up: 1.2, out: 2.6 });
    }
    for (let i = hang.length; i < n; i++) {
      this.add(who, 'aurora', 'moment-aurora', i % 3, AURORA.stays, at, (live) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const come = out(live.age / 1.2);
        const goes = share((live.lasts - live.age) / 0.7);
        const off = [0, -1.5, 1.5][i % 3] ?? 0;
        // The later ones hang behind the first, seen from here.
        const back = i === 0 ? 0 : 0.7;
        live.object.position.set(
          bobber.x + right.x * off + right.z * back,
          this.level(bobber) + AURORA.over + i * 0.25,
          bobber.z + right.z * off - right.x * back,
        );
        this.faces(live.object);
        const sways = 1 + Math.sin(this.seconds * 0.9 + i * 2) * 0.07;
        live.object.scale.set(sways, Math.max(0.01, come * goes * 0.72), 1);
      });
    }
  }

  /** Something round and black with a fuse, that bobs beside the bobber and then does not. */
  private bomb(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const { x, y, z } = at.bobber;
    if (n === 0) {
      this.sound('momentFuse', at, isOwn);
      this.add(who, 'bombs', 'moment-bomb', 0, BOMB.lies, at, (live, delta) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const drop = out(live.age / 0.25);
        const beat = 1 + Math.max(0, live.age - 0.5) * 0.25 * Math.sin(live.age * 22);
        live.object.position.set(
          bobber.x + right.x * BOMB.out,
          this.level(bobber) + (1 - drop) * 2.4 + Math.sin(live.age * 5) * 0.06,
          bobber.z + right.z * BOMB.out,
        );
        this.faces(live.object);
        live.object.scale.setScalar(beat);
        if (random() < delta * 30 * this.options.sparks.share) this.mote(live.object, FIRE);
      });
      return;
    }
    for (const one of this.live.filter((live) => live.who === who && live.kind === 'bombs')) {
      this.drop(one);
    }
    const isHit = n === 1;
    this.sound(isHit ? 'momentBang' : 'momentDud', at, isOwn);
    this.smoke(x, y + 0.4, z, isHit ? 9 : 4);
    this.options.ripple(x, z);
    if (!isHit) return;
    this.options.splash(x, z, 30, 2.8);
    this.spray(x, y + 0.4, z, 26, FIRE, { up: 3, out: 2.6 });
    if (isOwn) this.options.shake(2, 0.18);
  }

  /** A sheet of paper stands over the bobber, with one more line on it each time; once it is full it rolls up in gold. */
  private page(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    for (const one of this.live.filter((live) => live.who === who && live.kind === 'lines')) {
      this.drop(one);
    }
    this.sound(n === 0 ? 'momentWiped' : n < 9 ? 'momentLine' : 'momentPage', at, isOwn, {
      note: n,
    });
    if (n === 0) return;
    const isFull = n === 9;
    this.add(
      who,
      'lines',
      'moment-page',
      isFull ? 4 : Math.min(3, n - 1),
      PAGE.stays,
      at,
      (live) => {
        if (isFull && live.lasts > 1.3) live.lasts = 1.3;
        const { bobber } = live.at;
        const pops = 1 + Math.max(0, 0.16 - live.age) * 1.4;
        const goes = share((live.lasts - live.age) / 0.3);
        const up = isFull ? live.age * 0.8 : 0;
        const over = this.level(bobber) + PAGE.over + up + Math.sin(this.seconds * 1.6) * 0.07;
        live.object.position.set(bobber.x, over, bobber.z);
        this.faces(live.object);
        live.object.scale.setScalar(Math.max(0.01, pops * goes));
      },
    );
    if (!isFull) return;
    const { x, y, z } = at.bobber;
    this.flash(at, SUNNY, 14);
    this.spray(x, y + 1.6, z, 20, SUNNY, { up: 1.8, out: 1.9 });
  }

  /** What it remembers comes up and swims once round the bobber, so pale that one sees through it. */
  private pale(who: string, at: AtTheReel, isOwn: boolean): void {
    if (this.live.some((one) => one.who === who && one.kind === 'echo')) return;
    this.sound('momentEcho', at, isOwn);
    this.options.ripple(at.bobber.x, at.bobber.z);
    this.add(who, 'echo', 'moment-pale', 0, PALE.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const t = live.age / live.lasts;
      const angle = t * Math.PI * 2;
      const high = Math.sin(t * Math.PI) * 0.7;
      live.object.position.set(
        bobber.x + Math.cos(angle) * PALE.round,
        this.level(bobber) + high,
        bobber.z + Math.sin(angle) * PALE.round,
      );
      live.object.rotation.y = -angle - Math.PI / 2;
      live.object.scale.setScalar(Math.max(0.01, Math.min(1, high * 2.4)));
      if (random() < delta * 14 * this.options.sparks.share) this.mote(live.object, GHOST);
    });
  }

  /** Three rings of light on the water; two of them become a blow, and in the third it stays quiet. */
  private beams(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const all = this.live.filter((one) => one.who === who && one.kind === 'three');
    const stand = (i: number, variant: number, lasts: number): void => {
      this.add(who, 'three', 'moment-beam', variant, lasts, at, (live) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const off = (i - 1) * BEAMS.apart;
        const x = bobber.x + right.x * off;
        const z = bobber.z + right.z * off;
        live.object.position.set(x, this.level(bobber) + 0.04, z);
        this.faces(live.object);
        const t = live.age / live.lasts;
        if (variant === 0) live.object.scale.setScalar(out(live.age / 0.25));
        else live.object.scale.set(Math.max(0.01, 1 - t * 0.9), 1, Math.max(0.01, 1 - t * 0.9));
      });
    };
    for (const one of all) this.drop(one);
    if (n === 0) {
      this.sound('momentThree', at, isOwn);
      for (const i of [0, 1, 2]) stand(i, 0, BEAMS.warns);
      return;
    }
    const isSafe = n === 1;
    this.sound(isSafe ? 'momentSafe' : 'momentWrong', at, isOwn);
    // The bobber is at the middle one: for whoever was right that one is safe, and else one beside it.
    const safe = isSafe ? 1 : 2;
    for (const i of [0, 1, 2]) stand(i, i === safe ? 2 : 1, BEAMS.strikes);
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    if (isSafe) this.spray(x, y + 0.4, z, 16, LIGHTS, { up: 2.4, out: 1.4 });
    if (n === 2) this.options.splash(x, z, 14, 1.8);
    if (isOwn && n !== 3) this.options.shake(1, 0.12);
  }

  /** A star comes down out of the sky beside the bobber and floats there. The last brings all the others. */
  private wishes(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const falls = (dx: number, dz: number, waits: number, stays: number): void => {
      const lasts = waits + WISH.falls + stays;
      this.add(who, 'stars', 'moment-wish', 0, lasts, at, (live, delta) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const t = share((live.age - waits) / WISH.falls);
        const left = (1 - t) * WISH.from;
        // Down in a slant from the upper left, as they are drawn.
        const aside = dx - left * 0.55;
        live.object.position.set(
          bobber.x + right.x * aside + right.z * dz,
          this.level(bobber) + 0.25 + left + (t === 1 ? Math.sin(this.seconds * 3) * 0.05 : 0),
          bobber.z + right.z * aside - right.x * dz,
        );
        this.faces(live.object);
        const goes = share((live.lasts - live.age) / 0.25);
        live.object.scale.setScalar(live.age < waits ? 0.01 : Math.max(0.01, goes));
        if (t < 1 && t > 0 && random() < delta * 40 * this.options.sparks.share) {
          this.mote(live.object, SUNNY);
        }
      });
    };
    if (n === 0) {
      this.sound('momentStar', at, isOwn);
      falls(WISH.out, 0, 0, WISH.stays);
      return;
    }
    for (const one of this.live.filter((live) => live.who === who && live.kind === 'stars')) {
      this.drop(one);
    }
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    if (n < 9) {
      this.sound('momentWish', at, isOwn, { note: n });
      this.spray(x, y + 0.5, z, 14, SUNNY, { up: 2.2, out: 1.6 });
      return;
    }
    this.sound('momentShower', at, isOwn);
    this.flash(at, SUNNY, 18);
    this.spray(x, y + 0.6, z, 26, SUNNY, { up: 3, out: 2.4 });
    if (isOwn) this.options.shake(1, 0.14);
    // They come in a wide ring, one after another.
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4;
      const off = 0.9 + i * 0.32;
      falls(Math.cos(angle) * off, Math.sin(angle) * off, i * 0.12, 0.5);
    }
  }

  /** The sea falls into a hole under the bobber, and light goes round it; then it shuts, and a thread of light stands there. */
  private hole(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const mine = this.live.filter((one) => one.who === who && one.kind === 'hole');
    for (const one of mine) this.drop(one);
    const { x, y, z } = at.bobber;
    if (n === 1) {
      this.sound('momentGulp', at, isOwn);
      this.flash(at, VOID, 20);
      this.options.ripple(x, z);
      this.options.splash(x, z, 20, 2.2);
      this.spray(x, y + 0.3, z, 26, VOID, { up: 4, out: 1.6 });
      if (isOwn) this.options.shake(2, 0.2);
      this.add(who, 'hole', 'moment-hole', 1, HOLE.pillar, at, (live) => {
        const { bobber } = live.at;
        const t = live.age / live.lasts;
        live.object.position.set(bobber.x, this.level(bobber) + 0.05, bobber.z);
        const thin = Math.max(0.01, 1.4 * (1 - t));
        live.object.scale.set(thin, Math.max(0.01, out(t * 3)), thin);
      });
      return;
    }
    this.sound('momentHole', at, isOwn);
    this.options.ripple(x, z);
    this.add(who, 'hole', 'moment-hole', 0, HOLE.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const opens = out(live.age / 0.5);
      const shuts = share((live.lasts - live.age) / HOLE.shuts);
      const wide = Math.max(0.01, HOLE.size * opens * shuts);
      live.object.position.set(bobber.x, this.level(bobber) + 0.05, bobber.z);
      live.object.rotation.y = live.age * (2.2 + live.age * 1.6);
      live.object.scale.set(wide, 1, wide);
      if (random() < delta * 34 * this.options.sparks.share) {
        // It comes from far out and from above, and goes in.
        const angle = between(0, Math.PI * 2);
        const far = between(1.7, 3);
        const high = between(0.2, 1.3);
        const life = between(0.5, 0.75);
        this.options.sparks.add({
          x: bobber.x + Math.cos(angle) * far,
          y: this.level(bobber) + high,
          z: bobber.z + Math.sin(angle) * far,
          vx: (-Math.cos(angle) * far) / life + Math.sin(angle) * 1.2,
          vy: -high / life,
          vz: (-Math.sin(angle) * far) / life - Math.cos(angle) * 1.2,
          gravity: 0,
          life,
          ramp: VOID,
          shapes: ['pair', 'dot', 'dot'],
        });
      }
    });
  }

  /** Rocks, hats and fish come up out of the sea the wrong way round, hang there, and all fall back at once. */
  private topsy(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const mine = this.live.filter((one) => one.who === who && one.kind === 'upside');
    const { x, y, z } = at.bobber;
    if (n > 0) {
      for (const one of mine) one.lasts = Math.min(one.lasts, one.age + TOPSY.drops);
      if (n === 1) {
        this.sound('momentDown', at, isOwn);
        this.options.splash(x, z, 24, 2.2);
        this.options.ripple(x, z);
        this.spray(x, y + 0.4, z, 16, SUNNY, { up: 2.4, out: 2 });
        if (isOwn) this.options.shake(1, 0.14);
      }
      return;
    }
    for (const one of mine) this.drop(one);
    this.sound('momentOver', at, isOwn);
    this.options.ripple(x, z);
    for (let i = 0; i < TOPSY.count; i++) {
      const angle = (i / TOPSY.count) * Math.PI * 2 + 0.4;
      const far = 1.5 + (i % 2) * 0.5;
      const top = TOPSY.high * (0.5 + 0.5 * ((i * 0.38) % 1));
      // A little longer than it may take, for a page that is told late.
      this.add(who, 'upside', 'moment-topsy', i % 3, TOPSY.stays + 0.4, at, (live) => {
        const { bobber } = live.at;
        const up = out((live.age - i * 0.06) / 0.9);
        const falls = share((live.lasts - live.age) / TOPSY.drops);
        const sways = Math.sin(this.seconds * 1.7 + i) * 0.08;
        live.object.position.set(
          bobber.x + Math.cos(angle) * far,
          this.level(bobber) + top * up * (1 - (1 - falls) ** 2) + sways * up,
          bobber.z + Math.sin(angle) * far,
        );
        this.faces(live.object);
        live.object.rotation.y += Math.sin(this.seconds * 0.8 + i * 2) * 0.5;
        live.object.scale.setScalar(Math.max(0.01, Math.min(1, up * 3) * Math.min(1, falls * 3)));
      });
    }
  }

  /** The sea bursts along a seam and is sewn again, and out of the third gets up a doll. */
  private seam(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    for (const one of this.live.filter((live) => live.who === who && live.kind === 'seams')) {
      this.drop(one);
    }
    const isOpen = n === 0;
    const isDoll = n === 9;
    this.sound(isOpen ? 'momentRip' : isDoll ? 'momentDoll' : 'momentSewn', at, isOwn, { note: n });
    const lasts = isOpen ? SEAM.stays : SEAM.sewn;
    this.add(who, 'seams', 'moment-seam', isOpen ? 0 : 1, lasts, at, (live) => {
      const { bobber } = live.at;
      const right = this.options.right();
      const opens = isOpen ? out(live.age / 0.25) : 1;
      const goes = share((live.lasts - live.age) / 0.3);
      // On the side of the bobber that is nearer to whoever looks, so that the line does not hide it.
      live.object.position.set(
        bobber.x + right.z * -SEAM.out * 0.6,
        this.level(bobber) + 0.05,
        bobber.z + right.x * SEAM.out * 0.6,
      );
      this.faces(live.object);
      live.object.scale.set(Math.max(0.01, goes), 1, Math.max(0.01, opens * goes));
    });
    if (isOpen) return;
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, isDoll ? 24 : 10, ROSES, { up: 2.2, out: 1.6 });
    if (!isDoll) return;
    this.flash(at, ROSES, 14);
    this.add(who, 'seams', 'moment-doll', 0, DOLL.stays, at, (live) => {
      const { bobber } = live.at;
      const right = this.options.right();
      const up = out(live.age / DOLL.rises);
      const goes = share((live.lasts - live.age) / 0.3);
      // It hops from one foot to the other, and bows at the end by going down.
      const hops = Math.abs(Math.sin(live.age * 7)) * 0.28;
      live.object.position.set(
        bobber.x + right.x * DOLL.out,
        this.level(bobber) + (Math.min(up, goes) - 1) * 1.4 + hops,
        bobber.z + right.z * DOLL.out,
      );
      this.faces(live.object);
      live.object.rotation.z = Math.sin(live.age * 7) * 0.16;
    });
  }

  /** One colour more stands over the bobber. With the seventh it is a whole bow, and shines. */
  private bow(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const mine = this.live.filter((one) => one.who === who && one.kind === 'colours');
    if (n === 1) for (const one of mine) this.drop(one);
    else for (const one of mine) one.lasts = one.age + (n === 7 ? BOW.whole : BOW.stays);
    this.sound('momentColour', at, isOwn, { note: n });
    const colour = EACH[n - 1] ?? SUNNY;
    const { x, y, z } = at.bobber;
    this.add(who, 'colours', 'moment-bow', n - 1, n === 7 ? BOW.whole : BOW.stays, at, (live) => {
      const { bobber } = live.at;
      const up = out(live.age / BOW.rises);
      const goes = share((live.lasts - live.age) / 0.4);
      live.object.position.set(bobber.x, this.level(bobber) - 0.05, bobber.z);
      this.faces(live.object);
      live.object.scale.set(1, Math.max(0.01, up * goes), 1);
    });
    this.spray(x, y + 0.5, z, n === 7 ? 28 : 8, colour, { up: 2.4, out: n === 7 ? 2.6 : 1.2 });
    if (n < 7) return;
    this.flash(at, SUNNY, 16);
    this.options.ripple(x, z);
  }

  /** The post: a parcel comes down on a sheet of paper, and is blown past to the shore. */
  private post(who: string, at: AtTheReel, isOwn: boolean): void {
    this.sound('momentPost', at, isOwn);
    this.flash(at, DUST, 8);
    this.add(who, 'parcel', 'moment-chute', 0, POST.drops, at, (live) => {
      const { bobber, tip } = live.at;
      const t = live.age / live.lasts;
      // From over the bobber towards whoever fishes, and over their head.
      live.object.position.set(
        bobber.x + (tip.x - bobber.x) * t * 0.9,
        this.level(bobber) + POST.from - t * 2.2,
        bobber.z + (tip.z - bobber.z) * t * 0.9,
      );
      live.object.rotation.set(0, live.age * 0.8, Math.sin(live.age * 3) * 0.2);
      live.object.scale.setScalar(Math.max(0.01, Math.min(share(t * 6), share((1 - t) * 5))));
    });
  }

  /** A foil that hangs on guard over the bobber, and lunges at it. */
  private foil(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.find((one) => one.who === who && one.kind === 'stabs');
    const point = (live: Live, off: number, lean: number): void => {
      const { bobber } = live.at;
      const { x, z } = this.options.right();
      live.object.position.set(
        bobber.x + x * off * 0.55,
        this.level(bobber) + 0.15 + off,
        bobber.z + z * off * 0.55,
      );
      this.faces(live.object);
      live.object.rotation.z = lean;
    };
    if (n === 0) {
      this.sound('momentGuard', at, isOwn);
      if (hangs) return;
      this.add(who, 'stabs', 'moment-foil', 0, FOIL.waits, at, (live) => {
        const up = Math.min(out(live.age / 0.2), share((live.lasts - live.age) / 0.2));
        point(live, FOIL.over * up, -0.5);
        live.object.scale.setScalar(Math.max(0.01, up * FOIL.size));
      });
      return;
    }
    const isLast = n === PINNED;
    this.sound(isLast ? 'momentPinned' : 'momentLunge', at, isOwn, { note: n });
    if (hangs) this.drop(hangs);
    const lasts = isLast ? FOIL.pins : FOIL.waits;
    this.add(who, 'stabs', 'moment-foil', 0, lasts, at, (live) => {
      const t = live.age;
      // Down in an instant and back again; the last of them stays, and quivers.
      const back = isLast ? share((t - lasts + 0.3) / 0.3) : share((t - 0.09) / 0.16);
      const shivers = isLast ? Math.sin(t * 44) * 0.09 * (1 - share(t / 0.7)) : 0;
      point(live, FOIL.over * Math.max(1 - share(t / 0.05), back), -0.5 + shivers);
      const goes = !isLast && t > 1.2 ? 1 - (t - 1.2) * 4 : 1;
      live.object.scale.setScalar(Math.max(0.01, goes * FOIL.size));
    });
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, isLast ? 20 : 8, SILVER, {
      up: isLast ? 2.6 : 1.7,
      out: isLast ? 1.8 : 1,
    });
    this.flash(at, SILVER, isLast ? 14 : 5);
    if (!isLast) return;
    this.options.splash(x, z, 24, 2);
    if (isOwn) this.options.shake(2, 0.14);
  }

  /** A dressed stone on a rope, that comes down beside the bobber as if it were building something. */
  private block(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.find((one) => one.who === who && one.kind === 'slam');
    if (n === 0) {
      this.sound('momentHoist', at, isOwn);
      if (hangs) return;
      this.add(who, 'slam', 'moment-block', 0, BLOCK.waits, at, (live) => {
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 1.1), share((live.lasts - live.age) / 0.4));
        live.object.position.set(bobber.x, this.level(bobber) + 0.4 + up * BLOCK.over, bobber.z);
        live.object.rotation.set(0, Math.sin(live.age * 1.3) * 0.35, 0);
        live.object.scale.setScalar(0.3 + 0.7 * up);
      });
      return;
    }
    const from = hangs ? hangs.object.position.y : this.level(at.bobber) + BLOCK.over;
    const turn = hangs?.object.rotation.y ?? 0;
    if (hangs) this.drop(hangs);
    let isDown = false;
    this.add(who, 'slam', 'moment-block', 1, BLOCK.drops + BLOCK.lies, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / BLOCK.drops);
      const rests = this.level(bobber) - 0.25;
      const sinks = share((live.age - BLOCK.drops - BLOCK.lies + 0.6) / 0.6);
      live.object.position.set(bobber.x, from + (rests - from) * t * t - sinks * 1.7, bobber.z);
      live.object.rotation.set(sinks * 0.25, turn * (1 - t), sinks * 0.15);
      if (t < 1 || isDown) return;
      isDown = true;
      const { x, y, z } = bobber;
      this.options.splash(x, z, 60, 3.2);
      this.options.ripple(x, z);
      this.spray(x, y + 0.5, z, 26, DUST, { up: 2.4, out: 3 });
      if (isOwn) this.options.shake(4, 0.3);
    });
    this.sound('momentStone', at, isOwn);
    this.flash(at, DUST, 12);
  }

  /** The dark fish goes round the bobber for as long as the fight lasts, and breaks up when it is seen through. */
  private dark(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const swims = this.live.find((one) => one.who === who && one.kind === 'decoy');
    if (n === 0) {
      this.sound('momentDark', at, isOwn);
      if (swims) return;
      this.add(who, 'decoy', 'moment-shade', 0, SECOND.stays, at, (live) => {
        const { bobber } = live.at;
        const angle = -live.age * 1.5;
        const wide = SECOND.radius + Math.sin(live.age * 0.8) * 0.4;
        live.object.position.set(
          bobber.x + Math.cos(angle) * wide,
          this.level(bobber) + 0.03,
          bobber.z + Math.sin(angle) * wide,
        );
        live.object.rotation.y = turnTo(Math.sin(angle), -Math.cos(angle));
        const up = Math.min(out(live.age / 0.8), share((live.lasts - live.age) / 0.4));
        live.object.scale.setScalar(Math.max(0.01, up * 1.15));
      });
      return;
    }
    const isTrue = n === 1;
    this.sound(isTrue ? 'momentTrue' : 'momentFooled', at, isOwn);
    const lies = swims?.object.position ?? at.bobber;
    // Out of the dark one, if it has fooled somebody, and out of the light one if not.
    const spot = isTrue ? at.bobber : lies;
    this.options.ripple(spot.x, spot.z);
    this.spray(spot.x, spot.y + 0.25, spot.z, isTrue ? 12 : 16, isTrue ? SUNNY : INK, {
      up: isTrue ? 2 : 1.1,
      out: isTrue ? 1 : 1.9,
    });
    if (isTrue) this.flash(at, SUNNY, 7);
  }

  /** Two shadows under the bobber: the one that is to have the bait lies close by with its nose to it. */
  private two(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const lie = this.live.filter((one) => one.who === who && one.kind === 'two');
    const both = twoOutOf(n);
    if (!both) {
      this.chosen.delete(who);
      for (const one of lie) one.lasts = Math.min(one.lasts, one.age + 0.35);
      return;
    }
    const was = this.chosen.get(who);
    this.chosen.set(who, both.chosen);
    this.sound(was === undefined ? 'momentTwo' : 'momentTurned', at, isOwn);
    if (lie.length > 0) {
      const now = lie[both.chosen]?.object.position;
      if (now) this.options.ripple(now.x, now.z);
      return;
    }
    both.tells.forEach(({ splash, motion }, i) => {
      const side = i === 0 ? -1 : 1;
      let near = i === both.chosen ? 1 : 0;
      this.add(who, 'two', 'moment-shade', 1, SECOND.stays, at, (live, delta) => {
        const { bobber } = live.at;
        const right = this.options.right();
        const isChosen = this.chosen.get(who) === i;
        near += (isChosen ? 1 : -1) * Math.min(delta * 3, isChosen ? 1 - near : near);
        const up = Math.min(out(live.age / 0.6), share((live.lasts - live.age) / 0.35));
        // As its bite would move the bobber, so it moves itself.
        const pull = bitePull(motion, live.age % TWO.again);
        const away = side * (TWO.far - (TWO.far - TWO.near) * near - pull.sink * 1.4);
        const along = pull.side * 2.2;
        live.object.position.set(
          bobber.x + right.x * away - right.z * along,
          this.level(bobber) + 0.03,
          bobber.z + right.z * away + right.x * along,
        );
        live.object.rotation.y = turnTo(-right.x * side, -right.z * side) + pull.side * 0.9;
        live.object.scale.setScalar(Math.max(0.01, up * (TWO.sizes[splash - 1] ?? 1)));
      });
    });
    this.options.ripple(at.bobber.x, at.bobber.z);
  }

  // ---------------------------------------------------------------- the four of Burnishaw

  /** A brass hoop that shuts round the bobber, larger and brighter for each hit in a row. */
  private hoop(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    if (n === 0) {
      this.sound('momentRow', at, isOwn);
      return;
    }
    this.sound('momentRing', at, isOwn, { note: n });
    this.flash(at, BRASS, 5 + n);
    this.add(who, 'ring', 'moment-hoop', 0, HOOP.shuts, at, (live) => {
      const { bobber } = live.at;
      const t = live.age / live.lasts;
      live.object.position.set(bobber.x, this.level(bobber) + HOOP.over, bobber.z);
      live.object.rotation.y = t * 2;
      const wide = 0.35 + (HOOP.opens + n * 0.12 - 0.35) * (1 - out(t));
      live.object.scale.set(wide, 1, wide);
    });
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, 5 + n * 3, BRASS, { up: 1.6 + n * 0.2, out: 1 + n * 0.12 });
    if (n >= 7) this.options.splash(x, z, 22, 1.8);
  }

  private breaks(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const { x, y, z } = at.bobber;
    const lying = this.live.filter((one) => one.who === who && one.object.name.includes('piece'));
    if (n >= 2) {
      this.sound(n === 2 ? 'momentPiece' : 'momentWhole', at, isOwn);
      this.flash(at, BRASS, n === 2 ? 6 : 18);
      // Out of the water and back to the rod: one of them, or all that are left.
      for (const one of n === 2 ? lying.slice(0, 1) : lying) {
        const from = one.object.position.clone();
        one.object.name = 'gathered';
        one.age = 0;
        one.lasts = 0.4;
        one.move = (live) => {
          const t = live.age / live.lasts;
          live.object.position.lerpVectors(from, live.at.tip, t);
          live.object.position.y += Math.sin(t * Math.PI) * 0.8;
          live.object.rotation.y = live.age * 14;
          live.object.scale.setScalar(1.2 - t * 0.8);
        };
      }
      return;
    }
    this.sound(n === 0 ? 'momentBlow' : 'momentBroken', at, isOwn);
    let isDown = false;
    this.add(who, 'breaks', 'moment-hammer', 0, HAMMER.falls + HAMMER.stays, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / HAMMER.falls);
      const lifts = share((live.age - HAMMER.falls - 0.25) / 0.5);
      live.object.position.set(
        bobber.x,
        this.level(bobber) + HAMMER.over * (1 - t * t) + lifts * 1.4,
        bobber.z,
      );
      live.object.scale.setScalar(Math.max(0.01, 1 - lifts));
      if (t < 1 || isDown) return;
      isDown = true;
      this.options.splash(bobber.x, bobber.z, 36, 2.5);
      this.options.ripple(bobber.x, bobber.z);
      if (isOwn) this.options.shake(2, 0.18);
    });
    this.spray(x, y + 0.3, z, n === 0 ? 14 : 26, BRASS, { up: 3, out: 2 });
    if (n === 0) return;
    for (let i = 0; i < PIECES.count; i++) {
      const angle = (i / PIECES.count) * Math.PI * 2 + 0.6;
      const [dx, dz] = [Math.cos(angle) * PIECES.radius, Math.sin(angle) * PIECES.radius * 0.8];
      this.add(who, 'breaks', 'moment-piece', i, PIECES.stays, at, (live) => {
        const { bobber } = live.at;
        const t = share(live.age / PIECES.out);
        const sinks = 1 - share((live.lasts - live.age) / 0.5);
        const lies = t < 1 ? Math.sin(t * Math.PI) * 2 : Math.sin(live.age * 3 + i) * 0.05;
        live.object.position.set(
          bobber.x + dx * t,
          this.level(bobber) + 0.1 + lies - sinks,
          bobber.z + dz * t,
        );
        live.object.rotation.set((1 - t) * 6, live.age * 0.7 + i, 0.2);
        live.object.scale.setScalar(1.2);
      });
      const piece = this.live.at(-1);
      if (piece?.kind === 'breaks') piece.object.name = 'piece';
    }
  }

  /** A parcel that flies at the line, and back the way it came if it is sent back. */
  private parry(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const right = this.options.right().clone().setY(0).normalize();
    if (n === 0) {
      this.sound('momentThrown', at, isOwn);
      const side = random() < 0.5 ? 1 : -1;
      this.add(who, 'parry', 'moment-letter', 0, PARCEL.flies, at, (live) => {
        const { bobber } = live.at;
        const t = share(live.age / PARCEL.flies);
        const far = (1 - t) * PARCEL.far * side;
        live.object.position.set(
          bobber.x + right.x * far,
          this.level(bobber) + 0.5 + Math.sin(t * Math.PI) * 1.6,
          bobber.z + right.z * far,
        );
        live.object.rotation.set(live.age * 4, turnTo(right.x, right.z), live.age * 3);
        live.object.scale.setScalar(1.2);
      });
      return;
    }
    for (const one of this.live.filter((one) => one.who === who && one.kind === 'parry')) {
      this.drop(one);
    }
    const { x, y, z } = at.bobber;
    if (n === 2) {
      this.sound('momentStruck', at, isOwn);
      this.spray(x, y + 0.4, z, 8, SMOKE, { up: 1.6, out: 1.2 });
      return;
    }
    this.sound('momentParried', at, isOwn);
    this.flash(at, GHOST, 14);
    this.spray(x, y + 0.6, z, 18, GHOST, { up: 2.4, out: 2.2 });
    this.options.ripple(x, z);
    const side = random() < 0.5 ? 1 : -1;
    this.add(who, 'parry', 'moment-letter', 0, PARCEL.back, at, (live) => {
      const t = live.age / live.lasts;
      live.object.position.set(
        x + right.x * t * PARCEL.far * 1.4 * side,
        this.level(at.bobber) + 0.6 + t * 4,
        z + right.z * t * PARCEL.far * 1.4 * side,
      );
      live.object.rotation.set(live.age * 11, 0, live.age * 9);
      live.object.scale.setScalar(1.2 * (1 - t * t * 0.9));
    });
  }

  /** A round stone that skips from one spot to the next round the line, and sinks if nobody is under it. */
  private stone(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const mine = this.live.filter((one) => one.who === who && one.kind === 'bounce');
    const last = mine.at(-1)?.object.position.clone();
    for (const one of mine) this.drop(one);
    const from = last ?? at.bobber.clone().setY(this.level(at.bobber) + STONE.high * 1.6);
    if (n === 0) {
      this.sound('momentSunk', at, isOwn);
      this.options.splash(from.x, from.z, 14, 1.6);
      this.options.ripple(from.x, from.z);
      return;
    }
    const isThrown = n > 6;
    if (!isThrown) {
      this.sound('momentBounce', at, isOwn, { note: n });
      this.options.ripple(from.x, from.z);
      this.spray(from.x, from.y + 0.2, from.z, 8 + n * 4, n >= 4 ? LIGHTS : FOAM, {
        up: 2 + n * 0.2,
        out: 1.6,
      });
      if (n >= 6 && isOwn) this.options.shake(1, 0.15);
    }
    const way = random() * Math.PI * 2;
    const [dx, dz] = [Math.sin(way) * STONE.out, Math.cos(way) * STONE.out];
    this.add(who, 'bounce', 'moment-stone', 0, STONE.flies + 0.4, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / STONE.flies);
      const high = isThrown ? 1.6 * (1 - t * t) : 4 * t * (1 - t);
      live.object.position.set(
        from.x + (bobber.x + dx - from.x) * t,
        this.level(bobber) + 0.2 + high * STONE.high,
        from.z + (bobber.z + dz - from.z) * t,
      );
      live.object.rotation.set(live.age * 5, 0, live.age * 3.4);
    });
  }

  /** A small storm that comes over the line, grumbles, and strikes. */
  private storm(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    for (const one of this.live.filter((one) => one.who === who && one.kind === 'bolt')) {
      this.drop(one);
    }
    this.sound(n === 1 ? 'momentBolt' : 'momentGrumble', at, isOwn);
    const lasts = n === 1 ? STORM.stays : STORM.waits;
    this.add(who, 'bolt', 'moment-storm', 0, lasts, at, (live, delta) => {
      const { bobber } = live.at;
      const come = n === 1 ? 1 : out(live.age / 0.9);
      const goes = share((live.lasts - live.age) / 0.5);
      const over = this.level(bobber) + STORM.over + Math.sin(live.age * 1.7) * 0.12;
      live.object.position.set(bobber.x, over + (1 - come) * 1.4, bobber.z);
      this.faces(live.object);
      live.object.scale.setScalar(Math.max(0.01, come * goes));
      if (random() < delta * 30 * this.options.sparks.share) {
        this.options.sparks.add({
          x: bobber.x + between(-1.1, 1.1),
          y: over - 0.1,
          z: bobber.z + between(-0.7, 0.7),
          vy: -6,
          life: STORM.over / 6,
          ramp: FOAM,
          shapes: ['dot'],
        });
      }
    });
    if (n !== 1) return;
    const { x, y, z } = at.bobber;
    this.flash(at, FOAM, 18);
    this.options.splash(x, z, 30, 2.4);
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, 26, SUNNY, { up: 3, out: 2.4 });
    if (isOwn) this.options.shake(2, 0.2);
    this.add(who, 'bolt', 'moment-bolt', 0, STORM.strikes, at, (live) => {
      const { bobber } = live.at;
      live.object.position.set(bobber.x, this.level(bobber), bobber.z);
      this.faces(live.object);
      // Twice, as lightning does. Whoever wants less flashing sees it once, and it fades.
      const t = live.age / live.lasts;
      const isSeen = this.options.isCalm() || t < 0.4 || t > 0.6;
      live.object.scale.set(isSeen ? 1 - t * 0.6 : 0.01, STORM.over / 2.6, 1);
    });
  }

  /** A perfect cast is answered: a pale bell over the water that swings once. */
  private answer(who: string, at: AtTheReel, isOwn: boolean): void {
    this.sound('momentAnswer', at, isOwn);
    this.flash(at, SUNNY, 14);
    const { x, y, z } = at.bobber;
    this.options.ripple(x, z);
    this.spray(x, y + 0.4, z, 20, SUNNY, { up: 1.4, out: 3 });
    this.add(who, 'answer', 'moment-bell', 0, ANSWER.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const seen = Math.min(out(live.age / 0.5), share((live.lasts - live.age) / 0.8));
      live.object.position.set(bobber.x, this.level(bobber) + ANSWER.over, bobber.z);
      this.faces(live.object);
      live.object.rotation.z = Math.sin(live.age * 4.4) * 0.5 * (1 - live.age / live.lasts);
      live.object.scale.setScalar(Math.max(0.01, seen));
      if (random() < delta * 10 * this.options.sparks.share) this.mote(live.object, SUNNY);
    });
  }

  /** The tank is let go: a brass whistle over the water, and a great deal of white steam. */
  private vents(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    if (n === 1) {
      this.sound('momentSteam', at, isOwn);
      const { x, z } = at.bobber;
      this.options.splash(x, z, 30, 2.2);
      this.options.ripple(x, z);
      if (isOwn) this.options.shake(2, 0.3);
    }
    this.flash(at, STEAM, n === 1 ? 24 : 10);
    this.add(who, 'steam', 'moment-whistle', 0, WHISTLE.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 0.35), share((live.lasts - live.age) / 0.4));
      live.object.position.set(bobber.x, this.level(bobber) - 0.6 + up * 0.6, bobber.z);
      live.object.rotation.z = Math.sin(live.age * 46) * 0.04;
      live.object.scale.setScalar(Math.max(0.01, up));
      if (random() < delta * 60 * this.options.sparks.share) {
        this.puff(
          bobber.x + between(-0.9, 0.9),
          this.level(bobber) + between(0.4, 2.2) * up,
          bobber.z + between(-0.9, 0.9),
        );
      }
    });
  }

  // ---------------------------------------------------------------- the six, and the ship

  private wave(who: string, told: number, at: AtTheReel, isOwn: boolean): void {
    const { x, z } = at.bobber;
    // A front of water, or from 3 on one of leaves.
    const isGust = told >= 3;
    const n = isGust ? told - 3 : told;
    const colours = isGust ? LEAVES : FOAM;
    if (n === 2) {
      this.options.splash(x, z, 16, 1.5);
      this.options.ripple(x, z);
      this.spray(x, at.bobber.y, z, isGust ? 26 : 12, colours, { up: 2.4, out: 1.3 });
      this.flash(at, colours);
      return;
    }
    const way = n === 1 ? 1 : -1;
    const right = this.options.right().clone().setY(0).normalize();
    this.sound(isGust ? 'momentGust' : 'momentWave', at, isOwn);
    this.add(
      who,
      'wave',
      isGust ? 'moment-leafwave' : 'moment-wave',
      0,
      WAVE.seconds,
      at,
      (live) => {
        const t = live.age / live.lasts;
        const along = (t * 2 - 1) * WAVE.far * way;
        const { bobber } = live.at;
        // Up out of the sea, and back into it.
        const high = Math.min(1, t * 5, (1 - t) * 4);
        live.object.position.set(
          bobber.x + right.x * along,
          this.level(bobber) - (1 - high) * 1.2,
          bobber.z + right.z * along,
        );
        // Turned a little to whoever looks, or one would see it from its end alone.
        live.object.rotation.y = turnTo(right.x * way, right.z * way) - way * 0.45;
        live.object.scale.set(1, 0.3 + high * 0.75, 1);
        if (random() < 0.3 * this.options.sparks.share) {
          const { x: px, z: pz } = live.object.position;
          const side = between(-1.8, 1.8);
          this.options.sparks.add({
            x: px - right.z * side,
            y: this.level(bobber) + 0.9 * high,
            z: pz + right.x * side,
            vx: right.x * way * 1.5,
            vy: between(0.6, 1.5),
            vz: right.z * way * 1.5,
            gravity: 4,
            life: between(0.4, 0.7),
            ramp: colours,
            shapes: ['pair', 'dot', 'dot'],
          });
        }
      },
    );
  }

  private charge(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    if (n === 0) {
      this.sound('momentFull', at, isOwn);
      this.flash(at, FIRE);
      return;
    }
    this.sound('momentShot', at, isOwn);
    // Fire at the muzzle, and smoke that hangs there.
    this.flash(at, FIRE, 22);
    this.smoke(at.tip.x, at.tip.y, at.tip.z, 8);
    this.fire(who, at, at.tip, 0.7);
    const from = at.tip.clone();
    this.add(who, 'charge', 'moment-ball', 0, SHOT.flies, at, (live) => {
      const t = live.age / live.lasts;
      const to = live.at.bobber;
      live.object.position.lerpVectors(from, to, t);
      live.object.position.y += Math.sin(t * Math.PI) * 0.6;
      live.object.rotation.set(0, turnTo(to.x - from.x, to.z - from.z), 0);
      live.object.scale.setScalar(1.5);
    });
    const ball = this.live.at(-1);
    if (ball?.kind === 'charge') ball.ends = () => this.hits(who, ball.at, isOwn);
    else this.hits(who, at, isOwn);
  }

  private hits(who: string, at: AtTheReel, isOwn: boolean): void {
    const { x, y, z } = at.bobber;
    this.burning.set(who, this.seconds + SHOT.burns);
    this.fire(who, at, new THREE.Vector3(x, y + 0.5, z), 1.25);
    this.options.splash(x, z, 34, 2.4);
    this.options.ripple(x, z);
    this.spray(x, y + 0.3, z, 20, FIRE, { up: 3.4, out: 2.2 });
    this.smoke(x, y + 0.4, z, 10);
    if (isOwn) this.options.shake(2, 0.18);
  }

  private falls(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const of = (['dumpling', 'crumb', 'petal', 'letter'] as const)[n >> 1] ?? 'dumpling';
    const isCrumb = of === 'crumb';
    const colours = { dumpling: DOUGH, crumb: SUNNY, petal: PETALS, letter: DUST }[of];
    if (n % 2 === 0) {
      const sounds = {
        dumpling: 'momentDrops',
        crumb: 'momentCrumb',
        petal: 'momentPetal',
      } as const;
      this.sound(of === 'letter' ? 'momentThrown' : sounds[of], at, isOwn);
      const angle = between(0, Math.PI * 2);
      const [dx, dz] = [Math.cos(angle) * 1.5, Math.sin(angle) * 1.1];
      const version = (of === 'dumpling' || of === 'petal') && random() < 0.5 ? 1 : 0;
      const model = `moment-${of}`;
      let isDown = false;
      this.add(who, 'falls', model, version, FALL.drops + FALL.stays, at, (live, delta) => {
        const { bobber } = live.at;
        const t = live.age / FALL.drops;
        const [x, z] = [bobber.x + dx, bobber.z + dz];
        const left = live.lasts - live.age;
        const y =
          t < 1
            ? (1 - t * t) * FALL.from
            : 0.12 + Math.sin((live.age - FALL.drops) * 6) * 0.06 - (1 - share(left / 0.4)) * 0.8;
        live.object.position.set(x, this.level(bobber) + y, z);
        live.object.rotation.y = live.age * (t < 1 ? 5 : 0.8);
        // A little too large, so that one sees what it is.
        live.object.scale.setScalar(1.35);
        if ((isCrumb || of === 'petal') && random() < delta * 14 * this.options.sparks.share) {
          this.mote(live.object, colours);
        }
        if (t >= 1 && !isDown) {
          isDown = true;
          this.options.splash(x, z, 9, 1);
          this.options.ripple(x, z);
        }
      });
      return;
    }
    this.sound('momentCaught', at, isOwn);
    this.flash(at, colours);
    const { x, y, z } = at.bobber;
    this.spray(x, y + 0.2, z, 14, colours, { up: 2.6, out: 1 });
    const lies = this.live.filter((one) => one.who === who && one.kind === 'falls').at(-1);
    if (!lies) return;
    // Off the water, over to the bobber, and gone.
    const from = lies.object.position.clone();
    lies.age = 0;
    lies.lasts = 0.38;
    lies.move = (live) => {
      const t = live.age / live.lasts;
      live.object.position.lerpVectors(from, live.at.bobber, t);
      live.object.position.y += Math.sin(t * Math.PI) * 1.5;
      live.object.rotation.y += 0.4;
      live.object.scale.setScalar(1.35 * (1 - t * 0.5));
    };
  }

  private lamps(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const all = this.live.filter((one) => one.who === who && one.kind === 'lamps');
    if (n >= RING.lanterns) {
      this.sound('momentLamps', at, isOwn);
      this.flash(at, LIGHTS, 16);
      const { x, y, z } = at.bobber;
      this.options.splash(x, z, 18, 1.6);
      this.options.ripple(x, z);
      this.spray(x, y + 0.4, z, 26, LIGHTS, { up: 3, out: 2.4 });
      if (isOwn) this.options.shake(1, 0.14);
      // They let go of the water and rise.
      all.forEach((one, i) => {
        const from = one.object.position.clone();
        one.age = -i * 0.04;
        one.lasts = 1.9;
        one.move = (live, delta) => {
          const t = share(live.age / live.lasts);
          const angle = t * 2.4;
          const [dx, dz] = [from.x - live.at.bobber.x, from.z - live.at.bobber.z];
          live.object.position.set(
            live.at.bobber.x + (dx * Math.cos(angle) - dz * Math.sin(angle)) * (1 + t * 0.5),
            from.y + t * t * 6,
            live.at.bobber.z + (dx * Math.sin(angle) + dz * Math.cos(angle)) * (1 + t * 0.5),
          );
          live.object.scale.setScalar(t > 0.85 ? (1 - t) / 0.15 : 1);
          if (random() < delta * 9 * this.options.sparks.share) this.mote(live.object, LIGHTS);
        };
      });
      return;
    }
    this.sound('momentLamp', at, isOwn, { note: n });
    this.flash(at, LIGHTS, 3);
    for (const one of all) one.lasts = one.age + RING.stays;
    const angle = (n / RING.lanterns) * Math.PI * 2 - Math.PI / 2;
    this.add(who, 'lamps', 'moment-lantern', n % 2, RING.stays, at, (live) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 0.5), share((live.lasts - live.age) / 0.6));
      const drift = angle + this.seconds * 0.12;
      live.object.position.set(
        bobber.x + Math.cos(drift) * RING.radius,
        this.level(bobber) - (1 - up) * 0.8 + Math.sin(this.seconds * 2 + n) * 0.04,
        bobber.z + Math.sin(drift) * RING.radius,
      );
      live.object.rotation.y = drift;
    });
    const lit = this.live.at(-1);
    if (lit?.kind === 'lamps') lit.move(lit, 0);
    const x = at.bobber.x + Math.cos(angle) * RING.radius;
    const z = at.bobber.z + Math.sin(angle) * RING.radius;
    this.options.ripple(x, z);
    this.spray(x, at.bobber.y + 0.5, z, 4, LIGHTS, { up: 1.4, out: 0.5 });
  }

  private slam(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.find((one) => one.who === who && one.kind === 'slam');
    if (n === 0) {
      this.sound('momentLidUp', at, isOwn);
      if (hangs) return;
      this.add(who, 'slam', 'moment-lid', 0, LID.waits, at, (live, delta) => {
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 0.7), share((live.lasts - live.age) / 0.4));
        live.object.position.set(bobber.x, this.level(bobber) + up * LID.over - 0.5, bobber.z);
        // It rattles, more and more.
        live.object.rotation.z = Math.sin(live.age * 31) * 0.05 * share(live.age / 3);
        live.object.rotation.x = Math.sin(live.age * 27) * 0.04 * share(live.age / 3);
        live.object.scale.setScalar(0.25 + 0.75 * up);
        if (random() < delta * 16 * this.options.sparks.share) {
          const a = between(0, Math.PI * 2);
          const { x, y, z } = live.object.position;
          this.puff(x + Math.cos(a) * 1.9 * up, y, z + Math.sin(a) * 1.9 * up);
        }
      });
      return;
    }
    const from = hangs ? hangs.object.position.y : this.level(at.bobber) + LID.over;
    if (hangs) this.drop(hangs);
    let isDown = false;
    this.add(who, 'slam', 'moment-lid', 0, LID.drops + LID.lies, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / LID.drops);
      const rests = this.level(bobber) - 0.06;
      const sinks = share((live.age - LID.drops - LID.lies + 0.35) / 0.35);
      live.object.position.set(bobber.x, from + (rests - from) * t * t - sinks * 1.6, bobber.z);
      live.object.rotation.z = t < 1 ? 0 : Math.sin(live.age * 40) * 0.05 * (1 - share(live.age));
      if (t < 1 || isDown) return;
      isDown = true;
      const { x, y, z } = bobber;
      this.options.splash(x, z, 44, 2.8);
      this.options.ripple(x, z);
      if (isOwn) this.options.shake(3, 0.24);
      const count = this.options.sparks.howMany(22);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        this.options.sparks.add({
          x: x + Math.cos(a) * 2,
          y: y + 0.2,
          z: z + Math.sin(a) * 2,
          vx: Math.cos(a) * between(2, 3.4),
          vy: between(0.4, 1.4),
          vz: Math.sin(a) * between(2, 3.4),
          drag: 2,
          life: between(0.7, 1.2),
          ramp: STEAM,
          shapes: ['burst', 'ring', 'bubble', 'pair'],
        });
      }
    });
    this.sound('momentLid', at, isOwn);
    this.flash(at, STEAM, 14);
  }

  private hand(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const about = this.live.find((one) => one.who === who && one.kind === 'hand');
    if (n === 0) {
      this.sound('momentHandUp', at, isOwn);
      if (about) return;
      this.options.ripple(at.bobber.x, at.bobber.z);
      this.add(who, 'hand', 'moment-hand', 0, HAND.waits, at, (live, delta) => {
        // Round the bobber, palm towards it, as one feels about for a dropped coin.
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 0.8), share((live.lasts - live.age) / 0.5));
        const angle = live.age * 1.5 - 1.2;
        const [dx, dz] = [Math.cos(angle) * 1.5, Math.sin(angle) * 1.2];
        live.object.position.set(bobber.x + dx, this.level(bobber) - (1 - up) * 2.5, bobber.z + dz);
        live.object.rotation.set(0, turnTo(-dx, -dz), Math.sin(live.age * 3) * 0.12);
        if (random() < delta * 12 * this.options.sparks.share) this.mote(live.object, GHOST);
      });
      return;
    }
    const from = about?.object.position.clone() ?? at.bobber.clone().setY(this.level(at.bobber));
    const turn = about?.object.rotation.y ?? 0;
    if (about) this.drop(about);
    let isShut = false;
    this.add(who, 'hand', 'moment-hand', 1, 1.05, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / HAND.shuts);
      const sinks = share((live.age - 0.5) / 0.5);
      live.object.position.set(
        from.x + (bobber.x - from.x) * t,
        this.level(bobber) + 0.5 * Math.sin(t * Math.PI) - 0.3 * t - sinks * sinks * 2.6,
        from.z + (bobber.z - from.z) * t,
      );
      live.object.rotation.set(0.35 * Math.sin(t * Math.PI), turn, 0);
      if (t < 1 || isShut) return;
      isShut = true;
      const { x, y, z } = bobber;
      this.options.splash(x, z, 28, 2.2);
      this.options.ripple(x, z);
      this.spray(x, y + 0.4, z, 22, GHOST, { up: 3, out: 1.8 });
      if (isOwn) this.options.shake(2, 0.16);
    });
    this.sound('momentHand', at, isOwn);
    this.flash(at, GHOST, 12);
  }

  private ship(who: string, at: AtTheReel, isOwn: boolean): void {
    this.sound('momentShip', at, isOwn);
    this.flash(at, GHOST, 18);
    if (isOwn) this.options.shake(1, 0.9);
    const lies = at.bobber.clone();
    // Beyond the bobber, as whoever fishes sees it, and slowly across: or where else there is water.
    const away = lies.clone().sub(at.tip).setY(0).normalize();
    const [back, right] = this.berth(lies, away);
    let rings = 0;
    this.add(who, 'ship', 'moment-ship', 0, SHIP.stays, at, (live, delta) => {
      const up = Math.min(out(live.age / SHIP.rises), share((live.lasts - live.age) / 1.6));
      const along = (live.age / live.lasts - 0.5) * 3.5;
      const x = lies.x + back.x * SHIP.off + right.x * along;
      const z = lies.z + back.z * SHIP.off + right.z * along;
      live.object.position.set(
        x,
        this.level(lies) - (1 - up) * 8 + Math.sin(live.age * 1.6) * 0.12,
        z,
      );
      live.object.rotation.set(
        (1 - up) * -0.35,
        turnTo(right.x, right.z) - 0.25,
        Math.sin(live.age * 1.1) * 0.06,
      );
      if (live.age > rings * 0.45 && live.age < SHIP.rises + 0.6) {
        rings++;
        const off = between(-3, 3);
        this.options.splash(x + right.x * off, z + right.z * off, 16, 2);
        this.options.ripple(x + right.x * off, z + right.z * off);
      }
      if (random() < delta * 26 * this.options.sparks.share) {
        const off = between(-3.6, 3.6);
        this.options.sparks.add({
          x: x + right.x * off,
          y: this.level(lies) + between(0.4, 6) * up,
          z: z + right.z * off,
          vy: between(0.2, 0.7),
          life: between(0.8, 1.4),
          ramp: GHOST,
          shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
        });
      }
    });
  }

  // ---------------------------------------------------------------- those of Crookgable and Owlight

  private conker(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    if (n === 0) {
      this.sound('momentConker', at, isOwn);
      const angle = between(0, Math.PI * 2);
      const [dx, dz] = [Math.cos(angle) * 0.9, Math.sin(angle) * 0.7];
      this.add(who, 'dodge', 'moment-conker', 0, CONKER.drops + 0.25, at, (live, delta) => {
        const { bobber } = live.at;
        const t = share(live.age / CONKER.drops);
        const y = (1 - t * t) * CONKER.from;
        live.object.position.set(bobber.x + dx, this.level(bobber) + y, bobber.z + dz);
        live.object.rotation.set(live.age * 5, live.age * 3, 0);
        live.object.scale.setScalar(1.6);
        if (random() < delta * 26 * this.options.sparks.share) this.mote(live.object, HUSK);
      });
      return;
    }
    const fallen = this.live.filter((one) => one.who === who && one.kind === 'dodge').at(-1);
    const { x, y, z } = fallen?.object.position ?? at.bobber;
    if (fallen) this.drop(fallen);
    this.options.ripple(x, z);
    if (n === 2) {
      this.options.splash(x, z, 10, 1.1);
      this.spray(x, y + 0.2, z, 6, HUSK, { up: 1.6, out: 1 });
      return;
    }
    this.sound('momentKnock', at, isOwn);
    this.options.splash(x, z, 24, 2);
    this.spray(x, y + 0.3, z, 18, HUSK, { up: 2.8, out: 2 });
    if (isOwn) this.options.shake(2, 0.16);
  }

  /** Two slippers go round the bobber on the water, one step and then the other. */
  private slippers(who: string, isIce: boolean, at: AtTheReel, isOwn: boolean): void {
    this.sound(isIce ? 'momentIce' : 'momentHush', at, isOwn);
    this.flash(at, isIce ? ICY : NIGHT, 6);
    if (this.live.some((one) => one.who === who && one.kind === 'tiptoe')) return;
    for (const side of [0, 1]) {
      let steps = 0;
      this.add(
        who,
        'tiptoe',
        isIce ? 'moment-floe' : 'moment-slipper',
        side,
        SHOES.stays,
        at,
        (live) => {
          const { bobber } = live.at;
          const paces = live.age / SHOES.step + side;
          // Each stands while the other goes.
          const pace =
            Math.floor(paces / 2) * 2 + 2 * out((paces % 2) - 1 > 0 ? (paces % 2) - 1 : 0);
          const angle = pace * 0.32 + side * 0.16;
          const wide = SHOES.radius + (side === 0 ? -0.16 : 0.16);
          const lift = Math.sin(Math.PI * share((paces % 2) - 1)) * 0.34;
          const fades = Math.min(share(live.age / 0.3), share((live.lasts - live.age) / 0.4));
          live.object.position.set(
            bobber.x + Math.cos(angle) * wide,
            this.level(bobber) + 0.05 + lift,
            bobber.z + Math.sin(angle) * wide,
          );
          live.object.rotation.set(lift * 1.2, turnTo(-Math.sin(angle), Math.cos(angle)), 0);
          live.object.scale.setScalar(Math.max(0.01, fades * 1.3));
          const now = Math.floor(paces / 2);
          if (now === steps) return;
          steps = now;
          this.options.ripple(live.object.position.x, live.object.position.z);
        },
      );
    }
  }

  private second(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const swims = this.live.find((one) => one.who === who && one.kind === 'pair');
    if (n === 0) {
      this.sound('momentSecond', at, isOwn);
      if (swims) return;
      let rings = 1;
      this.add(who, 'pair', 'moment-second', 0, SECOND.stays, at, (live) => {
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 1.2), share((live.lasts - live.age) / 0.4));
        const angle = live.age * 1.7;
        const wide = SECOND.radius + Math.sin(live.age * 0.9) * 0.35;
        live.object.position.set(
          bobber.x + Math.cos(angle) * wide,
          this.level(bobber) - 0.08 - (1 - up) * 0.9,
          bobber.z + Math.sin(angle) * wide,
        );
        live.object.rotation.set(
          0,
          turnTo(-Math.sin(angle), Math.cos(angle)) + Math.sin(live.age * 9) * 0.16,
          0,
        );
        if (live.age < rings * 1.1) return;
        rings++;
        this.options.ripple(live.object.position.x, live.object.position.z);
      });
      return;
    }
    // A pocket opens over the water, and in it goes.
    this.sound('momentPocket', at, isOwn);
    const from = swims?.object.position.clone() ?? at.bobber.clone();
    if (swims) this.drop(swims);
    this.options.splash(from.x, from.z, 18, 1.8);
    this.options.ripple(from.x, from.z);
    const over = 1.7;
    this.add(who, 'pair', 'moment-pocket', 0, 1.7, at, (live) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 0.25), share((live.lasts - live.age) / 0.3));
      const gulps = Math.sin(Math.PI * share((live.age - SECOND.jumps) / 0.3)) * 0.25;
      live.object.position.set(bobber.x, this.level(bobber) + over, bobber.z);
      this.faces(live.object);
      live.object.scale.set((1 + gulps) * up, Math.max(0.01, (1 - gulps) * up), up);
    });
    this.add(who, 'pair', 'moment-second', 0, SECOND.jumps, at, (live) => {
      const { bobber } = live.at;
      const t = live.age / live.lasts;
      const goal = this.level(bobber) + over + 0.7;
      live.object.position.set(
        from.x + (bobber.x - from.x) * t,
        from.y + (goal - from.y) * t + Math.sin(t * Math.PI) * 0.9,
        from.z + (bobber.z - from.z) * t,
      );
      live.object.rotation.set(-1.2 + t * 2.6, turnTo(bobber.x - from.x, bobber.z - from.z), 0);
      live.object.scale.setScalar(1 - t * 0.35);
    });
    const { x, y, z } = at.bobber;
    this.spray(x, y + 1.9, z, 16, SUNNY, { up: 1.8, out: 1.5 });
    this.flash(at, SUNNY, 14);
  }

  private grapnel(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const hangs = this.live.find((one) => one.who === who && one.kind === 'grapnel');
    if (n === 0) {
      this.sound('momentRope', at, isOwn);
      if (hangs) return;
      this.add(who, 'grapnel', 'moment-grapnel', 0, GRAPNEL.waits, at, (live, delta) => {
        // Swung round on its rope, wider and wider, before it is let go.
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 0.4), share((live.lasts - live.age) / 0.4));
        const angle = live.age * 7;
        const wide = 0.5 + 0.5 * share(live.age / 2);
        live.object.position.set(
          bobber.x + Math.cos(angle) * wide,
          this.level(bobber) + GRAPNEL.over,
          bobber.z + Math.sin(angle) * wide,
        );
        live.object.rotation.set(Math.sin(angle) * 0.5, 0, -Math.cos(angle) * 0.5);
        live.object.scale.setScalar(Math.max(0.01, up));
        if (random() < delta * 12 * this.options.sparks.share) this.mote(live.object, NIGHT);
      });
      return;
    }
    const from = hangs?.object.position.clone() ?? at.tip.clone();
    if (hangs) this.drop(hangs);
    let isIn = false;
    this.add(who, 'grapnel', 'moment-grapnel', 0, GRAPNEL.flies + GRAPNEL.hauls, at, (live) => {
      const { bobber } = live.at;
      const t = share(live.age / GRAPNEL.flies);
      const hauled = share((live.age - GRAPNEL.flies) / GRAPNEL.hauls);
      const rests = this.level(bobber) - 0.35;
      live.object.position.set(
        from.x + (bobber.x - from.x) * t,
        from.y + (rests - from.y) * t * t + Math.sin(hauled * Math.PI * 3) * 0.16,
        from.z + (bobber.z - from.z) * t,
      );
      live.object.rotation.set(0, hauled * 2, Math.sin(live.age * 26) * 0.12 * (1 - hauled));
      live.object.scale.setScalar(Math.max(0.01, 1.15 * share((1 - hauled) / 0.25)));
      if (t < 1 || isIn) return;
      isIn = true;
      const { x, y, z } = bobber;
      this.options.splash(x, z, 30, 2.4);
      this.options.ripple(x, z);
      this.spray(x, y + 0.3, z, 20, NIGHT, { up: 3, out: 1.8 });
      this.smoke(x, y + 0.3, z, 6);
      if (isOwn) this.options.shake(2, 0.18);
    });
    this.sound('momentGrapnel', at, isOwn);
    this.flash(at, NIGHT, 14);
  }

  /** Five owls stand in the air round the bobber. The one whose note it is hops, and at the end all of them sleep. */
  private tune(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const all = this.live.filter((one) => one.who === who && one.kind === 'tune');
    const place = (i: number, bobber: THREE.Vector3): THREE.Vector3 => {
      const angle = Math.PI + ((i + 0.5) / OWLS.count) * Math.PI;
      const right = this.options.right();
      return new THREE.Vector3(
        bobber.x + right.x * Math.cos(angle) * OWLS.radius,
        this.level(bobber) + OWLS.over - Math.sin(angle) * 0.75,
        bobber.z + right.z * Math.cos(angle) * OWLS.radius,
      );
    };
    const perch = (i: number, version: number, lasts: number, grows: number): void => {
      this.add(who, 'tune', 'moment-owl', version, lasts, at, (live) => {
        const { bobber } = live.at;
        const up = Math.min(out((live.age + grows) / 0.5), share((live.lasts - live.age) / 0.5));
        live.object.position.copy(place(i, bobber));
        live.object.position.y += Math.sin(this.seconds * 1.6 + i) * 0.05;
        const hops = share((this.hops.get(`${who} ${i}`) ?? 0) - this.seconds);
        live.object.position.y += Math.sin((hops / 0.35) * Math.PI) * 0.3 * (hops < 0.35 ? 1 : 0);
        this.faces(live.object);
        live.object.scale.setScalar(Math.max(0.01, up * (0.95 + i * 0.1)));
      });
    };
    if (n >= 12) {
      this.sound('momentAsleep', at, isOwn);
      this.flash(at, NIGHT, 18);
      for (const one of all) this.drop(one);
      for (let i = 0; i < OWLS.count; i++) perch(i, 1, 9, 1);
      const { x, y, z } = at.bobber;
      this.spray(x, y + 0.5, z, 22, NIGHT, { up: 2.2, out: 2 });
      this.options.ripple(x, z);
      this.add(who, 'tune', 'moment-moon', 0, 9, at, (live, delta) => {
        // It comes down under the five and rocks, as a cradle does.
        const { bobber } = live.at;
        const up = Math.min(out(live.age / 1.2), share((live.lasts - live.age) / 0.7));
        live.object.position.set(bobber.x, this.level(bobber) + 0.9 + (1 - up) * 2.6, bobber.z);
        this.faces(live.object);
        live.object.rotation.z = Math.sin(live.age * 1.9) * 0.22;
        live.object.scale.setScalar(Math.max(0.01, up));
        if (random() < delta * 7 * this.options.sparks.share) this.mote(live.object, NIGHT);
      });
      return;
    }
    this.sound('momentNote', at, isOwn, { note: n + 1 });
    const owls = all.filter(({ age, lasts }) => lasts - age > 0.5);
    if (owls.length === 0) for (let i = 0; i < OWLS.count; i++) perch(i, 0, OWLS.stays, 0);
    for (const one of owls) one.lasts = Math.max(one.lasts, one.age + OWLS.stays);
    const i = n < OWLS.count ? n : OWLS.count * 2 - 1 - n;
    this.hops.set(`${who} ${i}`, this.seconds + 0.35);
    const spot = place(i, at.bobber);
    this.spray(spot.x, spot.y + 0.4, spot.z, 6, NIGHT, { up: 1.2, out: 0.7 });
    this.flash(at, NIGHT, 4);
    this.options.ripple(at.bobber.x, at.bobber.z);
    // The note itself goes down to the fish.
    this.add(who, 'charge', 'moment-note', n % 2, 0.5, at, (live) => {
      const t = live.age / live.lasts;
      live.object.position.lerpVectors(spot, live.at.bobber, t);
      live.object.position.y += Math.sin(t * Math.PI) * 0.5;
      this.faces(live.object);
      live.object.scale.setScalar(1.25 - t * 0.5);
    });
  }

  /** What it dreams of, in a small cloud over the bobber, for as long as the line is out. */
  private dream(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    this.sound('momentDream', at, isOwn);
    this.flash(at, NIGHT, 8);
    for (const one of this.live.filter((live) => live.who === who && live.kind === 'dream')) {
      this.drop(one);
    }
    this.add(who, 'dream', 'moment-dream', n, DREAM.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 0.8), share((live.lasts - live.age) / 0.5));
      live.object.position.set(
        bobber.x,
        this.level(bobber) + 0.6 + up * (DREAM.over - 0.6) + Math.sin(live.age * 1.3) * 0.08,
        bobber.z,
      );
      this.faces(live.object);
      live.object.rotation.z = Math.sin(live.age * 0.9) * 0.05;
      live.object.scale.setScalar(Math.max(0.01, up));
      if (random() < delta * 3 * this.options.sparks.share) {
        this.puff(bobber.x + 0.1, this.level(bobber) + 0.5, bobber.z);
      }
    });
  }

  /** The copper bell of the posser goes up and down over the fish, and at the last it wrings it. */
  private taps(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const isWrung = n === 0;
    const { x, y, z } = at.bobber;
    this.sound(isWrung ? 'momentWrung' : 'momentTap', at, isOwn, { note: n });
    this.flash(at, STEAM, isWrung ? 18 : 3);
    this.options.ripple(x, z);
    this.spray(x, y + 0.15, z, isWrung ? 26 : 5, FOAM, {
      up: isWrung ? 3 : 1.2,
      out: isWrung ? 2.4 : 0.9,
    });
    if (isWrung) {
      this.options.splash(x, z, 26, 2);
      if (isOwn) this.options.shake(2, 0.14);
    }
    for (let i = 0; i < (isWrung ? 9 : 2); i++) {
      this.puff(x + between(-0.7, 0.7), y + 0.2, z + between(-0.7, 0.7));
    }
    const works = this.live.find((one) => one.who === who && one.kind === 'taps');
    const struck = `${who} posser`;
    this.hops.set(struck, this.seconds + POSSER.dips * (isWrung ? 2 : 1));
    if (works) {
      works.lasts = works.age + POSSER.stays;
      return;
    }
    this.add(who, 'taps', 'moment-posser', 0, POSSER.stays, at, (live) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 0.2), share((live.lasts - live.age) / 0.35));
      const down = share(((this.hops.get(struck) ?? 0) - this.seconds) / POSSER.dips);
      const high = POSSER.over * (1 - Math.sin(down * Math.PI));
      live.object.position.set(bobber.x, this.level(bobber) + 0.05 + high, bobber.z);
      // It is turned a little with each stroke, as one does.
      live.object.rotation.y = Math.sin(this.seconds * 1.6) * 0.7;
      live.object.scale.setScalar(Math.max(0.01, up * 1.3));
    });
  }

  /** Two curtains run in from both sides on their rings, and shut on the fish. */
  private drapes(who: string, told: number, at: AtTheReel, isOwn: boolean): void {
    // Two of the day, which open, and two of the night, which shut.
    const isDay = told >= 2;
    const n = isDay ? told - 2 : told;
    const colours = isDay ? SUNNY : NIGHT;
    const hang = this.live.filter((one) => one.who === who && one.kind === 'drapes');
    const isShut = n === 1;
    if (!isShut && hang.length > 0) return;
    for (const one of hang) this.drop(one);
    this.sound(isShut ? (isDay ? 'momentOpened' : 'momentDrawn') : 'momentRings', at, isOwn);
    if (isShut) {
      const { x, y, z } = at.bobber;
      this.flash(at, colours, 16);
      this.options.splash(x, z, 14, 1.4);
      this.options.ripple(x, z);
      this.spray(x, y + 1.6, z, isDay ? 40 : 24, colours, { up: isDay ? 2.6 : 1.6, out: 2.6 });
    }
    for (const side of [-1, 1]) {
      const lasts = isShut ? DRAPES.stays : DRAPES.waits;
      this.add(
        who,
        'drapes',
        'moment-curtain',
        (side < 0 ? 0 : 1) + (isDay ? 2 : 0),
        lasts,
        at,
        (live, delta) => {
          const { bobber } = live.at;
          const right = this.options.right().clone().setY(0).normalize();
          // Before the bobber, as seen from here, so that the fish is behind them.
          const [fx, fz] = [-right.z * 0.5, right.x * 0.5];
          const goes = share((live.lasts - live.age) / 0.4);
          const come = isShut ? out(live.age / 0.18) : out(live.age / 0.7);
          // Those of the day come in shut, and fly apart as they are drawn.
          const apart = isDay
            ? isShut
              ? 0.42 + come * 1.1
              : 1.2 - come * 0.75
            : isShut
              ? 1 - come * 0.62
              : 1.5 - come * 0.5;
          const off = side * (apart * DRAPES.wide * 0.8 + (1 - goes) * 1.2);
          const drop = isShut ? 0 : (1 - come) * 0.8;
          live.object.position.set(
            bobber.x + right.x * off + fx,
            this.level(bobber) - drop,
            bobber.z + right.z * off + fz,
          );
          this.faces(live.object);
          live.object.rotation.z = Math.sin(live.age * 5 + side) * 0.03;
          const wide = isShut ? 1.12 : 0.6 + share(live.age / 4) * 0.3;
          live.object.scale.set(Math.max(0.01, wide * goes), Math.max(0.01, come), 1);
          if (isShut && random() < delta * 8 * this.options.sparks.share)
            this.mote(live.object, colours);
        },
      );
    }
  }

  /** Both halves of the pair fish side by side: a moon over the bobber, and the light of both. */
  private half(who: string, at: AtTheReel, isOwn: boolean): void {
    this.sound('momentHalf', at, isOwn);
    this.flash(at, NIGHT, 14);
    this.flash(at, SUNNY, 14);
    this.add(who, 'half', 'moment-moon', 0, HALF.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const up = Math.min(out(live.age / 1), share((live.lasts - live.age) / 0.6));
      live.object.position.set(bobber.x, this.level(bobber) + up * HALF.over, bobber.z);
      this.faces(live.object);
      live.object.scale.setScalar(Math.max(0.01, up * 0.7));
      if (random() < delta * 8 * this.options.sparks.share) {
        this.mote(live.object, random() < 0.5 ? NIGHT : SUNNY);
      }
    });
  }

  /** The water turns round the bobber, wider and wider, and shuts over the fish at the end. */
  private whirl(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    const mine = this.live.filter((one) => one.who === who && one.kind === 'whirl');
    if (n === 1) {
      this.sound('momentWhirled', at, isOwn);
      const { x, z } = at.bobber;
      for (const one of mine) one.lasts = Math.min(one.lasts, one.age + WHIRL.shuts);
      this.options.splash(x, z, 26, 2);
      this.options.ripple(x, z);
      this.spray(x, at.bobber.y + 0.2, z, 18, FOAM, { up: 3.2, out: 1.1 });
      return;
    }
    for (const one of mine) this.drop(one);
    this.sound('momentWhirl', at, isOwn);
    this.options.ripple(at.bobber.x, at.bobber.z);
    this.add(who, 'whirl', 'moment-whirl', 0, WHIRL.stays, at, (live, delta) => {
      const { bobber } = live.at;
      const opens = out(live.age / 0.8);
      const shuts = share((live.lasts - live.age) / WHIRL.shuts);
      const wide = Math.max(0.01, WHIRL.size * opens * (0.25 + shuts * 0.75));
      live.object.position.set(bobber.x, this.level(bobber) + 0.05, bobber.z);
      live.object.rotation.y = live.age * (3.4 + (1 - shuts) * 8);
      live.object.scale.set(wide, Math.max(0.01, opens * shuts), wide);
      if (random() < delta * 22 * this.options.sparks.share) {
        // Drops that go round with it, and inwards.
        const angle = between(0, Math.PI * 2);
        const far = between(0.9, 1.7) * opens;
        this.options.sparks.add({
          x: bobber.x + Math.cos(angle) * far,
          y: this.level(bobber) + 0.12,
          z: bobber.z + Math.sin(angle) * far,
          vx: Math.sin(angle) * 1.8 - Math.cos(angle) * 0.7,
          vy: between(0.2, 0.6),
          vz: -Math.cos(angle) * 1.8 - Math.sin(angle) * 0.7,
          gravity: 0.6,
          life: between(0.5, 0.8),
          ramp: FOAM,
          shapes: ['pair', 'dot', 'dot'],
        });
      }
    });
  }

  /** A small fish out of the rod, end over end, into the side of the big one. */
  private shot(who: string, n: number, at: AtTheReel, isOwn: boolean): void {
    if (n === 0) {
      this.sound('momentLoaded', at, isOwn);
      this.flash(at, STEAM, 5);
      return;
    }
    this.sound('momentSprat', at, isOwn);
    this.flash(at, FIRE, 12);
    this.smoke(at.tip.x, at.tip.y, at.tip.z, 5);
    const from = at.tip.clone();
    this.add(who, 'shots', 'moment-sprat', 0, SPRAT.flies, at, (live) => {
      const t = live.age / live.lasts;
      const to = live.at.bobber;
      live.object.position.lerpVectors(from, to, t);
      live.object.position.y += Math.sin(t * Math.PI) * 1.1;
      live.object.rotation.set(t * Math.PI * 2, turnTo(to.x - from.x, to.z - from.z), 0, 'YXZ');
      live.object.scale.setScalar(1.6);
    });
    const lands = (): void => {
      const { x, y, z } = at.bobber;
      this.options.splash(x, z, 24, 1.9);
      this.options.ripple(x, z);
      this.spray(x, y + 0.3, z, 12, FOAM, { up: 2.6, out: 1.6 });
      if (isOwn) this.options.shake(1, 0.12);
    };
    const flying = this.live.at(-1);
    if (flying?.kind === 'shots' && flying.who === who) flying.ends = lands;
    else lands();
  }

  /**
   * What stands over somebody's head after a catch: a drink with a straw in it, a fish on paper,
   * a parcel for everybody, or a crate, a bottle or a chest.
   */
  private overhead(who: string, kind: OverHead, n: number, isOwn: boolean): void {
    const head = this.options.over(who)?.clone();
    if (!head) return;
    const at = { bobber: head, tip: head.clone() };
    const isDrink = kind === 'drink';
    this.sound(OVER_HEAD[kind].sound, at, isOwn);
    this.spray(head.x, head.y + 0.3, head.z, kind === 'gift' ? 22 : 12, OVER_HEAD[kind].ramp, {
      up: 1.6,
      out: 1.1,
    });
    for (const one of this.live.filter((live) => live.who === who && live.isOver)) this.drop(one);
    const version = kind === 'drink' || kind === 'find' ? n : 0;
    this.add(who, kind, OVER_HEAD[kind].model, version, GLASS.stays, at, (live, delta) => {
      const over = this.options.over(who);
      if (over) live.at.bobber.copy(over);
      const { x, y, z } = live.at.bobber;
      const up = Math.min(out(live.age / 0.4), share((live.lasts - live.age) / 0.4));
      live.object.position.set(x, y + up * GLASS.over + Math.sin(live.age * 2.4) * 0.04, z);
      this.faces(live.object);
      // A glass that is drunk from, and a drawing that is held up to be admired.
      live.object.rotation.z = Math.sin(live.age * (isDrink ? 3 : 1.6)) * 0.12;
      live.object.scale.setScalar(Math.max(0.01, up * (isDrink ? 1.8 : 1.4)));
      if (isDrink && random() < delta * 3 * this.options.sparks.share) {
        this.puff(x + between(-0.15, 0.15), y + GLASS.over + 1.6, z);
      }
    });
    const shown = this.live.at(-1);
    if (shown?.who === who && shown.kind === kind) shown.isOver = true;
  }

  // ---------------------------------------------------------------- what they are made of

  /** Turns a flat thing to whoever looks. */
  private faces(object: THREE.Object3D): void {
    const { x, z } = this.options.right();
    object.rotation.y = turnTo(-z, x);
  }

  /** Which way from a bobber a ship has room, and which way she then goes. */
  private berth(lies: THREE.Vector3, away: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
    const across = ({ x, z }: THREE.Vector3) => new THREE.Vector3(-z, 0, x);
    const ways = [away, across(away), across(away).negate(), away.clone().negate()];
    const has = (way: THREE.Vector3): boolean =>
      [-5, 0, 5].every((off) =>
        this.options.isWater(
          lies.x + way.x * SHIP.off - way.z * off,
          lies.z + way.z * SHIP.off + way.x * off,
        ),
      );
    const way = ways.find(has) ?? away;
    return [way, across(way)];
  }

  /** How high the water stands under a bobber, which itself goes up and down with the fish. */
  private level({ x, z }: THREE.Vector3): number {
    return this.options.heightAt(x, z);
  }

  private add(
    who: string,
    kind: ShownMoment,
    model: string,
    version: number,
    lasts: number,
    at: AtTheReel,
    move: Live['move'],
  ): void {
    // Until its file is here, the sparks, the splash and the sound are all there is.
    if (!this.options.models.has(model) || !this.options.models.ready(model)) return;
    // Lightning and stars are as bright at noon as at night, where the glass of a lamp is dull by day.
    const object = this.options.models.spawn(model, version, undefined, true);
    // Without a shadow: it would lie on the water as a hole.
    object.traverse((one) => {
      one.castShadow = false;
    });
    const live: Live = { who, kind, object, age: 0, lasts, at, move };
    move(live, 0);
    this.live.push(live);
    this.group.add(object);
  }

  private drop(one: Live): void {
    this.group.remove(one.object);
    const i = this.live.indexOf(one);
    if (i >= 0) this.live.splice(i, 1);
  }

  private sound(
    name: MomentEffect,
    { bobber }: AtTheReel,
    isOwn: boolean,
    options: EffectOptions = {},
  ): void {
    this.options.sound(name, bobber.x, bobber.z, options, isOwn);
  }

  /** A star of fire, for less than a fifth of a second. */
  private fire(who: string, at: AtTheReel, spot: THREE.Vector3, size: number): void {
    if (this.options.isCalm()) return;
    const from = spot.clone();
    this.add(who, 'charge', 'moment-flash', 0, 0.17, at, (live) => {
      const t = live.age / live.lasts;
      live.object.position.copy(from);
      live.object.rotation.set(0.4, t * 0.8, 0.3);
      live.object.scale.setScalar(size * (0.5 + out(t) * 0.8));
    });
  }

  /** What the rod in the hand shows of it: light off its tip. */
  private flash({ tip }: AtTheReel, colours: THREE.Color[], many = 9): void {
    this.spray(tip.x, tip.y, tip.z, many, colours, { up: 1.2, out: 1.4 });
    this.options.sparks.add({
      x: tip.x,
      y: tip.y,
      z: tip.z,
      life: 0.45,
      ramp: colours,
      shapes: ['star', 'burst', 'ring'],
    });
  }

  private spray(
    x: number,
    y: number,
    z: number,
    many: number,
    colours: THREE.Color[],
    { up, out: far }: { up: number; out: number },
  ): void {
    const { sparks } = this.options;
    const count = sparks.howMany(many);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + between(0, 0.4);
      const speed = between(0.5, 1) * far;
      const shapes: ShapeName[] =
        random() < 0.4 ? ['star', 'plus', 'plus', 'dot'] : ['pair', 'plus', 'dot', 'dot'];
      sparks.add({
        x,
        y,
        z,
        vx: Math.cos(angle) * speed,
        vy: between(0.4, 1) * up,
        vz: Math.sin(angle) * speed,
        gravity: 4,
        drag: 0.8,
        life: between(0.5, 1),
        ramp: colours,
        shapes,
      });
    }
  }

  private smoke(x: number, y: number, z: number, many: number): void {
    const count = this.options.sparks.howMany(many);
    for (let i = 0; i < count; i++) {
      this.options.sparks.add({
        x: x + between(-0.3, 0.3),
        y,
        z: z + between(-0.3, 0.3),
        vx: between(-0.5, 0.5),
        vy: between(0.4, 1.1),
        vz: between(-0.5, 0.5),
        drag: 0.9,
        delay: between(0, 0.15),
        life: between(0.9, 1.6),
        ramp: SMOKE,
        shapes: ['burst', 'ring', 'bubble', 'pair', 'dot'],
      });
    }
  }

  private puff(x: number, y: number, z: number): void {
    this.options.sparks.add({
      x,
      y,
      z,
      vy: between(0.8, 1.6),
      life: between(0.5, 0.9),
      ramp: STEAM,
      shapes: ['pair', 'bubble', 'ring', 'dot'],
    });
  }

  private mote({ position: { x, y, z } }: THREE.Object3D, colours: THREE.Color[]): void {
    this.options.sparks.add({
      x: x + between(-0.4, 0.4),
      y: y + between(0.3, 1.8),
      z: z + between(-0.4, 0.4),
      vy: between(0.1, 0.5),
      life: between(0.5, 0.9),
      ramp: colours,
      shapes: ['dot', 'plus', 'dot'],
    });
  }

  /** A fish that has been shot at smoulders: embers and smoke off its bobber. */
  private burn(delta: number): void {
    if (this.burning.size === 0) return;
    this.due += delta * 16 * this.options.sparks.share;
    const count = Math.floor(this.due);
    this.due -= count;
    for (const [who, until] of this.burning) {
      const at = this.options.where(who);
      if (!at || this.seconds > until) {
        this.burning.delete(who);
        continue;
      }
      const { x, y, z } = at.bobber;
      for (let i = 0; i < count; i++) {
        const isSmoke = random() < 0.35;
        this.options.sparks.add({
          x: x + between(-0.3, 0.3),
          y: y + 0.1,
          z: z + between(-0.3, 0.3),
          vx: between(-0.2, 0.2),
          vy: between(0.7, 1.7),
          vz: between(-0.2, 0.2),
          drag: 0.3,
          life: between(0.6, 1.1),
          ramp: isSmoke ? SMOKE : FIRE,
          shapes: isSmoke ? ['pair', 'ring', 'bubble', 'dot'] : ['plus', 'star', 'plus', 'dot'],
        });
      }
    }
  }
}
