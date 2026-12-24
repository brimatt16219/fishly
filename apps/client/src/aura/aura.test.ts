import { AURA_KINDS, AURA_SHAPES, type AuraLayer, RARITIES, VARIANTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type AuraBody, bodyOfFish, bodyOfSprite, insideBody } from './body';
import { NoiseSheet, noise } from './noise';
import { AuraPainter, type AuraPower, composeAura } from './painter';
import { shapeFrame } from './shapes';

/** A plain oval fish `length` pixels long. */
function oval(width: number, height: number, length: number): AuraBody {
  return bodyOfFish(width, height, length, (t) => {
    const half = Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, t))) * length * 0.14;
    return { top: half, bottom: half };
  });
}

const filled = (pixels: ArrayLike<number>): number => {
  let count = 0;
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) count++;
  return count;
};

/** Where a picture has anything in its outermost pixels, or nothing. */
function touches(pixels: ArrayLike<number>, width: number, height: number): string {
  const on = (x: number, y: number): boolean => !!pixels[(y * width + x) * 4 + 3];
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) if (on(x, y)) return `${x},${y}`;
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) if (on(x, y)) return `${x},${y}`;
  return '';
}

function layerOf(kind: AuraLayer['kind']): AuraLayer {
  const colors = [0xffffff, 0xff8800, 0x3322aa];
  return kind === 'motes' || kind === 'orbit' ? { kind, colors, shape: 'star' } : { kind, colors };
}

/** The auras of the rarities past Mythic. */
const WONDERS = RARITIES.flatMap(({ id, wonder }): [string, readonly AuraLayer[]][] =>
  wonder ? [[id, wonder.aura]] : [],
);

/** Pixels drawn over a second and a half of one aura. */
function drawn(layers: readonly AuraLayer[], power: AuraPower, length: number): number {
  const painter = new AuraPainter(160, 120);
  const body = oval(160, 120, length);
  let total = 0;
  for (let step = 0; step < 18; step++) {
    painter.paint({ layers, power }, body, step);
    total += filled(painter.back) + filled(painter.front);
  }
  return total;
}

