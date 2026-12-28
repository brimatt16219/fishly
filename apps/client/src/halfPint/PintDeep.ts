import type { HalfPintRules, PintLayer } from '@fishly/content';
import { type PintBump, type PintCharm, type PintWhaleNow, pintFishAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary, Placement } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import { PintCorks } from './PintCorks';
import { type Spot, seeded, standing } from './state';

/** What stands is put together by squares of so many metres, so that only those in sight are drawn. */
const CELL = 32;
/** Milliseconds of a frame that go into building, before anybody is down there and after. */
const BUILDS = { ahead: 3, there: 10 } as const;
/** The bed: metres past the edge of a layer, and its texels to a metre. */
const BED_PAST = 26;
const TEXELS = 2;
/** How high over the bed the middle of a fish is, of a whale, and of another's boat. */
const FISH_Y = { fry: 0.8, fish: 0.9, ribbon: 0.8, round: 1, great: 1.2 } as const;
const WHALE_Y = 1.5;
const HULL_Y = 2.3;
/** Long enough to be drawn at once with what is seen at the rim of the window. */
const PAST_WINDOW = 4;
/** How high over the bed a jelly goes, and how clear each of her skins is, from the outer one in. */
const JELLY_Y = 2.6;
const VEILS = [0.2, 0.2, 0.26] as const;
/** A tail goes by whole steps, so many in a second. */
const STEPS = 10;
/** Where the tail of a whale hangs on it, for one ten metres long. */
const TAIL_AT = -4;

export interface DeepHull {
  index: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  light?: Spot;
  has: readonly string[];
}

export interface DeepFrame {
  layer: PintLayer;
  /** Seconds on the page, and on the room's clock. */
  seconds: number;
  now: number;
  at: Spot;
  light: Spot;
  hasLamp: boolean;
  sees: number;
  charms: readonly (PintCharm | null | undefined)[];
  whales: readonly PintWhaleNow[];
  found: readonly string[];
  /** The light-buoys that burn, by their ids, and how many milestones are behind her. */
  burning: ReadonlySet<string>;
  passed: number;
  /** The bump that goes through the Corks, or last went. */
  bump: PintBump | undefined;
  others: readonly DeepHull[];
  /** The lines that hang down out of her: how far down each is, and how far a fish pulls it. */
  lines: readonly { down: number; sink: number; aside: number }[];
}

interface Swimmer {
  dark: THREE.Group;
  lit: THREE.Group;
}

/** Her hull with the parts that somebody has found for her. */
export function dressHull(models: ModelLibrary, has: readonly string[]): THREE.Group {
  const group = new THREE.Group();
  group.add(models.spawn('pint-hull'));
  const pane = has.includes('third-pane') ? 1 : has.includes('second-pane') ? 0 : undefined;
  if (pane !== undefined) group.add(models.spawn('pint-part-pane', pane));
  for (const part of ['lamp', 'stove', 'hand', 'ear', 'bell', 'nose'])
    if (has.includes(part)) group.add(models.spawn(`pint-part-${part}`));
  return group;
}

/** The sand of a layer in two colours, in patches with a stepped edge. */
function buildBed({ look, radius, grows }: PintLayer): THREE.Mesh {
  const side = (radius + BED_PAST) * 2;
  const texels = side * TEXELS;
  const data = new Uint8Array(texels * texels * 4);
  const next = seeded(grows.seed + 5);
  const waves = Array.from({ length: 5 }, () => [next() - 0.5, next() - 0.5, next() * 6] as const);
  const colors = [look.bed, look.patches].map((hex) => [hex >> 16, (hex >> 8) & 255, hex & 255]);
  for (let y = 0; y < texels; y++) {
    for (let x = 0; x < texels; x++) {
      let sum = 0;
      for (const [a, b, c] of waves) sum += Math.sin((x * a + y * b) * 0.42 + c);
      const [r = 0, g = 0, b = 0] = colors[sum > 1.1 ? 1 : 0] ?? [];
      data.set([r, g, b, 255], (y * texels + x) * 4);
    }
  }
  const map = new THREE.DataTexture(data, texels, texels);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.NearestFilter;
  map.needsUpdate = true;
  const bed = new THREE.Mesh(
    new THREE.PlaneGeometry(side, side).rotateX(-Math.PI / 2),
    new ToonMaterial({ map }),
  );
  bed.receiveShadow = true;
  return bed;
}

