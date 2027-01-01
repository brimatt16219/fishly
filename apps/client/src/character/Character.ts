import {
  type GearAura,
  RODS,
  type Season,
  SOCIAL,
  type TimeOfDay,
  type Weather,
} from '@fishly/content';
import type { SeatSpot } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { auraOfLook } from '../effects/auras/wearing';
import { gild } from '../models/gilt';
import { paintTint } from '../models/tinted';
import { ToonMaterial } from '../render/toon';
import { type Ailment, ail } from './ailing';
import {
  CAST_RELEASE,
  CAST_SECONDS,
  castPose,
  fishingPose,
  idlePose,
  STRIDE_METRES,
  WIND_UP_ENDS,
  walkPose,
} from './animations';
import { buildOf, dress, type Limb, SUIT_PIECE, type WornLibrary } from './dress';
import { emotePose, GROUND_HIPS, hasEmote, STONE, sitDown } from './emotes';
import { armsHold } from './holding';
import type { CharacterLook } from './look';
import { HANG, LEAP, REST_AT } from './moreEmotes';
import { NET_SECONDS, swingOver } from './net';
import { blendPose, copyPose, type Pose, restPose } from './pose';

const THIGH = 0.34;
const SHIN = 0.32;
const TORSO = 0.6;
/** Where a bird sits, from the hips: clear of the head and of the arm. */
const ON_SHOULDER = { x: 0.37, y: TORSO - 0.05, z: -0.03 } as const;
const UPPER_ARM = 0.3;
const FOREARM = 0.3;
/** From the hand to the flame of the lamplighter's pole, and how far it leans, in radians. */
const POLE_TIP = 1.75;
const POLE_LEANS = 0.12;
/** How far it leans out to the side. */
const POLE_OUT = 0.2;
/** From the hand to the tip, as every rod is built in `tools/models/rods.py`. */
const ROD_LENGTH = 1.9;
/** Seconds to ease from one action's pose into the next. */
const CHANGE_SECONDS = 0.18;

export type CharacterAction = 'free' | 'casting' | 'fishing' | 'reeling';

/** Where a character's worn and body parts come from: the Blender-built models. */
export interface PartLibrary extends WornLibrary {
  /** A new copy of a model, in the materials the world uses. */
  spawn(name: string, variant?: number): THREE.Group;
}

/** How high the neck is over the ground, standing. */
const STANDING_NECK = THIGH + SHIN + TORSO;
/** From the neck to the bar in both hands, with the arms straight up. */
const ARMS_UP = 0.5;
/** What is over a head is this far over the top of it, or of a low one, and this tall over its middle. */
const OVER_GAP = 0.36;
const LOWEST_OVER = 0.55;
const OVER_HALF = 0.32;
/** How much further out the front of a costume is than that of clothes: a lamp hangs before it. */
const COSTUME_DEEP = 0.2;
/** Where the lamps at a belt shine from, over its waist: a little before them, not to light their own side alone. */
const LAMP_AT = new THREE.Vector3(0.2, -0.1, 0.45);

/** Every surface of a character: its colours are painted into its shapes. */
const painted = new ToonMaterial({ vertexColors: true });
/** And of one who has turned to stone. */
const stone = new ToonMaterial({ color: 0x8f959c });

function joint(parent: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();
  parent.add(group);
  return group;
}

function smooth(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/**
 * A person built from shapes hung on joints, about 1.8 metres tall and facing
 * along +Z. The joints never change; a look only swaps the shapes, so every
 * outfit and body shape shares one set of animations.
 */
/** What a rod may go by that is another in some hours, seasons or weathers. */
export interface RodSky {
  time: TimeOfDay;
  season: Season;
  weather: Weather;
}
/** The four versions of a rod with the seasons on it, in the order of its models. */
const ROD_SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];

export class Character {
  readonly root = new THREE.Group();
  action: CharacterAction = 'free';
  /** Called at the moment in a cast when the line leaves the rod. */
  onRelease: (() => void) | undefined;

