import type { FinDesign, FishDesign } from './design';

/** A slice across the body at one point along it, in metres from its centre line. */
export interface BodySection {
  top: number;
  bottom: number;
  halfWidth: number;
}

/** The nose is never a perfect point, so the head has something to draw. */
const NOSE_SHARE = 0.06;
/** How thin the body is where the tail joins, compared with its height there. */
const STALK_THINNESS = 0.35;

function ease(x: number): number {
  return x * x * (3 - 2 * x);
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
  if (along <= design.peak) {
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
    top: height * tall * (1 - design.belly),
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
  // Low: an even ridge that tapers at both ends.
  return Math.min(1, u * 4, (1 - u) * 4);
}
