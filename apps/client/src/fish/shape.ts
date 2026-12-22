import type { FinDesign, FishDesign } from './design';

/** A slice across the body at one point along it, in metres from its centre line. */
export interface BodySection {
  top: number;
  bottom: number;
  halfWidth: number;
}

/** The nose is never a perfect point, so the head has something to draw. */
const NOSE_SHARE = 0.06;
/** How far fins sink into the body so no gap shows, as a share of body height there. */
export const FIN_INSET = 0.15;
/** How thin the body is where the tail joins, compared with its height there. */
const STALK_THINNESS = 0.35;

/** How tall the sail under a streamer is, as a share of how high the streamer reaches. */
const STREAMER_SAIL = 0.6;
/** How far eight arms reach behind the body, as a share of their length: the rest of it is in their curls. */
const ARMS_REACH = 0.62;

/** Nose to the tip of the tail, or of the arms, along the body, in metres. */
export function wholeLength(design: FishDesign): number {
  const behind = design.arms ? design.arms.length * ARMS_REACH : design.tail.length;
  return design.length * (1 + Math.max(behind, trailing(design)));
}

/** How far tentacles hang behind the end of the body, as a share of its length. */
export function trailing(design: FishDesign): number {
  let far = 0;
  for (const part of design.parts ?? []) {
    if (part.part === 'tentacles' && part.from === 'end') far = Math.max(far, part.length);
  }
  return far;
}

const EYES_AT: NonNullable<FishDesign['eyesAt']> = { along: 0.13, up: 0.3 };

/** Where the middle of each eye is on a straight fish, and which side of the head it is on. */
export function eyeSpots(design: FishDesign): { at: Point; side: 1 | -1 }[] {
  if (design.eye === 0) return [];
  // Low on the head, just behind the nose, for most fish.
  const { along, up, out = 0, stalk = 0, oneSide = false } = design.eyesAt ?? EYES_AT;
  const spot = (t: number, high: number, side: 1 | -1): { at: Point; side: 1 | -1 } => {
    const head = bodySection(design, t);
    // Where the head is as wide as at its middle line, or nearer in towards its top.
    const reach =
      head.halfWidth * 0.85 * Math.sqrt(Math.max(0.12, 1 - Math.max(0, high - 0.3) ** 2));
    const [x, y] = [reach + out * design.length, head.top * high + stalk * design.length];
    return { at: [side * x, y, design.length * (0.5 - t)], side };
  };
  // A flatfish has both on the side that faces up.
  if (oneSide) return [spot(along, up, 1), spot(along + 0.08, up + 0.42, 1)];
  return [spot(along, up, 1), spot(along, up, -1)];
}

function ease(x: number): number {
  return x * x * (3 - 2 * x);
}

/** The height a profile gives at a place along the body, easing from one corner to the next. */
function heightAlong(profile: NonNullable<FishDesign['profile']>, t: number): number {
  const next = profile.findIndex(([at]) => at >= t);
  const [toAt, to] = profile[next] ?? [1, 1];
  const [fromAt, from] = profile[next - 1] ?? [toAt, to];
  if (toAt === fromAt) return to;
  return from + (to - from) * ease((t - fromAt) / (toAt - fromAt));
}

/** How much a bump on the forehead adds over the centre line, as a share of the tallest height. */
function humpAt(hump: FishDesign['hump'], t: number): number {
  if (!hump) return 0;
  const away = Math.abs(t - hump.at) / hump.reach;
  return away >= 1 ? 0 : hump.height * ease(1 - away);
}

/**
 * How big the body is at `t` along it, from 0 at the nose to 1 at the base of
 * the tail. It swells from the nose to the tallest point, then narrows to the
 * tail stalk.
 */
export function bodySection(design: FishDesign, t: number): BodySection {
  const along = Math.min(1, Math.max(0, t));
  const height = design.length * design.depth;
  let tall: number;
  let wide: number;
  if (design.profile) {
    tall = heightAlong(design.profile, along);
    wide = tall;
  } else if (along <= design.peak) {
    // A blunt head reaches full size quickly; a pointed one takes its time.
    const power = 1.1 - 0.75 * design.snout;
    const swell = Math.sin(((along / design.peak) * Math.PI) / 2) ** power;
    tall = NOSE_SHARE + (1 - NOSE_SHARE) * swell;
    wide = tall;
  } else {
    const narrowing = ease((along - design.peak) / (1 - design.peak));
    tall = 1 + (design.stalk - 1) * narrowing;
    wide = 1 + (design.stalk * STALK_THINNESS - 1) * narrowing;
  }
  return {
    top: height * (tall * (1 - design.belly) + humpAt(design.hump, along)),
    bottom: height * tall * design.belly,
    halfWidth: (height * design.girth * wide) / 2,
  };
}

/**
 * How tall a fin is at `u` along it, from 0 at its front to 1 at its back,
 * as a share of its full height.
 */
export function finHeight(shape: FinDesign['shape'], u: number, index: number): number {
  if (shape === 'sail') {
    // Rises fast to a peak near the front, then slopes away.
    return u < 0.25 ? u / 0.25 : 1 - 0.8 * ((u - 0.25) / 0.75);
  }
  if (shape === 'spikes') {
    const tip = index % 2 === 1 ? 1 : 0.5;
    return tip * (1 - 0.45 * u) * Math.min(1, 0.35 + u * 6);
  }
  if (shape === 'streamer') {
    // A tall sail in front of the long ribbon, which is drawn by itself.
    return (u < 0.2 ? u / 0.2 : 1 - 0.85 * ((u - 0.2) / 0.8)) * STREAMER_SAIL;
  }
  if (shape === 'rays') {
    // Longest in the middle.
    return 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2));
  }
  if (shape === 'steps') {
    // Flat blocks, tall and short in turn, lower towards the tail.
    return (1 - 0.5 * u) * (index % 2 === 0 ? 1 : 0.62);
  }
  // Low: an even ridge that tapers at both ends.
  return Math.min(1, u * 4, (1 - u) * 4);
}

