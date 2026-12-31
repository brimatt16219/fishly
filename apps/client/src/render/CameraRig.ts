import * as THREE from 'three/webgpu';
import { UNMIRRORED } from './mirror';
import { snapToGrid } from './snap';

/** Game pixels per metre of world. A character is about 29 game pixels tall. */
export const PIXELS_PER_METRE = 16;

/** How steeply the camera looks down, in radians below horizontal. */
export const CAMERA_PITCH = THREE.MathUtils.degToRad(32);
const PITCH = CAMERA_PITCH;
/** How far the camera stands from what it looks at, at the least, in metres. */
const DISTANCE = 60;
/** The tallest thing that is still whole at the foot of the picture, in metres (the great dome of Gracefall), and how far past the middle is drawn. */
const TALLEST = 84;
const BEYOND = 100;
const YAW_STEP = Math.PI / 4;
const TURN_SECONDS = 0.28;
const nearestStep = (yaw: number): number => Math.round(yaw / YAW_STEP) * YAW_STEP;

/**
 * The game camera: no perspective, looking down at an angle, turned freely by
 * the player or in steps of 45 degrees, and sitting on the game-pixel grid.
 *
 * Without perspective every pixel moves by the same amount when the camera
 * moves, so snapping the camera to the grid keeps the whole picture stable.
 * `offset` holds what the snap removed; the pipeline slides the scaled-up
 * picture by it so motion stays smooth.
 */