interface Whale {
  root: THREE.Group;
  /** What goes to and fro: a tail, or the arms of a jelly. */
  tail: THREE.Group;
  /** What opens and shuts as a jelly swims. */
  bell?: THREE.Group;
}

/** The great jelly: clear as glass in three skins, one inside the other. */
function spawnJelly(models: ModelLibrary): Whale {
  const root = new THREE.Group();
  const bell = new THREE.Group();
  bell.add(models.spawn('deep-jelly'));
  VEILS.forEach((opacity, i) => {
    const veil = models.spawn('deep-jelly-veil', i);
    const material = new THREE.MeshBasicNodeMaterial({
      ...{ vertexColors: true, transparent: true, opacity, depthWrite: false },
    });
    veil.traverse((one) => {
      if (!(one instanceof THREE.Mesh)) return;
      one.material = material;
      one.castShadow = false;
      one.renderOrder = 2 + i;
    });
    bell.add(veil);
  });
  const tail = models.spawn('deep-jelly-arms');
  root.add(bell, tail);
  return { root, tail, bell };
}

/** One layer, built a little at a time, with what swims in it. */
class Layer {
  readonly group = new THREE.Group();
  private readonly building: Generator<void, void>;
  private isBuilt = false;
  private readonly swimmers = new Map<string, Swimmer>();
  private readonly finds = new Map<string, THREE.Group>();
  private readonly whales: Whale[] = [];
  private readonly lights = new Map<string, { out: THREE.Group; burns: THREE.Group }>();
  /** What stands at the end of a road for whoever has passed its milestones. */
  private readonly end: THREE.Group | undefined;
  private readonly corks: PintCorks | undefined;

  constructor(
    readonly layer: PintLayer,
    private readonly models: ModelLibrary,
  ) {
    this.group.position.set(layer.x, 0, layer.z);
    this.group.add(buildBed(layer));
    for (const { id, x, z, model } of layer.finds) {
      if (x === undefined || z === undefined || !model) continue;
      const thing = models.spawn(model);
      thing.position.set(x, 0, z);
      this.finds.set(id, thing);
      this.group.add(thing);
    }
    for (const { id, x, z, burns } of layer.lights?.buoys ?? []) {
      const [out, lit] = [models.spawn('deep-lightbuoy'), models.spawn('deep-lightbuoy', burns)];
      for (const one of [out, lit]) one.position.set(x, 0, z);
      this.lights.set(id, { out, burns: lit });
      this.group.add(out, lit);
    }
    const { miles } = layer;
    miles?.stones.forEach(({ x, z }, i) => {
      const stone = models.spawn(miles.model, miles.stones.length - 1 - i);
      stone.position.set(x, 0, z);
      this.group.add(stone);
    });
    if (miles) {
      this.end = models.spawn(miles.ends.model);
      this.end.position.set(miles.ends.x, 0, miles.ends.z);
      this.group.add(this.end);
    }
    if (layer.corks) {
      this.corks = new PintCorks(layer.corks, models);
      this.group.add(this.corks.group);
    }
    this.building = this.build();
  }

  private *build(): Generator<void, void> {
    const cells = new Map<string, Placement[]>();
    for (const one of standing(this.layer)) {
      const key = `${Math.round(one.x / CELL)} ${Math.round(one.z / CELL)}`;
      const cell = cells.get(key);
      if (cell) cell.push(one);
      else cells.set(key, [one]);
    }
    // From the middle outwards: that is where one comes down.
    const far = ([one]: Placement[]): number => (one ? Math.hypot(one.x, one.z) : 0);
    for (const cell of [...cells.values()].sort((a, b) => far(a) - far(b))) {
      const { group } = yield* this.models.placeSlowly(cell);
      this.group.add(group);
    }
  }