  /** Moves the whole body from where the feet stood to a seat. */
  private readonly place = joint(this.root);
  private readonly hips = joint(this.place);
  private readonly torso = joint(this.hips);
  private readonly head = joint(this.torso);
  private readonly shoulderL = joint(this.torso);
  private readonly elbowL = joint(this.shoulderL);
  private readonly shoulderR = joint(this.torso);
  private readonly elbowR = joint(this.shoulderR);
  private readonly hipL = joint(this.hips);
  private readonly kneeL = joint(this.hipL);
  private readonly hipR = joint(this.hips);
  private readonly kneeR = joint(this.hipR);
  private readonly rod = new THREE.Group();
  /** What is in the hand in place of the rod while a net is swung, and how long ago that began. */
  private readonly net = new THREE.Group();
  private readonly pole = new THREE.Group();
  private sinceSwing = Number.POSITIVE_INFINITY;
  private rodId = '';
  private rodVersion = 0;
  /** The flower on it, and the time of day: a rod may have another form by night. */
  private rodHead = '';
  private sky: RodSky = { time: 'day', season: 'spring', weather: 'clear' };
  private isGilt = false;
  /** The rod's surfaces, whose corners move as it bends, and where each corner is unbent. */
  private readonly rodSurfaces: { geometry: THREE.BufferGeometry; rest: Float32Array }[] = [];
  /** The joints each limb's shape hangs from. */
  private readonly limbs: Record<Limb, readonly THREE.Object3D[]> = {
    torso: [this.torso],
    hips: [this.hips],
    head: [this.head],
    upper: [this.shoulderL, this.shoulderR],
    lower: [this.elbowL, this.elbowR],
    thigh: [this.hipL, this.hipR],
    shin: [this.kneeL, this.kneeR],
  };
  /** What is drawn for the current look, and its shapes, which are thrown away with it. */
  private readonly worn: THREE.Object3D[] = [];
  private look: CharacterLook | undefined;
  private crest = '';
  /** Gear against cold, storm or depth that is on over the clothes, and what is to be, once its models are here. */
  private suit = '';
  private suitWanted = '';
  /** What is worn over one's own clothes, or behind an ear: gear, by its id. */
  get wornSuit(): string {
    return this.suitWanted;
  }
  /** What has hold of them, if anything has. */
  ailment: Ailment | undefined;
  private readonly shapes: THREE.BufferGeometry[] = [];
  /** What hangs in the air over their head, and how high over their neck it does. */
  private over: { thing: THREE.Object3D; at: number } | undefined;
  /** The lamp at their belt, whose glass shines by itself. */
  private lamp: THREE.Object3D | undefined;

  private readonly target = restPose();
  private readonly shown = restPose();
  private readonly changeFrom = restPose();
  private sinceChange = CHANGE_SECONDS;
  private sinceAction = 0;
  private walkPhase = 0;
  private walkAmount = 0;
  private released = false;
  /** True while a charging cast keeps the rod drawn back. */
  private holdingBack = false;
  private rodBend = 0;
  /** What they do of the emote tray: an emote, or sitting, on a seat or where they stand. */
  private doing: { id: string; seat?: SeatSpot | undefined; seconds: number } | undefined;
  private sinceDoing = 0;
  /** An emote that needs both hands has put the rod away. */
  private hidesRod = false;
  /** What an emote puts in their hand. */
  private readonly tool = new THREE.Group();
  /** What they hang from, over their hands, and how hard it turns. */
  private readonly wing = new THREE.Group();
  bank = 0;
  /** The way they hold up a fish (`SOCIAL.fishPoses`), if they do. */
  private holding: string | undefined;
  private readonly placeFrom = new THREE.Vector3();
  private readonly placeTo = new THREE.Vector3();

