import { BIRD, INSIDE_ROOMS } from '@fishly/content';
import {
  type BirdMessage,
  type BirdRequest,
  type BirdView,
  birdOut,
  type CaughtFish,
  insideAt,
  type WalkMap,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { DIVE, type Ribbons } from '../effects/Ribbons';
import type { Sparks } from '../effects/Sparks';
import { AimMark } from '../fishing/AimMark';
import { keyName } from '../input/bindings';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { Passers, SeenFish } from '../passers/Passers';
import { BirdFigure, type Perch } from './BirdFigure';
import { BIRD_PROBLEMS, DIVE_ENDS, nameOfBird } from './birdWords';

/** What a metre farther off counts for beside a radian aside of the way they face, and how quickly a player turns to a fish. */
const FARTHER = 0.06;
const TURN_RATE = 9;
/** Its own shadow's reach past what it is let go over: the page aims a little within what the room allows. */
const SURE = 0.9;
/** How often what is under the mark is looked up, in seconds. */
const LOOKS_EVERY = 0.08;
/** If the room has not said how a dive ended in this many seconds, it comes home. */
const ANSWER = 7;
/** Seconds between the bubbles over a bird that is down, and the sparks of a shine. */
const BUBBLES = 0.45;
const GLEAMS = 0.07;
/** The hand is told of in words for so many dives, and that is kept in the browser. */
const TAUGHT = 3;
const TAUGHT_STORE = 'fishly.told.bird';
const NOTE = 4;
const TELLS_EVERY = 14;
/** The perch on the lookout is drawn within so many metres, and its bird turns to whoever is so near. */
const SEEN = 70;
const NOTICES = 7;

/** Somebody else, with a bird. */
export interface Keeper {
  id: string;
  plumage: string;
  perch: Perch;
  visible: boolean;
}

export interface BirdShowOptions {
  models: ModelLibrary;
  sparks: Sparks;
  ribbons: Ribbons;
  passers: Pick<Passers, 'near'>;
  ownId: () => string | undefined;
  walk: () => WalkMap | undefined;
  /** How high still water lies at a spot, or nothing for the sea. */
  poolAt: (x: number, z: number) => number | undefined;
  waveAt: (x: number, z: number) => number;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  play: (effect: Effect, options?: { size?: number }) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: BirdRequest) => void;
  /** It is about to go: whatever card is up is put away. */
  begins: () => void;
  /** It has put something down before the player: seconds later, once it is home. */
  brought: (fish: CaughtFish) => void;
  changed: () => void;
  read: (key: string) => string | null;
  write: (key: string, value: string) => void;
  /** Whether the thumb controls show, for what the player is told to press. */
  isTouch: () => boolean;
}

export interface BirdFrame {
  seconds: number;
  delta: number;
  camera: THREE.Camera;
  perMetre: number;
  player: { x: number; z: number };
  facing: number;
  /** Where the player's own bird sits. */
  perch: Perch;
  /** The bird's button is down, and whether any button went down in this frame. */
  held: boolean;
  pressed: boolean;
  /** The way the player steers meanwhile, or nothing. */
  steer: { x: number; z: number } | undefined;
  /** Nothing else has their hands. */
  isFree: boolean;
  isStorm: boolean;
  others: readonly Keeper[];
}

type Hand =
  | { stage: 'idle' }
  | { stage: 'aims'; since: number; good: boolean; says?: 'takes' | 'flees'; looked: number }
  | { stage: 'drops' | 'under' | 'shines' | 'called'; since: number; x: number; z: number };

/**
 * Every diving bird that is to be seen, and the hand that sends the player's own out
 * (`packages/shared/src/bird.ts`). While the button is held it flies out over a mark, and
 * the player turns with the fish they mean, so that one thumb is enough: when to let go
 * is the skill of it, and when to call. The room decides both.
 */
