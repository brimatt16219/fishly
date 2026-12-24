import type { GearAura } from '@fishly/content';
import { AURA_CLOCK, layerMotes } from './motes';
import { AURA_PICTURE, AURA_PIXELS } from './shapes';

/*
 * Auras in the small pictures of the bag and the shops. A picture is drawn with its
 * aura standing still, and moves for as long as its canvas is on the page: whoever
 * shows one calls `keepMoving` and needs to know nothing else about it.
 */

/** Where the line of the thing runs in a picture, in pixels from the top left. */
export interface PictureLine {
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
  /** How far things go round it here, as a share of in the world. */
  reach: number;
}
/** A rod stands from the lower left to the upper right (`ROD_PICTURE`). */
export const ROD_LINE: PictureLine = { from: [7, 33], to: [33, 7], reach: 0.8 };
/** A boat lies across, its bow to the right (`BOAT_PICTURE`). */
export const BOAT_LINE: PictureLine = { from: [5, 25], to: [35, 25], reach: 0.35 };

interface Living {
  plain: ImageData;
  aura: GearAura;
  line: PictureLine;
}
const living = new WeakMap<ImageData, Living>();
const shown = new Map<HTMLCanvasElement, Living>();

/** The picture with its aura at one step of the clock. The thing itself lies between what is behind and before it. */
export function paintAura(living: Living, step: number, calm: boolean): ImageData {
  const { plain, aura, line } = living;
  const { width, height } = plain;
  const behind = new Uint8ClampedArray(plain.data.length);
  const out = new Uint8ClampedArray(plain.data.length);
  const front: { at: number; ink: number }[] = [];
  aura.layers.forEach((layer, index) => {
    // Small as the picture is, two thirds of them are plenty.
    layerMotes(layer, { step, seed: 5 + index * 7, share: 0.67, calm }, (mote) => {
      const { along, dx, dy, shape, ink, left } = mote;
      const x = Math.round(line.from[0] + (line.to[0] - line.from[0]) * along + dx * line.reach);
      const y = Math.round(line.from[1] + (line.to[1] - line.from[1]) * along - dy * line.reach);
      const half = (AURA_PICTURE - 1) / 2;
      AURA_PIXELS[shape].forEach((which, i) => {
        if (which === 0) return;
        const px = x - half + (i % AURA_PICTURE);
        const py = y - half + Math.floor(i / AURA_PICTURE);
        if (px < 0 || py < 0 || px >= width || py >= height) return;
        // Thinned out as in the world, by every other pixel.
        if (left < 0.67 && (px + py) % 2 === 1) return;
        const at = (py * width + px) * 4;
        const color = ink[which - 1] ?? 0;
        if (mote.behind) {
          behind.set([color >> 16, (color >> 8) & 255, color & 255, 255], at);
        } else front.push({ at, ink: color });
      });
    });
  });
  for (let at = 0; at < out.length; at += 4) {
    const from = (plain.data[at + 3] ?? 0) > 127 ? plain.data : behind;
    for (let c = 0; c < 4; c++) out[at + c] = from[at + c] ?? 0;
  }
  for (const { at, ink } of front) out.set([ink >> 16, (ink >> 8) & 255, ink & 255, 255], at);
  return new ImageData(out, width, height);
}

/** A picture with the aura the thing has, if it has any. */
export function withAura(
  plain: ImageData,
  aura: GearAura | undefined,
  line: PictureLine,
): ImageData {
  if (!aura) return plain;
  const one: Living = { plain, aura, line };
  const still = paintAura(one, 9, false);
  living.set(still, one);
  return still;
}

/** Has a canvas that shows such a picture move, until it leaves the page. */
export function keepMoving(canvas: HTMLCanvasElement, image: ImageData): void {
  const one = living.get(image);
  if (one) shown.set(canvas, one);
}

let drawn = -1;
/** Call every frame. It draws at half the pace of the world, and nothing at all with no such picture about. */
export function movePictures(seconds: number, calm: boolean): void {
  if (shown.size === 0) return;
  const step = Math.floor((seconds * AURA_CLOCK) / 2) * 2;
  if (step === drawn) return;
  drawn = step;
  for (const [canvas, one] of shown) {
    if (!canvas.isConnected) {
      shown.delete(canvas);
      continue;
    }
    // Out of sight in a long list, or under another window.
    if (canvas.offsetParent === null) continue;
    canvas.getContext('2d')?.putImageData(paintAura(one, step, calm), 0, 0);
  }
}
