/** A repeatable number from 0 to 1 for three whole numbers. */
export function scatter(a: number, b: number, c: number): number {
  let value =
    Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2246822519);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function ease(x: number): number {
  return x * x * (3 - 2 * x);
}

/** Smooth, repeatable noise from 0 to 1 that varies over about one unit each way. */
export function noise(x: number, y: number, z: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const u = ease(x - x0);
  const v = ease(y - y0);
  const w = ease(z - z0);
  const along = (dy: number, dz: number): number => {
    const a = scatter(x0, y0 + dy, z0 + dz);
    return a + (scatter(x0 + 1, y0 + dy, z0 + dz) - a) * u;
  };
  const near = along(0, 0) + (along(1, 0) - along(0, 0)) * v;
  const far = along(0, 1) + (along(1, 1) - along(0, 1)) * v;
  return near + (far - near) * w;
}

/**
 * The same noise at one moment, for a whole picture at once: the values at the
 * corners of its grid are worked out first, so each pixel is only a blend of
 * four of them.
 */
export class NoiseSheet {
  private corners = new Float32Array(0);
  private left = 0;
  private top = 0;
  private wide = 0;

  /** Call before `at`, with the corners of the area it will be asked for. */
  prepare(x0: number, y0: number, x1: number, y1: number, z: number): void {
    this.left = Math.floor(x0);
    this.top = Math.floor(y0);
    this.wide = Math.floor(x1) - this.left + 2;
    const tall = Math.floor(y1) - this.top + 2;
    if (this.corners.length < this.wide * tall) this.corners = new Float32Array(this.wide * tall);
    const layer = Math.floor(z);
    const share = ease(z - layer);
    for (let y = 0; y < tall; y++) {
      for (let x = 0; x < this.wide; x++) {
        const near = scatter(this.left + x, this.top + y, layer);
        const far = scatter(this.left + x, this.top + y, layer + 1);
        this.corners[y * this.wide + x] = near + (far - near) * share;
      }
    }
  }

  at(x: number, y: number): number {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const u = ease(x - x0);
    const v = ease(y - y0);
    const corner = (y0 - this.top) * this.wide + x0 - this.left;
    const a = this.corners[corner] ?? 0;
    const b = this.corners[corner + 1] ?? 0;
    const c = this.corners[corner + this.wide] ?? 0;
    const d = this.corners[corner + this.wide + 1] ?? 0;
    const above = a + (b - a) * u;
    return above + (c + (d - c) * u - above) * v;
  }
}
