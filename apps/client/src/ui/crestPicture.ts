import { crestColors, crestOf, crestSprite, paletteOf } from '../guild/crests';
import { paint } from './pixelArt';

/** A guild's crest for a list or a page, in whole screen pixels: `scale` to each of its own. */
export function crestPicture(text: string, scale = 2): HTMLCanvasElement {
  const crest = crestOf(text);
  const canvas = document.createElement('canvas');
  canvas.className = 'crest';
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  const pixel = Math.max(1, Math.round(scale * ratio));
  if (crest) paint(canvas, crestSprite(crest), paletteOf(crestColors(text)), pixel, ratio);
  return canvas;
}
