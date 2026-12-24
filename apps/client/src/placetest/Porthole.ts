import { bayer4 } from '../effects/dither';
import { PALETTE, type Paint } from '../models/palette';

/**
 * The inside of a small brass submarine, laid over the picture: one round
 * window, and brass about it. It is painted in the picture's own pixels, so
 * that the edge of the window goes in the same steps as everything seen
 * through it.
 */
const RIM = 9;
const PLATE = 46;

export class Porthole {
  readonly element = document.createElement('canvas');
  private readonly context = this.element.getContext('2d');
  private key = '';
  private lit = '';
  private image: ImageData | undefined;

  constructor() {
    this.element.id = 'porthole';
    this.element.setAttribute('aria-hidden', 'true');
  }

  /**
   * `width` and `height` are the picture's, in its own pixels, and `radius` is
   * the window's. The lamp shines round a spot off the middle, also in pixels.
   */
  draw(
    width: number,
    height: number,
    radius: number,
    lamp: { x: number; y: number; radius: number },
  ): void {
    const { element, context } = this;
    if (!context) return;
    const key = `${width} ${height} ${radius}`;
    if (key !== this.key) {
      this.key = key;
      this.lit = '';
      element.width = width;
      element.height = height;
      this.image = context.createImageData(width, height);
      this.plates(this.image, radius);
      context.putImageData(this.image, 0, 0);
    }
    const lit = `${lamp.x} ${lamp.y} ${lamp.radius}`;
    if (lit === this.lit || !this.image) return;
    this.lit = lit;
    const [midX, midY] = [Math.floor(width / 2), Math.floor(height / 2)];
    const reach = radius + 1;
    const [r, g, b] = rgb('serpentDeep');
    const { data } = this.image;
    for (let y = Math.max(0, midY - reach); y <= Math.min(height - 1, midY + reach); y++) {
      for (let x = Math.max(0, midX - reach); x <= Math.min(width - 1, midX + reach); x++) {
        const [dx, dy] = [x - midX, y - midY];
        if (dx * dx + dy * dy >= radius * radius) continue;
        const far = Math.hypot(dx - lamp.x, dy - lamp.y) - lamp.radius;
        // Out of the light every other pixel is dark, and round its edge fewer.
        const dark = far <= 0 ? 0 : Math.min(0.5, 0.2 + Math.floor(far / 5) * 0.1);
        const i = (y * width + x) * 4;
        const isDark = bayer4(x, y) < dark;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = isDark ? 255 : 0;
      }
    }
    const left = Math.max(0, midX - reach);
    const top = Math.max(0, midY - reach);
    context.putImageData(this.image, 0, 0, left, top, reach * 2 + 1, reach * 2 + 1);
  }

  private plates({ data, width, height }: ImageData, radius: number): void {
    const [midX, midY] = [Math.floor(width / 2), Math.floor(height / 2)];
    const put = (x: number, y: number, paint: Paint): void => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const [r, g, b] = rgb(paint);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    };
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const [dx, dy] = [x - midX, y - midY];
        const far = Math.sqrt(dx * dx + dy * dy);
        if (far < radius) continue;
        if (far < radius + 1.5) put(x, y, 'voidBlack');
        else if (far < radius + RIM) {
          // Bright where the light falls on it, from the upper left.
          const side = (dx + dy) / far;
          put(x, y, side < -0.6 ? 'windowLit' : side > 0.8 ? 'barrel' : 'brass');
        } else if (far < radius + RIM + 1.5) put(x, y, 'eye');
        else {
          const seam =
            (x - midX + PLATE * 40) % PLATE === 0 || (y - midY + PLATE * 40) % PLATE === 0;
          const isLower = bayer4(x, y) < (y / height) * 0.5;
          put(x, y, seam ? 'eye' : isLower ? 'post' : 'plankDark');
        }
      }
    }
    // Rivets, twelve about the window.
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      const at = radius + RIM / 2 + 1;
      const [x, y] = [
        Math.round(midX + Math.sin(turn) * at),
        Math.round(midY + Math.cos(turn) * at),
      ];
      for (const [ox, oy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const)
        put(x + ox, y + oy, 'eye');
      put(x, y, 'sparkWhite');
    }
  }
}

function rgb(paint: Paint): [number, number, number] {
  const hex = PALETTE[paint];
  return [hex >> 16, (hex >> 8) & 255, hex & 255];
}
