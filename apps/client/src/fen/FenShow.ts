import { MISTMERE_FEN, OLD_HOUSES, TOWER } from '@fishly/content/lanternquay';
import { length, positionWorld, step, uniform, vec2, vec3, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { ModelLibrary, Placement } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import type { LampLevel } from '../sky/lamps';
import { buildCords } from './Cords';
import { LampMap } from './LampMap';
import { FEN_AT, fenLookAt, fenShare, type PlaceLook } from './look';
import { type Memory, Remembered } from './Remembered';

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
/** How long the past lasts, for trying it out by hand until the room rings the bell. */
const LASTS = 120;
/** How far up the bell hangs from, how it leans with its tower, and how far it swings. */
const HANGS_FROM = 1.92;
const LEANS = 0.24;
const SWING = 0.34;
/** The bell nobody can find in the air: how far beside the other, and its size. */
const SECOND_ASIDE = -1.9;
const SECOND_SIZE = 0.82;

/** Lamps that are white. */
const MOONLIT: ReadonlySet<string> = new Set(['offering-shrine', 'moon-lamp', 'lair-lamp']);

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
  private readonly streetsUp = uniform(0);
  private readonly ringReach = uniform(-1);
  private readonly ringMesh: THREE.Mesh;
  private rungAt = -1e6;
  /** Whether the village stands now, so that a new stroke starts from where it is. */
  private risen = 0;
  /** How much of its colour the world loses by it. */
  private grey = 0;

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

  /** Rings the bell, on this page only: a stand-in for the room's until it rings for everybody. */
  ring(seconds: number): void {
    this.rungAt = seconds;
  }

  update(
    camera: THREE.Camera,
    seconds: number,
    delta: number,
    sky: { look: PlaceLook; share: number; rain: number; ruffle: number } | undefined,
  ): void {
    this.group.visible = sky !== undefined && this.ready();
    if (!sky || !this.group.visible) return;
    const since = seconds - this.rungAt;
    const past = since >= 0 && since < LASTS;
    const aim = past && since > 0.5 ? 1 : 0;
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
    if (folk) folk.strength.value = eased * sky.share;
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
    if (streets) streets.visible = eased > 0;
    const out = since / RING_SECONDS;
    this.ringReach.value = out * RING_REACH;
    this.ringMesh.visible = out >= 0 && out < 1;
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
    this.folk = new Remembered(
      models,
      MISTMERE_FEN.past.dancers.map(
        ({ x, z, variant }): Memory => ({
          model: 'ghost-dancers',
          variant,
          ...at(x, z),
          y: 0.06,
          spins: true,
        }),
      ),
    );
    this.folk.stand.value = 1;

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
    material.maskNode = this.streetsUp.greaterThan(bayerThreshold().mul(0.98));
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