  constructor(
    look: CharacterLook,
    private readonly library: PartLibrary,
  ) {
    this.head.position.y = TORSO;
    this.elbowL.position.y = -UPPER_ARM;
    this.elbowR.position.y = -UPPER_ARM;
    this.kneeL.position.y = -THIGH;
    this.kneeR.position.y = -THIGH;

    this.setRod('');
    this.rod.position.y = -FOREARM;
    this.net.position.y = -FOREARM;
    this.net.visible = false;
    this.elbowR.add(this.rod, this.net, this.pole, this.tool);
    this.pole.position.y = -FOREARM;
    // Longer than it is built, and out to the side, so that it is seen beside a hat.
    this.pole.scale.set(1.3, 1.24, 1.3);
    this.pole.rotation.z = POLE_OUT;
    this.pole.visible = false;

    this.wing.position.y = STANDING_NECK + ARMS_UP;
    this.place.add(this.wing);
    // Out to the side first, then ahead: crossed legs need both.
    for (const hip of [this.hipL, this.hipR]) hip.rotation.order = 'XZY';

    this.setLook(look);
    copyPose(idlePose(0), this.shown);
    this.applyPose(this.shown);
  }

  /** Swaps the body and clothes. The joints and the current pose stay. */
  setLook(look: CharacterLook, crest = this.crest): void {
    this.look = look;
    this.crest = crest;
    this.undress();
    let top = 0;
    const { width, arm, leg } = buildOf(look);
    const shoulderX = width / 2 + arm / 2;
    this.shoulderL.position.set(shoulderX, TORSO - 0.06, 0);
    this.shoulderR.position.set(-shoulderX, TORSO - 0.06, 0);
    const hipX = leg / 2 + 0.03;
    this.hipL.position.set(hipX, 0, 0);
    this.hipR.position.set(-hipX, 0, 0);

    for (const [limb, shape] of dress(look, this.library, undefined, crest, this.suit)) {
      this.shapes.push(shape);
      for (const joint of this.limbs[limb]) {
        const mesh = new THREE.Mesh(shape, this.doing?.id === STONE ? stone : painted);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        joint.add(mesh);
        this.worn.push(mesh);
      }
      if (limb === 'head') shape.computeBoundingBox();
      if (limb === 'head') top = shape.boundingBox?.max.y ?? top;
    }
    // Gear against the weather covers the belt, and a hood is no place to think of pies.
    if (this.suit) return;
    this.lamp = this.hang(`lamp-${look.lamp}`, look.lampColor, this.torso);
    if (this.lamp && look.costume !== 'none') this.lamp.position.z = COSTUME_DEEP;
    const thing = this.hang(`over-${look.over}`, look.overColor, this.place);
    if (thing) this.over = { thing, at: Math.max(top, LOWEST_OVER) + OVER_GAP };
  }

  /** Hangs a model from a joint in the player's colour, with surfaces of its own, as some of it shines. */
  private hang(model: string, tint: number, from: THREE.Object3D): THREE.Object3D | undefined {
    if (!this.library.has(model)) return undefined;
    const thing = this.library.spawn(model);
    this.shapes.push(...paintTint(thing, { tint }));
    from.add(thing);
    this.worn.push(thing);
    return thing;
  }

  /** How high the top of what is over their head is over where their feet would be. */
  get overTop(): number {
    return this.over ? STANDING_NECK + this.over.at + OVER_HALF : 0;
  }

  /** Where the lamp at their belt shines from in the world, if they wear one. */
  lampAt(out: THREE.Vector3): THREE.Vector3 | undefined {
    if (!this.lamp) return undefined;
    this.lamp.updateWorldMatrix(true, false);
    return out.copy(LAMP_AT).applyMatrix4(this.lamp.matrixWorld);
  }

  /** Puts gear on over the clothes, by its id, or with an empty word takes it off. */
  setSuit(id: string): void {
    this.suitWanted = id;
    if (id === this.suit) return;
    if (id && this.library.ready?.(SUIT_PIECE) === false) return;
    this.suit = id;
    if (this.look) this.setLook(this.look);
  }

