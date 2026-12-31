import { CRAWL, CRAWL_WAYS, INSIDE_ROOMS } from '@fishly/content';
import { inside, insideAt } from '@fishly/shared';
import type { UnderMap } from '../map/MiniMap';
import { PALETTE, type Paint } from '../models/palette';

/**
 * The caverns under Glowering as the small map has them: the rock cut open, with every cave where it
 * lies in it, the deepest at the bottom. A cave one has been in is drawn in its own light, one that a
 * known cave leads to is a grey shape, and of the others there is nothing.
 */
interface Drawn {
  /** The middle of it, in hundredths of the picture. */
  at: readonly [x: number, y: number];
  light: Paint;
  shade: Paint;
}
const CAVES: Readonly<Record<string, Drawn>> = {
  'glow-curtain': { at: [15, 20], light: 'glowInk', shade: 'glowInkDeep' },
  'glow-nave': { at: [47, 16], light: 'glowViolet', shade: 'glowVioletDeep' },
  'glow-points': { at: [82, 19], light: 'glowAmber', shade: 'glowAmberDeep' },
  'glow-garden': { at: [16, 40], light: 'glowRose', shade: 'glowRoseDeep' },
  'glow-well': { at: [50, 38], light: 'glowTeal', shade: 'glowTealDeep' },
  'glow-siding': { at: [88, 40], light: 'glowCoral', shade: 'glowCoralDeep' },
  'glow-egg': { at: [35, 50], light: 'glowMagenta', shade: 'glowMagentaDeep' },
  'glow-breathe': { at: [72, 54], light: 'glowMagenta', shade: 'glowMagentaDeep' },
  'glow-parlour': { at: [19, 63], light: 'glowLime', shade: 'glowLimeDeep' },
  'glow-shallows': { at: [55, 70], light: 'glowTeal', shade: 'glowTealDeep' },
  'glow-reach': { at: [84, 80], light: 'glowInk', shade: 'glowInkDeep' },
  'glow-beams': { at: [58, 90], light: 'glowIce', shade: 'glowIceDeep' },
  'glow-last': { at: [23, 88], light: 'glowDawn', shade: 'glowDawnDeep' },
};
/** What leads from one to another: on foot, by the cart, and by the raft. */
const WAYS: readonly (readonly [string, string, 'foot' | 'cart' | 'raft'])[] = [
  ['glow-nave', 'glow-well', 'foot'],
  ['glow-nave', 'glow-curtain', 'foot'],
  ['glow-nave', 'glow-garden', 'foot'],
  ['glow-curtain', 'glow-well', 'foot'],
  ['glow-well', 'glow-egg', 'foot'],
  ['glow-well', 'glow-breathe', 'foot'],
  ['glow-well', 'glow-shallows', 'foot'],
  ['glow-breathe', 'glow-shallows', 'foot'],
  ['glow-breathe', 'glow-parlour', 'foot'],
  ['glow-parlour', 'glow-shallows', 'foot'],
  ['glow-garden', 'glow-parlour', 'foot'],
  ['glow-siding', 'glow-points', 'foot'],
  ['glow-points', 'glow-parlour', 'cart'],
  ['glow-shallows', 'glow-beams', 'foot'],
  ['glow-shallows', 'glow-reach', 'raft'],
  ['glow-reach', 'glow-beams', 'raft'],
  ['glow-beams', 'glow-last', 'foot'],
];
const WAY_COLOURS = { foot: 0x8a86b0, cart: 0xe8a040, raft: 0x48b8d8 } as const;
const ROCK = 0x14112a;
const ROCK_BAND = 0x1a1636;
const UNSEEN = 0x4a4670;
const EDGE = 0x0a0818;
const HERE = 0xffffff;
/** Metres of a cave to a hundredth of the picture. */
const METRES = 3.5;

const isOnCrawl = (x: number, z: number): boolean =>
  CRAWL_WAYS.some((way) =>
    way.slice(1).some(([bx, bz], i) => {
      const [ax, az] = way[i] ?? [bx, bz];
      const [dx, dz] = [bx - ax, bz - az];
      const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
      const s = Math.max(0, Math.min(1, t));
      return Math.hypot(x - ax - dx * s, z - az - dz * s) < 5;
    }),
  );

export class CaveChart implements UnderMap {
  private seen: readonly string[] = [];
  private readonly rooms = INSIDE_ROOMS.filter(({ room }) => CAVES[room.id]);

  /** The caves this player has been in. */
  know(seen: readonly string[]): void {
    this.seen = seen;
  }

  covers(x: number, z: number): boolean {
    const here = insideAt(INSIDE_ROOMS, x, z);
    return here !== undefined && CAVES[here.room.id] !== undefined;
  }