export class CameraRig {
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160);
  /** The point the camera follows. Set this freely; it is not snapped. */
  readonly focus = new THREE.Vector3();
  /** What snapping removed, in game pixels along screen right and up. */
  readonly offset = new THREE.Vector2();
  /**
   * Whole game pixels to move the view by, across and up, on top of where it
   * follows: a shake. Whole pixels only, so nothing in the picture blurs.
   */
  readonly nudge = new THREE.Vector2();

  /**
   * How much nearer than usual the camera is, as a whole number, so each
   * metre covers more game pixels and nothing blurs. The character creator
   * uses 3, to show faces.
   */
  private zoom = 1;
  /**
   * Moves the followed point this share of the view's height up the screen,
   * to leave room for a panel below it.
   */
  raise = 0;
  private viewWidth = 1;
  private viewHeight = 1;
  private distance = DISTANCE;

  private yaw = YAW_STEP;
  private turnFrom = YAW_STEP;
  private turnTo = YAW_STEP;
  private turnTime = TURN_SECONDS;

  private readonly direction = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly snappedFocus = new THREE.Vector3();

  constructor() {
    this.camera.layers.enable(UNMIRRORED);
  }

  /** Sets how many game pixels the camera sees. */
  setViewSize(widthPixels: number, heightPixels: number): void {
    this.viewWidth = widthPixels;
    this.viewHeight = heightPixels;
    const halfWidth = widthPixels / this.pixelsPerMetre / 2;
    const halfHeight = heightPixels / this.pixelsPerMetre / 2;
    this.camera.left = -halfWidth;
    this.camera.right = halfWidth;
    this.camera.top = halfHeight;
    this.camera.bottom = -halfHeight;
    // A tall picture looks at ground close under the camera, where a tower would
    // stand higher than the camera does. Without perspective nothing but that
    // changes with the distance.
    this.distance = Math.max(
      DISTANCE,
      Math.ceil(halfHeight / Math.tan(PITCH) + TALLEST / Math.sin(PITCH)),
    );
    this.camera.updateProjectionMatrix();
  }

  /** How much farther off than what it looks at the sea in the middle of the picture lies, level with the sea: a long way from the top of a mountain. */
  get overlook(): number {
    return Math.max(0, this.focus.y) / Math.tan(PITCH);
  }

  /** The spot of the sea in the middle of the picture, or, by a share, one on the way there from what the camera looks at. */
  seaInView(into: THREE.Vector3, share = 1): THREE.Vector3 {
    const past = this.overlook * share;
    return into.set(
      this.focus.x - Math.sin(this.yaw) * past,
      0,
      this.focus.z - Math.cos(this.yaw) * past,
    );
  }

  /** Which way the camera looks from, about the upright axis, in radians. */
  get yawAngle(): number {
    return this.yaw;
  }

  /** Game pixels per metre at the current zoom. */
  get pixelsPerMetre(): number {
    return PIXELS_PER_METRE * this.zoom;
  }

  /** How many times nearer than usual it is. */
  get magnified(): number {
    return this.zoom;
  }

  /** How much of the world the picture spans at the usual view, in metres. */
  get span(): { width: number; height: number } {
    return {
      width: this.viewWidth / PIXELS_PER_METRE,
      height: this.viewHeight / PIXELS_PER_METRE,
    };
  }

  /** How far from the middle of the picture ground at sea level is seen, in metres, whichever way it is turned. */
  get reach(): number {
    const { camera } = this;
    return Math.hypot(camera.right, camera.top / Math.sin(PITCH));
  }

  /** Brings the camera nearer by a whole number of times; 1 is the usual view. */
  setZoom(times: number): void {
    this.zoom = Math.max(1, Math.round(times));
    this.setViewSize(this.viewWidth, this.viewHeight);
  }

  /**
   * Swings round until as little as may be stands between the camera and what
   * it looks at: `block` is where the thing in the way is, seen from there.
   * Gives the steps turned, to turn back by afterwards.
   */
  turnClearOf(block: { x: number; z: number }): number {
    let best = 0;
    let most = Number.NEGATIVE_INFINITY;
    // The nearest side wins when two are as clear.
    for (const steps of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const yaw = this.turnTo + steps * YAW_STEP;
      const clear = -(Math.sin(yaw) * block.x + Math.cos(yaw) * block.z);
      if (clear > most + 1e-6) {
        most = clear;
        best = steps;
      }
    }
    if (best !== 0) this.turn(best);
    return best;
  }

  /** Turns this many steps of 45 degrees: 1 for clockwise seen from above, -1 for the other way. */
  turn(steps: number): void {
    this.turnTowards(this.turnTo + steps * YAW_STEP);
  }

  /** Turns the shorter way to look from an angle about the upright axis, in radians. */
  face(yaw: number): void {
    const whole = Math.PI * 2;
    const by = (((yaw - this.turnTo) % whole) + whole * 1.5) % whole;
    this.turnTowards(this.turnTo + by - Math.PI);
  }

  /** Turns at once by an angle, as a hand on the camera does. A turn on its way ends there. */
  swing(radians: number): void {
    this.yaw += radians;
    this.turnTo = this.yaw;
    this.turnTime = TURN_SECONDS;
  }

  /** Turns to the nearest step of 45 degrees, where edges are drawn cleanest. */
  straighten(): void {
    if (!this.isStraight) this.turnTowards(nearestStep(this.turnTo));
  }

  /** Whether it is at a step of 45 degrees, or on its way to one. */
  get isStraight(): boolean {
    return Math.abs(this.turnTo - nearestStep(this.turnTo)) < 1e-4;
  }

  private turnTowards(yaw: number): void {
    this.turnFrom = this.yaw;
    this.turnTo = yaw;
    this.turnTime = 0;
  }

  get isTurning(): boolean {
    return this.turnTime < TURN_SECONDS;
  }

  /** Horizontal direction that "up the screen" points along. */
  forward(out: THREE.Vector3): THREE.Vector3 {
    return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }

  /** Horizontal direction that "right on the screen" points along. */
  rightward(out: THREE.Vector3): THREE.Vector3 {
    return out.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
  }

  update(deltaSeconds: number): void {
    if (this.isTurning) {
      this.turnTime = Math.min(TURN_SECONDS, this.turnTime + deltaSeconds);
      const t = this.turnTime / TURN_SECONDS;
      const eased = t * t * (3 - 2 * t);
      this.yaw = this.turnFrom + (this.turnTo - this.turnFrom) * eased;
    }

    // From high up the sea lies deeper in the picture, and is drawn all the same.
    const deeper = Math.ceil(Math.max(0, this.focus.y) / Math.sin(PITCH) / 10) * 10;
    const far = this.distance + BEYOND + deeper;
    if (this.camera.far !== far) {
      this.camera.far = far;
      this.camera.updateProjectionMatrix();
    }

    const cosPitch = Math.cos(PITCH);
    this.direction.set(
      Math.sin(this.yaw) * cosPitch,
      Math.sin(PITCH),
      Math.cos(this.yaw) * cosPitch,
    );

    // Point the camera first, to learn which way its right and up axes face.
    this.camera.position.copy(this.focus).addScaledVector(this.direction, this.distance);
    this.camera.lookAt(this.focus);
    this.camera.updateMatrixWorld();
    this.right.setFromMatrixColumn(this.camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(this.camera.matrixWorld, 1);

    // Snap along those axes. The grid is fixed to the world, so still objects
    // always land on the same game pixels wherever the camera is.
    const perMetre = this.pixelsPerMetre;
    const lift = (this.raise * this.viewHeight) / perMetre;
    const alongRight = snapToGrid(this.focus.dot(this.right), perMetre);
    const alongUp = snapToGrid(this.focus.dot(this.up) - lift, perMetre);
    this.offset.set(alongRight.remainder, alongUp.remainder);

    this.snappedFocus
      .copy(this.focus)
      .addScaledVector(this.up, -lift)
      .addScaledVector(this.right, -alongRight.remainder / perMetre)
      .addScaledVector(this.up, -alongUp.remainder / perMetre)
      .addScaledVector(this.right, Math.round(this.nudge.x) / perMetre)
      .addScaledVector(this.up, Math.round(this.nudge.y) / perMetre);
    this.camera.position.copy(this.snappedFocus).addScaledVector(this.direction, this.distance);
    this.camera.updateMatrixWorld();
  }
}
