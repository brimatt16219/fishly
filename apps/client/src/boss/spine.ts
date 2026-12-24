import * as THREE from 'three/webgpu';

/**
 * Where the lengths of the serpent's body go. Its neck is one smooth curve
 * from the bed to the head; the rest of it shows as humps that lie in a ring,
 * and the body runs through each of them as a rope runs over a wheel.
 */

export interface Length {
  at: THREE.Vector3;
  /** Towards the head. */
  ahead: THREE.Vector3;
  /** Which way its back is, about. */
  back: THREE.Vector3;
}

/** From 0 to 1, starting and stopping gently. */
export const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

/** A point on a curve between two ends, drawn towards a handle for each. */
export function bezier(
  points: readonly [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3],
  t: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const [p0, p1, p2, p3] = points;
  const s = 1 - t;
  return out
    .copy(p0)
    .multiplyScalar(s * s * s)
    .addScaledVector(p1, 3 * s * s * t)
    .addScaledVector(p2, 3 * s * t * t)
    .addScaledVector(p3, t * t * t);
}

/**
 * Lays lengths along a curve from its far end down, `every` metres apart, so
 * that the one under the head never leaves it however the curve grows.
 * Gives how many there was room for.
 */
export function layAlong(
  curve: (t: number, out: THREE.Vector3) => THREE.Vector3,
  every: number,
  back: THREE.Vector3,
  into: Length[],
  from: number,
): number {
  const pieces = 48;
  let count = 0;
  /** Metres walked from the head's end, and where the next length goes. */
  let walked = 0;
  let due = every / 2;
  curve(1, a);
  for (let i = pieces - 1; i >= 0; i--) {
    curve(i / pieces, b);
    const far = a.distanceTo(b);
    for (; due <= walked + far && from + count < into.length; due += every) {
      const length = into[from + count] as Length;
      length.at.lerpVectors(a, b, (due - walked) / far);
      length.ahead.subVectors(a, b).normalize();
      length.back.copy(back);
      count++;
    }
    walked += far;
    a.copy(b);
  }
  return count;
}

/** One hump: an arch over the water along a ring round the basin. */
export interface Hump {
  /** The way its middle lies from the middle of the basin, and how far. */
  angle: number;
  radius: number;
  /** Metres along the ring from where it leaves the water to where it goes in again. */
  long: number;
  /** How high its top is, and how deep its ends are. */
  top: number;
  deep: number;
}

/** A spot on a hump: 0 where the body comes up and 1 where it goes down. */
export function onHump(hump: Hump, t: number, out: THREE.Vector3): THREE.Vector3 {
  const angle = hump.angle + ((t - 0.5) * hump.long) / hump.radius;
  const over = 1 - (2 * t - 1) * (2 * t - 1);
  return out.set(
    Math.sin(angle) * hump.radius,
    -hump.deep + (hump.top + hump.deep) * over,
    Math.cos(angle) * hump.radius,
  );
}

/** Lays lengths along a hump, `run` metres on: they come up at one end and go down at the other. */
export function layHump(
  hump: Hump,
  every: number,
  run: number,
  into: Length[],
  from: number,
): number {
  const count = Math.min(into.length - from, Math.ceil(hump.long / every));
  const off = (((run / every) % 1) + 1) % 1;
  for (let i = 0; i < count; i++) {
    const length = into[from + i] as Length;
    const t = Math.min(1, ((i + off) * every) / hump.long);
    onHump(hump, t, length.at);
    onHump(hump, Math.min(1.02, t + 0.02), b);
    onHump(hump, t - 0.02, c);
    length.ahead.subVectors(b, c).normalize();
    length.back.set(0, 1, 0);
  }
  return count;
}

const [side, up, basis] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4()];

/** A length's place and way as a matrix: its head end ahead, its back about where it should be. */
export function matrixOf({ at, ahead, back }: Length, size: number, out: THREE.Matrix4): void {
  side.crossVectors(back, ahead);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();
  up.crossVectors(ahead, side);
  basis.makeBasis(side, up, ahead);
  out.copy(basis).scale(c.setScalar(size)).setPosition(at);
}

/**
 * Follows a target as something heavy does: it starts slowly, arrives without
 * overshooting, and carries its speed when the target moves on. `within` is
 * about the seconds it takes.
 */
export class Heavy {
  speed = 0;
  constructor(public value: number) {}

  to(target: number, within: number, delta: number): number {
    const rate = 2 / Math.max(0.01, within);
    const x = rate * delta;
    const slowed = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const off = this.value - target;
    const push = (this.speed + rate * off) * delta;
    this.speed = (this.speed - rate * push) * slowed;
    this.value = target + (off + push) * slowed;
    return this.value;
  }
}
