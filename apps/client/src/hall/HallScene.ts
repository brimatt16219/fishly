import {
  type AquariumRules,
  FISH,
  type HallRoom,
  type Tank,
  type Townsperson,
} from '@fishly/content';
import {
  growthOf,
  HALL_AT,
  type HallView,
  hallWalkMap,
  kindOfPiece,
  openRooms,
  type PieceView,
  pieceRoom,
  pieceSeats,
  pieceTurn,
  roomAt,
  statueFish,
  type TankFish,
  variantOf,
  type WalkMap,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { designOf, type FishDesign } from '../fish/design';
import { FishModel } from '../fish/FishModel';
import { shineAt } from '../fish/variant';
import { crestBanner } from '../guild/crestThings';
import type { ModelLibrary, Placement } from '../models/ModelLibrary';
import { paintTint } from '../models/tinted';
import { Townsfolk } from '../scene/Townsfolk';
import { setPlacedSeats } from '../social/Actor';
import { type DecorModel, decorModel } from './decorModel';
import type { HeldPiece } from './Furnish';
import type { HallCaller } from './HallCaller';
import type { IndoorFrame, Indoors } from './Indoors';
import { BED, SIDES, type Side, tankScenery, tankSpots, wallPieces, wallShows } from './layout';
import { gaitOf, Swimmer } from './swim';
import { buildTankWater, runTanks } from './water';

/** The group of models a hall is built from. Its file comes when a player first needs it. */
export const HALL_PACK = 'aquarium';
/** A fish is never drawn shorter than this, so that a sprat can be seen: longer in a longer tank. */
const shortest = (tank: Tank): number => 0.35 + 0.035 * tank.size[0];
/** Fish made in one frame at most, so that a full room does not hold the picture up. */
const MADE_AT_ONCE = 3;
/** How high a statue's fish hangs over its plinth's foot, and how long it is, in a small tank. */
const STATUE = { height: 0.62, length: 0.72 } as const;
/** How high a tank's rim stands over its water. */
const RIM = 0.14;

/** The patch of floor under a piece that is being moved: how far past it that reaches, and its colours. */
const PATCH = { past: 0.12, up: 0.1, fits: 0x58d08a, not: 0xe0584a } as const;

const patchOf = (color: number): THREE.MeshBasicMaterial =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false });
const patchFits = patchOf(PATCH.fits);
const patchNot = patchOf(PATCH.not);

const degrees = (turn: number): number => (turn * Math.PI) / 180;

/** The same fish cast in gold. */
export function goldFish(design: FishDesign): FishDesign {
  const { marks: _marks, ...rest } = design;
  return {
    ...rest,
    colors: { back: 0xb07a20, side: 0xe0a830, belly: 0xf4d470, fin: 0xc89028, eye: 0x5a3a10 },
    pattern: { ...design.pattern, kind: 'none' },
  };
}

interface Kept {
  tankId: string;
  model: FishModel;
  swimmer: Swimmer;
  scale: number;
  phase: number;
}

/** What stands in one room, as it was last built. */
interface Hands {
  hour: THREE.Object3D;
  minute: THREE.Object3D;
}

interface BuiltRoom {
  /** The hands of its clocks. */
  clocks: Hands[];
  room: HallRoom;
  group: THREE.Group;
  walls: { side: Side; group: THREE.Group }[];
  statues: FishModel[];
  /** Where its lamps shine from, in the world. */
  spots: THREE.Vector3[];
}

/** The wall behind what faces so many eighths. */
const WALL_OF: Readonly<Record<number, Side>> = { 0: 'back', 2: 'left', 4: 'front', 6: 'right' };
/** How far before its middle the face of a board on a wall is (`tools/models/furniture.py`), and how flat the fish on it is. */
const WALL_FACE = 0.03;
const PRESSED = 0.7;

/** How far over the floor a rug lies, on the one that came with the hall, and each a little over the last. */
const RUG = { over: 0.034, each: 0.003 } as const;
/** Where a guild's banners hang along the back wall, from its middle, and how high their feet are. */
const BANNERS = [-1.9, 1.9];
const BANNER_FOOT = 1.9;

/**
 * The aquarium hall the player is in. Only the room they stand in is drawn,
 * with the walls behind it, and the dark round it: a hall may be large, but
 * a phone only ever draws one room. What is in it comes from the room on the
 * server; how the fish swim is this page's own.
 */
