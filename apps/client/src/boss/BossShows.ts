import type { BossMessage, BossRecord } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { PlaceLook } from '../fen/look';
import type { BellShow } from './BellShow';
import type { LinePicture } from './BossLine';
import type { BossFrame, BossShow } from './BossShow';
import type { HartShow } from './HartShow';
import type { IthmereShow } from './IthmereShow';
import type { RayShow } from './RayShow';
import type { StillShow } from './StillShow';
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
  /** CSS pixels: how much room the meters of those on their way take. */
  stirs = 0;
  readonly all: readonly BossShow[];

  constructor(
    readonly ithmere: IthmereShow,
    readonly hart: HartShow,
    readonly ray: RayShow,
    readonly crab: BellShow,
    readonly still: StillShow,
  ) {
    this.all = [ithmere, hart, ray, crab, still];
    this.group.name = 'bosses';
    this.group.add(ithmere.group, hart.group, ray.group, crab.group, still.group);
  }

  /** What the sea has no reflection of. */
  get unmirrored(): THREE.Object3D[] {
    const { ithmere, hart, ray, crab, still } = this;
    const flat = [ray.marks.group, ray.ray.light, ...crab.flat, ...still.flat];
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
  /** A line is out on one that is answered with a song, and not with a bar. */
  get isSinging(): boolean {
    return this.all.some((one) => one.isReeling && one.sings);
  }
  /** How far the picture is raised on a phone. */
  get raise(): number {
    return (
      this.ithmere.raise + this.hart.raise + this.ray.raise + this.crab.raise + this.still.raise
    );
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

  hear(which: 'ithmere' | 'hart' | 'ray' | 'crab' | 'still', message: BossMessage): void {
    if (message.type === 'records') this.records = message.records;
    this[which].receive(message);
  }

  update(
    views: { boss?: BossView; hart?: BossView; ray?: BossView; crab?: BossView; still?: BossView },
    frame: BossFrame,
  ): void {
    const { boss, hart, ray, crab, still } = views;
    // Each under the others' meters, if several of them are on their way at once.
    let { under } = frame;
    this.all.forEach((one, i) => {
      one.update([boss, hart, ray, crab, still][i], { ...frame, under });
      const { stir } = one.hud;
      if (!stir.hidden) under += stir.offsetHeight + 4;
    });
    this.stirs = under - frame.under;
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
