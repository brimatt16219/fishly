/**
 * What comes up out of the tar is a black lump, and one rubs it clean on its card
 * with a thumb: what is in it is seen bit by bit. It is only a picture. The room has
 * long given the fish, and whoever does not rub sees it come clean by itself.
 */

/** How far round a finger comes clean, in pixels of the picture. */
const THUMB = 7;
/** How far round the fish the tar sits, in pixels. */
const THICK = 5;
/** The share of the lump that has to be gone until the rest falls off. */
const ENOUGH = 0.62;
/** Seconds after which it begins to run off by itself, and that it takes. */
const WAITS = 6;
const RUNS = 5;

const TAR = [
  [0x33, 0x27, 0x2a],
  [0x25, 0x24, 0x2f],
  [0x4a, 0x48, 0x57],
] as const;

/** Which pixels a lump covers: all of the picture's own and so many round them. */
export function lumpOf(alpha: (i: number) => boolean, width: number, height: number): Uint8Array {
  const lump = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!alpha(y * width + x)) continue;
      for (let v = -THICK; v <= THICK; v++) {
        for (let u = -THICK; u <= THICK; u++) {
          const [a, b] = [x + u, y + v];
          if (u * u + v * v > THICK * THICK + 2 || a < 0 || b < 0 || a >= width || b >= height)
            continue;
          lump[b * width + a] = 1;
        }
      }
    }
  }
  return lump;
}

export class TarLump {
  private tar: Uint8Array | undefined;
  private whole = 0;
  private width = 0;
  private left = 0;
  private begun: number | undefined;
  private rubbed = false;

  constructor(
    private readonly heard: (what: 'tarRubs' | 'tarClean') => void,
    private readonly clean: () => void,
  ) {}

  get isClean(): boolean {
    return this.tar !== undefined && this.left === 0;
  }

  /** The picture with what is left of the tar over it. */
  over(image: ImageData, seconds: number): ImageData {
    const { data, width, height } = image;
    if (!this.tar) {
      this.tar = lumpOf((i) => (data[i * 4 + 3] ?? 0) > 0, width, height);
      this.whole = this.tar.reduce((sum, one) => sum + one, 0);
      this.left = this.whole;
      this.width = width;
      // A picture with nothing in it yet has no tar on it either.
      if (this.whole === 0) {
        this.tar = undefined;
        return image;
      }
    }
    this.begun ??= seconds;
    const runs = (seconds - this.begun - WAITS) / RUNS;
    if (!this.rubbed && runs > 0) this.runOff(runs, height);
    if (this.left === 0) return image;
    const out = new ImageData(new Uint8ClampedArray(data), width, height);
    for (let i = 0; i < this.tar.length; i++) {
      if (!this.tar[i]) continue;
      const [x, y] = [i % width, Math.floor(i / width)];
      const above = this.tar[i - width] !== 1;
      const shine = above || (x * 7 + y * 13) % 97 < 3;
      const [r, g, b] = TAR[shine ? 2 : (x + y * 3) % 11 < 3 ? 1 : 0] ?? TAR[0];
      out.data.set([r, g, b, 255], i * 4);
    }
    return out;
  }

  /** A thumb goes over it, at a pixel of the picture. */
  rub(x: number, y: number): void {
    const { tar, width } = this;
    if (!tar || this.left === 0) return;
    this.rubbed = true;
    let took = 0;
    for (let v = -THUMB; v <= THUMB; v++) {
      for (let u = -THUMB; u <= THUMB; u++) {
        const [a, b] = [Math.round(x) + u, Math.round(y) + v];
        if (u * u + v * v > THUMB * THUMB || a < 0 || a >= width || b < 0) continue;
        const i = b * width + a;
        if (!tar[i]) continue;
        tar[i] = 0;
        took++;
      }
    }
    if (took === 0) return;
    this.left -= took;
    this.heard('tarRubs');
    if (this.left <= this.whole * (1 - ENOUGH)) this.finish();
  }

  private runOff(share: number, height: number): void {
    const { tar, width } = this;
    if (!tar || this.left === 0) return;
    const to = Math.min(height, Math.floor(share * height));
    for (let i = 0; i < to * width; i++) {
      if (tar[i]) this.left--;
      tar[i] = 0;
    }
    if (share >= 1 || this.left <= 0) this.finish();
  }

  private finish(): void {
    this.tar?.fill(0);
    this.left = 0;
    this.heard('tarClean');
    this.clean();
  }
}
