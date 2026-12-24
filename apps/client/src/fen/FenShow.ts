import {
  BELL,
  FOLLOWERS,
  GHOSTS,
  GOOD_NIGHTS,
  ghostAt,
  SUNK_LAMPS,
  WALKERS,
  WORLD_RULES,
} from '@fishly/content';
import { KETTLE_DOOR, MISTMERE_FEN, OLD_HOUSES, TOWER } from '@fishly/content/lanternquay';
import { type BellState, followerAt, layDay, type WalkerStand, walkerAt } from '@fishly/shared';
import { length, positionWorld, step, uniform, vec2, vec3, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { ModelLibrary, Placement } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { inBlocks, lay, overlay } from '../render/light';
import type { LampLevel } from '../sky/lamps';
import { buildCords } from './Cords';
import { LampMap } from './LampMap';
import { FEN_AT, fenLookAt, fenShare, type PlaceLook } from './look';
import { type Memory, Remembered } from './Remembered';
import type { Speaker } from './Voices';

/** The model files of what stands there, and of what stood there. */
const PACK = 'islet-mistmere-fen';
const PAST = 'islet-mistmere-fen-past';
/** Seconds the houses take to stand up, and the ring of light to cross the village. */
const RISE = 1.2;
const RING_SECONDS = 2;
const RING_REACH = 78;
/** How much colour goes out of the world at the stroke, for ten seconds, and after that. */
const GREY = 0.4;
const GREY_LATER = 0.12;
/** The supper table, and where its eight chairs stand from its middle; the last is empty. */
const TABLE = { x: 24.82, y: 0.55, z: 3.46, turn: 135 } as const;
const CHAIRS = [0, 1, 2, 3].flatMap((i) =>
  [-1, 1].map((side) => ({ along: -1.05 + i * 0.7, across: side * 0.7, turn: side > 0 ? 180 : 0 })),
);
const DINERS = ['man', 'old', 'woman', 'man', 'woman', 'man', 'old'] as const;
/** The figure each kind of ghost is drawn as. */
const FIGURES = { man: 0, woman: 1, child: 2, old: 3, masked: 4 } as const;
/** Steps a second of somebody walking, and how much they rise at each. */
const PACE = 5.2;
const BOB = 0.035;
/** How far up the bell hangs from, how it leans with its tower, and how far it swings. */
const HANGS_FROM = 1.92;
const LEANS = 0.24;
const SWING = 0.34;
/** The bell nobody can find in the air: how far beside the other, and its size. */
const SECOND_ASIDE = -1.9;
const SECOND_SIZE = 0.82;

/** The stripe of light from each sunk lamp to the next: how high over the water, how wide, and its thickness. */
const STRIPE = { y: 0.98, wide: 0.3, thick: 0.06 } as const;
/** Seconds each house in the water stays lit in its turn as they say good night back, and all five at the end. */
export const ANSWER_EACH = 3;
const ANSWER_ALL = 5;
/** How much light is left in their windows meanwhile. */
const ANSWER_DIM = 0.12;
/** What stays of an old way lies this much over the way of the past, in metres. */
const MENDED_OVER = 0.03;

/** Lamps that are white. */
const MOONLIT: ReadonlySet<string> = new Set(['offering-shrine', 'moon-lamp', 'lair-lamp']);

/** How far to somebody's left, and behind them, one of the past goes along. */
const BESIDE = { aside: 0.95, behind: 0.25 } as const;
const DAYS = new Map(
  WALKERS.filter(({ town }) => town === 'mistmere-fen').map((walker) => [
    walker.id,
    layDay(walker, FEN_AT, WORLD_RULES.dayLengthSeconds / 24),
  ]),
);
/** Where somebody of today is, who walks or goes with one who does. */
function standOf(id: string, hour: number): WalkerStand | undefined {
  const follower = FOLLOWERS.find((one) => one.id === id);
  const day = DAYS.get(follower?.after ?? id);
  if (!day) return undefined;
  return follower ? followerAt(follower, day, hour) : walkerAt(day, hour);
}

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** What the Fen shows besides what is built there: the bell, and the village as it was. */
export class FenShow {
  readonly group = new THREE.Group();
  /** The light of every lamp there is. It is always in the world, as every surface is drawn for it. */
  readonly lamplight: THREE.Light;
  /** The bell and its pictures, which the mirrored world leaves out: the water has its own. */
  readonly unmirrored: THREE.Object3D[] = [];

  private houses: Remembered | undefined;
  private folk: Remembered | undefined;
  private bells: Remembered | undefined;
  private second: Remembered | undefined;
  private bell: THREE.Group | undefined;
  private streets: THREE.Group | undefined;
  /** The old ways that stay for whoever has earned them, by id, and which this player has. */
  private readonly mended = new Map<string, THREE.Object3D>();
  private earned: readonly string[] = [];
  /** Seconds since the old houses began to say good night back, while they do. */
  private answering: number | undefined;
  private readonly streetsUp = uniform(0);
  private readonly ringReach = uniform(-1);
  private readonly ringMesh: THREE.Mesh;
  /** Everybody of the past who may speak, where they are now. */
  speakers: Speaker[] = [];
  private restLamps: THREE.Object3D[] = [];
  /** Whether the village stands now, so that a new stroke starts from where it is. */
  private risen = 0;
  /** How much of its colour the world loses by it. */
  private grey = 0;
  /** Frames left in which everything of the past is drawn unseen, so that the first ring does not wait for its shaders. */
  private warming = 4;

  constructor(
    private readonly models: ModelLibrary,
    level: LampLevel,
  ) {
    const lamps = [...MISTMERE_FEN.lamps].flatMap(({ model, variant = 0, x, z, turn = 0 }) => {
      const lights = models.entry(model).variants[variant]?.lights ?? [];
      return lights.map(([lx, , lz]) => ({
        x: FEN_AT.x + x + lx * Math.cos(turn) + lz * Math.sin(turn),
        z: FEN_AT.z + z - lx * Math.sin(turn) + lz * Math.cos(turn),
        moon: MOONLIT.has(model),
      }));
    });
    this.lamplight = new LampMap(lamps, { ...FEN_AT, reach: 120 }, level).light;
    this.group.name = 'fen';
    this.group.visible = false;
    this.ringMesh = this.buildRing();
    this.group.add(this.ringMesh);
    this.unmirrored.push(this.group);
  }

  /** What the Fen does to the light where the player is, for `Sky.place`, and how clearly the past is seen. */
  look(hour: number, x: number, z: number): { look: PlaceLook; share: number } | undefined {
    const share = fenShare(x, z);
    if (share === 0) return undefined;
    const look = fenLookAt(hour);
    // The world loses some of its colour as the past stands up in it, and lies
    // in moonlight. Most of the colour comes back once the eye has seen it go.
    const { risen, grey } = this;
    const [r, g, b] = look.tint;
    return {
      look: {
        ...look,
        saturation: look.saturation * (1 - grey * risen),
        ambient: look.ambient * (1 + 0.22 * risen),
        mist: look.mist * (1 - 0.6 * risen),
        tint: [r * (1 - 0.07 * risen), g, b * (1 + 0.09 * risen)],
      },
      share,
    };
  }

  /** What the player walks on while the bell rings, for finding the height of the ground. */
  get deck(): readonly THREE.Object3D[] {
    const stay = [...this.mended.values()].filter(({ visible }) => visible);
    return this.streets?.visible ? [this.streets, ...stay] : stay;
  }

  /** The old ways this player has for good, by id. */
  mend(ways: readonly string[]): void {
    this.earned = ways;
    for (const [id, way] of this.mended) way.visible = ways.includes(id);
  }

  /** The old houses say good night back, one after another. */
  answer(): void {
    this.answering = 0;
  }

  update(
    camera: THREE.Camera,
    seconds: number,
    delta: number,
    sky: { look: PlaceLook; share: number; rain: number; ruffle: number } | undefined,
    rung: { since: number | undefined; holds: boolean; state: BellState },
    hour: number,
  ): void {
    this.hour = hour;
    this.speakers = [];
    this.group.visible = sky !== undefined && this.ready();
    if (!sky || !this.group.visible) return;
    const since = rung.since ?? 1e6;
    const aim = rung.holds && since > 0.5 ? 1 : 0;
    this.risen += Math.sign(aim - this.risen) * Math.min(Math.abs(aim - this.risen), delta / RISE);
    this.grey = GREY_LATER + (GREY - GREY_LATER) * Math.min(1, Math.max(0, (13 - since) / 3));
    const eased = this.risen * this.risen * (3 - 2 * this.risen);

    // Rain breaks up whatever lies in the water.
    const clear = sky.share * (1 - sky.rain);
    const { houses, folk, bells, second, bell, streets } = this;
    if (houses) {
      houses.stand.value = -1 + 2 * eased;
      houses.strength.value = sky.look.houses * clear * (1 - eased) + 0.78 * sky.share * eased;
      houses.ruffle.value = sky.ruffle;
    }
    if (houses) {
      GOOD_NIGHTS.forEach(({ house, second }) => {
        const index = OLD_HOUSES.findIndex(({ id }) => id === house);
        // It goes out in three steps, as a lamp turned down does.
        const out = rung.holds ? Math.min(3, Math.max(0, Math.ceil((since - second) * 3))) / 3 : 0;
        houses.set(index, 1, rung.holds ? 1 - out : this.answerOf(house));
      });
      if (this.answering !== undefined) {
        this.answering += delta;
        const end = GOOD_NIGHTS.length * ANSWER_EACH + ANSWER_ALL;
        if (this.answering > end || rung.holds) this.answering = undefined;
      }
    }
    if (folk) {
      folk.strength.value = Math.max(eased * sky.share, this.warming > 0 ? 0.011 : 0);
      if (eased > 0) this.moveFolk(folk, since, seconds);
    }
    this.restLamps.forEach((lamp, i) => {
      const { state } = rung;
      const rested = state.state === 'rests' ? 1 - state.left / BELL.rests : 1;
      lamp.visible = state.state !== 'rings' && rested * 4 >= i + 0.98;
    });
    if (bells) {
      bells.strength.value = 0.62 * clear;
      bells.ruffle.value = sky.ruffle * 0.6;
    }
    if (second) {
      second.strength.value = sky.look.bell * clear;
      second.ruffle.value = sky.ruffle * 0.4;
    }
    for (const memory of [houses, folk, bells, second]) memory?.update(camera, seconds);
    if (bell) {
      const swinging = since >= 0 && since < 9 ? SWING * Math.exp(-since / 3.2) : 0;
      bell.rotation.x = Math.sin(since * 2.6) * swinging + Math.sin(seconds * 0.7) * 0.008;
    }
    this.streetsUp.value = eased;
    const warms = this.warming > 0;
    if (warms) this.warming--;
    if (streets) streets.visible = eased > 0 || warms;
    const out = since / RING_SECONDS;
    this.ringReach.value = out * RING_REACH;
    this.ringMesh.visible = (out >= 0 && out < 1) || warms;
  }

  /** How brightly a house is lit while they say good night back. */
  private answerOf(house: string): number {
    const { answering } = this;
    if (answering === undefined) return 1;
    const now = Math.floor(answering / ANSWER_EACH);
    if (now >= GOOD_NIGHTS.length) return 1.35;
    return GOOD_NIGHTS[now]?.house === house ? 1.35 : ANSWER_DIM;
  }

  /** The quests this player has finished: some of the past are at rest after one. */
  finished: readonly string[] = [];

  /** What the clock of the island says, for those who go beside somebody of today. */
  private hour = 0;

  /** Beside somebody who is about now, on their left and a little behind, for as long as the bell rings. */
  private goWith(folk: Remembered, i: number, beside: string, since: number): void {
    const now = since < BELL.rings ? standOf(beside, this.hour) : undefined;
    if (!now || now.away) {
      folk.set(i, 0);
      return;
    }
    const { x, y, z, facing } = now;
    const [s, c] = [Math.sin(facing), Math.cos(facing)];
    // They nod, as to somebody one sees every day.
    const nods = Math.max(0, Math.sin(since * 0.9 + i)) ** 6 * 0.09;
    const step = now.doing === 'walk' ? Math.abs(Math.sin(since * PACE + i)) * BOB : 0;
    folk.move(
      i,
      x + c * BESIDE.aside - s * BESIDE.behind,
      y + step - nods,
      z - s * BESIDE.aside - c * BESIDE.behind,
      facing,
    );
    folk.set(i, Math.min(1, since / 2));
  }

  /** Stands everybody of the past where they are this many seconds after the stroke. */
  private moveFolk(folk: Remembered, since: number, seconds: number): void {
    GHOSTS.forEach((ghost, i) => {
      if (ghost.beside !== undefined) {
        this.goWith(folk, i, ghost.beside, since);
        return;
      }
      const gone = ghost.until !== undefined && this.finished.includes(ghost.until);
      const now = gone ? undefined : ghostAt(ghost, since);
      if (!now) {
        folk.set(i, 0);
        return;
      }
      const { x, y, z, facing, there, walks } = now;
      const step = walks ? Math.abs(Math.sin(seconds * PACE + i)) * BOB : 0;
      const place = { x: FEN_AT.x + x, y, z: FEN_AT.z + z };
      folk.move(i, place.x, y + step, place.z, facing);
      folk.set(i, there);
      if (ghost.lines) this.speakers.push({ id: i, ...place, lines: ghost.lines });
    });
    MISTMERE_FEN.past.dancers.forEach(({ x, z }, i) => {
      const line = 'One, two, three, and mind the wet patch.';
      this.speakers.push({ id: 100 + i, x: FEN_AT.x + x, y: 0, z: FEN_AT.z + z, lines: [line] });
    });
  }

  /** Builds everything once its files are here. They are sent for as a boat comes near. */
  private ready(): boolean {
    if (this.houses) return true;
    const { models } = this;
    models.fetch(PAST);
    if (!models.holds(PACK) || !models.holds(PAST)) return false;

    const at = (x: number, z: number) => ({ x: FEN_AT.x + x, z: FEN_AT.z + z });
    this.houses = new Remembered(
      models,
      OLD_HOUSES.map(
        ({ x, z, turn, variant }): Memory => ({
          model: 'old-house',
          variant,
          ...at(x, z),
          turn: radians(turn),
        }),
      ),
    );
    const turned = radians(TABLE.turn);
    this.folk = new Remembered(models, [
      ...GHOSTS.map(
        ({ as }): Memory =>
          as === 'guest'
            ? { model: 'ghost-guest', ...at(0, 0) }
            : { model: 'ghost-villager', variant: FIGURES[as], ...at(0, 0) },
      ),
      ...MISTMERE_FEN.past.dancers.map(
        ({ x, z, variant }): Memory => ({
          model: 'ghost-dancers',
          variant,
          ...at(x, z),
          y: 0.06,
          spins: true,
        }),
      ),
      { model: 'ghost-supper', ...at(TABLE.x, TABLE.z), y: TABLE.y, turn: turned },
      // The front door of the house under the kettle, with its light on.
      { model: 'ghost-doorway', ...at(KETTLE_DOOR.x, KETTLE_DOOR.z + 0.9), y: 0.6 },
      { model: 'ghost-garlands', ...at(TOWER.x, TOWER.z), turn: Math.PI / 4 },
      // Seven at the table, their feet hidden under it.
      ...DINERS.map((as, i): Memory => {
        const { along, across, turn } = CHAIRS[i] ?? { along: 0, across: 0, turn: 0 };
        return {
          model: 'ghost-villager',
          variant: FIGURES[as],
          ...at(
            TABLE.x + along * Math.cos(turned) + across * Math.sin(turned),
            TABLE.z - along * Math.sin(turned) + across * Math.cos(turned),
          ),
          y: TABLE.y - 0.3,
          turn: turned + radians(turn),
        };
      }),
    ]);
    this.folk.stand.value = 1;
    // Four small lamps on the corners of the tower say how far the bell has rested.
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      const lamp = models.spawn('moon-lamp');
      const spot = at(
        TOWER.x + ((x + z) * 1.62) / Math.SQRT2,
        TOWER.z + ((z - x) * 1.62) / Math.SQRT2,
      );
      lamp.position.set(spot.x, 2.5, spot.z);
      lamp.scale.setScalar(0.7);
      this.restLamps.push(lamp);
      this.group.add(lamp);
    }

    // The bell leans with its tower, to the left of the first camera.
    const lean = LEANS * Math.SQRT1_2;
    const hangs = at(TOWER.x - lean, TOWER.z + lean);
    const bell = models.spawn('belfry-bell');
    for (const part of bell.children) part.position.y = -HANGS_FROM;
    bell.position.set(hangs.x, TOWER.bell + HANGS_FROM, hangs.z);
    bell.rotation.order = 'YXZ';
    bell.rotation.y = Math.PI / 4;
    this.bell = bell;
    const bellAt = { model: 'belfry-bell', ...hangs, y: TOWER.bell } as const;
    this.bells = new Remembered(models, [bellAt]);
    this.bells.wash.value.set(0x33464e);
    this.second = new Remembered(models, [{ ...bellAt, scale: SECOND_SIZE, aside: SECOND_ASIDE }]);
    this.second.wash.value.setRGB(1.5, 1.9, 2.3);

    this.streets = this.buildStreets(MISTMERE_FEN.past.streets);
    this.streets.add(this.buildStripes());
    for (const [id, rows] of Object.entries(MISTMERE_FEN.mended)) {
      const { group } = models.place(rows);
      group.position.set(FEN_AT.x, MENDED_OVER, FEN_AT.z);
      group.visible = this.earned.includes(id);
      this.mended.set(id, group);
      this.group.add(group);
    }
    this.group.add(
      this.houses.group,
      this.folk.group,
      this.bells.group,
      this.second.group,
      bell,
      buildCords(),
      this.streets,
    );
    return true;
  }

  /** The old streets, solid, with a line of light along both sides. They rise out of the water. */
  private buildStreets(rows: readonly Placement[]): THREE.Group {
    const { group } = this.models.place(rows);
    const material = new THREE.MeshBasicNodeMaterial();
    const colour = vertexColor().rgb;
    material.colorNode = colour.mul(vec3(0.5, 0.62, 0.8));
    // Only the edges are as light as this.
    glows(material, colour.mul(step(0.55, colour.r)).mul(vec3(0.4, 0.55, 0.8)));
    material.maskNode = inBlocks(this.streetsUp, 0.5);
    group.traverse((part) => {
      if (part instanceof THREE.Mesh) {
        part.material = material;
        part.castShadow = false;
      }
    });
    group.position.set(FEN_AT.x, 0, FEN_AT.z);
    group.visible = false;
    return group;
  }

  /** The light each sunk lamp once threw to the next, in the air at the height of its glass. */
  private buildStripes(): THREE.Group {
    const material = overlay();
    lay(material, vec3(0.66, 0.85, 1), this.streetsUp.mul(0.8), 0.5);
    const group = new THREE.Group();
    for (const { x, z, shone } of SUNK_LAMPS) {
      const long = Math.hypot(shone.x - x, shone.z - z);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(STRIPE.wide, STRIPE.thick, long),
        material,
      );
      stripe.position.set((x + shone.x) / 2, STRIPE.y, (z + shone.z) / 2);
      stripe.rotation.y = Math.atan2(shone.x - x, shone.z - z);
      stripe.renderOrder = 2;
      // Nobody walks on light.
      stripe.raycast = () => {};
      group.add(stripe);
    }
    return group;
  }

  /** One thin ring of light running out over the water from the tower. */
  private buildRing(): THREE.Mesh {
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const from = positionWorld.xz.sub(vec2(FEN_AT.x + TOWER.x, FEN_AT.z + TOWER.z));
    const off = length(from).sub(this.ringReach).abs();
    const light = vec3(0.81, 0.9, 1);
    material.colorNode = light;
    material.maskNode = off.lessThan(0.22);
    glows(material, light.mul(0.8));
    const plane = new THREE.PlaneGeometry(RING_REACH * 2, RING_REACH * 2);
    plane.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(plane, material);
    mesh.position.set(FEN_AT.x + TOWER.x, 0.3, FEN_AT.z + TOWER.z);
    mesh.renderOrder = 3;
    mesh.visible = false;
    return mesh;
  }
}
