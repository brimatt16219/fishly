import { type AreaId, FLEETING, INSIDE_ROOMS, type Weather } from '@fishly/content';
import {
  type Bowl,
  bowlAt,
  brightLightAt,
  doubtfulNow,
  fleetingWater,
  isAtBowl,
  isWicked,
  type MidwayMessage,
  type MidwayRequest,
  type PlateState,
  type WoodStage,
  woodAge,
  woodGrown,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import type { TrapUse } from '../traps/TrapDesk';
import { SEEN_FAR } from '../view/seen';
import { moveLava } from '../water/level';
import { BRIGHT_WATER, bowlsNow, growsBy, readBoard, WOOD_GROUND, WOOD_LITTER } from './fleeting';
import { type WickedOptions, WickedShow } from './WickedShow';

const { wood, bowls, doubtful, bright } = FLEETING;
const DRAWN_WITHIN = SEEN_FAR + 34;
/** Within this, in metres, one hears of what a bowl or the wood does. */
const TOLD_WITHIN = 30;
/** The house in the fog is spoken of from this far. */
const SPOKEN_WITHIN = 70;
/** Its window is made out through the fog from this far. */
const SHINES_WITHIN = 320;
const PIXEL = 1 / 16;
/** The bands of the foot of the rainbow: how wide each is, and how high the three steps of it go, fainter and fainter. */
const BAND = { wide: 0.42, deep: 0.5 } as const;
const STEPS = [
  { from: 0, to: 7, opacity: 0.62 },
  { from: 7, to: 13, opacity: 0.4 },
  { from: 13, to: 19, opacity: 0.2 },
] as const;
const WINDOW = [
  { radius: 2.6, opacity: 0.16 },
  { radius: 1.4, opacity: 0.3 },
  { radius: 0.45, opacity: 1 },
] as const;
const SEVEN = [0xe43c44, 0xf48c3c, 0xf8d850, 0x48c884, 0x4c8ce0, 0x4c54b8, 0x8c48c0] as const;

export interface FleetingOptions extends WickedOptions {
  models: ModelLibrary;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  groundAt: (x: number, z: number) => number | undefined;
  /** How many fish of the player's the root would take, and the name of the one that the plate would. */
  spare: { wood: () => number; plate: () => string | undefined };
  weather: () => Weather;
  /** The night by its number, and whether it has no moon. */
  night: () => { day: number; moonless: boolean };
}

const roomAt = (id: string): { x: number; z: number } =>
  INSIDE_ROOMS.find(({ room }) => room.id === id)?.sea ?? { x: 0, z: 0 };

const flat = (outline: readonly (readonly [number, number])[]): THREE.BufferGeometry => {
  const geometry = new THREE.ShapeGeometry(
    new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z))),
  );
  geometry.rotateX(-Math.PI / 2);
  return geometry;
};

/** Still water that lies over what is there, in one flat see-through colour. */
function sheet(outline: readonly (readonly [number, number])[], opacity: number) {
  const material = new ToonMaterial({ transparent: true, opacity });
  material.depthWrite = false;
  const mesh = new THREE.Mesh(flat(outline), material);
  mesh.receiveShadow = true;
  mesh.renderOrder = 1;
  return { mesh, material };
}

/** The light of the window, in three flat steps. Fog does not hide it, so one can steer by it. */
function windowInFog(): THREE.Group {
  const light = new THREE.Group();
  for (const { radius, opacity } of WINDOW) {
    const material = new THREE.MeshBasicNodeMaterial({
      color: PALETTE.windowLit,
      transparent: true,
      opacity,
    });
    material.depthWrite = false;
    material.fog = false;
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 2), material);
    mesh.renderOrder = 3;
    light.add(mesh);
  }
  light.position.set(-0.9, 2.6, 1.4);
  return light;
}

/**
 * What is not always there, as the page draws it: the trees of the Overnight Wood, the water
 * in the rain bowls, the shape in the fog that is Doubtful Isle, and the foot of the rainbow
 * with the colours of its pool. Where and when the isles are follows from the hour, the
 * weather and the day; the wood and the bowls are the room's to say.
 */
export class FleetingShow {
  readonly group = new THREE.Group();
  /** The wood by night, from its summer on. */
  readonly wicked: WickedShow;
  private readonly trees = new THREE.Group();
  private readonly foot = new THREE.Group();
  private readonly filled: { mesh: THREE.Mesh; material: ToonMaterial }[];
  private readonly light: { mesh: THREE.Mesh; material: ToonMaterial }[];
  private seen: THREE.Object3D | undefined;

  private stage: WoodStage | undefined;
  /** How far the room's clock is ahead of the page's, in milliseconds. */
  private ahead = 0;
  private mine = 0;
  private levels: readonly Bowl[] = bowls.bowls.map(() => ({ level: 0, plugged: false }));
  private plate: PlateState = 'empty';

