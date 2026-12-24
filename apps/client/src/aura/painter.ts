import type { AuraLayer, AuraShape } from '@fishly/content';
import { bayer4 } from '../effects/dither';
import { type AuraBody, insideBody } from './body';
import { NoiseSheet, noise, scatter } from './noise';
import { shapeFrame } from './shapes';

/**
 * Draws what surrounds a special fish, pixel by pixel, into two small
 * pictures: one that goes behind the fish and one in front. The same painter
 * serves the catch card, the book and fish held up in the world; it is given
 * the fish's outline and fits itself round it.
 *
 * It moves 12 steps a second, as the game's sparks do, and a step always
 * gives the same picture. Nothing here fades smoothly: halos are a few flat
 * bands, and what dies away thins out by a fixed pattern.
 *
 * Every kind keeps inside the picture: where the fish leaves little room, an
 * aura is drawn smaller there, never cut off by the picture's edge.
 */

/** How far an aura reaches: a light one, a full one, or the greatest. */
export type AuraPower = 1 | 2 | 3;

export interface Aura {
  layers: readonly AuraLayer[];
  power: AuraPower;
}

type Pixels = Uint8ClampedArray<ArrayBuffer>;

/** A fish longer than this many pixels gets the large shapes. */
const LARGE_FROM = 60;
const TURN = Math.PI * 2;

/** What every kind of layer needs to know to draw itself. */
interface Scene {
  body: AuraBody;
  step: number;
  power: AuraPower;
  /** Slower changes, for players who ask for less flashing. */
  calm: boolean;
  large: boolean;
  /** Middle of the fish, and half its length and height. */
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  /** How far from the fish the halo goes, in pixels. */
  reach: number;
  /** Pixels between the fish and each edge of the picture, less one kept empty. */
  room: { left: number; right: number; above: number; below: number };
  /** Sets layers of one kind apart, so two never move as one. */
  salt: number;
}

