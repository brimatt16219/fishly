import { BONES, PARTS } from '@fishly/content';
import { type Hole, type MidwayMessage, nextPiece, pitAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';

const PACK = 'bones';
const DRAWN_WITHIN = 60;
/** The top of the slab over the ground, and how many seconds the beast is up once it is whole. */
const SLAB_TOP = 0.52;
const UP = 7;
/** Where the tail joins the ribs, along the beast. */
const TAIL = -0.52;

export interface DigOptions {
  models: ModelLibrary;
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: { type: 'dig' } | { type: 'lay' }) => void;
  stopFishing: () => void;
  /** So many of a part are in the player's pouch. */
  partsHeld: (id: string) => number;
}

const nameOf = (bone: string | undefined) => PARTS.find(({ id }) => id === bone)?.name ?? 'A bone';

/** The pits of Old Daylight with the holes that this player dug today, and the beast on its slab. */
export class DigShow {
  readonly group = new THREE.Group();
  private holes: readonly Hole[] = [];
  private readonly shown = new Map<string, THREE.Object3D>();
  private readonly beast = new THREE.Group();
  private readonly pieces: THREE.Object3D[] = [];
  private laid = 0;
  private upFrom: number | 'now' | undefined;

  constructor(private readonly options: DigOptions) {
    this.group.name = 'digs';
    const { slab } = BONES;
    this.beast.position.set(slab.x, BONES.y + SLAB_TOP, slab.z);
    this.beast.rotation.y = THREE.MathUtils.degToRad(slab.turn);
    this.group.add(this.beast);
  }

  clear(): void {
    this.holes = [];
  }

  hear(message: Extract<MidwayMessage, { type: 'holes' | 'dug' | 'beast' }>): void {
    if (message.type === 'holes') this.holes = message.holes;
    else if (message.type === 'dug') this.heardDug(message);
    else this.heardBeast(message);
  }

  private heardDug({ near, bone, bones, first }: Extract<MidwayMessage, { type: 'dug' }>): void {
    const { rest, say } = this.options;
    const { words } = BONES;
    const hole = this.holes.at(-1);
    const pit = BONES.pits.find(({ id }) => id === hole?.pit);
    if (hole && pit) {
      rest(near === 3 ? 'boneUp' : 'spade', pit.x + hole.x, pit.z + hole.z, near);
    }
    if (near < 3) {
      say([words.cold, words.warm, words.hot][near] ?? '');
      return;
    }
    const more = (bones ?? 1) > 1 ? ` ${words.second}` : '';
    say(`${nameOf(bone)}, for your pouch.${more}${first ? ` ${words.first}` : ''}`, 8);
  }

  private heardBeast({ laid, piece, paid }: Extract<MidwayMessage, { type: 'beast' }>): void {
    const { rest, say } = this.options;
    const { words, slab, beast } = BONES;
    this.laid = laid;
    if (piece === undefined) return;
    rest('boneUp', slab.x, slab.z);
    if (paid) {
      this.upFrom = 'now';
      say(
        `${words.whole} You got ${paid.coins.toLocaleString('en')} coins and ${paid.xp.toLocaleString('en')} XP.`,
        14,
      );
      return;
    }
    const name = beast.find(({ id }) => id === piece)?.name ?? '';
    say(`You lay ${name}. ${laid} of ${beast.length}.`, 5);
  }

  use(x: number, z: number): TrapUse | undefined {
    const pit = pitAt(BONES, x, z);
    if (pit) {
      if (this.holes.some((hole) => hole.pit === pit.id && hole.near === 3)) return undefined;
      return { label: 'Dig here', away: 0, use: () => this.send('dig') };
    }
    const { slab } = BONES;
    const away = Math.hypot(slab.x - x, slab.z - z);
    const piece = nextPiece(BONES, this.laid);
    if (away > slab.reach || !piece) return undefined;
    const held = Math.min(piece.count, this.options.partsHeld(piece.bone));
    return {
      label: `Lay ${piece.name}: ${held}/${piece.count} ${nameOf(piece.bone)}`,
      away,
      use: () => this.send('lay'),
    };
  }

  update(seconds: number, player: THREE.Vector3): void {
    const { pits, slab } = BONES;
    const isNear = [...pits, slab].some(
      ({ x, z }) => Math.hypot(x - player.x, z - player.z) < DRAWN_WITHIN,
    );
    this.group.visible = isNear;
    if (!isNear) return;
    if (!this.options.models.holds(PACK)) {
      this.options.models.fetch(PACK);
      return;
    }
    this.showHoles();
    this.showBeast(seconds);
  }

  private send(type: 'dig' | 'lay'): void {
    this.options.stopFishing();
    this.options.ask({ type });
  }

  private showHoles(): void {
    const wanted = new Map(
      this.holes.map((hole) => [[hole.pit, hole.x, hole.z, hole.near].join(), hole]),
    );
    for (const [key, model] of this.shown) {
      if (wanted.has(key)) continue;
      this.group.remove(model);
      this.shown.delete(key);
    }
    for (const [key, hole] of wanted) {
      const pit = BONES.pits.find(({ id }) => id === hole.pit);
      if (!pit || this.shown.has(key)) continue;
      const model = this.options.models.spawn('bone-hole', hole.near);
      model.position.set(pit.x + hole.x, BONES.y + 0.03, pit.z + hole.z);
      model.rotation.y = hole.x * 7 + hole.z * 3;
      this.group.add(model);
      this.shown.set(key, model);
    }
  }

  private showBeast(seconds: number): void {
    while (this.pieces.length < this.laid) {
      const piece = this.options.models.spawn('old-beast', this.pieces.length);
      this.pieces.push(piece);
      this.beast.add(piece);
    }
    if (this.upFrom === 'now') this.upFrom = seconds;
    const since = this.upFrom === undefined ? UP : seconds - this.upFrom;
    const up = since < UP ? Math.min(1, since * 1.5, (UP - since) * 1.5) : 0;
    this.beast.position.y = BONES.y + SLAB_TOP + up * 0.22;
    const tail = this.pieces[3];
    if (!tail) return;
    // It wags fast while it is up, and once in a while in its sleep.
    const dreams = this.laid === BONES.beast.length && seconds % 9 < 1;
    const way = up > 0 ? Math.sin(seconds * 14) * 0.5 : dreams ? Math.sin(seconds * 9) * 0.2 : 0;
    tail.rotation.y = way;
    tail.position.set(TAIL - TAIL * Math.cos(way), 0, TAIL * Math.sin(way));
  }
}