export class HallScene implements Indoors {
  readonly group = new THREE.Group();
  /** Where players may walk in the hall, from its tanks. */
  walk: WalkMap;
  private shown: HallView | undefined;
  private built: BuiltRoom | undefined;
  /** What the hall looked like when its room was built, to know when to build it again. */
  private stale = true;
  private readonly fish = new Map<string, Kept>();
  private keeper: Townsfolk | undefined;
  /** The piece in the player's hand, as it is drawn. */
  private held:
    | { shown: HeldPiece; group: THREE.Group; shapes: THREE.BufferGeometry[] }
    | undefined;

  constructor(
    private readonly rules: AquariumRules,
    private readonly models: ModelLibrary,
    /** Who keeps the hall, as they are inside it. */
    private readonly person: Townsperson,
    private readonly greetReach: number,
    private readonly names: HTMLElement,
    /** Who has come to look today. */
    readonly caller: HallCaller,
  ) {
    this.group.position.set(HALL_AT.x, 0, HALL_AT.z);
    this.group.name = 'hall';
    this.group.add(caller.group);
    this.walk = hallWalkMap(rules, []);
  }

  /** The hall as the server last gave it. */
  get view(): HallView | undefined {
    return this.shown;
  }

  /** The room drawn now. */
  get room(): HallRoom | undefined {
    return this.built?.room;
  }

  /** Whether there is a room to look at yet. */
  get ready(): boolean {
    return this.built !== undefined;
  }

  get spots(): readonly THREE.Vector3[] {
    return this.built?.spots ?? [];
  }

  /** Fish in the room drawn now, for tests. */
  get swimming(): number {
    return this.fish.size;
  }

  /** Has the models sent for, as when a player nears the doors. */
  prepare(): void {
    this.models.fetch(HALL_PACK);
  }

  set(view: HallView | undefined): void {
    const was = this.shown;
    this.shown = view;
    this.stale = true;
    setPlacedSeats(pieceSeats(this.rules, view?.pieces ?? [], HALL_AT));
    if (!view) {
      this.caller.set(undefined, this.walk);
      this.clear();
      return;
    }
    this.prepare();
    const ids = view.tanks.map(({ id }) => id);
    const stands = (hall: HallView): string => JSON.stringify([hall.key, hall.pieces]);
    if (!was || was.tanks.length !== ids.length || stands(was) !== stands(view)) {
      this.walk = hallWalkMap(this.rules, ids, view.pieces);
    }
    this.caller.set(view, this.walk);
  }

  /** Shows a piece as the player moves it, in place of where it stands, or nothing any more. */
  hold(piece: HeldPiece | undefined): void {
    const { held } = this;
    if (held?.shown.id !== piece?.id) this.stale = true;
    if (held) {
      this.group.remove(held.group);
      for (const shape of held.shapes) shape.dispose();
      this.held = undefined;
    }
    if (!piece || !this.models.holds(HALL_PACK)) return;
    const { kind, at, paint, fits } = piece;
    const group = new THREE.Group();
    const model = this.models.spawn(`piece-${kind.id}`);
    const tint = this.rules.pieces.paints[paint]?.color;
    const shapes = paintTint(model, tint === undefined ? {} : { tint });
    const [across, deep] = kind.size;
    const plane = new THREE.PlaneGeometry(across + PATCH.past * 2, deep + PATCH.past * 2);
    const patch = new THREE.Mesh(plane.rotateX(-Math.PI / 2), fits ? patchFits : patchNot);
    patch.position.y = PATCH.up;
    shapes.push(plane);
    group.add(model, patch);
    group.position.set(at.x, 0, at.z);
    group.rotation.y = pieceTurn(at.turn);
    this.group.add(group);
    this.held = { shown: piece, group, shapes };
  }

  /** The furniture of a room, but for what is in the player's hand. */
  private piecesIn(room: HallRoom): PieceView[] {
    return (this.shown?.pieces ?? []).filter(
      ({ id, at }) => pieceRoom(this.rules, at)?.id === room.id && id !== this.held?.shown.id,
    );
  }

  /** Whether someone at a spot can be seen by a player in this hall: in the same hall, and the same room. */
  sees(inside: string, x: number, z: number): boolean {
    if (!this.shown || inside !== this.shown.key) return false;
    return this.roomAt(x, z)?.id === this.built?.room.id;
  }

  /** The room a spot is in, among those open. */
  roomAt(x: number, z: number): HallRoom | undefined {
    if (!this.shown) return undefined;
    const open = openRooms(
      this.rules,
      this.shown.tanks.map(({ id }) => id),
    );
    return roomAt(open, x, z);
  }