export class AuraPainter {
  readonly back: Pixels;
  readonly front: Pixels;
  /** How thick the smoke is at each pixel, while a cloud is being drawn. */
  private readonly thick: Float32Array;
  /** How far each pixel is from the fish, as last measured. */
  private readonly away: Float32Array;
  private readonly sheet = new NoiseSheet();

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.back = new Uint8ClampedArray(width * height * 4);
    this.front = new Uint8ClampedArray(width * height * 4);
    this.thick = new Float32Array(width * height);
    this.away = new Float32Array(width * height);
  }

  /** Draws one step of an aura round a fish, in place of whatever was there. */
  paint(aura: Aura, body: AuraBody, step: number, calm = false): void {
    this.back.fill(0);
    this.front.fill(0);
    if (body.right < body.left) return;
    let highest = this.height;
    let lowest = 0;
    for (let x = body.left; x <= body.right; x++) {
      const top = body.top[x] ?? 1;
      const bottom = body.bottom[x] ?? 0;
      if (top > bottom) continue;
      highest = Math.min(highest, top);
      lowest = Math.max(lowest, bottom);
    }
    const ax = (body.right - body.left + 1) / 2;
    const large = ax * 2 >= LARGE_FROM;
    const scene: Scene = {
      body,
      step,
      power: aura.power,
      calm,
      large,
      cx: (body.left + body.right) / 2,
      cy: (highest + lowest) / 2,
      ax,
      ay: Math.max(1, (lowest - highest) / 2),
      reach: (large ? 5 : 3) + aura.power * (large ? 4 : 2),
      room: {
        left: Math.max(0, body.left - 1),
        right: Math.max(0, this.width - 2 - body.right),
        above: Math.max(0, highest - 1),
        below: Math.max(0, this.height - 2 - lowest),
      },
      salt: 0,
    };
    aura.layers.forEach((layer, index) => {
      this[layer.kind](layer, { ...scene, salt: index * 101 });
    });
  }

  // ---------------------------------------------------------------- pixels

  /** 1 in most of the picture, falling to 0 over its last `soft` pixels, so a cloud closes before the edge. */
  private clear(x: number, y: number, soft: number): number {
    const edge = Math.min(x, y, this.width - 1 - x, this.height - 1 - y);
    return edge >= soft ? 1 : Math.max(0, edge / soft);
  }

  /** Whether a spot is at least `by` pixels inside the picture. */
  private within(x: number, y: number, by: number): boolean {
    return x >= by && y >= by && x <= this.width - 1 - by && y <= this.height - 1 - by;
  }

  /**
   * Works out how far every pixel of some rows is from the fish. Straight up
   * and down that is known from the outline; along a row it is the lowest of
   * one curve for each column, which one sweep each way finds. `across` and
   * `upright` say how much a pixel counts for each way.
   */
  private measure(
    body: AuraBody,
    top: number,
    bottom: number,
    across: number,
    upright: number,
  ): void {
    const { width, away } = this;
    const { left, right } = body;
    // The columns whose curves are lowest somewhere, and where each takes over.
    const owner = new Int16Array(width);
    const from = new Float32Array(width + 1);
    const gap = new Float32Array(width);
    for (let y = top; y <= bottom; y++) {
      let last = -1;
      for (let x = left; x <= right; x++) {
        const over = body.top[x] ?? 1;
        const under = body.bottom[x] ?? 0;
        if (over > under) continue;
        const off = y < over ? over - y : y > under ? y - under : 0;
        // Kept as if `across` were 1, and scaled back when it is read.
        gap[x] = ((off * upright) / across) ** 2;
        let meets = Number.NEGATIVE_INFINITY;
        while (last >= 0) {
          const other = owner[last] ?? 0;
          meets = ((gap[x] ?? 0) + x * x - (gap[other] ?? 0) - other * other) / (2 * (x - other));
          if (meets > (from[last] ?? 0)) break;
          last--;
          meets = Number.NEGATIVE_INFINITY;
        }
        last++;
        owner[last] = x;
        from[last] = meets;
      }
      let at = 0;
      for (let x = 0; x < width; x++) {
        while (at < last && (from[at + 1] ?? 0) < x) at++;
        const column = owner[at] ?? 0;
        away[y * width + x] = across * Math.sqrt((x - column) ** 2 + (gap[column] ?? 0));
      }
    }
  }

  /** One pixel, over whatever is there. */
  private put(on: Pixels, x: number, y: number, color: number, alpha = 255): void {
    const column = Math.round(x);
    const row = Math.round(y);
    if (column < 0 || row < 0 || column >= this.width || row >= this.height) return;
    const at = (row * this.width + column) * 4;
    const under = on[at + 3] ?? 0;
    const red = (color >> 16) & 255;
    const green = (color >> 8) & 255;
    const blue = color & 255;
    if (alpha >= 255 || under === 0) {
      on[at] = red;
      on[at + 1] = green;
      on[at + 2] = blue;
      on[at + 3] = Math.max(alpha, under);
      return;
    }
    const share = alpha / 255;
    const kept = (under / 255) * (1 - share);
    const whole = share + kept;
    on[at] = (red * share + (on[at] ?? 0) * kept) / whole;
    on[at + 1] = (green * share + (on[at + 1] ?? 0) * kept) / whole;
    on[at + 2] = (blue * share + (on[at + 2] ?? 0) * kept) / whole;
    on[at + 3] = whole * 255;
  }

  /** A straight run of pixels. */
  private line(
    on: Pixels,
    from: Point,
    to: Point,
    color: number,
    alpha = 255,
    thick = false,
  ): void {
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))),
    );
    for (let i = 0; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      this.put(on, x, y, color, alpha);
      if (!thick) continue;
      this.put(on, x - 1, y, color, alpha);
      this.put(on, x + 1, y, color, alpha);
      this.put(on, x, y - 1, color, alpha);
      this.put(on, x, y + 1, color, alpha);
    }
  }

  /** A round patch. `left` is how much of it is left, from 1 to 0, thinning by a pattern. */
  private disc(
    on: Pixels,
    x: number,
    y: number,
    radius: number,
    color: number,
    alpha: number,
    left: number,
  ): void {
    const edge = Math.ceil(radius);
    const middleX = Math.round(x);
    const middleY = Math.round(y);
    for (let dy = -edge; dy <= edge; dy++) {
      for (let dx = -edge; dx <= edge; dx++) {
        if (dx * dx + dy * dy > radius * radius + 0.3) continue;
        if (left < 1 && bayer4(middleX + dx, middleY + dy) > left) continue;
        this.put(on, middleX + dx, middleY + dy, color, alpha);
      }
    }
  }

  /** One of the drawn shapes, its middle at a spot. */
  private stamp(
    on: Pixels,
    shape: AuraShape,
    large: boolean,
    frame: number,
    x: number,
    y: number,
    color: number,
    cooler: number,
  ): void {
    const rows = shapeFrame(shape, large, frame);
    const tall = rows.length;
    const wide = rows[0]?.length ?? 0;
    const left = Math.round(x - (wide - 1) / 2);
    const top = Math.round(y - (tall - 1) / 2);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const mark = row[i];
        if (mark === '#') this.put(on, left + i, top + j, color);
        else if (mark === '+') this.put(on, left + i, top + j, cooler);
      }
    });
  }

  /** A spot on the fish's edge: `along` from 0 to 1 across it, on its top or underneath. */
  private edge({ body }: Scene, along: number, above: boolean): Point {
    const x = Math.round(body.left + (body.right - body.left) * along);
    return { x, y: (above ? body.top[x] : body.bottom[x]) ?? this.height / 2 };
  }

  /** How many pixels the picture has above or below a spot, less one kept empty. */
  private roomFrom(spot: Point, above: boolean): number {
    return above ? spot.y - 1 : this.height - 2 - spot.y;
  }

  // ---------------------------------------------------------------- kinds

  private haze(layer: AuraLayer, scene: Scene): void {
    const strength = 0.75 + scene.power * 0.12;
    this.around(layer, scene, (share) => {
      const band = share < 0.34 ? 0 : share < 0.68 ? 1 : 2;
      return [band, ([215, 150, 85][band] ?? 85) * strength];
    });
  }

  /** The same halo with no light in it: black to its very edge, and a thin rim that shows on dark water. */
  private shade(layer: AuraLayer, scene: Scene): void {
    const { colors } = layer;
    this.around(layer, scene, (share) => [share < 0.6 ? 0 : 1, share < 0.6 ? 245 : 225]);
    // The rim is drawn, and not left to how far out a pixel happens to lie: it has no gap.
    const { back, width, height } = this;
    const empty = (x: number, y: number): boolean => !back[(y * width + x) * 4 + 3];
    const rim: Point[] = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        if (empty(x, y)) continue;
        if (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) {
          rim.push({ x, y });
        }
      }
    }
    for (const { x, y } of rim) this.put(back, x, y, pick(colors, 2));
  }

  /** The same in as many even bands as there are colours, which run outward one after another. */
  private spectrum(layer: AuraLayer, scene: Scene): void {
    const { length } = layer.colors;
    const gone = Math.floor(scene.step / (scene.calm ? 12 : 4));
    this.around(layer, scene, (share) => {
      const band = Math.min(length - 1, Math.floor(share * length));
      return [(((band - gone) % length) + length) % length, share > 0.86 ? 130 : 205];
    });
  }

  /**
   * What lies all round the fish. `at` says for a share of the way out, 0 at the fish and 1 at
   * the edge, which colour is there and how solid it is.
   */
  private around(
    { colors }: AuraLayer,
    scene: Scene,
    at: (share: number) => readonly [color: number, alpha: number],
  ): void {
    const { body, cy, ay, reach, step, large, salt, room } = scene;
    const grain = large ? 0.11 : 0.24;
    const time = step / 12;
    // It swells and settles about once in two seconds, in whole steps.
    const swell = 1 + 0.12 * Math.sin(time * 3.1);
    const far = Math.ceil(reach * 1.7);
    const left = Math.max(0, body.left - far);
    const right = Math.min(this.width - 1, body.right + far);
    const top = Math.max(0, Math.floor(cy - scene.ay - far));
    const bottom = Math.min(this.height - 1, Math.ceil(cy + scene.ay + far));
    // Where it could reach past the picture, distance counts for more, so the
    // whole halo is smaller that way and keeps its shape.
    const most = reach * 1.12 * 1.6;
    const across = Math.max(1, most / Math.max(1, Math.min(room.left, room.right)));
    const upright = Math.max(1, most / Math.max(1, Math.min(room.above, room.below)));
    this.measure(body, top, bottom, across, upright);
    const rise = time * 1.6;
    this.sheet.prepare(
      left * grain,
      top * grain + rise,
      right * grain,
      bottom * grain + rise,
      time * 0.5 + salt,
    );
    for (let y = top; y <= bottom; y++) {
      // The edge licks upward: noise that climbs, stronger above than below. It
      // changes over the fish's height, or it would step at the nose and tail.
      const above = Math.min(1, Math.max(0, 0.5 + (cy - y) / (ay * 2 + reach)));
      const lift = 0.45 + 0.55 * above * above * (3 - 2 * above);
      for (let x = left; x <= right; x++) {
        const away = this.away[y * this.width + x] ?? far + 1;
        if (away > far) continue;
        const climb = this.sheet.at(x * grain, y * grain + rise);
        const share = away / (reach * swell * (0.5 + 1.1 * climb * lift));
        if (share >= 1) continue;
        const [color, alpha] = at(share);
        this.put(this.back, x, y, pick(colors, color), alpha);
      }
    }
  }

  private flames({ colors }: AuraLayer, scene: Scene): void {
    const { body, step, large, power, salt } = scene;
    const tallest = (large ? 14 : 6) + power * (large ? 5 : 2);
    const grain = large ? 0.17 : 0.4;
    const long = body.right - body.left;
    for (let pass = 0; pass < 2; pass++) {
      // The back row stands taller; the front row is shorter and laps over the fish's back.
      const on = pass === 0 ? this.back : this.front;
      const share = pass === 0 ? 1 : 0.42;
      for (let x = body.left; x <= body.right; x++) {
        const root = body.top[x] ?? 1;
        if (root > (body.bottom[x] ?? 0)) continue;
        const along = (x - body.left) / long;
        // The face stays clear.
        const fromNose = body.nose < 0 ? along : 1 - along;
        if (pass === 1 && fromNose < 0.24) continue;
        const taper = Math.sin(Math.PI * Math.min(1, Math.max(0.05, along))) ** 0.45;
        const tongue = noise(x * grain, step * 0.32 + pass * 9, salt + pass);
        const flick = noise(x * grain * 2.6, step * 0.7, salt + 7);
        const most = tallest * share * 1.55;
        const height =
          tallest *
          share *
          taper *
          Math.max(0, tongue * 1.5 - 0.3 + flick * 0.35) *
          Math.min(1, Math.max(0, root - 2) / most);
        for (let up = 0; up < height; up++) {
          const age = up / height;
          const sway = Math.sin(up * 0.35 - step * 0.8 + x * 0.2) * age * (large ? 2.2 : 1);
          const heat = Math.min(1, age + (1 - Math.min(1, height / tallest)) * 0.25);
          this.put(on, x + sway, root - up + (pass === 1 ? 2 : 1), ramp(colors, heat));
        }
      }
    }
  }

  private flares({ colors, count = 4 }: AuraLayer, scene: Scene): void {
    const { step, large, power, salt } = scene;
    const life = 20;
    for (let i = 0; i < count; i++) {
      const clock = step / life + i / count;
      const turn = Math.floor(clock);
      const age = clock - turn;
      const above = i % 3 !== 2;
      const middle = 0.12 + 0.72 * scatter(turn, i, salt);
      const wide = (0.07 + 0.08 * scatter(turn, i, salt + 1)) * (scene.ax * 2);
      const root = this.edge(scene, middle, above);
      const most = (large ? 13 : 6) * (0.8 + power * 0.2);
      const rise = Math.sin(age * Math.PI) * Math.min(most, this.roomFrom(root, above) - 1);
      const on = i % 2 === 0 ? this.back : this.front;
      const steps = Math.ceil(wide * 2 + rise * 2);
      for (let j = 0; j <= steps; j++) {
        const angle = (j / steps) * Math.PI;
        const x = root.x - Math.cos(angle) * wide * (0.7 + rise * 0.03);
        const y = root.y + (above ? -1 : 1) * Math.sin(angle) * rise;
        const heat = Math.min(1, age * 0.6 + Math.abs(j / steps - 0.5) * 0.7);
        this.put(on, x, y, ramp(colors, heat));
        if (large) this.put(on, x, y + (above ? 1 : -1), ramp(colors, Math.min(1, heat + 0.3)));
      }
    }
  }

  private bolts({ colors, count = 4 }: AuraLayer, scene: Scene): void {
    const { step, calm, large, reach, salt } = scene;
    const holds = calm ? 10 : 3;
    for (let i = 0; i < count; i++) {
      const clock = step + i * (calm ? 3 : 1);
      const turn = Math.floor(clock / holds);
      // Some are dark for a moment, so the lightning comes and goes.
      if (!calm && scatter(turn, i, salt) < 0.2) continue;
      const above = scatter(turn, i, salt + 1) < 0.62;
      const from = scatter(turn, i, salt + 2) * 0.62;
      const to = from + 0.2 + scatter(turn, i, salt + 3) * 0.18;
      const start = this.edge(scene, from, above);
      const end = this.edge(scene, to, above);
      const far = reach * (0.45 + scatter(turn, i, salt + 4) * 0.75);
      const branch = large ? 9 : 4;
      const bend = large ? 4.5 : 2;
      // All of it is drawn smaller where the fish leaves little room.
      const room = Math.min(this.roomFrom(start, above), this.roomFrom(end, above));
      const fits = Math.min(1, Math.max(0, room - 2) / (far + bend + branch));
      const out = (above ? -1 : 1) * far * fits;
      const joints = large ? 8 : 5;
      const jitter = bend * fits;
      const points: Point[] = [];
      for (let j = 0; j <= joints; j++) {
        const share = j / joints;
        const pinned = j === 0 || j === joints ? 0 : 1;
        points.push({
          x:
            start.x +
            (end.x - start.x) * share +
            pinned * (scatter(turn * 31 + j, i, salt + 5) - 0.5) * jitter * 2,
          y:
            start.y +
            (end.y - start.y) * share +
            Math.sin(share * Math.PI) * out +
            pinned * (scatter(turn * 31 + j, i, salt + 6) - 0.5) * jitter * 2,
        });
      }
      const on = i % 3 === 2 ? this.back : this.front;
      const core = pick(colors, 0);
      const light = pick(colors, 1);
      const runs: [Point, Point][] = points.slice(1).map((to, j) => [points[j] ?? to, to]);
      // A short branch leaves it and dies outside.
      const fork = points[Math.floor(joints / 2)];
      if (fork) {
        const reachOut = (above ? -1 : 1) * branch * fits;
        const side = (scatter(turn, i, salt + 7) - 0.5) * (large ? 18 : 8);
        const knee = { x: fork.x + side * 0.6, y: fork.y + reachOut * 0.4 };
        runs.push([fork, knee], [knee, { x: fork.x + side, y: fork.y + reachOut }]);
      }
      if (large) for (const [a, b] of runs) this.line(on, a, b, light, 150, true);
      for (const [a, b] of runs) this.line(on, a, b, large ? core : light);
      if (!large) for (const point of points) this.put(on, point.x, point.y, core);
    }
  }

  /**
   * Puffs that run together into one cloud: each adds to how thick the smoke
   * is at a pixel, noise eats into it, and what is left is drawn in flat bands.
   */
  private smoke({ colors, count = 7, drift = 'up' }: AuraLayer, scene: Scene): void {
    const { body, step, large, power, salt, reach } = scene;
    const life = 30;
    const total = (count + (power - 1) * 2) * 2;
    const down = drift === 'down';
    this.thick.fill(0);
    for (let i = 0; i < total; i++) {
      const clock = step / life + i / total;
      const turn = Math.floor(clock);
      const age = clock - turn;
      const along = 0.04 + 0.92 * scatter(turn, i, salt);
      const root = this.edge(scene, along, !down);
      const travel = reach * (down ? 1.1 : 2.1);
      // Cold mist sinks, then rolls outward; smoke climbs and wavers.
      const side = down
        ? (along - 0.5) * age * age * scene.ax * 1.1
        : Math.sin(age * 5 + i * 2) * (large ? 5 : 2) - body.nose * age * (large ? 8 : 3);
      const sunk = down ? 1 - (1 - age) ** 2 : age;
      const x = root.x + side;
      const y = root.y + (down ? 1 : -1) * (sunk * travel - (large ? 3 : 1));
      const radius = (large ? 5 : 2.2) + Math.min(1, age * 1.6) * (large ? 7 : 2.6);
      const left = Math.min(1, age * 5) * Math.min(1, (1 - age) * 1.7);
      this.puff(x, y, radius, left);
    }
    const grain = large ? 0.16 : 0.38;
    const time = step / 12;
    const flow = (down ? -time : time) * 1.3;
    this.sheet.prepare(0, flow, this.width * grain, this.height * grain + flow, salt + time * 0.4);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        let thick = this.thick[y * this.width + x] ?? 0;
        if (thick < 0.12) continue;
        thick = Math.min(thick, 1.6) * this.clear(x, y, large ? 10 : 5);
        const eaten = this.sheet.at(x * grain, y * grain + flow);
        const left = thick * (0.45 + eaten * 1.1);
        if (left < 0.3) continue;
        const band = left > 0.95 ? 0 : left > 0.58 ? 1 : 2;
        this.put(this.back, x, y, pick(colors, band), [235, 200, 140][band] ?? 140);
        // A little of the mist laps over the fish's belly.
        if (down && band === 0 && y >= (body.bottom[x] ?? this.height) - (large ? 3 : 1)) {
          this.put(this.front, x, y, pick(colors, 1), 150);
        }
      }
    }
  }

  /** Adds one soft round puff to how thick the smoke is. */
  private puff(x: number, y: number, radius: number, left: number): void {
    const edge = Math.ceil(radius);
    for (let row = Math.floor(y) - edge; row <= y + edge; row++) {
      if (row < 0 || row >= this.height) continue;
      for (let column = Math.floor(x) - edge; column <= x + edge; column++) {
        if (column < 0 || column >= this.width) continue;
        const share = 1 - ((column - x) ** 2 + (row - y) ** 2) / (radius * radius);
        if (share <= 0) continue;
        const at = row * this.width + column;
        this.thick[at] = (this.thick[at] ?? 0) + share * left;
      }
    }
  }

  private motes(layer: AuraLayer, scene: Scene): void {
    const { colors, count = 6, drift = 'up', shape = 'dot' } = layer;
    const { step, large, power, reach, salt } = scene;
    const slow = shape === 'feather' || shape === 'flake';
    const life = slow ? 34 : 22;
    const total = count + power - 1;
    const way = drift === 'down' ? 1 : -1;
    for (let i = 0; i < total; i++) {
      const clock = step / life + i / total;
      const turn = Math.floor(clock);
      const age = clock - turn;
      const along = 0.04 + 0.92 * scatter(turn, i, salt);
      // What floats down starts above the fish; a drip leaves from underneath.
      const falls = slow && way > 0;
      const root = this.edge(scene, along, way < 0 || falls);
      const travel = reach * (falls ? 2.6 : 1.7) + (falls ? scene.ay * 2 : 0);
      const start = falls ? root.y - reach * 1.2 : root.y;
      const pace = shape === 'drip' ? age * age : age;
      const sway = shape === 'drip' ? 0 : Math.sin(age * 7 + i * 2.1) * (large ? 4 : 1.5);
      const x = root.x + sway;
      const y = start + way * pace * travel;
      // Not begun, or gone, rather than cut in half by the edge.
      if (!this.within(x, y, large ? 6 : 3)) continue;
      // A bubble pops at the end: four specks where it was.
      if (shape === 'bubble' && age > 0.88) {
        const out = large ? 4 : 2;
        for (const [dx, dy] of [
          [out, out],
          [-out, out],
          [out, -out],
          [-out, -out],
        ] as const) {
          this.put(this.front, x + dx, y + dy, pick(colors, 1));
        }
        continue;
      }
      // Gone before the end of its life in blinks, not a fade.
      if (age > 0.8 && step % 2 === 0) continue;
      const frame = slow ? Math.floor(age * 6 + i) : Math.floor(step / 3 + i);
      this.stamp(
        i % 2 === 0 ? this.front : this.back,
        shape,
        large,
        frame,
        x,
        y,
        ramp(colors, age),
        ramp(colors, Math.min(1, age + 0.4)),
      );
      // A drip leaves a thread behind it as it lets go.
      if (shape === 'drip' && age < 0.35) {
        this.line(this.front, root, { x, y }, pick(colors, 1));
      }
    }
  }

  private orbit(layer: AuraLayer, scene: Scene): void {
    const { colors, count = 4, shape = 'star' } = layer;
    const { step, large, cx, cy, ax, ay, room } = scene;
    const size = large ? 6 : 3;
    const wide = Math.min(ax * 1.18, ax + Math.min(room.left, room.right) - size);
    const tall = Math.min(
      Math.max(ay * 0.8, large ? 14 : 6),
      // The tip of the ring makes it a tenth taller than this.
      (ay + Math.min(room.above, room.below) - size) / 1.1,
    );
    const speed = shape === 'rune' ? 0.05 : 0.085;
    const trail = shape === 'wisp' ? 7 : shape === 'star' ? 4 : 0;
    for (let i = 0; i < count; i++) {
      const at = (back: number): Point & { near: boolean } => {
        const angle = (i / count) * TURN + (step - back) * speed;
        return {
          x: cx + Math.cos(angle) * wide,
          // The ring is tipped, so it reads as going round and not to and fro.
          y: cy + Math.sin(angle) * tall - Math.cos(angle) * tall * 0.45,
          near: Math.sin(angle) > 0,
        };
      };
      for (let back = trail; back > 0; back--) {
        const point = at(back * 1.4);
        const color = ramp(colors, Math.min(1, 0.25 + back / trail));
        const on = point.near ? this.front : this.back;
        this.put(on, point.x, point.y, color);
        if (large && shape === 'wisp' && back < trail * 0.6) {
          this.put(on, point.x, point.y + 1, color);
          this.put(on, point.x + 1, point.y, color);
        }
      }
      const here = at(0);
      this.stamp(
        here.near ? this.front : this.back,
        shape,
        // The far side of the ring is drawn smaller, to look further off.
        large && (here.near || shape === 'rune'),
        shape === 'rune' ? i : Math.floor(step / 3) + i,
        here.x,
        here.y,
        pick(colors, here.near ? 0 : 1),
        pick(colors, 2),
      );
    }
  }

  private rays({ colors, count = 8 }: AuraLayer, scene: Scene): void {
    const { cx, cy, ax, reach, step } = scene;
    const far = ax * 0.95 + reach;
    // Longer to the sides than up and down, as far as the picture goes.
    const across = Math.min(far, cx - 1, this.width - 2 - cx);
    const up = Math.min(far, cy - 1);
    const down = Math.min(far, this.height - 2 - cy);
    const turn = step * 0.01;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const square = (dx / across) ** 2 + (dy / (dy < 0 ? up : down)) ** 2;
        if (square >= 1) continue;
        const away = Math.sqrt(square);
        if (away < 0.06) continue;
        const spoke = (Math.atan2(dy, dx) / TURN + 0.5) * count + turn * count * 0.5;
        const slot = Math.floor(spoke);
        const inSlot = spoke - slot;
        // Every other beam is short, so the edge is not a circle.
        const index = ((slot % count) + count) % count;
        const length = index % 2 === 0 ? 1 : 0.76;
        const off = Math.abs(inSlot - 0.5);
        if (away > length || off > 0.24) continue;
        const share = away / length;
        // A bright middle with a paler edge either side.
        const alpha = share < 0.5 ? 150 : share < 0.68 ? 110 : share < 0.84 ? 75 : 40;
        this.put(this.back, x, y, ramp(colors, share), off < 0.12 ? alpha : alpha * 0.45);
      }
    }
  }

  private curtain({ colors }: AuraLayer, scene: Scene): void {
    const { body, cy, ay, step, large, power, salt, room } = scene;
    // The tallest fold is a third taller than this, and starts up to 15 pixels above the middle.
    const highest = cy - ay * 0.35 - (large ? 15 : 7);
    const tall = Math.min((large ? 20 : 9) + power * (large ? 5 : 3), highest / 1.3);
    const over = Math.min(large ? 10 : 5, room.left, room.right);
    for (let fold = 0; fold < 2; fold++) {
      const time = step * (fold === 0 ? 0.045 : -0.035);
      for (let x = body.left - over; x <= body.right + over; x++) {
        const scale = large ? 1 : 2.4;
        const wave =
          Math.sin(x * 0.06 * scale + time * 5 + fold * 2) * (large ? 5 : 2) +
          Math.sin(x * 0.13 * scale - time * 7) * (large ? 2.5 : 1);
        const foot = cy - ay * 0.35 - fold * (large ? 7 : 3) + wave;
        const stripe = noise(x * 0.24 * scale, time * 6, salt + fold * 13);
        // Both ends hang lower and thinner, so it never stops at a straight edge.
        const fromEnd = Math.min(x - body.left + over, body.right + over - x);
        const taper = Math.min(1, fromEnd / (large ? 24 : 12)) ** 0.7;
        const height = tall * (0.45 + stripe * 0.85) * taper;
        for (let up = 0; up < height; up++) {
          const share = up / height;
          const alpha = share < 0.12 ? 230 : share < 0.4 ? 175 : share < 0.7 ? 115 : 60;
          this.put(
            this.back,
            x,
            foot - up,
            ramp(colors, share),
            alpha * (0.6 + stripe * 0.4) * taper,
          );
        }
      }
    }
  }

  private tendrils({ colors, count = 6 }: AuraLayer, scene: Scene): void {
    const { step, large, power, cx, reach, salt } = scene;
    const long = reach * (2.3 + power * 0.3);
    // Fewer and thinner round a small fish, which they would otherwise hide.
    const arms = large ? count : Math.ceil(count * 0.7);
    for (let i = 0; i < arms; i++) {
      const above = i % 2 === 0;
      const along = (i + 0.5) / arms;
      const root = this.edge(scene, 0.06 + along * 0.88, above);
      const away = (root.x - cx) / scene.ax;
      const points: Point[] = [];
      const pieces = large ? 38 : 16;
      let angle = (above ? -1 : 1) * (Math.PI / 2 - away * 0.75);
      let x = root.x;
      let y = root.y + (above ? 2 : -2);
      const curl = (i % 3 === 0 ? -1 : 1) * (0.7 + scatter(i, 3, salt) * 0.6);
      for (let j = 0; j < pieces; j++) {
        points.push({ x, y });
        // Loose near the tip, stiff at the root, and always writhing.
        const share = j / pieces;
        angle +=
          (Math.sin(step * 0.16 + i * 1.7 - share * 4) * 0.5 + curl * share * 1.4) *
          (large ? 0.18 : 0.42);
        x += Math.cos(angle) * (long / pieces);
        y += Math.sin(angle) * (long / pieces);
      }
      // An arm that would leave the picture is drawn in toward its root.
      const pad = large ? 5 : 2;
      let fits = 1;
      for (const point of points) {
        fits = Math.min(
          fits,
          share(root.x, point.x, pad, this.width - 1 - pad),
          share(root.y, point.y, pad, this.height - 1 - pad),
        );
      }
      for (const point of points) {
        point.x = root.x + (point.x - root.x) * fits;
        point.y = root.y + (point.y - root.y) * fits;
      }
      const on = large && i % 3 === 1 ? this.front : this.back;
      const thickness = (j: number): number => (1 - j / pieces) * (large ? 3.4 : 0.9);
      const rim = large ? 1 : 0.5;
      points.forEach((point, j) => {
        this.disc(on, point.x, point.y, thickness(j) + rim, pick(colors, 1), 255, 1);
      });
      points.forEach((point, j) => {
        if (j < pieces - 2) this.disc(on, point.x, point.y, thickness(j), pick(colors, 0), 255, 1);
      });
    }
  }

  private halo({ colors }: AuraLayer, scene: Scene): void {
    const { body, step, large, ax } = scene;
    const x = body.nose < 0 ? body.left + ax * 0.34 : body.right - ax * 0.34;
    const over = body.top[Math.round(x)] ?? this.height / 2;
    const bob = Math.round(Math.sin(step * 0.2) * (large ? 1.5 : 0.8));
    const wide = large ? 17 : 7;
    const tall = large ? 4 : 1.6;
    const y = Math.max(tall + 1, over - (large ? 14 : 6) + bob);
    const steps = wide * 8;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * TURN;
      const near = Math.sin(angle) >= 0;
      const on = near ? this.front : this.back;
      const px = x + Math.cos(angle) * wide;
      const py = y + Math.sin(angle) * tall;
      // A bright spot runs round it.
      const spot = (i / steps - ((step * 0.03) % 1) + 1) % 1;
      this.put(on, px, py, spot < 0.18 ? 0xffffff : pick(colors, near ? 0 : 1));
      if (large) {
        this.put(on, px, py + 1, pick(colors, near ? 0 : 1));
        this.put(on, px, py + 2, pick(colors, 1));
      }
    }
  }

  private echo({ colors }: AuraLayer, scene: Scene): void {
    const { body, step, large, power, room } = scene;
    // The furthest copy is almost three of these away, and must still fit.
    const behind = body.nose < 0 ? room.right : room.left;
    const apart = Math.min((large ? 9 : 4) + power * (large ? 1.5 : 0.5), behind / 2.85);
    const climb = Math.min(large ? 5 : 1.6, Math.max(0, room.above - (large ? 3 : 1)) / 3);
    for (let copy = 3; copy >= 1; copy--) {
      const sway = 1 + 0.25 * Math.sin(step * 0.22 - copy * 0.8);
      const dx = Math.round(-body.nose * apart * copy * 0.75 * sway);
      const dy = Math.round(Math.sin(step * 0.2 - copy * 0.9) * (large ? 3 : 1) - copy * climb);
      const alpha = [0, 190, 140, 90][copy] ?? 60;
      for (let x = body.left; x <= body.right; x++) {
        const top = body.top[x] ?? 1;
        const bottom = body.bottom[x] ?? 0;
        for (let y = top; y <= bottom; y++) {
          // A brighter rim, so each copy still reads as a fish.
          const rim = y === top || y === bottom;
          const color = pick(colors, rim ? 0 : copy - 1);
          this.put(this.back, x + dx, y + dy, color, rim ? Math.min(255, alpha + 60) : alpha);
        }
      }
    }
  }

  private glints({ colors, count = 3 }: AuraLayer, scene: Scene): void {
    const { step, calm, large, salt } = scene;
    const life = calm ? 20 : 11;
    for (let i = 0; i < count; i++) {
      const clock = step / life + i / count + scatter(i, 5, salt);
      const turn = Math.floor(clock);
      const age = clock - turn;
      // Each flash is a dot, a cross, a long cross, and back again.
      if (age > 0.62) continue;
      const along = 0.05 + 0.9 * scatter(turn, i, salt + 1);
      const root = this.edge(scene, along, scatter(turn, i, salt + 2) < 0.6);
      const full = Math.round(Math.sin(Math.min(1, age * 1.6) * Math.PI) * (large ? 5 : 2));
      const size = this.within(root.x, root.y, full + 1) ? full : 0;
      const color = pick(colors, (turn + i) % colors.length);
      for (let out = 1; out <= size; out++) {
        this.put(this.front, root.x + out, root.y, color);
        this.put(this.front, root.x - out, root.y, color);
        this.put(this.front, root.x, root.y + out, color);
        this.put(this.front, root.x, root.y - out, color);
      }
      if (large && size >= 4) {
        for (const [dx, dy] of [
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ] as const) {
          this.put(this.front, root.x + dx, root.y + dy, color);
        }
      }
      this.put(this.front, root.x, root.y, 0xffffff);
    }
  }

  /** Whether a spot is on the fish and behind its face, which always stays readable. */
  private onFlank({ body }: Scene, x: number, y: number): boolean {
    const along = (x - body.left) / Math.max(1, body.right - body.left);
    const fromNose = body.nose < 0 ? along : 1 - along;
    // One pixel in from the edge, so the outline is never broken.
    return fromNose > 0.2 && insideBody(body, x, y - 1) && insideBody(body, x, y + 1);
  }

  private stars({ colors, count = 10 }: AuraLayer, scene: Scene): void {
    const { body, step, large, cy, ay, salt } = scene;
    const grain = large ? 0.12 : 0.3;
    const time = step / 12;
    const cloud = pick(colors, 0);
    for (let x = body.left; x <= body.right; x++) {
      for (let y = body.top[x] ?? 1; y <= (body.bottom[x] ?? 0); y++) {
        if (!this.onFlank(scene, x, y)) continue;
        const thick = noise(x * grain + time * 0.5, y * grain * 1.6, time * 0.25 + salt);
        if (thick > 0.66) this.put(this.front, x, y, cloud, 170);
        else if (thick > 0.54) this.put(this.front, x, y, cloud, 90);
      }
    }
    const long = body.right - body.left + 1;
    const total = large ? count * 3 : count;
    for (let i = 0; i < total; i++) {
      // Three depths, the near ones faster, so the sky inside looks deep.
      const depth = 1 + (i % 3);
      const along = (scatter(i, 1, salt) * long + time * depth * (large ? 3 : 1)) % long;
      const x = Math.round(body.left + along);
      const y = Math.round(cy + (scatter(i, 2, salt) * 2 - 1) * ay);
      if (!this.onFlank(scene, x, y)) continue;
      const twinkle = scatter(i, Math.floor(step / 4), salt);
      if (twinkle < 0.18) continue;
      const color = pick(colors, 1 + (i % (colors.length - 1)));
      this.put(this.front, x, y, color);
      if (large && depth === 3 && twinkle > 0.45) {
        this.put(this.front, x - 1, y, color, 190);
        this.put(this.front, x + 1, y, color, 190);
        this.put(this.front, x, y - 1, color, 190);
        this.put(this.front, x, y + 1, color, 190);
      }
    }
  }

  private lights({ colors, count = 6 }: AuraLayer, scene: Scene): void {
    const { body, step, large, salt } = scene;
    for (let i = 0; i < count; i++) {
      // A row down the flank that lights one after another, as deep-sea fish do.
      const along = 0.3 + (0.6 * i) / Math.max(1, count - 1);
      const share = body.nose < 0 ? along : 1 - along;
      const x = Math.round(body.left + (body.right - body.left) * share);
      const top = body.top[x] ?? 1;
      const bottom = body.bottom[x] ?? 0;
      if (top > bottom) continue;
      const y = Math.round(top + (bottom - top) * (0.45 + 0.25 * scatter(i, 4, salt)));
      const glow = Math.sin(step * 0.26 - i * 0.9);
      if (glow < -0.25) {
        this.put(this.front, x, y, pick(colors, 2));
        continue;
      }
      if (large) {
        this.disc(this.front, x, y, glow > 0.5 ? 3.2 : 2.2, pick(colors, 2), 130, 1);
        this.disc(this.front, x, y, 1.2, pick(colors, 1), 255, 1);
      } else if (glow > 0.4) {
        this.put(this.front, x - 1, y, pick(colors, 1), 200);
        this.put(this.front, x + 1, y, pick(colors, 1), 200);
      }
      this.put(this.front, x, y, pick(colors, 0));
    }
  }
}