describe('the aura painter', () => {
  it('draws every kind, round a fish the size of the card and of the world', () => {
    for (const kind of AURA_KINDS) {
      expect(drawn([layerOf(kind)], 2, 116), `${kind}, large`).toBeGreaterThan(0);
      expect(drawn([layerOf(kind)], 2, 26), `${kind}, small`).toBeGreaterThan(0);
    }
  });

  it('gives the same picture for the same step, and a different one later', () => {
    const layers = AURA_KINDS.map(layerOf);
    const body = oval(88, 80, 28);
    const first = new AuraPainter(88, 80);
    const second = new AuraPainter(88, 80);
    first.paint({ layers, power: 3 }, body, 40);
    second.paint({ layers, power: 3 }, body, 12);
    expect(second.back).not.toEqual(first.back);
    second.paint({ layers, power: 3 }, body, 40);
    expect(second.back).toEqual(first.back);
    expect(second.front).toEqual(first.front);
  });

  it('lays a halo evenly round the fish, by true distance', () => {
    // With no noise to eat into it, nothing within the reach of the halo is
    // missed and nothing far outside it is drawn.
    const body = oval(160, 120, 116);
    const painter = new AuraPainter(160, 120);
    painter.paint({ layers: [layerOf('haze')], power: 2 }, body, 7);
    for (let y = 0; y < 120; y++) {
      for (let x = 0; x < 160; x++) {
        let least = Number.POSITIVE_INFINITY;
        for (let c = body.left; c <= body.right; c++) {
          const top = body.top[c] ?? 0;
          const bottom = body.bottom[c] ?? 0;
          least = Math.min(
            least,
            Math.hypot(x - c, y < top ? top - y : y > bottom ? y - bottom : 0),
          );
        }
        const alpha = painter.back[(y * 160 + x) * 4 + 3] ?? 0;
        if (least < 5) expect(alpha, `${x},${y}`).toBeGreaterThan(0);
        if (least > 24) expect(alpha, `${x},${y}`).toBe(0);
      }
    }
  });

  it('is never cut off by the edge of its picture', { timeout: 30_000 }, () => {
    // The card's picture, and the world's round a small fish and the largest that fits with room.
    for (const [width, height, length] of [
      [160, 110, 120],
      [88, 80, 28],
      [88, 80, 60],
    ] as const) {
      const painter = new AuraPainter(width, height);
      const body = oval(width, height, length);
      const looks: [string, readonly AuraLayer[]][] = [
        ['shiny', VARIANTS.shiny.aura],
        ['blessed', VARIANTS.blessed.look.aura],
        ...VARIANTS.coats.map(({ id, look }): [string, readonly AuraLayer[]] => [id, look.aura]),
        ...WONDERS,
      ];
      for (const [name, layers] of looks) {
        for (const layer of layers) {
          for (let step = 0; step < 90; step += 4) {
            painter.paint({ layers: [layer], power: 3 }, body, step);
            const at =
              touches(painter.back, width, height) || touches(painter.front, width, height);
            expect(at, `${name} ${layer.kind}, ${length} long, step ${step}`).toBe('');
          }
        }
      }
    }
  });

  it('has no step in its halo at the nose or the tail', () => {
    const painter = new AuraPainter(160, 110);
    const body = oval(160, 110, 100);
    // How far out the halo goes in each row across the fish's middle. It
    // wavers, so a step shows only in the average of many moments.
    const reach = new Array<number>(21).fill(0);
    const moments = 60;
    for (let i = 0; i < moments; i++) {
      painter.paint({ layers: [layerOf('haze')], power: 3 }, body, i * 11);
      for (let row = 0; row < reach.length; row++) {
        const y = 45 + row;
        let left = 0;
        let right = 159;
        while (!painter.back[(y * 160 + left) * 4 + 3]) left++;
        while (!painter.back[(y * 160 + right) * 4 + 3]) right--;
        reach[row] = (reach[row] ?? 0) + (right - left) / 2 / moments;
      }
    }
    for (let i = 1; i < reach.length; i++) {
      const jump = Math.abs((reach[i] ?? 0) - (reach[i - 1] ?? 0));
      expect(jump, `row ${45 + i}`).toBeLessThan(1);
    }
  });

  it('reaches further the greater it is', () => {
    const haze = [layerOf('haze')];
    const [light, full, greatest] = ([1, 2, 3] as const).map((power) => drawn(haze, power, 116));
    expect(full).toBeGreaterThan(light ?? 0);
    expect(greatest).toBeGreaterThan(full ?? 0);
  });

  it('never covers the face with fire, or with a sky or lights in the skin', () => {
    const body = oval(160, 120, 116);
    const painter = new AuraPainter(160, 120);
    // This fish faces right, so its face is the last fifth.
    const face = Math.ceil(body.right - (body.right - body.left) * 0.2) + 3;
    for (const kind of ['flames', 'stars', 'lights'] as const) {
      for (let step = 0; step < 24; step++) {
        painter.paint({ layers: [layerOf(kind)], power: 3 }, body, step);
        for (let x = face; x <= body.right; x++) {
          for (let y = 0; y < 120; y++) {
            if (!insideBody(body, x, y)) continue;
            expect(painter.front[(y * 160 + x) * 4 + 3], kind).toBe(0);
          }
        }
      }
    }
  });

  it('is black for an Exotic fish, with a bright edge all round that shows on a dark sea', () => {
    const [, layers = []] = WONDERS.find(([id]) => id === 'exotic') ?? [];
    const halo = layers.filter(({ kind }) => kind === 'shade');
    const painter = new AuraPainter(160, 120);
    const body = oval(160, 120, 100);
    const light = (at: number): number =>
      Math.max(...[0, 1, 2].map((channel) => painter.back[at + channel] ?? 0));
    for (let step = 0; step < 24; step += 3) {
      painter.paint({ layers: halo, power: 2 }, body, step);
      let dark = 0;
      let bright = 0;
      for (let at = 0; at < painter.back.length; at += 4) {
        if (!painter.back[at + 3]) continue;
        // Nothing in between: it is no glow.
        expect(light(at) > 200 || light(at) < 48).toBe(true);
        if (light(at) > 200) bright++;
        else dark++;
      }
      expect(dark).toBeGreaterThan(bright);
      // The outermost pixel over the back and under the belly is the edge.
      for (const x of [60, 80, 100]) {
        const column = Array.from({ length: 120 }, (_, y) => (y * 160 + x) * 4);
        const drawn = column.filter((at) => painter.back[at + 3]);
        expect(light(drawn[0] ?? 0), `${step} ${x}`).toBeGreaterThan(200);
        expect(light(drawn.at(-1) ?? 0), `${step} ${x}`).toBeGreaterThan(200);
      }
    }
  });

  it('runs a Prismatic fish through seven colours, slower for whoever asks for less flashing', () => {
    const [, layers = []] = WONDERS.find(([id]) => id === 'prismatic') ?? [];
    const halo = layers.filter(({ kind }) => kind === 'spectrum');
    const painter = new AuraPainter(160, 120);
    const body = oval(160, 120, 100);
    const changes = (calm: boolean): number => {
      let last = '';
      let count = 0;
      for (let step = 0; step < 48; step++) {
        painter.paint({ layers: halo, power: 3 }, body, step, calm);
        // The colour right over the fish's back.
        const at = (((body.top[80] ?? 0) - 1) * 160 + 80) * 4;
        const now = painter.back.slice(at, at + 3).join();
        if (now !== last) count++;
        last = now;
      }
      return count;
    };
    expect(changes(false)).toBeGreaterThan(changes(true));
    painter.paint({ layers: halo, power: 3 }, body, 0);
    const seen = new Set<string>();
    for (let at = 0; at < painter.back.length; at += 4) {
      if (painter.back[at + 3]) seen.add(painter.back.slice(at, at + 3).join());
    }
    expect(seen.size).toBe(7);
  });

  it('holds lightning longer when the player asks for less flashing', () => {
    const changes = (calm: boolean): number => {
      const painter = new AuraPainter(88, 80);
      const body = oval(88, 80, 28);
      const layers: AuraLayer[] = [{ kind: 'bolts', colors: [1, 2], count: 1 }];
      let last = '';
      let count = 0;
      for (let step = 0; step < 60; step++) {
        painter.paint({ layers, power: 2 }, body, step, calm);
        const now = painter.front.join();
        if (now !== last) count++;
        last = now;
      }
      return count;
    };
    expect(changes(true)).toBeLessThanOrEqual(7);
    expect(changes(false)).toBeGreaterThan(changes(true));
  });

  it('draws every coat without failing on the smallest fish', () => {
    const painter = new AuraPainter(88, 80);
    for (const { look } of VARIANTS.coats) {
      for (let step = 0; step < 30; step++) {
        painter.paint({ layers: look.aura, power: 3 }, oval(88, 80, 3), step);
      }
    }
  });
});