  update(at: IndoorFrame): void {
    if (!this.shown || !this.models.holds(HALL_PACK)) return;
    const room = this.roomAt(at.player.x, at.player.z) ?? this.built?.room ?? this.rules.rooms[0];
    if (!room) return;
    if (this.stale || room.id !== this.built?.room.id) this.build(room);
    runTanks(at.seconds);
    for (const { hour, minute } of this.built?.clocks ?? []) {
      hour.rotation.z = -(at.hour / 12) * 2 * Math.PI;
      minute.rotation.z = -(at.hour % 1) * 2 * Math.PI;
    }
    for (const { side, group } of this.built?.walls ?? []) group.visible = wallShows(side, at.yaw);
    this.stock(room);
    this.swim(at.delta, at.seconds);
    this.caller.update(at, room.id);
    this.keeper ??= this.makeKeeper();
    const home = room.id === this.rules.rooms[0]?.id;
    this.keeper.group.visible = home;
    this.keeper.update(at.delta, at.now, home ? at.player : undefined, at.camera, at.canvas);
  }

  /** The tanks of a room that the owner has, with what is in them. */
  private tanksIn(room: HallRoom) {
    return (this.shown?.tanks ?? []).flatMap((view) => {
      const tank = this.rules.tanks.find((entry) => entry.id === view.id);
      return tank?.room === room.id ? [{ tank, view }] : [];
    });
  }

  private build(room: HallRoom): void {
    this.takeDown();
    this.stale = false;
    const { rules } = this;
    const tanks = this.tanksIn(room);
    const owned = (this.shown?.tanks ?? []).map(({ id }) => id);
    const open = new Set(openRooms(rules, owned).map(({ id }) => id));
    const [x0, z0, x1, z1] = room.floor;
    const things: Placement[] = [
      { model: `hall-${room.id}-floor`, x: (x0 + x1) / 2, y: 0, z: (z0 + z1) / 2 },
    ];
    if (!room.from) {
      things.push({ model: 'hall-mat', x: rules.entrance.x, y: 0, z: rules.entrance.z + 0.2 });
    }
    for (const thing of rules.furniture) {
      if (thing.room !== room.id) continue;
      things.push({
        model: thing.model,
        x: thing.x,
        y: 0,
        z: thing.z,
        turn: degrees(thing.turn ?? 0),
      });
    }
    for (const tank of rules.tanks) {
      if (tank.room !== room.id || owned.includes(tank.id)) continue;
      things.push({ model: `tank-${tank.frame}-place`, x: tank.x, y: 0, z: tank.z });
    }
    const statues: FishModel[] = [];
    const group = new THREE.Group();
    const clocks: Hands[] = [];
    let rugs = 0;
    const hung = SIDES.map(() => ({ boards: [] as Placement[], casts: [] as FishModel[] }));
    for (const { kind: id, paint, at, fish } of this.piecesIn(room)) {
      const kind = kindOfPiece(rules, id);
      if (!kind || !at) continue;
      const tint = rules.pieces.paints[paint]?.color;
      const turn = pieceTurn(at.turn);
      if (kind.wall) {
        // It goes with its wall, which is left out when it would be in the way of the view.
        const side = hung[SIDES.indexOf(WALL_OF[at.turn] ?? 'back')];
        side?.boards.push({
          ...{ model: `piece-${id}`, x: at.x, y: 0, z: at.z, turn },
          ...(tint !== undefined && { tint }),
        });
        const cast = fish && kind.mounts && this.castFish(fish.id, kind.mounts, at.x, at.z, turn);
        if (cast) side?.casts.push(cast);
        continue;
      }
      const y = kind.flat ? RUG.over + RUG.each * ++rugs : 0;
      things.push({
        model: `piece-${id}`,
        x: at.x,
        y,
        z: at.z,
        turn,
        ...(tint !== undefined && { tint }),
      });
      if (kind.clock) {
        const { hands, face } = this.clockHands(kind.clock);
        face.position.set(at.x, 0, at.z);
        face.rotation.y = turn;
        group.add(face);
        clocks.push(hands);
      }
    }
    for (const { tank, view } of tanks) {
      const bed = tank.stand + BED;
      things.push({ model: `tank-${tank.frame}`, x: tank.x, y: 0, z: tank.z });
      for (const { variant, x, z, turn, scale } of tankScenery(tank)) {
        things.push({
          model: `habitat-${view.habitat}`,
          variant,
          x: tank.x + x,
          y: bed,
          z: tank.z + z,
          turn,
          scale,
        });
      }
      const spots = tankSpots(tank);
      for (const kind of ['plant', 'ornament', 'light'] as const) {
        spots[kind].forEach((spot, index) => {
          const id = view.places[kind][index];
          if (!id) return;
          const y = kind === 'light' ? tank.stand + tank.size[2] + RIM : bed;
          const at = { x: tank.x + spot.x, y, z: tank.z + spot.z, turn: spot.turn };
          const statue = statueFish(id);
          const {
            model,
            variant,
            scale = 1,
          }: DecorModel = statue === undefined
            ? decorModel(id)
            : { model: 'decor-statue-plinth', variant: 0 };
          if (!this.models.has(model)) return;
          things.push({ model, variant, ...at, scale: tank.decorSize * scale });
          const cast = statue && this.castStatue(statue, tank, at);
          if (cast) {
            statues.push(cast);
            group.add(cast.root);
          }
        });
      }
    }
    const placed = this.models.place(things);
    const lights = [...placed.lights];
    group.add(placed.group);
    if (tanks.length > 0) group.add(buildTankWater(rules, tanks));
    const walls = SIDES.map((side, i) => {
      const { boards = [], casts = [] } = hung[i] ?? {};
      const wall = this.models.place([...wallPieces(rules, room, side, open), ...boards]);
      for (const cast of casts) {
        statues.push(cast);
        wall.group.add(cast.root);
      }
      lights.push(...wall.lights);
      // The lamplight comes from over the walls, which are not to shade the room.
      wall.group.traverse((part) => {
        part.castShadow = false;
      });
      // A guild's crest hangs on both sides of the way in to the gallery.
      const crest = this.shown?.guild?.guild.crest;
      if (crest && side === 'back' && !room.from) {
        for (const x of BANNERS) {
          const banner = crestBanner(this.models, crest);
          banner.position.set((x0 + x1) / 2 + x, BANNER_FOOT, z0);
          wall.group.add(banner);
        }
      }
      group.add(wall.group);
      return { side, group: wall.group };
    });
    this.group.add(group);
    const spots = lights.map((spot) => spot.add(this.group.position));
    this.built = { room, group, walls, statues, spots, clocks };
  }