  /** The age whose trees stand, and whether they are those of its night. */
  private standing: string | undefined;
  private hour = 12;
  private weather: Weather | undefined;
  private litBy: number | undefined;
  private readonly told = new Set<string>();
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly options: FleetingOptions) {
    this.group.name = 'fleeting';
    this.wicked = new WickedShow(options);
    this.group.add(this.wicked.group);
    this.filled = bowls.bowls.map(({ x, z }) => {
      const one = sheet(bowlsNow.outline, 0.72);
      one.material.color.set(PALETTE.poolTurquoise);
      one.mesh.position.set(x, 0, z);
      this.group.add(one.mesh);
      return one;
    });
    const middle = roomAt(bright.room);
    this.light = BRIGHT_WATER.rings.map((outline, i) => {
      const one = sheet(outline, 0.86);
      one.mesh.position.set(middle.x, BRIGHT_WATER.y + PIXEL / 4 + i * 0.004, middle.z);
      one.mesh.renderOrder = 1 + i;
      this.group.add(one.mesh);
      return one;
    });
    this.buildFoot();
    this.group.add(this.trees, this.foot);
    moveLava((habitat, x, z) => {
      if (habitat !== bowls.habitat) return undefined;
      const i = bowlAt(bowls, x, z, bowls.rim);
      return i === undefined ? undefined : this.height(i);
    });
  }

  private buildFoot(): void {
    SEVEN.forEach((color, i) => {
      for (const { from, to, opacity } of STEPS) {
        const material = new THREE.MeshBasicNodeMaterial({ color, transparent: true, opacity });
        material.depthWrite = false;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(BAND.wide, to - from, BAND.deep),
          material,
        );
        mesh.position.set((i - 3) * BAND.wide, (from + to) / 2, 0);
        this.foot.add(mesh);
      }
    });
    this.foot.rotation.y = Math.PI / 4;
    this.foot.position.set(bright.foot.x, 0, bright.foot.z);
    this.foot.visible = false;
  }

  /** How high the water of a bowl stands. */
  private height(i: number): number {
    const { base } = bowls.bowls[i] ?? { base: 0 };
    return base + bowlsNow.height(this.levels[i]?.level ?? 0);
  }

  // ------------------------------------------------------------ what the room says

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    const { say } = this.options;
    switch (message.type) {
      case 'grove':
        this.ahead = message.now - Date.now();
        this.grown(message.stage);
        return true;
      case 'given': {
        this.mine = message.mine;
        const thanks = message.thanks === undefined ? undefined : wood.thanks[message.thanks];
        say(thanks?.says ?? (message.fish > 1 ? wood.words.given : wood.words.tended), 6);
        this.options.splash(wood.root.x + 1.6, wood.root.z + 0.4, 6 + message.fish, 0.8);
        return true;
      }
      case 'bowls':
        this.fill(message.bowls);
        return true;
      case 'doubtful':
        say(doubtful.words[message.did], message.did === 'in' ? 7 : 6);
        if (message.did !== 'warns') this.told.add('far');
        return true;
      case 'faded':
        say(bright.words.fades, 6);
        return true;
      case 'plate': {
        this.plate = message.state;
        const answer = message.took === undefined ? undefined : doubtful.answers[message.took];
        if (answer) say(answer.note, 9);
        else if (message.laid) say(doubtful.words.laid, 6);
        return true;
      }
      default:
        return false;
    }
  }

  clear(): void {
    this.stage = undefined;
    this.wicked.clear();
    this.plate = 'empty';
    this.told.clear();
  }

  private grown(stage: WoodStage): void {
    const before = this.stage;
    this.stage = stage;
    if (!before || before.n === stage.n || this.away(wood) > TOLD_WITHIN) return;
    this.options.say(woodAge(wood, stage.n).begins, 7);
  }

  private fill(now: readonly Bowl[]): void {
    const before = this.levels;
    this.levels = now;
    const i = bowlAt(bowls, this.at.x, this.at.z, TOLD_WITHIN);
    const [was, is] = i === undefined ? [] : [before[i], now[i]];
    if (!was || !is) return;
    const { words, least } = bowls;
    if (is.plugged && !was.plugged) this.options.say(words.plugged, 5);
    else if (was.level < least && is.level >= least) this.options.say(words.fills, 6);
    else if (was.level > 0 && is.level === 0) this.options.say(words.dries, 5);
  }

  // ------------------------------------------------------------ what the page asks

  private away({ x, z }: { x: number; z: number }): number {
    return Math.hypot(x - this.at.x, z - this.at.z);
  }

  /** What a water of the map is now, by the rule the room keeps. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    spot: { x: number; z: number },
  ): W | undefined {
    return fleetingWater(FLEETING, water, spot, {
      hour: this.hour,
      age: this.stage?.n ?? 0,
      bowls: this.levels.map(({ level }) => level),
    });
  }

  /** What to say of a cast that went past a bowl, by somebody who stands against it, or into a dry one. */
  tooNear(by: { x: number; z: number }, lands: { x: number; z: number }): string | undefined {
    const i = bowlAt(bowls, by.x, by.z, bowls.rim + 7);
    if (i === undefined) return undefined;
    const isFull = (this.levels[i]?.level ?? 0) >= bowls.least;
    if (isFull) return isAtBowl(bowls, by, lands) ? bowls.words.near : undefined;
    return bowlAt(bowls, lands.x, lands.z, bowls.rim) === i ? bowls.words.dry : undefined;
  }

  /** Where Doubtful Isle is now, if it is anywhere. */
  get spot(): { x: number; z: number } | undefined {
    return doubtfulNow(doubtful, {
      hour: this.hour,
      weather: this.options.weather(),
      ...this.options.night(),
    });
  }

  /** An arrow to the lit window for a boat's crew, since fog hides the house until one is nearly there. */
  marks(x: number, z: number): { name: string; x: number; z: number; away: number }[] {
    const { spot } = this;
    if (!spot) return [];
    const away = Math.hypot(spot.x - x, spot.z - z);
    return away < SHINES_WITHIN ? [{ name: 'A lit window', ...spot, away }] : [];
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { ask, say, spare, stopFishing } = this.options;
    const from = (at: { x: number; z: number }) => Math.hypot(at.x - x, at.z - z);
    const does = (label: string, away: number, request: MidwayRequest['type'] & Act): TrapUse => ({
      label,
      away,
      use: () => {
        stopFishing();
        ask({ type: request });
      },
    });
    const hat = this.wicked.use(x, z);
    if (hat) return hat;
    const root = from(wood.root);
    if (root <= wood.root.reach) {
      const count = spare.wood();
      return count > 0
        ? does(`Let the wood's fish go (${count})`, root, 'let-go')
        : { label: 'Touch the root', away: root, use: () => say(wood.words.none, 6) };
    }
    const tally = from(wood.tally);
    if (tally <= wood.tally.reach && this.stage) {
      const { stage } = this;
      const now = Date.now() + this.ahead;
      return {
        label: 'Read the board',
        away: tally,
        use: () => say(readBoard(stage, now, this.mine), 8),
      };
    }
    const i = bowlAt(bowls, x, z, bowls.reach);
    const [bowl, level] = i === undefined ? [] : [bowls.bowls[i], this.levels[i]];
    if (bowl && level && level.level >= bowls.least && !level.plugged) {
      return does('Put the stopper in', from(bowl), 'stopper');
    }
    const middle = roomAt(doubtful.room);
    const plate = from({ x: middle.x + doubtful.plate.x, z: middle.z + doubtful.plate.z });
    if (plate > doubtful.plate.reach) return undefined;
    if (this.plate === 'answered') return does('Read the answer', plate, 'plate');
    const fish = spare.plate();
    if (this.plate === 'empty' && fish)
      return does(`Leave ${fish.startsWith('The ') ? '' : 'the '}${fish}`, plate, 'plate');
    const words = this.plate === 'left' ? doubtful.words.waits : doubtful.words.none;
    return { label: 'Look at the plate', away: plate, use: () => say(words, 6) };
  }

  /** The window of the house in the fog. */
  get lamps(): readonly THREE.Vector3[] {
    const { seen } = this;
    return seen?.visible
      ? [new THREE.Vector3(seen.position.x - 0.9, 2.6, seen.position.z + 1.4)]
      : [];
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    const { stage, levels, plate, spot } = this;
    return { stage, bowls: levels, plate, spot, mine: this.mine };
  }

  // ------------------------------------------------------------ a frame

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    this.hour = hour;
    this.at.x = player.x;
    this.at.z = player.z;
    const { stage } = this;
    const wicked = stage && isWicked(wood, stage.n, hour);
    this.drawWood(wicked === true);
    this.wicked.update(seconds, wicked, player);
    this.drawBowls(seconds);
    this.drawDoubtful(seconds);
    this.drawBright();
  }

  private drawWood(wicked: boolean): void {
    const { stage } = this;
    const isNear = this.away(wood) < DRAWN_WITHIN;
    this.trees.visible = isNear && stage !== undefined;
    if (!this.trees.visible || !stage || !this.options.models.ready('wood-tree')) return;
    const standing = `${stage.n}${wicked ? ' wicked' : ''}`;
    if (this.standing !== standing) {
      if (wicked && !this.options.models.ready('wood-wicked')) return;
      this.standing = standing;
      this.plant(stage.n, wicked);
    }
    // It is taller by a pixel or two with every fish.
    const scale = growsBy(woodGrown(wood, stage, Date.now() + this.ahead));
    for (const tree of this.trees.children) if (tree.userData.grows) tree.scale.setScalar(scale);
  }

  private plant(n: number, wicked: boolean): void {
    const { models } = this.options;
    const age = ((n % wood.ages.length) + wood.ages.length) % wood.ages.length;
    this.trees.clear();
    WOOD_GROUND.mounds.forEach(({ x, z }, i) => {
      const tree = wicked ? models.spawn('wood-wicked', i % 3) : models.spawn('wood-tree', age);
      tree.position.set(x, WOOD_GROUND.y + 0.3, z);
      // By night each of them has turned its face to the pond.
      tree.rotation.y = wicked ? Math.atan2(wood.x + 1 - x, wood.z - 3.5 - z) : i * 1.9;
      tree.userData.grows = true;
      this.trees.add(tree);
    });
    // By night there is nothing under them, as they have nothing to drop.
    if (wicked) return;
    // Flowers in spring, leaves and fruit in autumn, snow in winter.
    const litter = [undefined, 0, undefined, 1, 2][age];
    if (litter === undefined) return;
    WOOD_LITTER.forEach(({ x, z }, i) => {
      const lies = models.spawn('wood-litter', litter);
      lies.position.set(x, WOOD_GROUND.y + 0.02, z);
      lies.rotation.y = i * 2.3;
      this.trees.add(lies);
    });
  }

  private drawBowls(seconds: number): void {
    this.filled.forEach(({ mesh }, i) => {
      const at = bowls.bowls[i];
      const level = this.levels[i]?.level ?? 0;
      const away = at ? this.away(at) : Number.POSITIVE_INFINITY;
      mesh.visible = level > 0.02 && away < DRAWN_WITHIN;
      if (!at || !mesh.visible) return;
      mesh.position.y = this.height(i);
      if (level < bowls.least || away > TOLD_WITHIN || !this.every(`bowl-${i}`, seconds, 1.6))
        return;
      const way = seconds * 0.9;
      this.options.ripple(at.x + Math.sin(way) * 0.8, at.z + Math.cos(way) * 0.8);
    });
  }

  private readonly lastly = new Map<string, number>();
  private every(what: string, seconds: number, wait: number): boolean {
    if (seconds - (this.lastly.get(what) ?? Number.NEGATIVE_INFINITY) < wait) return false;
    this.lastly.set(what, seconds);
    return true;
  }

  private drawDoubtful(seconds: number): void {
    const { spot } = this;
    if (!spot) this.told.delete('far');
    const away = spot ? this.away(spot) : Number.POSITIVE_INFINITY;
    if (!spot || away > DRAWN_WITHIN || !this.options.models.ready('doubtful-seen')) {
      if (this.seen) this.seen.visible = false;
      return;
    }
    if (!this.seen) {
      this.seen = this.options.models.spawn('doubtful-seen');
      this.seen.add(windowInFog());
      this.group.add(this.seen);
    }
    this.seen.visible = true;
    // It rises and sinks a pixel or two, as if it had not made up its mind.
    const sways = Math.round(Math.sin(seconds * 0.5) * 2) * PIXEL;
    this.seen.position.set(spot.x, sways, spot.z);
    if (away > SPOKEN_WITHIN || this.told.has('far')) return;
    this.told.add('far');
    this.options.say(doubtful.words.far, 6);
  }

  private drawBright(): void {
    const weather = this.options.weather();
    const isUp = weather === bright.weather;
    if (isUp && this.weather !== undefined && this.weather !== weather) {
      this.options.say(bright.words.shows, 7);
    }
    this.weather = weather;
    this.foot.visible = isUp && this.away(bright.foot) < DRAWN_WITHIN;
    if (this.foot.visible) {
      this.foot.position.y = this.options.groundAt(bright.foot.x, bright.foot.z) ?? 0;
    }
    const isIn = this.away(roomAt(bright.room)) < TOLD_WITHIN;
    for (const { mesh } of this.light) mesh.visible = isIn;
    if (!isIn) {
      this.litBy = undefined;
      return;
    }
    const now = brightLightAt(bright, this.hour);
    if (now === this.litBy) return;
    const light = bright.lights[now];
    this.light.forEach(({ material }, i) => {
      material.color.set(light?.colours[i] ?? 0xffffff);
    });
    if (this.litBy !== undefined && light) this.options.say(light.says, 5);
    this.litBy = now;
  }
}

type Act = 'let-go' | 'stopper' | 'plate';
