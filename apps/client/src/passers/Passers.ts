import { OUTLINE_IDS, type OutlineId, PASSERS } from '@fishly/content';
import {
  isBeside,
  lengthOf,
  memberAt,
  outlineRule,
  type PasserSeen,
  type PassersMessage,
  passerAt,
  type SwimsAt,
} from '@fishly/shared';
import {
  attribute,
  instancedDynamicBufferAttribute,
  mix,
  positionGeometry,
  sin,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { FishShadow } from '../fish/shoal';
import { outlineShape } from './shapes';

/** The most of each that are drawn at once: some for every water in the widest picture. */
const MOST: Readonly<Record<OutlineId, number>> = {
  fry: 150,
  fish: 60,
  ribbon: 12,
  round: 12,
  great: 4,
  skim: 14,
};
/** Seconds one takes to come up into sight, to go under, and to be gone in fright. */
const COMES = 1.6;
const GOES = 1.4;
const FLEES = 0.55;
const TAKEN = 0.3;
/** How fast one flees, in metres a second. */
const FLEES_AT = 5;
/** It fades in and out in so many steps, and swims at so many pictures a second, as pixel art does. */
const FADES = 4;
const PICTURES = 9;
/** It points one of so many ways, and keeps to one until it is well past the middle of the next. */
const WAYS = 32;
const KEEPS_WAY = 0.62;
/** How far it lies towards the camera, in metres, so that no wave covers it. On the screen that moves nothing. */
const OVER = { sea: 0.4, pool: 0.12 };
/** One that has turned to a bobber goes this many times as fast, and stays so near it. */
const TURNS_AT = 2.2;
const NOSES = 0.3;
/** Schools part round whoever is in the water, and round a bobber. */
const PARTS = { player: 1.7, bobber: 0.9 };
/** Now and then a side flashes: how often a fish may, the chance that it does, and for how long, in seconds. */
const FLASH = { every: 2.4, chance: 0.11, lasts: 0.22 };
/** A small one flicks the surface, and a great one's back leaves a ring, about once in so many seconds. */
const RINGS = { fry: 14, great: 6, skim: 1.7 };

/** The colours by what they swim in. By night the moon is on their backs. */
const TONES = {
  day: { color: 0x071c2e, thick: 0.6 },
  night: { color: 0x9ab4f0, thick: 0.34 },
  /** Hotter than what they swim in, or its crust would hide them. */
  lava: { color: 0xffe28c, thick: 0.6 },
} as const;
const FLANK = 0xeaf7f2;

interface Turned {
  x: number;
  z: number;
  /** How far of the way it has gone, from 0 to 1, and whether it is on its way back. */
  gone: number;
  back: boolean;
}

interface Swim {
  passer: PasserSeen;
  born: number;
  there: number;
  going?: { since: number; fright: boolean };
  taken: Map<number, number>;
  turned: Map<number, Turned>;
  /** The way each points as drawn, in steps. */
  ways: number[];
  rings: number;
  level: number;
  in: 'water' | 'lava' | 'lamp';
}

export interface PassersOptions {
  /** How high still water lies at a spot, or nothing for the sea. */
  poolAt: (x: number, z: number) => number | undefined;
  isLava: (x: number, z: number) => boolean;
  /** Water that is the lamp of the room it is in: what swims in it is dark at any hour. */
  isLamp: (x: number, z: number) => boolean;
  ripple: (x: number, z: number) => void;
  /** Drops thrown up where a small one breaks the surface. */
  flick: (x: number, z: number) => void;
}

export interface PassersFrame {
  camera: THREE.OrthographicCamera;
  pixelsPerMetre: number;
  /** 0 by day to 1 by night. */
  dark: number;
  delta: number;
  /** Whoever stands or wades about, and bobbers that lie on the water. */
  walkers: readonly { x: number; z: number }[];
  bobbers: readonly { x: number; z: number }[];
  /** Fish of a shoal at sea, which are drawn with the rest. */
  shoal: readonly FishShadow[];
}

/** One fish as this page sees it, for whatever aims at them. */
export interface SeenFish extends SwimsAt {
  id: number;
  fish: number;
  kind: OutlineId;
  away: number;
}

type FloatNode = THREE.Node<'float'>;
type Vec4Node = THREE.Node<'vec4'>;

/** Every fish of one outline, drawn in one go. */
class Flock {
  readonly mesh: THREE.InstancedMesh;
  count = 0;
  private readonly at: THREE.InstancedBufferAttribute;
  private readonly look: THREE.InstancedBufferAttribute;
  private readonly tone: THREE.InstancedBufferAttribute;

  constructor(
    kind: OutlineId,
    private readonly most: number,
  ) {
    const each = (): THREE.InstancedBufferAttribute => {
      const made = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4);
      made.setUsage(THREE.DynamicDrawUsage);
      return made;
    };
    this.at = each();
    this.look = each();
    this.tone = each();
    const node = (of: THREE.InstancedBufferAttribute): Vec4Node =>
      instancedDynamicBufferAttribute(of, 'vec4') as unknown as Vec4Node;
    const [at, look, tone] = [node(this.at), node(this.look), node(this.tone)];
    const moves = attribute('moves', 'vec4') as unknown as Vec4Node;
    const length: FloatNode = look.z;
    const phase: FloatNode = look.w;
    const flash: FloatNode = at.w;
    const isFlank: FloatNode = moves.w;
    // A flank that does not flash is drawn as nothing: all its corners in one spot.
    const shown = mix(1, flash, isFlank).mul(length);
    const swing = sin(phase.sub(moves.y.mul(Math.PI * 2))).mul(moves.x);
    const wing = sin(phase).mul(0.5).add(0.5).mul(moves.z).oneMinus();
    const across = positionGeometry.x.mul(wing).add(swing).mul(shown);
    const along = positionGeometry.z.mul(shown);
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    material.side = THREE.DoubleSide;
    material.fog = false;
    material.positionNode = vec3(
      at.x.add(across.mul(look.y)).add(along.mul(look.x)),
      at.y,
      at.z.sub(across.mul(look.x)).add(along.mul(look.y)),
    );
    const { r, g, b } = new THREE.Color(FLANK);
    material.colorNode = mix(tone.xyz, vec3(r, g, b), isFlank);
    material.opacityNode = mix(tone.w, tone.w.mul(1.7), isFlank);
    this.mesh = new THREE.InstancedMesh(outlineShape(kind), material, most);
    this.mesh.name = `passers ${kind}`;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  add(
    { x, y, z }: THREE.Vector3,
    { way, length, phase, flash }: { way: number; length: number; phase: number; flash: number },
    tone: THREE.Color,
    thick: number,
  ): void {
    const i = this.count;
    if (i >= this.most) return;
    this.count++;
    this.at.setXYZW(i, x, y, z, flash);
    this.look.setXYZW(i, Math.sin(way), Math.cos(way), length, phase);
    this.tone.setXYZW(i, tone.r, tone.g, tone.b, thick);
  }

  done(): void {
    this.mesh.count = this.count;
    this.mesh.visible = this.count > 0;
    if (this.count === 0) return;
    for (const one of [this.at, this.look, this.tone]) one.needsUpdate = true;
  }
}

const clock = (): number => performance.now() / 1000;

/**
 * The fish one can see, as this page draws them: dark outlines under the surface of any
 * water. The room says when one comes and goes and which has turned to a bobber; where each
 * is follows from its seed (`passers.ts` in packages/shared), so the page and the room
 * agree with nothing sent. A shape moves by whole pixels and points in whole steps, so
 * that none creeps or shimmers.
 */
export class Passers {
  readonly group = new THREE.Group();
  private readonly swims = new Map<number, Swim>();
  private readonly flocks = new Map<OutlineId, Flock>();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly toward = new THREE.Vector3();
  private readonly spot = new THREE.Vector3();
  private readonly tone = new THREE.Color();
  private perMetre = 16;

  constructor(private readonly options: PassersOptions) {
    this.group.name = 'passers';
    for (const kind of OUTLINE_IDS) {
      const flock = new Flock(kind, MOST[kind]);
      this.flocks.set(kind, flock);
      this.group.add(flock.mesh);
    }
  }

  hear({ came = [], gone = [], fish = [] }: PassersMessage): void {
    const now = clock();
    for (const passer of came) {
      const pool = this.options.poolAt(passer.x, passer.z);
      this.swims.set(passer.id, {
        passer,
        born: now - passer.age,
        // One that has been there a while is there at once, and a new one comes up from below.
        there: passer.age > COMES ? 0.75 : 0,
        taken: new Map(passer.taken.map((one) => [one, 0])),
        turned: new Map(
          passer.turned.map(({ fish: one, x, z }) => [one, { x, z, gone: 1, back: false }]),
        ),
        ways: [],
        rings: now + 2 + Math.random() * 5,
        level: pool ?? 0,
        in: this.options.isLava(passer.x, passer.z)
          ? 'lava'
          : this.options.isLamp(passer.x, passer.z)
            ? 'lamp'
            : 'water',
      });
    }
    for (const { id, fright } of gone) {
      const swim = this.swims.get(id);
      if (swim) swim.going ??= { since: now, fright: fright === true };
    }
    for (const { id, fish: one, to, taken } of fish) {
      const swim = this.swims.get(id);
      if (!swim) continue;
      if (taken) swim.taken.set(one, now);
      else if (to) swim.turned.set(one, { ...to, gone: 0, back: false });
      else {
        const turned = swim.turned.get(one);
        if (turned) turned.back = true;
      }
    }
  }

  /** The connection is gone, and with it all that was known. */
  forget(): void {
    this.swims.clear();
  }

  /** Whether a bobber that lands at a spot in so many seconds comes down beside one, by the rule the room goes by. */
  beside(x: number, z: number, flight: number): OutlineId | undefined {
    const now = clock();
    for (const { passer, born, going, taken, turned } of this.swims.values()) {
      if (going || passer.kind === 'skim') continue;
      if (taken.size + turned.size >= passer.count) continue;
      const at = passerAt(PASSERS, passer, now + flight - born);
      if (isBeside(PASSERS, passer.kind, at, x, z)) return passer.kind;
    }
    return undefined;
  }

  /** Every fish within so many metres of a spot, the nearest first, as the room's `Passers.near` has them. */
  near(x: number, z: number, within: number, ahead = 0): SeenFish[] {
    const now = clock() + ahead;
    const found: SeenFish[] = [];
    for (const { passer, born, going, taken, turned } of this.swims.values()) {
      if (going || Math.hypot(x - passer.x, z - passer.z) > within + passer.roam) continue;
      for (let fish = 0; fish < passer.count; fish++) {
        if (taken.has(fish) || turned.has(fish)) continue;
        const at = memberAt(PASSERS, passer, fish, now - born);
        const away = Math.hypot(x - at.x, z - at.z);
        if (away <= within) found.push({ id: passer.id, fish, kind: passer.kind, away, ...at });
      }
    }
    return found.sort((a, b) => a.away - b.away);
  }

  /** For tests: what swims now, and where. */
  get seen(): {
    id: number;
    kind: OutlineId;
    count: number;
    x: number;
    z: number;
    going: boolean;
  }[] {
    const now = clock();
    return [...this.swims.values()].map(({ passer, born, going, taken }) => {
      const { x, z } = passerAt(PASSERS, passer, now - born);
      const { id, kind, count } = passer;
      return { id, kind, count: count - taken.size, x, z, going: going !== undefined };
    });
  }

  update(frame: PassersFrame): void {
    const { camera, delta, shoal } = frame;
    const now = clock();
    this.perMetre = frame.pixelsPerMetre;
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.toward.setFromMatrixColumn(camera.matrixWorld, 2);
    for (const flock of this.flocks.values()) flock.count = 0;
    for (const swim of [...this.swims.values()]) {
      const { going } = swim;
      const takes = going?.fright ? FLEES : GOES;
      swim.there = going
        ? 1 - (now - going.since) / takes
        : Math.min(1, swim.there + delta / COMES);
      if (going && swim.there <= 0) {
        this.swims.delete(swim.passer.id);
        continue;
      }
      this.draw(swim, frame, now);
    }
    shoal.forEach((one, i) => {
      const phase = Math.floor(now * PICTURES) * 1.15 + i * 1.7;
      this.place(
        'fry',
        one,
        one.length,
        0,
        'water',
        { phase, flash: flashes(i, now) },
        frame.dark,
        1,
      );
    });
    for (const flock of this.flocks.values()) flock.done();
  }

  private draw(swim: Swim, frame: PassersFrame, now: number): void {
    const { passer, born, going, taken, turned, ways, level } = swim;
    const { kind, count } = passer;
    const rule = outlineRule(PASSERS, kind);
    const age = now - born;
    const fled = going?.fright ? (now - going.since) * FLEES_AT : 0;
    for (let i = 0; i < count; i++) {
      const lost = taken.get(i);
      if (lost !== undefined && now - lost > TAKEN) continue;
      let at = memberAt(PASSERS, passer, i, age);
      const line = turned.get(i);
      if (line) {
        const far = Math.max(0.5, Math.hypot(line.x - at.x, line.z - at.z));
        const step = (frame.delta * rule.speed * TURNS_AT) / far;
        line.gone = Math.max(0, Math.min(1, line.gone + (line.back ? -step : step)));
        if (line.back && line.gone === 0) turned.delete(i);
        at = turning(at, line, rule.length * lengthOf(passer, i), age);
      } else {
        at = this.parting(at, frame, rule.length);
      }
      if (fled > 0) {
        // Away from the middle of the school, or straight on if it is alone.
        const middle = passerAt(PASSERS, passer, age);
        const out = i === 0 ? at.heading : Math.atan2(at.x - middle.x, at.z - middle.z);
        at = { x: at.x + Math.sin(out) * fled, z: at.z + Math.cos(out) * fled, heading: out };
      }
      const way = keepWay(ways[i], at.heading);
      ways[i] = way;
      const beat = kind === 'great' ? 0.55 : kind === 'round' ? 0.6 : 1.15;
      const phase = Math.floor(now * PICTURES + i * 0.37) * beat + i * 1.7;
      // A skimmer's wake is there all the time, and what flashes of others is that.
      const flash = kind === 'skim' ? 1 : flashes(passer.seed + i * 31, now);
      const left = lost === undefined ? 1 : 1 - (now - lost) / TAKEN;
      const heading = (way * Math.PI * 2) / WAYS;
      const share = Math.min(swim.there, left);
      const size = rule.length * lengthOf(passer, i);
      this.place(
        kind,
        { x: at.x, z: at.z, heading },
        size,
        level,
        swim.in,
        { phase, flash },
        frame.dark,
        share,
      );
    }
    const every = kind === 'fry' || kind === 'great' || kind === 'skim' ? RINGS[kind] : 0;
    if (!every || swim.in === 'lava' || going || now < swim.rings) return;
    swim.rings = now + every * (0.6 + Math.random() * 0.8);
    const { x, z } = memberAt(PASSERS, passer, Math.floor(Math.random() * count), age);
    if (kind === 'great') this.options.ripple(x, z);
    else this.options.flick(x, z);
  }

  /** Aside from whoever is in the water, and from bobbers: a school parts, and closes behind them. */
  private parting(at: SwimsAt, { walkers, bobbers }: PassersFrame, length: number): SwimsAt {
    let { x, z } = at;
    const aside = (from: { x: number; z: number }, reach: number): void => {
      const away = Math.hypot(x - from.x, z - from.z);
      const wide = reach + length * 0.4;
      if (away >= wide) return;
      // The nearer, the farther it is put, and at the edge not at all. Right on the spot it goes on ahead.
      const isOn = away < 0.01;
      const put = (wide - away) * 0.75;
      x += (isOn ? Math.sin(at.heading) : (x - from.x) / away) * put;
      z += (isOn ? Math.cos(at.heading) : (z - from.z) / away) * put;
    };
    for (const one of walkers) aside(one, PARTS.player);
    for (const one of bobbers) aside(one, PARTS.bobber);
    return { x, z, heading: at.heading };
  }

  private place(
    kind: OutlineId,
    { x, z, heading }: SwimsAt,
    length: number,
    level: number,
    within: Swim['in'],
    { phase, flash }: { phase: number; flash: number },
    dark: number,
    share: number,
  ): void {
    const flock = this.flocks.get(kind);
    if (!flock) return;
    // On whole pixels of the screen, and towards the camera, over every wave.
    const { right, up, toward, spot, perMetre } = this;
    spot.set(x, level, z);
    const across = snap(spot.dot(right), perMetre);
    const upward = snap(spot.dot(up), perMetre);
    const depth = spot.dot(toward) + (level > 0 ? OVER.pool : OVER.sea);
    spot
      .copy(right)
      .multiplyScalar(across)
      .addScaledVector(up, upward)
      .addScaledVector(toward, depth);
    const night = dark > 0.5 && within === 'water';
    // As day turns to night the water is as dark as they are: they are lost for a while, and come back pale.
    const turns = within !== 'water' ? 1 : Math.min(1, 0.35 + Math.abs(dark - 0.5) * 5);
    const { color, thick } = within === 'lava' ? TONES.lava : night ? TONES.night : TONES.day;
    this.tone.setHex(color);
    const steps = Math.ceil(Math.max(0, Math.min(1, share * turns)) * FADES) / FADES;
    flock.add(
      spot,
      { way: heading, length, phase, flash: within === 'lava' ? 0 : flash },
      this.tone,
      thick * steps,
    );
  }
}

const snap = (value: number, perMetre: number): number =>
  (Math.round(value * perMetre - 0.5) + 0.5) / perMetre;

/** The step nearest a heading, or the last one while that is near enough. */
function keepWay(last: number | undefined, heading: number): number {
  const way = (heading * WAYS) / (Math.PI * 2);
  if (last !== undefined) {
    const off = way - last;
    const turns = Math.abs(off - Math.round(off / WAYS) * WAYS);
    if (turns < KEEPS_WAY) return last;
  }
  return Math.round(way);
}

/** Whether the side of a fish flashes now: by the time and its number alone, so that nothing has to be kept. */
function flashes(number: number, now: number): number {
  const turn = now / FLASH.every + (number % 97) / 97;
  const roll = Math.abs(Math.sin((Math.floor(turn) + number * 0.618) * 12.9898) * 43_758.5453) % 1;
  return roll < FLASH.chance && (turn % 1) * FLASH.every < FLASH.lasts ? 1 : 0;
}

/** One on its way to a bobber, or by it: it noses about it, never quite still. */
function turning(at: SwimsAt, { x, z, gone, back }: Turned, length: number, age: number): SwimsAt {
  const eased = gone * gone * (3 - 2 * gone);
  const round = age * 0.9;
  const from = length * 0.5 + NOSES + Math.sin(age * 1.7) * 0.12;
  const toX = x + Math.sin(round) * from;
  const toZ = z + Math.cos(round) * from;
  const nowX = at.x + (toX - at.x) * eased;
  const nowZ = at.z + (toZ - at.z) * eased;
  const heading = gone > 0.05 && !back ? Math.atan2(x - nowX, z - nowZ) : at.heading;
  return { x: nowX, z: nowZ, heading };
}