describe('noise for a whole picture', () => {
  it('is the same noise as asked for one spot at a time', () => {
    const sheet = new NoiseSheet();
    sheet.prepare(-1.3, 2.4, 6.2, 9.9, 3.7);
    for (const [x, y] of [
      [-1.3, 2.4],
      [0, 5],
      [3.21, 7.77],
      [6.2, 9.9],
    ] as const) {
      expect(sheet.at(x, y)).toBeCloseTo(noise(x, y, 3.7), 5);
    }
  });
});

describe('the outline an aura is drawn round', () => {
  it('is read from a portrait, moved to where it stands', () => {
    // Two pixels in the second column of three, one in the third.
    const data = new Uint8ClampedArray(3 * 3 * 4);
    for (const [x, y] of [
      [1, 0],
      [1, 1],
      [2, 1],
    ] as const) {
      data[(y * 3 + x) * 4 + 3] = 255;
    }
    const body = bodyOfSprite({ data, width: 3, height: 3 }, 10, 4, 5);
    expect(body).toMatchObject({ left: 5, right: 6, nose: -1 });
    expect([body?.top[5], body?.bottom[5], body?.top[6], body?.bottom[6]]).toEqual([5, 6, 6, 6]);
    expect(
      bodyOfSprite({ data: new Uint8ClampedArray(36), width: 3, height: 3 }, 10, 0, 0),
    ).toBeUndefined();
  });
});

describe('a finished picture', () => {
  it('lays the fish over what is behind it and under what is in front', () => {
    const painter = new AuraPainter(2, 1);
    painter.back.set([10, 20, 30, 255, 10, 20, 30, 255]);
    painter.front.set([0, 0, 0, 0, 200, 0, 0, 255]);
    const fish = { data: [90, 90, 90, 255, 90, 90, 90, 255], width: 2, height: 1 };
    expect([...composeAura(painter, fish, 0, 0)]).toEqual([90, 90, 90, 255, 200, 0, 0, 255]);
  });
});

describe('the shapes in an aura', () => {
  it('are drawn in even rows, in both sizes', () => {
    for (const shape of AURA_SHAPES) {
      for (const large of [false, true]) {
        for (let frame = 0; frame < 6; frame++) {
          const rows = shapeFrame(shape, large, frame);
          expect(rows.length).toBeGreaterThan(0);
          expect(new Set(rows.map((row) => row.length)).size, shape).toBe(1);
          expect(rows.join('')).toMatch(/^[#+.]+$/);
        }
      }
    }
  });
});