export class BirdShow {
  readonly group = new THREE.Group();
  bird: BirdView | null = null;
  private heardAt = 0;
  private hand: Hand = { stage: 'idle' };
  private readonly mark = new AimMark();
  private readonly figures = new Map<string, BirdFigure>();
  private readonly lookout: BirdFigure;
  private target: Pick<SeenFish, 'id' | 'fish'> | undefined;
  private wasHeld = false;
  private seconds = 0;
  private nextBubble = 0;
  private nextGleam = 0;
  private taught: number;
  private landing: { fish: CaughtFish; at: number } | undefined;
  private readonly down = new Map<string, { x: number; z: number }>();
  private readonly gold = [0xffffff, 0xfff0a8, 0xffc860].map((hex) => new THREE.Color(hex));
  private readonly axes = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;
  private perMetre = 16;

  constructor(private readonly options: BirdShowOptions) {
    this.group.name = 'birds';
    this.group.add(this.mark.mesh);
    this.lookout = this.make();
    this.lookout.wear(BIRD.looks[0]?.id ?? '');
    this.taught = Number(options.read(TAUGHT_STORE) ?? 0) || 0;
  }

  private make(): BirdFigure {
    const figure = new BirdFigure(this.options.models);
    this.group.add(figure.root);
    return figure;
  }

  private figureOf(id: string): BirdFigure {
    const figure = this.figures.get(id) ?? this.make();
    this.figures.set(id, figure);
    return figure;
  }

  // ---------------------------------------------------------------- the room's word

  hear(message: BirdMessage): void {
    const { options } = this;
    switch (message.type) {
      case 'bird': {
        const had = this.bird;
        this.bird = message.bird;
        this.heardAt = this.seconds;
        if (!had && message.bird) this.tellAt = this.seconds + 2;
        if (had?.left === 1 && message.bird?.left === 0) this.tiredAt = this.seconds + 3;
        options.changed();
        return;
      }
      case 'dives': {
        if (message.by === options.ownId()) return;
        const figure = this.figures.get(message.by);
        if (!figure) return;
        figure.leave();
        figure.drop(message.x, this.levelAt(message.x, message.z), message.z, this.seconds);
        this.down.set(message.by, { x: message.x, z: message.z });
        return;
      }
      case 'shines':
        if (this.hand.stage !== 'under' && this.hand.stage !== 'drops') return;
        this.hand = { ...this.hand, stage: 'shines', since: this.seconds };
        options.play('birdShines');
        return;
      case 'up':
        this.comesUp(message);
        return;
      case 'brought':
        this.landing = { fish: message.fish, at: this.seconds + 0.75 };
        return;
      case 'refused':
        options.say(BIRD_PROBLEMS[message.problem](nameOfBird(this.bird)));
        this.callOff();
    }
  }
  private tiredAt = Number.POSITIVE_INFINITY;
  /** When whoever has not had it bring anything yet is next told how it is sent out. */
  private tellAt = Number.POSITIVE_INFINITY;

  private comesUp({ by, end }: Extract<BirdMessage, { type: 'up' }>): void {
    const { options } = this;
    const isOwn = by === options.ownId();
    const at = isOwn && 'x' in this.hand ? this.hand : this.down.get(by);
    this.down.delete(by);
    this.figures.get(by)?.goHome(this.seconds, end === 'eaten');
    if (at) {
      options.splash(at.x, at.z, end === 'caught' ? 14 : 7, 1.1);
      options.ripple(at.x, at.z);
    }
    if (!isOwn) {
      if (at) options.playAt('plunk', at.x, at.z);
      return;
    }
    this.hand = { stage: 'idle' };
    options.play(end === 'caught' ? 'birdBrings' : end === 'eaten' ? 'birdGulps' : 'birdGrumbles');
    if (end === 'caught') {
      this.taught += 1;
      options.write(TAUGHT_STORE, String(this.taught));
    } else options.say(DIVE_ENDS[end](nameOfBird(this.bird)), NOTE);
  }