export type Point = readonly [x: number, y: number, z: number];

/** A spot on the skin of a straight fish: `t` along the body and `angle` round it from the top, in radians. */
export function skinAt(design: FishDesign, t: number, angle: number): Point {
  const { top, bottom, halfWidth } = bodySection(design, t);
  const [across, up] = [Math.sin(angle), Math.cos(angle)];
  // Squared off, its corners go out to those of the box round it.
  const out = 1 + (design.boxy ?? 0) * (1 / Math.max(Math.abs(across), Math.abs(up)) - 1);
  return [halfWidth * across * out, up * out * (up > 0 ? top : bottom), design.length * (0.5 - t)];
}

/** Pieces a curved body's centre line is measured in. */
const SPINE_PIECES = 96;

/**
 * Bends a fish. Every part is worked out for a straight fish, with its nose at
 * half its length along +z, and then moved so that its centre line follows the
 * design's `spine`. A fish without one is left as it is.
 */
export class Spine {
  private readonly line: { z: number; y: number }[] = [];
  private readonly length: number;

  constructor(design: FishDesign) {
    this.length = design.length;
    const corners = design.spine;
    if (!corners) return;
    const corner = (i: number) => corners[Math.min(corners.length - 1, Math.max(0, i))] ?? [0, 0];
    // A smooth curve through the corners, looked at closely.
    const fine: { z: number; y: number; far: number }[] = [];
    let far = 0;
    const each = 24;
    for (let i = 0; i < (corners.length - 1) * each + 1; i++) {
      const piece = Math.min(corners.length - 2, Math.floor(i / each));
      const u = i / each - piece;
      const [a, b, c, d] = [corner(piece - 1), corner(piece), corner(piece + 1), corner(piece + 2)];
      const curve = (k: 0 | 1): number =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      const at = { z: curve(0), y: curve(1) };
      const last = fine.at(-1);
      if (last) far += Math.hypot(at.z - last.z, at.y - last.y);
      fine.push({ ...at, far });
    }
    // The same line cut into even pieces, as long in all as the body, with its box's middle at the origin.
    const scale = this.length / far;
    const zs = fine.map(({ z }) => z);
    const ys = fine.map(({ y }) => y);
    const middleZ = (Math.min(...zs) + Math.max(...zs)) / 2;
    const middleY = (Math.min(...ys) + Math.max(...ys)) / 2;
    let next = 1;
    for (let i = 0; i <= SPINE_PIECES; i++) {
      const goal = (far * i) / SPINE_PIECES;
      while (next < fine.length - 1 && (fine[next]?.far ?? 0) < goal) next++;
      const a = fine[next - 1] ?? { z: 0, y: 0, far: 0 };
      const b = fine[next] ?? a;
      const u = b.far > a.far ? (goal - a.far) / (b.far - a.far) : 0;
      this.line.push({
        z: (a.z + (b.z - a.z) * u - middleZ) * scale,
        y: (a.y + (b.y - a.y) * u - middleY) * scale,
      });
    }
  }

  get straight(): boolean {
    return this.line.length === 0;
  }

  /** Where the centre line is at `t`, and which way it runs there, towards the tail. */
  private at(t: number): { z: number; y: number; dz: number; dy: number } {
    const along = Math.min(1, Math.max(0, t)) * SPINE_PIECES;
    const i = Math.min(SPINE_PIECES - 1, Math.floor(along));
    const direction = (j: number): { dz: number; dy: number } => {
      const a = this.line[Math.max(0, j - 1)] ?? { z: 0, y: 0 };
      const b = this.line[Math.min(SPINE_PIECES, j + 1)] ?? a;
      const long = Math.hypot(b.z - a.z, b.y - a.y) || 1;
      return { dz: (b.z - a.z) / long, dy: (b.y - a.y) / long };
    };
    const u = along - i;
    const from = this.line[i] ?? { z: 0, y: 0 };
    const to = this.line[i + 1] ?? from;
    const [start, end] = [direction(i), direction(i + 1)];
    const dz = start.dz + (end.dz - start.dz) * u;
    const dy = start.dy + (end.dy - start.dy) * u;
    const long = Math.hypot(dz, dy) || 1;
    // Past either end the line runs straight on.
    const past = (t - along / SPINE_PIECES) * this.length;
    return {
      z: from.z + (to.z - from.z) * u + (dz / long) * past,
      y: from.y + (to.y - from.y) * u + (dy / long) * past,
      dz: dz / long,
      dy: dy / long,
    };
  }

  /** Where a point of the straight fish goes. */
  place([x, y, z]: Point): Point {
    if (this.straight) return [x, y, z];
    const { z: midZ, y: midY, dz, dy } = this.at(0.5 - z / this.length);
    return [x, midY - dz * y, midZ + dy * y];
  }

  /** How far the body is tipped at `t`, in radians: what to turn something on it by, about x. */
  tilt(t: number): number {
    if (this.straight) return 0;
    const { dz, dy } = this.at(t);
    return Math.atan2(dy, -dz);
  }
}