  /** The two hands of a clock, before its face. */
  private clockHands({ y, z, long }: { y: number; z: number; long: number }): {
    hands: Hands;
    face: THREE.Group;
  } {
    const face = new THREE.Group();
    const [hour, minute] = [0.62, 0.95].map((share, i) => {
      const hand = this.models.spawn('piece-clock-hand');
      const size = long * share;
      hand.scale.set(size * (i ? 0.9 : 1.6), size, size);
      hand.position.set(0, y, z + 0.02 + i * 0.012);
      face.add(hand);
      return hand;
    });
    if (!hour || !minute) throw new Error('A clock has two hands');
    return { hands: { hour, minute }, face };
  }

  /** A fish in gold over its plinth. */
  /** A cast of a fish on a board on the wall, side on, and pressed a little flat against it. */
  private castFish(
    fishId: string,
    { long, high, y }: { long: number; high: number; y: number },
    x: number,
    z: number,
    turn: number,
  ): FishModel | undefined {
    const species = FISH.find((entry) => entry.id === fishId);
    if (!species) return undefined;
    const model = new FishModel(designOf(species));
    const { root, size, centre } = model;
    const scale = Math.min(long / size.z, high / size.y);
    root.scale.set(scale * PRESSED, scale, scale);
    // Its left side looks into the room.
    root.rotation.y = turn - Math.PI / 2;
    const out = WALL_FACE + size.x * scale * PRESSED * 0.3;
    root.position
      .copy(centre)
      .multiply(root.scale)
      .applyEuler(root.rotation)
      .negate()
      .add(new THREE.Vector3(x + Math.sin(turn) * out, y, z + Math.cos(turn) * out));
    return model;
  }

  private castStatue(
    fishId: string,
    tank: Tank,
    at: { x: number; y: number; z: number },
  ): FishModel | undefined {
    const species = FISH.find((entry) => entry.id === fishId);
    if (!species) return undefined;
    const model = new FishModel(goldFish(designOf(species)));
    const scale = (STATUE.length / Math.max(model.size.z, model.size.y * 1.2)) * tank.decorSize;
    model.root.scale.setScalar(scale);
    model.root.rotation.y = Math.PI / 2;
    model.root.position.set(at.x, at.y + STATUE.height * tank.decorSize, at.z);
    return model;
  }