interface Point {
  x: number;
  y: number;
}

/** How much of the way from one place to another stays between two limits. */
function share(from: number, to: number, least: number, most: number): number {
  const limit = to > from ? most : least;
  const inside = to > from ? to <= most : to >= least;
  if (inside) return 1;
  return Math.max(0, (limit - from) / (to - from));
}

/** A colour from a list, or its last if it runs short. */
function pick(colors: readonly number[], index: number): number {
  return colors[Math.min(colors.length - 1, Math.max(0, index))] ?? 0xffffff;
}

/** The colour at a share of the way through a list, in hard steps. */
function ramp(colors: readonly number[], share: number): number {
  return pick(colors, Math.floor(Math.min(0.999, Math.max(0, share)) * colors.length));
}

/** Lays a fish between the two halves of its aura and returns the finished picture. */
export function composeAura(
  painter: AuraPainter,
  sprite: { data: ArrayLike<number>; width: number; height: number },
  dx: number,
  dy: number,
): Pixels {
  const { width, height, back, front } = painter;
  const out = new Uint8ClampedArray(back);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const column = x - dx;
      const row = y - dy;
      if (column >= 0 && row >= 0 && column < sprite.width && row < sprite.height) {
        lay(out, at, sprite.data, (row * sprite.width + column) * 4);
      }
      lay(out, at, front, at);
    }
  }
  return out;
}

/** One pixel laid over another. */
function lay(out: Pixels, at: number, from: ArrayLike<number>, source: number): void {
  const alpha = from[source + 3] ?? 0;
  if (alpha === 0) return;
  if (alpha === 255) {
    out[at] = from[source] ?? 0;
    out[at + 1] = from[source + 1] ?? 0;
    out[at + 2] = from[source + 2] ?? 0;
    out[at + 3] = 255;
    return;
  }
  const share = alpha / 255;
  const kept = ((out[at + 3] ?? 0) / 255) * (1 - share);
  const whole = share + kept;
  for (let c = 0; c < 3; c++) {
    out[at + c] = ((from[source + c] ?? 0) * share + (out[at + c] ?? 0) * kept) / whole;
  }
  out[at + 3] = whole * 255;
}