  /** Their guild's crest, or empty: what a guild gave them wears its colours. */
  setCrest(crest: string): void {
    if (crest !== this.crest && this.look) this.setLook(this.look, crest);
  }

  private undress(): void {
    for (const part of this.worn) part.removeFromParent();
    for (const shape of this.shapes) shape.dispose();
    this.worn.length = 0;
    this.shapes.length = 0;
    this.over = undefined;
    this.lamp = undefined;
  }

  /** Begins an emote by its id, or sits down with 'sit': on a seat if one is given. Nothing ends either. */
  act(id: string | undefined, seat?: SeatSpot): void {
    if (id !== undefined && id !== 'sit' && !hasEmote(id)) return;
    if (id === undefined && !this.doing) return;
    this.ease();
    const emote = SOCIAL.emotes.find((one) => one.id === id);
    this.doing = id === undefined ? undefined : { id, seat, seconds: emote?.seconds ?? 0 };
    this.sinceDoing = 0;
    this.hidesRod = id === STONE || id === HANG || id === LEAP || (emote?.handsFree ?? false);
    this.take(emote?.holds);
    this.rod.visible = !this.hidesRod && !this.pole.visible;
    this.harden(id === STONE);
  }

  /** All of them turns grey, or has its colours again. What shines at their belt goes on shining. */
  private harden(isStone: boolean): void {
    for (const thing of this.worn) {
      if (!(thing instanceof THREE.Mesh)) continue;
      if (thing.material === painted || thing.material === stone) {
        thing.material = isStone ? stone : painted;
      }
    }
  }

  /** Puts one of the crews' tools in their hands, or away. */
  private take(tool: string | undefined): void {
    this.tool.clear();
    this.tool.visible = tool !== undefined;
    if (tool === undefined) return;
    this.tool.add(this.library.spawn(`prop-${tool}`));
    // A map is held by both ends, before the middle of them.
    this.tool.position.set(tool === 'map' ? 0.3 : 0, -FOREARM, tool === 'map' ? 0.06 : 0);
  }

  get isSitting(): boolean {
    return this.doing?.id === 'sit';
  }

  /** Sitting, or lying down: what is over their head comes down with it. */
  get isLow(): boolean {
    return this.isSitting || (this.doing !== undefined && this.doing.id in REST_AT);
  }

  /** Hangs by both hands, from a glider once there is one to be seen. */
  hangOn(wing?: THREE.Object3D, isLeap = false): void {
    if (wing) this.wing.add(wing);
    const pose = isLeap ? LEAP : HANG;
    if (this.doing?.id !== pose) this.act(pose);
  }

  /** Lets go of it, and stands. */
  letGo(): void {
    this.wing.clear();
    this.bank = 0;
    if (this.doing?.id === HANG || this.doing?.id === LEAP) this.act(undefined);
  }

  /** The arms go to a fish that is held up in one of the ways there are, or come down. */
  holdUp(pose: string | undefined): void {
    if (pose === this.holding) return;
    this.ease();
    this.holding = pose;
    this.rod.visible = !pose && !this.hidesRod && !this.pole.visible;
  }

  /** Where the body is in the world, at its feet's height: on a seat, that is not where they stood. */
  bodyAt(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld();
    out.copy(this.place.position).setY(0);
    return this.root.localToWorld(out);
  }

  /** Whether the rod is in their hand, and not put away for a net, a pole or an emote. */
  get hasRod(): boolean {
    return this.rod.visible;
  }

  /** What goes about their clothes, if they wear any that have it. Gear against the cold covers it. */
  get aura(): GearAura | undefined {
    return this.look && !this.suit ? auraOfLook(this.look) : undefined;
  }

  /** Where something sits that has settled on their left shoulder, or on the other. */
  shoulderAt(out: THREE.Vector3, side: 1 | -1 = 1): THREE.Vector3 {
    this.root.updateMatrixWorld();
    return this.torso.localToWorld(out.set(ON_SHOULDER.x * side, ON_SHOULDER.y, ON_SHOULDER.z));
  }