  /** The connection is gone, and with it every bird but the one on the lookout. */
  forget(): void {
    this.bird = null;
    this.hand = { stage: 'idle' };
    this.landing = undefined;
    this.mark.hide();
    this.down.clear();
    for (const figure of this.figures.values()) figure.root.removeFromParent();
    this.figures.clear();
  }

  // ---------------------------------------------------------------- the hand

  /** The bird has the player's hands: nothing is cast and nobody walks. */
  get isAiming(): boolean {
    return this.hand.stage === 'aims';
  }
  /** It is out, and the next press of anything is for it. */
  get isOut(): boolean {
    return 'x' in this.hand;
  }
  /** Where the mark of a shine goes, and for how long it has shone. */
  get shine(): { x: number; y: number; z: number; since: number } | undefined {
    if (this.hand.stage !== 'shines') return undefined;
    const { x, z, since } = this.hand;
    return { x, y: this.levelAt(x, z) + 1.1, z, since: this.seconds - since };
  }
  /** A bird on its way down leaves a ribbon in the air. */
  private trailOf(id: string, figure: BirdFigure): void {
    if (figure.isDiving) this.options.ribbons.trail(`dive ${id}`, figure.root.position, DIVE);
  }

  /** Minutes until it feels like one more dive, as of now. */
  get minutes(): number | undefined {
    const { next } = this.bird ?? {};
    return next == null ? undefined : (next / 1000 - (this.seconds - this.heardAt)) / 60;
  }
  /** Whether it has had enough, for its button. */
  get isTired(): boolean {
    return this.bird?.left === 0;
  }

  private callOff(): void {
    if (this.hand.stage === 'idle') return;
    this.hand = { stage: 'idle' };
    this.mark.hide();
    const own = this.options.ownId();
    if (own) this.figures.get(own)?.goHome(this.seconds);
  }

  private levelAt(x: number, z: number): number {
    return this.options.poolAt(x, z) ?? 0;
  }

  /** Whether it can be let go over a spot, as far as a page can tell. */
  private isGood(x: number, z: number): boolean {
    const walk = this.options.walk();
    if (!walk?.waterAt(x, z) || walk.inLava(x, z)) return false;
    return !insideAt(INSIDE_ROOMS, x, z);
  }

  /** The fish that somebody facing this way most likely means: the one before them, or else the nearest to that. */
  private choose(x: number, z: number, facing: number): SeenFish | undefined {
    const { most } = BIRD.reach;
    const off = (fish: SeenFish): number => {
      const way = Math.atan2(fish.x - x, fish.z - z) - facing;
      return Math.abs(Math.atan2(Math.sin(way), Math.cos(way)));
    };
    return this.options.passers
      .near(x, z, most, BIRD.fall)
      .filter((fish) => fish.kind !== 'great' && fish.away > BIRD.reach.least - 1)
      .sort((a, b) => off(a) - off(b) + (a.away - b.away) * FARTHER)[0];
  }