  step(most: number): void {
    if (this.isBuilt) return;
    const until = performance.now() + most;
    while (!this.isBuilt && performance.now() < until)
      this.isBuilt = this.building.next().done === true;
  }

  update(frame: DeepFrame): void {
    this.drawFish(frame);
    for (const [id, thing] of this.finds) thing.visible = !frame.found.includes(id);
    for (const [id, { out, burns }] of this.lights) {
      burns.visible = frame.burning.has(id);
      out.visible = !burns.visible;
    }
    if (this.end) this.end.visible = frame.passed >= (this.layer.miles?.stones.length ?? 0);
    this.drawWhales(frame);
    this.corks?.update(frame.at, frame.sees, frame.bump, frame.now, frame.seconds);
  }

  private drawFish({ at, light, hasLamp, sees, charms, now, seconds }: DeepFrame): void {
    for (const { dark, lit } of this.swimmers.values()) {
      dark.visible = false;
      lit.visible = false;
    }
    const { swims } = this.layer;
    const beat = Math.floor(seconds * STEPS) / STEPS;
    for (const [i, swim] of swims.entries()) {
      const charm = charms[i] ?? undefined;
      const isHeld =
        charm?.since !== undefined && now >= charm.since && now < (charm.until ?? now + 1);
      if (Math.hypot(swim.x - at.x, swim.z - at.z) > sees + swim.wide + swim.deep + 8) continue;
      for (let k = 0; k < swim.count; k++) {
        const spot = pintFishAt(this.layer, i, k, charm, now);
        if (!spot) break;
        const [x, z] = [spot.x - at.x, spot.z - at.z];
        if (Math.hypot(x, z) > sees + PAST_WINDOW) continue;
        const key = `${i} ${k}`;
        const fish = this.swimmers.get(key) ?? this.addFish(key, swim.kind);
        const isLit = hasLamp && (isHeld || Math.hypot(x - light.x, z - light.z) < 2.2);
        const one = isLit ? fish.lit : fish.dark;
        one.visible = true;
        one.position.set(spot.x, FISH_Y[swim.kind] + Math.sin(beat * 1.3 + k) * 0.1, spot.z);
        one.rotation.y = spot.facing + Math.sin(beat * (isHeld ? 2.5 : 7) + k * 2) * 0.16;
      }
    }
  }

  private addFish(key: string, kind: string): Swimmer {
    const [dark, lit] = [0, 1].map((variant) => this.models.spawn(`deep-swim-${kind}`, variant));
    const fish = { dark: dark ?? new THREE.Group(), lit: lit ?? new THREE.Group() };
    this.group.add(fish.dark, fish.lit);
    this.swimmers.set(key, fish);
    return fish;
  }

  private drawWhales({ whales, seconds }: DeepFrame): void {
    for (const { root } of this.whales) root.visible = false;
    const beat = Math.floor(seconds * STEPS) / STEPS;
    for (const { index, x, z, facing, long, isJelly } of whales) {
      let whale = this.whales[index];
      if (!whale) {
        if (isJelly) whale = spawnJelly(this.models);
        else {
          whale = { root: new THREE.Group(), tail: this.models.spawn('deep-whale-tail') };
          whale.tail.position.z = TAIL_AT;
          whale.root.add(this.models.spawn('deep-whale'), whale.tail);
        }
        this.whales[index] = whale;
        this.group.add(whale.root);
      }
      const { root, tail, bell } = whale;
      root.visible = true;
      root.scale.setScalar(long / 10);
      const high = isJelly ? JELLY_Y : WHALE_Y;
      root.position.set(x, high + Math.sin(beat * 0.5 + index) * 0.2, z);
      root.rotation.y = facing;
      if (bell) {
        const open = Math.sin(beat * 1.1) * 0.06;
        bell.scale.set(1 + open, 1 - open, 1 + open);
        tail.rotation.y = Math.sin(beat * 0.7) * 0.08;
      } else tail.rotation.x = Math.sin(beat * 1.2 + index * 1.7) * 0.28;
    }
  }
}