  /**
   * Begins a cast, if the character is free to. With `hold` the rod is drawn
   * back and kept there until `throwCast`, for a cast that is charged.
   */
  startCast(hold = false): boolean {
    if (this.action !== 'free') return false;
    // The arms are needed. Sitting goes on.
    if (this.doing && !this.isSitting) this.act(undefined);
    this.changeAction('casting');
    this.released = false;
    this.holdingBack = hold;
    return true;
  }

  /** Lets a held cast go. */
  throwCast(): void {
    this.holdingBack = false;
  }

  /** Lowers the rod again without throwing. Only a cast still held back can be called off. */
  cancelCast(): void {
    if (this.action === 'casting' && this.holdingBack) {
      this.holdingBack = false;
      this.changeAction('free');
    }
  }

  startReel(): void {
    if (this.action === 'fishing' || this.action === 'casting') this.changeAction('reeling');
  }

  /** Returns to walking around, once the line is back. */
  finishFishing(): void {
    if (this.action !== 'free') this.changeAction('free');
  }

  /** How far the rod tip is pulled down, in metres. A fish on the line bends it. */
  setRodBend(metres: number): void {
    if (metres === this.rodBend) return;
    this.rodBend = metres;
    this.bendRod();
  }

  /** What the sky is like. A rod with a form for the night, a season or a weather changes in the hand. */
  setSky(sky: RodSky): void {
    const { time, season, weather } = this.sky;
    if (sky.time === time && sky.season === season && sky.weather === weather) return;
    this.sky = { ...sky };
    this.setRod(this.rodId, this.isGilt, this.rodHead);
  }

  /** Puts a rod in the hand, by its id, in gold leaf or as it is. An id this page does not know gives the first. */
  /** `head`: the flower on the rod that takes one, by id. */
  setRod(id: string, isGilt = false, head = ''): void {
    const known = RODS.find((rod) => rod.id === id) ?? RODS[0];
    if (!known) throw new Error('The game data has no rods');
    this.rodHead = head;
    const { heads, forms, seasons, wakes } = known.gives ?? {};
    // The model's first version is all buds, and one for each flower follows. Or one for each form.
    const version = seasons
      ? ROD_SEASONS.indexOf(this.sky.season)
      : wakes
        ? Number(wakes.weather === this.sky.weather)
        : forms
          ? Math.max(
              0,
              forms.findIndex(({ times }) => times.includes(this.sky.time)),
            )
          : 1 + (heads?.findIndex(({ flower }) => flower === head) ?? -1);
    if (known.id === this.rodId && isGilt === this.isGilt && version === this.rodVersion) return;
    this.rodVersion = version;
    this.rodId = known.id;
    this.isGilt = isGilt;
    this.rod.clear();
    for (const { geometry } of this.rodSurfaces) geometry.dispose();
    this.rodSurfaces.length = 0;
    const model = this.library.spawn(known.id, version);
    if (isGilt) gild(model);
    model.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      // Too thin for a shadow worth its cost.
      child.castShadow = false;
      // Bent, it can reach past the box around the straight rod.
      child.frustumCulled = false;
      // Only the corners' places are this rod's own; the rest is shared with the model.
      const shared: THREE.BufferGeometry = child.geometry;
      const at = shared.getAttribute('position');
      const rest = new Float32Array(at.count * 3);
      for (let i = 0; i < at.count; i++) {
        rest.set([at.getX(i), at.getY(i), at.getZ(i)], i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setIndex(shared.index);
      for (const [name, attribute] of Object.entries(shared.attributes)) {
        if (name !== 'position') geometry.setAttribute(name, attribute);
      }
      geometry.setAttribute('position', new THREE.BufferAttribute(rest.slice(), 3));
      child.geometry = geometry;
      this.rodSurfaces.push({ geometry, rest });
    });
    this.rod.add(model);
    this.bendRod();
  }

