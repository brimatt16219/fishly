import type { BossMessage, BossRecord } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { PlaceLook } from '../fen/look';
import type { LinePicture } from './BossLine';
import type { BossFrame, BossShow } from './BossShow';
import type { HartShow } from './HartShow';
import type { IthmereShow } from './IthmereShow';
import type { RayShow } from './RayShow';
import type { BossView } from './view';

/**
 * The great bosses together, for the page: it asks about a line, a held foot or
 * the camera, and the one the player is at answers. They live far apart, so
 * there is never more than one.
 */
export class BossShows {
  readonly group = new THREE.Group();
  /** What the player has done against any of them, for the book and what it earns. */
  records: readonly BossRecord[] = [];
  readonly all: readonly BossShow[];

  constructor(
    readonly ithmere: IthmereShow,
    readonly hart: HartShow,
    readonly ray: RayShow,
  ) {
    this.all = [ithmere, hart, ray];
    this.group.name = 'bosses';
    this.group.add(ithmere.group, hart.group, ray.group);
  }

  /** What the sea has no reflection of. */
  get unmirrored(): THREE.Object3D[] {
    const { ithmere, hart, ray } = this;
    const flat = [ray.marks.group, ray.ray.light];
    return [ithmere.marks.group, ithmere.lair.group, hart.group, ...flat];
  }

  private get fighting(): BossShow | undefined {
    return this.all.find((one) => one.isFighting);
  }

  get isFighting(): boolean {
    return this.fighting !== undefined;
  }
  get isHeld(): boolean {
    return this.all.some((one) => one.isHeld);
  }
  get isDown(): boolean {
    return this.all.some((one) => one.isDown);
  }
  get isReeling(): boolean {
    return this.all.some((one) => one.isReeling);
  }
  /** How far the picture is raised on a phone. */
  get raise(): number {
    return this.ithmere.raise + this.hart.raise + this.ray.raise;
  }

  press(): void {
    this.fighting?.press();
  }

  picture(): LinePicture | undefined {
    for (const { line } of this.all) {
      const picture = line.picture();
      if (picture) return picture;
    }
    return undefined;
  }

  /** What a line is fast to that is out on one of them. */
  hook(out: THREE.Vector3): THREE.Vector3 {
    const one = this.all.find(({ line }) => line.isOut) ?? this.fighting ?? this.ithmere;
    one.headAt(out);
    if (one === this.ithmere) out.y -= 1.6;
    return out;
  }

  focus(focus: THREE.Vector3, share: number): void {
    for (const one of this.all) one.focus(focus, share);
  }

  tintFen(look: PlaceLook): PlaceLook {
    return this.ithmere.tint(look);
  }
  tintReach(look: PlaceLook): PlaceLook {
    return this.hart.tint(look);
  }

  hear(which: 'ithmere' | 'hart' | 'ray', message: BossMessage): void {
    if (message.type === 'records') this.records = message.records;
    this[which].receive(message);
  }

  update(
    { boss, hart, ray }: { boss?: BossView; hart?: BossView; ray?: BossView },
    frame: BossFrame,
  ): void {
    this.ithmere.update(boss, frame);
    // Under the other's meter, if both of them are on their way at once.
    const below = this.ithmere.hud.stir.hidden ? 0 : this.ithmere.hud.stir.offsetHeight + 4;
    this.hart.update(hart, { ...frame, under: frame.under + below });
    const beside = this.hart.hud.stir.hidden ? 0 : this.hart.hud.stir.offsetHeight + 4;
    this.ray.update(ray, { ...frame, under: frame.under + below + beside });
  }

  setScreen(width: number, pixel: number, ratio: number): void {
    for (const { hud } of this.all) hud.setScreen(width, pixel, ratio);
  }

  /** Puts what lies over the picture into the page. */
  mount(): void {
    for (const { hud } of this.all) document.body.append(hud.heads, hud.top, hud.line, hud.stir);
  }

  clear(): void {
    for (const one of this.all) one.clear();
  }
}
