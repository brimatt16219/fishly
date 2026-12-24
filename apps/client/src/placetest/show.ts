import type { PlaceNews, PlaceRequest, PlaceView, Someone, StandsAt } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import type { Character } from '../character/Character';
import type { HudView } from '../playtest/PlaytestHud';
import type { CameraRig } from '../render/CameraRig';

/** What each of the plain tests is given of the page. */
export interface PlaceStage {
  ownId(): string | undefined;
  ask(request: PlaceRequest): void;
  play(effect: Effect): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** Whole pixels, and nothing for whoever asks for less. */
  shake(pixels: number, seconds: number): void;
  isCalm(): boolean;
  /** The player's own figure, and where it stands in the world. */
  character: Character;
  player: THREE.Vector3;
  rig: CameraRig;
  canvas: HTMLCanvasElement;
  /** Where people who are not the player are drawn: made as they come, and gone as they leave. */
  figure(id: string): THREE.Object3D;
}

export interface PlaceFrame {
  /** Seconds on the room's clock, as well as the page knows it. */
  t: number;
  delta: number;
  held: boolean;
  /** Whether that is new in this frame. */
  pressed: boolean;
  released: boolean;
  /** Where the stick or the keys push over the ground, up to 1 long. */
  push: { x: number; z: number };
}

export interface PlaceShow<View extends PlaceView = PlaceView> {
  readonly root: THREE.Group;
  /** Whether more of the world is shown, how much nearer, and whether the player is out of sight. */
  readonly wide: boolean;
  readonly zoom: number;
  readonly hides: boolean;
  tell(view: View, t: number): void;
  people(people: readonly Someone[], t: number): void;
  news(news: PlaceNews): void;
  put?(at: StandsAt): void;
  /** Moves the player on. Gives how far their legs went and which way they face now. */
  walk(frame: PlaceFrame): { moved: number; facing: number };
  /** Where the camera looks, in the world. */
  focus(out: THREE.Vector3, delta: number): void;
  /** Draws a frame, and says what is to be done. */
  update(frame: PlaceFrame): HudView;
  /** The thumb's button, when it is not the great one. */
  press?(): void;
  close(): void;
}

export const GOOD = '#8fd694';
export const WARN = '#ffd84a';
export const BAD = '#ff6a5a';
export const PALE = '#cfe4ff';

/** Everything that swings here moves on twos. */
export const onTwos = (t: number): number => Math.floor(t * 12) / 12;