  /** Lowers everything in front of the hand, more the nearer it is to the tip. */
  private bendRod(): void {
    for (const { geometry, rest } of this.rodSurfaces) {
      const positions = geometry.getAttribute('position');
      for (let i = 0; i < positions.count; i++) {
        const along = Math.max(0, rest[i * 3 + 2] ?? 0) / ROD_LENGTH;
        positions.setY(i, (rest[i * 3 + 1] ?? 0) - this.rodBend * along * along);
      }
      positions.needsUpdate = true;
    }
  }

  /** Swings a net round from right to left, in place of the rod. Walking goes on under it. */
  swingNet(): void {
    if (this.net.children.length === 0) this.net.add(this.library.spawn('hand-net'));
    this.sinceSwing = 0;
  }

  /** Carries the lamplighter's pole in place of the rod, or puts it down. */
  setPole(on: boolean): void {
    if (on === this.pole.visible) return;
    if (on && this.pole.children.length === 0) this.pole.add(this.library.spawn('lighting-pole'));
    this.pole.visible = on;
    this.rod.visible = !on && !this.hidesRod;
  }

  /** Where the flame at the end of that pole is in the world. */
  poleTip(out: THREE.Vector3): THREE.Vector3 {
    this.pole.updateWorldMatrix(true, false);
    return out.set(0, POLE_TIP, 0).applyMatrix4(this.pole.matrixWorld);
  }

  /** Puts the rod away for good, as in a small picture of what somebody wears. */
  emptyHands(): void {
    this.hidesRod = true;
    this.rod.visible = false;
  }

  /** Where the tip of the rod is in the world. */
  rodTip(out: THREE.Vector3): THREE.Vector3 {
    return this.rodPoint(1, out);
  }

  /** Where a spot on the rod is in the world: `along` is 0 at the hand and 1 at the tip. */
  rodPoint(along: number, out: THREE.Vector3): THREE.Vector3 {
    this.rod.updateWorldMatrix(true, false);
    return out
      .set(0, -this.rodBend * along * along, ROD_LENGTH * along)
      .applyMatrix4(this.rod.matrixWorld);
  }

  /** Frees what is this character's alone. The models themselves are shared. */
  dispose(): void {
    this.undress();
    for (const { geometry } of this.rodSurfaces) geometry.dispose();
  }