  /** What the hand does in a frame. Gives the way the player faces by then. */
  private work(frame: BirdFrame): number {
    const { options } = this;
    const { seconds, delta, player, held, pressed, steer, isFree } = frame;
    let { facing } = frame;
    const begins = held && !this.wasHeld;
    this.wasHeld = held;
    const { hand } = this;
    if (hand.stage === 'idle') {
      if (!begins || !this.bird?.out || !isFree) return facing;
      const reason = insideAt(INSIDE_ROOMS, player.x, player.z)
        ? 'indoors'
        : frame.isStorm
          ? 'storm'
          : this.isTired && (this.minutes ?? 1) > 0
            ? 'tired'
            : undefined;
      if (reason) {
        options.begins();
        options.say(BIRD_PROBLEMS[reason](nameOfBird(this.bird)));
        return facing;
      }
      this.hand = { stage: 'aims', since: seconds, good: false, looked: Number.NEGATIVE_INFINITY };
      this.target = this.choose(player.x, player.z, facing);
      const own = options.ownId();
      if (own) this.figureOf(own).leave();
      options.begins();
      options.play('birdFlies');
      if (this.taught < TAUGHT) options.say('Let go when the ring over a fish turns green.', NOTE);
      return facing;
    }
    if (hand.stage !== 'aims') {
      if (pressed && (hand.stage === 'under' || hand.stage === 'shines')) {
        options.ask({ type: 'call' });
        this.hand = { ...hand, stage: 'called', since: seconds };
      } else if (hand.stage === 'drops' && seconds - hand.since >= BIRD.fall) {
        options.splash(hand.x, hand.z, 16, 1.3);
        options.ripple(hand.x, hand.z);
        options.play('birdDives');
        this.hand = { ...hand, stage: 'under', since: seconds };
        if (this.taught < TAUGHT)
          options.say('Wait until the water shines. Then press once.', NOTE);
      } else if (seconds - hand.since > ANSWER) this.callOff();
      return facing;
    }

    // The player turns with the fish they mean, or by their own hand.
    let wanted: number | undefined;
    if (steer) {
      wanted = Math.atan2(steer.x, steer.z);
      this.target = undefined;
    } else {
      this.target ??= this.choose(player.x, player.z, facing);
      const { target } = this;
      const fish =
        target &&
        options.passers
          .near(player.x, player.z, BIRD.reach.most + 3, BIRD.fall)
          .find(({ id, fish: one }) => id === target.id && one === target.fish);
      if (fish) wanted = Math.atan2(fish.x - player.x, fish.z - player.z);
      else this.target = undefined;
    }
    if (wanted !== undefined) {
      const turn = Math.atan2(Math.sin(wanted - facing), Math.cos(wanted - facing));
      facing += turn * Math.min(1, delta * TURN_RATE);
    }
    const out = birdOut(BIRD, seconds - hand.since);
    const x = player.x + Math.sin(facing) * out;
    const z = player.z + Math.cos(facing) * out;
    if (seconds - hand.looked >= LOOKS_EVERY) {
      hand.looked = seconds;
      hand.good = this.isGood(x, z);
      const under = options.passers.near(x, z, BIRD.strike * SURE, BIRD.fall);
      const takes = under.some(({ kind }) => kind !== 'great');
      if (takes) hand.says = 'takes';
      else if (under.length > 0) hand.says = 'flees';
      else delete hand.says;
    }
    const level = options.poolAt(x, z) ?? options.waveAt(x, z);
    const own = options.ownId();
    const figure = own === undefined ? undefined : this.figureOf(own);
    if (held) {
      this.mark.show(x, level + 0.1, z, hand.good, hand.says);
      figure?.hover(x, level, z);
      return facing;
    }
    this.mark.hide();
    if (!hand.good) {
      options.say(BIRD_PROBLEMS.water(nameOfBird(this.bird)));
      this.callOff();
      return facing;
    }
    options.ask({ type: 'dive', x, z });
    figure?.drop(x, this.levelAt(x, z), z, seconds);
    this.hand = { stage: 'drops', since: seconds, x, z };
    return facing;
  }

  // ---------------------------------------------------------------- the picture