  /** Makes the fish of the room's tanks, a few in each frame, and lets go of the others'. */
  private stock(room: HallRoom): void {
    const here = new Map<string, { tank: Tank; fish: TankFish }>();
    for (const { tank, view } of this.tanksIn(room)) {
      for (const fish of view.fish) here.set(fish.id, { tank, fish });
    }
    for (const [id, kept] of this.fish) {
      if (here.get(id)?.tank.id === kept.tankId) continue;
      this.group.remove(kept.model.root);
      kept.model.dispose();
      this.fish.delete(id);
    }
    let made = 0;
    for (const [id, { tank, fish }] of here) {
      if (this.fish.has(id)) continue;
      if (++made > MADE_AT_ONCE) return;
      this.release(id, tank, fish);
    }
  }

  private release(id: string, tank: Tank, fish: TankFish): void {
    const species = FISH.find((entry) => entry.id === fish.fishId);
    if (!species) return;
    const model = new FishModel(designOf(species), variantOf(fish), true);
    model.leanToward(0);
    // Real size, but for the smallest, and never longer than a tank can turn.
    const [width, depth, height] = tank.size;
    const long = Math.max(model.size.z, 0.01);
    const scale = Math.min(
      Math.max(growthOf(species, fish.grams), shortest(tank) / long),
      (width * 0.8) / long,
      (height * 0.9) / Math.max(model.size.y, 0.01),
    );
    model.root.scale.setScalar(scale);
    model.root.rotation.order = 'YXZ';
    model.root.traverse((part) => {
      part.castShadow = false;
    });
    const swimmer = new Swimmer(
      gaitOf(species.look),
      fish.moves,
      { length: long * scale, width: model.size.x * scale, height: model.size.y * scale },
      {
        halfX: width / 2 - 0.06,
        halfZ: depth / 2 - 0.06,
        low: tank.stand + BED,
        high: tank.stand + height - 0.1,
      },
      Math.random,
    );
    this.group.add(model.root);
    this.fish.set(id, { tankId: tank.id, model, swimmer, scale, phase: Math.random() * 10 });
  }

  private readonly offset = new THREE.Vector3();

  private swim(delta: number, seconds: number): void {
    const shine = shineAt(seconds);
    for (const kept of this.fish.values()) {
      const { model, swimmer, scale } = kept;
      const tank = this.rules.tanks.find((entry) => entry.id === kept.tankId);
      if (!tank) continue;
      swimmer.update(delta);
      const { root } = model;
      // A crab goes sideways.
      const sidles = model.design.parts?.some(({ part }) => part === 'claws') === true;
      root.rotation.set(-swimmer.pitch, swimmer.heading + (sidles ? Math.PI / 2 : 0), 0);
      // The middle of the whole fish, not of its body, is where the swimmer is.
      this.offset.copy(model.centre).multiplyScalar(scale).applyEuler(root.rotation);
      root.position.set(tank.x + swimmer.x, swimmer.y, tank.z + swimmer.z).sub(this.offset);
      const quick = 9 / Math.sqrt(1 + model.size.z * scale * 3);
      kept.phase += delta * quick * (0.25 + swimmer.effort);
      model.setSwim(kept.phase, 0.02 + 0.035 * swimmer.effort);
      model.setShine(shine);
    }
  }

  private makeKeeper(): Townsfolk {
    const { keeper } = this.rules;
    const inside = {
      ...this.person,
      x: HALL_AT.x + keeper.x,
      y: 0,
      z: HALL_AT.z + keeper.z,
      turn: keeper.turn,
      greeting: keeper.greeting,
    };
    const townsfolk = new Townsfolk(this.models, [inside], this.greetReach, this.names);
    // It stands in the world's own metres, beside the hall and not in it.
    townsfolk.group.position.copy(this.group.position).negate();
    this.group.add(townsfolk.group);
    return townsfolk;
  }

  private takeDown(): void {
    const { built } = this;
    if (!built) return;
    this.group.remove(built.group);
    for (const statue of built.statues) {
      built.group.remove(statue.root);
      statue.dispose();
    }
    built.group.traverse((part) => {
      if (part instanceof THREE.Mesh) part.geometry.dispose();
    });
    this.built = undefined;
  }

  private clear(): void {
    this.takeDown();
    for (const { model } of this.fish.values()) {
      this.group.remove(model.root);
      model.dispose();
    }
    this.fish.clear();
    this.keeper?.update(0, 0, undefined, new THREE.Camera(), document.createElement('canvas'));
  }
}
