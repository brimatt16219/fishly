import type { Ware, WareStand } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** Built once a player is this near a stall, and taken down beyond the other, in metres. */
const STANDS_WITHIN = 45;
const GONE_BEYOND = 60;
/** How near a thing its name and price show. */
const READ_WITHIN = 2.4;
/** A rod's butt under the hand it is built round. */
const BUTT = 0.35;

/** What the tag over a thing says. */
export interface WareWords {
  name: string;
  /** What it costs, or that it is theirs. */
  price: HTMLElement | string;
  /** Changes whenever the rest does. */
  key: string;
}

export interface WaresOptions {
  models: ModelLibrary;
  /** A bobber as it hangs on a line. */
  bobber: (id: string) => THREE.Object3D;
  /** Somebody's coat on a stand, or nothing while its models are on their way. */
  gear: (id: string) => THREE.Object3D | undefined;
  /** Something of Undersold's that is none of these, or nothing while its model is on its way. */
  other: (ware: Ware) => THREE.Object3D | undefined;
  /** Whether a stand's things lie there now: some take turns by the night. */
  lies: (stand: WareStand) => boolean;
  /** How high the ground is at a spot. */
  ground: (x: number, z: number) => number | undefined;
  words: (ware: Ware, stand: WareStand) => WareWords;
  /** Opens the shop on that thing. */
  open: (stand: WareStand, ware: Ware) => void;
  /** Its tags tell more than a price: they may take two lines. */
  tells?: true;
  /** The layer over the game that names stand in. */
  names: HTMLElement;
}

/** A thing that a player can read the name of now. */
export interface WareHere {
  stand: WareStand;
  ware: Ware;
}

/** How high the shoulders and the belt of a coat hang on its stand, in metres. */
const COAT_HANGS = 0.72;

/** A coat with nobody in it. Nothing while its models are on their way. */
export function coatOnStand(models: ModelLibrary, id: string): THREE.Object3D | undefined {
  const parts = ['torso', 'hips']
    .map((limb) => `gear-${id}-${limb}`)
    .filter((one) => models.has(one));
  if (!parts.every((one) => models.ready(one))) return undefined;
  const coat = new THREE.Group();
  for (const part of parts) {
    const piece = models.spawn(part);
    piece.position.y = COAT_HANGS;
    coat.add(piece);
  }
  return new THREE.Group().add(coat);
}

const RADIANS = Math.PI / 180;

/** Things for sale at the stalls, and a tag over the nearest with its name and price. */
export class Wares {
  readonly group = new THREE.Group();
  /** The thing whose tag is up, if any. */
  near: WareHere | undefined;
  private readonly built = new Map<WareStand, THREE.Group>();
  private readonly tag = document.createElement('button');
  private said = '';
  private readonly point = new THREE.Vector3();

  constructor(
    private stands: readonly WareStand[],
    private readonly options: WaresOptions,
  ) {
    this.group.name = 'wares';
    this.tag.type = 'button';
    this.tag.className = options.tells ? 'ware-tag tells' : 'ware-tag';
    this.tag.hidden = true;
    // The thing itself is reached by the button of the shop, which opens on it.
    this.tag.tabIndex = -1;
    this.tag.addEventListener('click', () => {
      if (this.near) options.open(this.near.stand, this.near.ware);
    });
    // A press on it is not a cast.
    for (const type of ['pointerdown', 'mousedown', 'touchstart'] as const) {
      this.tag.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
    }
    options.names.append(this.tag);
  }

  /** Other things in place of these, for trying out where they stand. */
  show(stands: readonly WareStand[]): void {
    for (const group of this.built.values()) this.group.remove(group);
    this.built.clear();
    this.stands = stands;
  }

  /** `player` is where the player stands, or undefined while they are in no place to shop. */
  update(
    player: THREE.Vector3 | undefined,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
    isFree: boolean,
  ): void {
    this.near = undefined;
    let nearest = READ_WITHIN;
    for (const stand of this.stands) {
      const away =
        player && this.options.lies(stand)
          ? Math.hypot(stand.x - player.x, stand.z - player.z)
          : Number.POSITIVE_INFINITY;
      this.attend(stand, away);
      if (!player || away > stand.reach + READ_WITHIN || !this.built.has(stand)) continue;
      for (const ware of stand.wares) {
        const far = Math.hypot(stand.x + ware.x - player.x, stand.z + ware.z - player.z);
        if (far >= nearest) continue;
        nearest = far;
        this.near = { stand, ware };
      }
    }
    this.showTag(camera, canvas, isFree);
  }

  private attend(stand: WareStand, away: number): void {
    const built = this.built.get(stand);
    if (built) {
      if (away <= GONE_BEYOND) return;
      this.group.remove(built);
      this.built.delete(stand);
      return;
    }
    if (away > STANDS_WITHIN) return;
    const ground = this.options.ground(stand.x, stand.z);
    if (ground === undefined) return;
    const group = new THREE.Group();
    group.position.set(stand.x, ground, stand.z);
    for (const ware of stand.wares) {
      const object = this.make(ware);
      // A file is still on its way: the stall is filled at once, when all of it is here.
      if (!object) return;
      group.add(object);
    }
    this.group.add(group);
    this.built.set(stand, group);
  }

  private make(ware: Ware): THREE.Object3D | undefined {
    const { models, bobber, gear, other } = this.options;
    const { kind, id, x, y, z, turn = 0, lean = 0, scale = 1, on } = ware;
    const whole = new THREE.Group();
    whole.position.set(x, 0, z);
    whole.rotation.y = turn * RADIANS;
    if (on) {
      if (!models.ready(on)) return undefined;
      whole.add(models.spawn(on));
    }
    if (kind === 'bait') {
      whole.position.y = y;
      return whole;
    }
    let object: THREE.Object3D | undefined;
    if (kind === 'rod') {
      if (!models.ready(id)) return undefined;
      object = models.spawn(id);
      // Built lying along +z, as a hand holds it.
      object.rotation.x = (-90 - lean) * RADIANS;
      object.position.y = BUTT * scale;
    } else if (kind === 'bobber') object = bobber(id);
    else object = kind === 'gear' ? gear(id) : other(ware);
    if (!object) return undefined;
    object.position.y += y;
    object.scale.setScalar(scale);
    whole.add(object);
    return whole;
  }

  private showTag(camera: THREE.Camera, canvas: HTMLCanvasElement, isFree: boolean): void {
    const { near, tag } = this;
    const isShown = near !== undefined && isFree;
    if (tag.hidden === isShown) tag.hidden = !isShown;
    if (!isShown) return;
    const { stand, ware } = near;
    const words = this.options.words(ware, stand);
    if (words.key !== this.said) {
      this.said = words.key;
      const name = document.createElement('span');
      name.textContent = words.name;
      tag.replaceChildren(name, words.price);
    }
    const tall = ware.kind === 'rod' ? 2.2 : ware.kind === 'gear' ? 1.6 : 0.9;
    const ground = this.built.get(stand)?.position.y ?? 0;
    this.point
      .set(stand.x + ware.x, ground + ware.y + tall * (ware.scale ?? 1), stand.z + ware.z)
      .project(camera);
    const box = canvas.getBoundingClientRect();
    const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
    const y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
    tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
}