  nameAt(x: number, z: number): string {
    return insideAt(INSIDE_ROOMS, x, z)?.room.name ?? '';
  }

  /** What the picture looks like depends on this alone: which are known, and where one stands. */
  keyAt(x: number, z: number, across: number): string {
    const spot = this.spotOf(x, z, across);
    return `under ${this.seen.length} ${spot?.x} ${spot?.y} ${spot?.id}`;
  }

  private spotOf(x: number, z: number, across: number) {
    const here = insideAt(INSIDE_ROOMS, x, z);
    const drawn = here && CAVES[here.room.id];
    if (!here || !drawn) return undefined;
    const pixel = across / 100;
    return {
      id: here.room.id,
      x: Math.round((drawn.at[0] + (x - here.sea.x) / METRES) * pixel),
      y: Math.round((drawn.at[1] + (z - here.sea.z) / METRES) * pixel),
    };
  }

  /** Paints all of it into a square picture. */
  paint(image: ImageData, x: number, z: number): void {
    const across = image.width;
    const pixel = across / 100;
    const spot = this.spotOf(x, z, across);
    const known = new Set([...this.seen, ...(spot ? [spot.id] : [])]);
    const heard = new Set(WAYS.flatMap(([a, b]) => (known.has(a) || known.has(b) ? [a, b] : [])));
    const put = (px: number, py: number, color: number): void => {
      if (px < 0 || py < 0 || px >= across || py >= across) return;
      const i = (py * across + px) * 4;
      image.data[i] = color >> 16;
      image.data[i + 1] = (color >> 8) & 255;
      image.data[i + 2] = color & 255;
      image.data[i + 3] = 255;
    };
    for (let py = 0; py < across; py++) {
      for (let px = 0; px < across; px++) {
        // Layers of rock, a little aslant.
        put(px, py, Math.floor((py + px * 0.12) / 7) % 2 ? ROCK : ROCK_BAND);
      }
    }
    for (const [a, b, by] of WAYS) {
      const [from, to] = [CAVES[a]?.at, CAVES[b]?.at];
      if (!from || !to || !(known.has(a) || known.has(b))) continue;
      const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) * pixel);
      for (let i = 0; i <= steps; i++) {
        // Rails and water are not walked: their lines are dots.
        if (by !== 'foot' && i % 4 !== 0) continue;
        const px = Math.round((from[0] + ((to[0] - from[0]) * i) / steps) * pixel);
        const py = Math.round((from[1] + ((to[1] - from[1]) * i) / steps) * pixel);
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ] as const) {
          put(px + dx, py + dy, known.has(a) && known.has(b) ? WAY_COLOURS[by] : UNSEEN);
        }
      }
    }
    for (const { room } of this.rooms) {
      const drawn = CAVES[room.id];
      if (!drawn || !heard.has(room.id)) continue;
      const isKnown = known.has(room.id);
      // Of the river one sees no walls, only where it runs.
      const outline = room.shape.pools?.reach?.outline ?? room.shape.shell;
      const isIn = (px: number, py: number): boolean => {
        const [mx, mz] = [
          ((px + 0.5) / pixel - drawn.at[0]) * METRES,
          ((py + 0.5) / pixel - drawn.at[1]) * METRES,
        ];
        // The crawl is so narrow that only its way is drawn, wider than it is.
        return room.id === CRAWL ? isOnCrawl(mx, mz) : inside(outline, mx, mz);
      };
      const reach = Math.ceil(17 * pixel);
      const [mx, my] = [Math.round(drawn.at[0] * pixel), Math.round(drawn.at[1] * pixel)];
      for (let py = my - reach; py <= my + reach; py++) {
        for (let px = mx - reach; px <= mx + reach; px++) {
          if (!isIn(px, py)) {
            const isEdge =
              isIn(px + 1, py) || isIn(px - 1, py) || isIn(px, py + 1) || isIn(px, py - 1);
            if (isEdge) put(px, py, EDGE);
            continue;
          }
          const isRim = !isIn(px, py - 1) || !isIn(px - 1, py);
          const lit = PALETTE[drawn.light];
          put(px, py, isKnown ? (isRim ? lit : PALETTE[drawn.shade]) : UNSEEN);
          if (isKnown && room.id === spot?.id) put(px, py, isRim ? HERE : lit);
        }
      }
    }
    if (spot) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const far = Math.abs(dx) + Math.abs(dy);
          if (far <= 2) put(spot.x + dx, spot.y + dy, far === 2 ? EDGE : HERE);
        }
      }
    }
  }
}