  /** Draws them all, and gives the way the player faces: they turn with what they aim at. */
  update(frame: BirdFrame): number {
    const { options } = this;
    const { seconds, camera, perMetre, isStorm, others, perch, player } = frame;
    this.seconds = seconds;
    this.perMetre = perMetre;
    this.axes.forEach((axis, i) => {
      axis.setFromMatrixColumn(camera.matrixWorld, i);
    });
    // Something else has their hands now, such as a panel.
    if (this.hand.stage === 'aims' && !frame.isFree) this.callOff();
    const facing = this.work(frame);

    const own = options.ownId();
    const seen = new Set<string>();
    if (own !== undefined && this.bird?.out) {
      seen.add(own);
      const figure = this.figureOf(own);
      figure.wear(this.bird.look);
      figure.root.visible = true;
      figure.update(seconds, perch, isStorm || this.isTired, this.snap);
      this.trailOf(own, figure);
    }
    for (const { id, plumage, perch: its, visible } of others) {
      if (!plumage) continue;
      seen.add(id);
      const figure = this.figureOf(id);
      figure.wear(plumage);
      figure.root.visible = visible;
      figure.update(seconds, its, isStorm, this.snap);
      if (visible) this.trailOf(id, figure);
    }
    for (const [id, figure] of this.figures) {
      if (seen.has(id)) continue;
      figure.root.removeFromParent();
      this.figures.delete(id);
      this.down.delete(id);
    }
    this.sitOut(seconds, player, isStorm);
    this.stir(seconds);

    if (this.landing && seconds >= this.landing.at) {
      const { fish } = this.landing;
      this.landing = undefined;
      options.brought(fish);
    }
    if (seconds >= this.tellAt && frame.isFree && this.hand.stage === 'idle') {
      this.tellAt =
        this.taught === 0 && this.bird ? seconds + TELLS_EVERY : Number.POSITIVE_INFINITY;
      if (this.taught === 0 && this.bird?.out && this.choose(player.x, player.z, facing)) {
        options.say(
          options.isTouch()
            ? 'Hold the button with the bird: it flies out over the water.'
            : `Hold ${keyName('KeyB')}: the bird flies out over the water.`,
          NOTE * 1.5,
        );
      }
    }
    if (seconds >= this.tiredAt) {
      this.tiredAt = Number.POSITIVE_INFINITY;
      if (this.isTired) options.say(BIRD_PROBLEMS.tired(nameOfBird(this.bird)), NOTE);
    }
    return facing;
  }

  /** The lookout of Long Legs on its perch, for whoever has no bird: it is the same one. */
  private sitOut(seconds: number, player: { x: number; z: number }, isStorm: boolean): void {
    const { perch } = BIRD.tale;
    const away = Math.hypot(player.x - perch.x, player.z - perch.z);
    const { lookout } = this;
    lookout.root.visible = this.bird === null && away < SEEN;
    if (!lookout.root.visible) return;
    const turns = away < NOTICES && !isStorm;
    const toThem = Math.atan2(player.x - perch.x, player.z - perch.z);
    const facing = turns ? (Math.round((toThem * 4) / Math.PI) * Math.PI) / 4 : perch.turn;
    lookout.update(seconds, { ...perch, facing }, isStorm, this.snap);
  }

  /** Bubbles over those that are down, and the shine of what the player's own has. */
  private stir(seconds: number): void {
    const { options, hand } = this;
    if (seconds >= this.nextBubble) {
      this.nextBubble = seconds + BUBBLES;
      for (const [id, { x, z }] of this.down) {
        if (this.figures.get(id)?.isUnder) options.ripple(x, z);
      }
      if (hand.stage === 'under' || hand.stage === 'shines') options.ripple(hand.x, hand.z);
    }
    if (hand.stage !== 'shines' || seconds < this.nextGleam) return;
    this.nextGleam = seconds + GLEAMS;
    const turn = seconds * 21;
    const out = 0.15 + ((seconds * 13) % 1) * 0.6;
    options.sparks.add({
      x: hand.x + Math.sin(turn) * out,
      y: this.levelAt(hand.x, hand.z) + 0.3,
      z: hand.z + Math.cos(turn) * out,
      vy: 0.9,
      life: 0.42,
      ramp: this.gold,
      shapes: ['star', 'star', 'plus', 'dot'],
    });
  }

  /** Puts a spot on whole pixels of the picture, as the camera stands in this frame. */
  readonly snap = (spot: THREE.Vector3): void => {
    const [right, up, toward] = this.axes;
    const on = (value: number): number =>
      (Math.round(value * this.perMetre - 0.5) + 0.5) / this.perMetre;
    const [across, upward, depth] = [on(spot.dot(right)), on(spot.dot(up)), spot.dot(toward)];
    spot
      .copy(right)
      .multiplyScalar(across)
      .addScaledVector(up, upward)
      .addScaledVector(toward, depth);
  };
}
