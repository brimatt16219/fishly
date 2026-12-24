import type { HazardKind } from '@fishly/content';
import type { Ailment } from '../character/ailing';
import { chooseInterfacePixel } from '../render/resolution';

const COLOURS: Readonly<Record<HazardKind, string>> = {
  cold: '#dcecf0',
  storm: '#232c3b',
  depth: '#0e2742',
  huff: '#4a2a78',
};
/**
 * How far in the edge has come at each step, on a round where 1 touches the
 * sides of the screen and its corners are at 1.4: solid from the first, and
 * in dots from the second.
 */
const REACH = [
  [1.3, 1.16],
  [1.06, 0.92],
  [0.84, 0.7],
] as const;
/** Pixels of the interface to one of its own. */
const COARSE = 3;

/**
 * The edge of the picture closing in on a player who is out in the cold, a
 * storm or deep water without the gear: three plain steps, in whole pixels
 * and a dot pattern. It lies over the world and under every panel, and is
 * painted again only when the step or the window changes.
 */
export class Edges {
  readonly element = document.createElement('canvas');
  private painted = '';

  constructor() {
    this.element.id = 'hazard-edges';
    this.element.setAttribute('aria-hidden', 'true');
    this.element.hidden = true;
  }

  show(ailment: Ailment | undefined): void {
    const { element } = this;
    if (element.hidden !== !ailment) element.hidden = !ailment;
    if (!ailment) return;
    const ratio = window.devicePixelRatio;
    const pixel = chooseInterfacePixel(ratio) * COARSE;
    const width = Math.ceil((window.innerWidth * ratio) / pixel);
    const height = Math.ceil((window.innerHeight * ratio) / pixel);
    const key = `${ailment.kind} ${ailment.step} ${width} ${height} ${ratio}`;
    if (key === this.painted) return;
    this.painted = key;
    element.width = width;
    element.height = height;
    element.style.width = `${(width * pixel) / ratio}px`;
    element.style.height = `${(height * pixel) / ratio}px`;
    const context = element.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, width, height);
    context.fillStyle = COLOURS[ailment.kind];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (covers(ailment.step, x, y, width, height)) context.fillRect(x, y, 1, 1);
      }
    }
  }
}

/** Whether a pixel of the edge is painted at a step. */
export function covers(step: number, x: number, y: number, width: number, height: number): boolean {
  const [solid, dotted] = REACH[Math.max(0, Math.min(2, step - 1))] ?? REACH[0];
  const far = Math.hypot(((x + 0.5) / width) * 2 - 1, ((y + 0.5) / height) * 2 - 1);
  if (far >= solid) return true;
  if (far < dotted) return false;
  // Thicker near the solid edge: every other pixel, and farther in one of four.
  return far >= (solid + dotted) / 2 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0;
}
