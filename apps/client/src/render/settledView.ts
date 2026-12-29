import * as THREE from 'three/webgpu';

/**
 * How far things that are endlessly far off go across the picture as the camera
 * turns, in metres of picture for each radian: at the usual view a quarter turn is
 * about two thirds of a wide picture.
 */
export const TURN_SLIDES = 16;
/** What lies across the picture is moved by whole steps of so many metres, or its rows would leave the grid of pixels. */
const STEP = 1 / 8;
/** Which way the game looks from when it begins: there the sky lies as it is drawn. */
export const FIRST_YAW = Math.PI / 4;

const whole = Math.PI * 2;
/** An angle, the short way round. */
const short = (angle: number): number => ((((angle + Math.PI) % whole) + whole) % whole) - Math.PI;

/**
 * Where patterns lie that always face the picture, such as streaks and the
 * mirrored sky: measured across and up the screen, in metres.
 *
 * Measured from the world alone they stay put as the player walks, but any turn of
 * the camera would swing them round the middle of the sea, hundreds of metres in a
 * moment. So whatever a turn moves is taken back, as seen at the middle of the
 * picture. `turned` is for the sky alone, which goes by as the camera turns.
 */
export class SettledView {
  /** To be added to where a spot is across and up the screen, by the camera's view of the world. */
  readonly shift = new THREE.Vector2();
  /** The middle of the picture, measured so. */
  readonly middle = new THREE.Vector2();
  /** How far the camera has turned from how the game begins, in radians, however often round. */
  turned = 0;

  private readonly raw = new THREE.Vector2();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly at = new THREE.Vector3();
  private yaw: number | undefined;

  /** The same turn, the short way round: where a single thing in the sky lies. */
  get bearing(): number {
    return short(this.turned);
  }

  update(camera: THREE.Camera): void {
    const { right, up, at, raw } = this;
    const lastRight = right.clone();
    const lastUp = up.clone();
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    at.setFromMatrixPosition(camera.matrixWorld);
    const yaw = Math.atan2(-right.z, right.x);
    if (this.yaw === undefined) this.turned = short(yaw - FIRST_YAW);
    else if (Math.abs(short(yaw - this.yaw)) > 1e-6) {
      this.turned += short(yaw - this.yaw);
      // The ground in the middle of the picture, which the camera turns about.
      const ahead = right.clone().cross(up);
      const ground = at.clone().addScaledVector(ahead, -at.y / ahead.y);
      raw.x += ground.dot(lastRight) - ground.dot(right);
      raw.y += ground.dot(lastUp) - ground.dot(up);
    } else {
      // The same turn to the last digit, or rounding would add up.
      right.copy(lastRight);
      up.copy(lastUp);
    }
    this.yaw = yaw;
    this.shift.set(Math.round(raw.x / STEP) * STEP, Math.round(raw.y / STEP) * STEP);
    this.middle.set(at.dot(right) + raw.x, at.dot(up) + raw.y);
  }
}

/** The one of the game's own camera. */
export const settledView = new SettledView();