/** The layers of the deep and everything in them. The room says what of it is so. */
export class PintDeep {
  readonly group = new THREE.Group();
  private readonly layers = new Map<string, Layer>();
  private readonly hulls = new Map<number, { root: THREE.Group; key: string }>();
  private readonly shines: THREE.Mesh[] = [];
  private readonly lines: { rope: THREE.Mesh; lead: THREE.Mesh }[] = [];
  private readonly shine = new THREE.MeshBasicNodeMaterial({
    color: PALETTE.windowLit,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  private readonly rope = new THREE.MeshBasicNodeMaterial({ color: PALETTE.sparkWhite });
  private readonly lead = new THREE.MeshBasicNodeMaterial({ color: PALETTE.brass });

  constructor(
    private readonly rules: HalfPintRules,
    private readonly models: ModelLibrary,
  ) {
    this.group.visible = false;
  }

  /** Has a layer ready before anybody goes down into it. */
  prepare(layer: PintLayer, isThere = false): Layer | undefined {
    if (!this.models.holds('half-pint')) {
      this.models.fetch('half-pint');
      return undefined;
    }
    let known = this.layers.get(layer.id);
    if (!known) {
      known = new Layer(layer, this.models);
      known.group.visible = false;
      this.layers.set(layer.id, known);
      this.group.add(known.group);
    }
    known.step(isThere ? BUILDS.there : BUILDS.ahead);
    return known;
  }

  update(frame: DeepFrame | undefined): void {
    this.group.visible = frame !== undefined;
    if (!frame) return;
    const here = this.prepare(frame.layer, true);
    for (const [id, one] of this.layers) one.group.visible = id === frame.layer.id;
    if (!here) return;
    here.update(frame);
    this.drawHulls(frame);
    this.drawLines(frame);
  }

  private drawHulls({ others, layer, at, sees, seconds }: DeepFrame): void {
    for (const { root } of this.hulls.values()) root.visible = false;
    for (const shine of this.shines) shine.visible = false;
    others.forEach(({ index, x, z, vx, vz, light, has }, i) => {
      if (Math.hypot(x - at.x, z - at.z) > sees + PAST_WINDOW) return;
      const key = has.join();
      let hull = this.hulls.get(index);
      if (hull?.key !== key) {
        if (hull) this.group.remove(hull.root);
        hull = { root: dressHull(this.models, has), key };
        this.hulls.set(index, hull);
        this.group.add(hull.root);
      }
      const { root } = hull;
      root.visible = true;
      root.position.set(layer.x + x, HULL_Y + Math.sin(seconds * 1.4 + index) * 0.12, layer.z + z);
      if (Math.hypot(vx, vz) > 0.4) root.rotation.y = Math.atan2(vx, vz);
      if (!light) return;
      let shine = this.shines[i];
      if (!shine) {
        const { radius } = this.rules.lamp;
        const disc = new THREE.CircleGeometry(radius, 20).rotateX(-Math.PI / 2);
        shine = new THREE.Mesh(disc, this.shine);
        this.shines[i] = shine;
        this.group.add(shine);
      }
      shine.visible = true;
      shine.position.set(layer.x + x + light.x, 0.12, layer.z + z + light.z);
    });
  }

  /** Straight down out of the bottom of her, before the window. */
  private drawLines({ lines, layer, at }: DeepFrame): void {
    for (const [i, { rope, lead }] of this.lines.entries()) {
      rope.visible = i < lines.length;
      lead.visible = i < lines.length;
    }
    lines.forEach(({ down, sink, aside }, i) => {
      let line = this.lines[i];
      if (!line) {
        line = {
          rope: new THREE.Mesh(new THREE.BoxGeometry(0.06, 14, 0.06), this.rope),
          lead: new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), this.lead),
        };
        this.lines[i] = line;
        this.group.add(line.rope, line.lead);
      }
      const y = 0.9 + 8 * (1 - down) - sink * 0.6;
      const [x, z] = [layer.x + at.x + (i - (lines.length - 1) / 2) * 0.7 + aside, layer.z + at.z];
      line.rope.position.set(x, y + 7, z);
      line.lead.position.set(x, y, z);
    });
  }
}