  /**
   * Advances the animation. `movedMetres` is how far the character walked this
   * frame, which keeps the feet in time with the ground.
   */
  update(deltaSeconds: number, seconds: number, movedMetres: number): void {
    this.sinceAction += deltaSeconds;
    this.sinceChange += deltaSeconds;
    this.sinceDoing += deltaSeconds;
    if (this.doing && this.doing.seconds > 0 && this.sinceDoing >= this.doing.seconds) {
      this.act(undefined);
    }
    this.walkPhase += movedMetres / STRIDE_METRES;
    const walking = movedMetres > 1e-6 ? 1 : 0;
    this.walkAmount += (walking - this.walkAmount) * Math.min(1, deltaSeconds * 12);

    if (this.action === 'free') {
      blendPose(idlePose(seconds), walkPose(this.walkPhase), this.walkAmount, this.target);
    } else if (this.action === 'casting') {
      // A held cast stops with the rod drawn back.
      if (this.holdingBack) {
        this.sinceAction = Math.min(this.sinceAction, WIND_UP_ENDS * CAST_SECONDS);
      }
      const progress = Math.min(1, this.sinceAction / CAST_SECONDS);
      copyPose(castPose(progress), this.target);
      if (!this.released && progress >= CAST_RELEASE) {
        this.released = true;
        this.onRelease?.();
      }
      if (progress >= 1) {
        // The cast ends in exactly the waiting pose, so no easing is needed.
        this.action = 'fishing';
        this.sinceAction = 0;
      }
    } else {
      copyPose(fishingPose(this.sinceAction, this.action === 'reeling'), this.target);
    }

    this.placeTo.set(0, 0, 0);
    const { doing } = this;
    if (doing?.id === 'sit') {
      copyPose(
        sitDown(this.target, seconds, doing.seat !== undefined, this.action === 'free'),
        this.target,
      );
      if (doing.seat) this.root.worldToLocal(this.placeTo.copy(doing.seat));
      else this.placeTo.y = GROUND_HIPS;
      this.placeTo.y -= THIGH + SHIN;
    } else if (doing && this.action === 'free') {
      copyPose(emotePose(doing.id, this.sinceDoing, this.bank), this.target);
      this.placeTo.y = REST_AT[doing.id] ?? 0;
    }
    if (this.holding && this.action === 'free') armsHold(this.holding, this.target, seconds);

    const eased = smooth(this.sinceChange / CHANGE_SECONDS);
    this.place.position.lerpVectors(this.placeFrom, this.placeTo, eased);
    const pose = eased < 1 ? blendPose(this.changeFrom, this.target, eased) : this.target;

    copyPose(pose, this.shown);
    this.sinceSwing += deltaSeconds;
    const isSwinging = this.sinceSwing < NET_SECONDS;
    if (isSwinging) swingOver(this.shown, this.sinceSwing / NET_SECONDS);
    this.net.visible = isSwinging;
    if (this.net.children.length > 0) {
      this.rod.visible = !isSwinging && !this.holding && !this.hidesRod && !this.pole.visible;
    }
    if (this.suitWanted !== this.suit) this.setSuit(this.suitWanted);
    if (this.ailment) {
      const isFree = this.action === 'free' && !this.doing && !isSwinging;
      ail(this.shown, this.ailment, seconds, isFree);
    }
    this.applyPose(this.shown);
    if (this.over) {
      // It keeps level whatever they do under it, turning and rising and falling a little.
      const { thing, at } = this.over;
      const crouch = this.hips.position.y - THIGH - SHIN;
      thing.position.y = STANDING_NECK + at + crouch + 0.05 * Math.sin(seconds * 1.8);
      thing.rotation.y = 0.5 * Math.sin(seconds * 0.7);
    }
  }

  /** From here the body eases from how it is into whatever comes next. */
  private ease(): void {
    copyPose(this.shown, this.changeFrom);
    this.placeFrom.copy(this.place.position);
    this.sinceChange = 0;
  }

  private changeAction(action: CharacterAction): void {
    this.ease();
    this.sinceAction = 0;
    this.action = action;
  }

  private applyPose(pose: Pose): void {
    this.hips.position.set(pose.sway, THIGH + SHIN + pose.bob, 0);
    this.hips.rotation.y = pose.turn;
    this.place.rotation.set(pose.tip, 0, pose.roll);
    this.torso.rotation.set(pose.lean, pose.twist, 0);
    this.head.rotation.set(pose.headPitch, pose.headYaw, 0);
    this.shoulderL.rotation.set(-pose.armLSwing, 0, pose.armLOut);
    this.elbowL.rotation.x = -pose.armLElbow;
    this.shoulderR.rotation.set(-pose.armRSwing, 0, -pose.armROut);
    this.elbowR.rotation.x = -pose.armRElbow;
    this.hipL.rotation.set(-pose.legLSwing, -pose.legsIn, pose.legsOut);
    this.kneeL.rotation.x = pose.legLKnee;
    this.hipR.rotation.set(-pose.legRSwing, pose.legsIn, -pose.legsOut);
    this.kneeR.rotation.x = pose.legRKnee;
    this.rod.rotation.x = -pose.rodTilt;
    this.net.rotation.x = -pose.rodTilt;
    // Upright in the hand too, but for what the emote tips it by.
    this.tool.rotation.x = pose.armRSwing + pose.armRElbow - pose.rodTilt;
    // Upright, however the arm is, and a little forward.
    this.pole.rotation.x = pose.armRSwing + pose.armRElbow + POLE_LEANS;
  }
}
