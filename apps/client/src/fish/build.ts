import * as THREE from 'three/webgpu';
import { createRandom } from '../util/random';
import { addExtras, addEyeStalks } from './creatures';
import type { FinDesign, FishDesign } from './design';
import { addCompany, addPicture } from './extras';
import { addArms, addDots, addHorn, addQuills, addSideFins, addWings } from './parts';
import {
  bodySection,
  eyeSpots,
  FIN_INSET,
  finHeight,
  type Point,
  type Spine,
  skinAt,
  trailing,
  wholeLength,
} from './shape';
import { Surface } from './surface';
import type { Dressed } from './variant';
import { addWorn } from './wears';

/** Slices along the body. More slices give finer bars and spots. */
export const STATIONS = 25;
/** A curved body is cut this many times finer, so that its bends are smooth. */
const CURVED_FINER = 2;
/**
 * Where the corners of each slice sit, in degrees round from the top. The
 * narrow strip either side of 90 is the fish's midline, where a stripe runs.
 */
const RING_DEGREES = [0, 45, 80, 100, 135, 180, 225, 260, 280, 315] as const;
/** Bands of a slice from the top down: back, upper side, midline, lower side, belly. */
const ZONES = 5;
/** No bars or spots on the head. */
const PATTERN_START = 0.2;
const FIN_STEPS = 6;
/** Spines in a fin of rays, and blocks in a stepped one. */
const FIN_RAYS = 10;
const FIN_BLOCKS = 9;
const STREAMER_PIECES = 8;
/** The share of a fin its edge's own colour takes. */
const EDGE = 0.26;
/** How much light a glowing band gives off, beside a glowing patch's 1. */
const BAND_GLOW = 0.4;
/** Patches of a variant start behind the eye, so a face always reads. */
const PATCHES_START = 0.17;
/** Where eight arms begin, along the body. */
const ARMS_FROM = 0.86;

/** How far a whale's tail beats, as a share of a ray's wing. */
const WHALE_BEAT = 0.7;

/** What every part of a fish is built with. */
export interface Making {
  design: FishDesign;
  surface: Surface;
  /** Where a place along the body is on a straight fish. */
  zAt: (t: number) => number;
  colors: { back: THREE.Color; side: THREE.Color; belly: THREE.Color; fin: THREE.Color };
  /** One of the design's own colours, as the variant wears it. */
  paint: (hex: number) => THREE.Color;
}

/** Works out the whole shape and paint of a fish, all but its eyes. */
export function buildFish(design: FishDesign, dressed: Dressed, spine: Spine): Surface {
  const length = design.length;
  const noseZ = length / 2;
  const whole = wholeLength(design);
  const zAt = (t: number): number => noseZ - t * length;
  const reach = (design.sideFins?.shape === 'wings' ? design.pectoral : 0) * length;
  const surface = new Surface(
    (point) => spine.place(point),
    ([x, , z]) => {
      const back = (noseZ - z) / whole;
      // An octopus holds its body still and trails its arms, and a jellyfish its tentacles.
      const trails = trailing(design) > 0 ? 1 : design.arms ? ARMS_FROM : 0;
      const still = (trails * length) / whole;
      const along = still > 0 ? Math.max(0, (back - still) / (1 - still)) : back;
      const out = reach > 0 ? Math.max(0, Math.abs(x) / reach - 0.2) : 0;
      const swing = along * along;
      // A whale's tail beats up and down. What walks or drifts is held still, all but what it trails.
      if (design.swim === 'up') return { along: back, sway: 0, flap: swing * WHALE_BEAT };
      const held = design.swim === 'still' && trails === 0;
      return { along: back, sway: held ? 0 : swing, flap: out * out };
    },
  );
  fillFish(surface, design, dressed, spine);
  if (design.picture) addPicture(surface, design, design.picture, zAt);
  for (const one of design.company ?? []) addCompany(surface, design, dressed, one, fillFish);
  return surface;
}

/** All of a fish itself, laid onto a surface that bends it. */
function fillFish(surface: Surface, design: FishDesign, dressed: Dressed, spine: Spine): void {
  const zAt = (t: number): number => design.length * (0.5 - t);
  const palette = dressed.colors;
  const colors = {
    back: new THREE.Color(palette.back),
    side: new THREE.Color(palette.side),
    belly: new THREE.Color(palette.belly),
    fin: new THREE.Color(palette.fin),
  };
  const making: Making = {
    design,
    surface,
    zAt,
    colors,
    paint: (hex) => new THREE.Color(dressed.paint(hex)),
  };
  addBody(making, dressed, spine.straight ? 1 : CURVED_FINER);
  if (design.pattern.kind === 'dots') addDots(making, dressed);
  if (design.arms) addArms(making, ARMS_FROM);
  else addTail(making);
  if (design.dorsal) addRidge(making, design.dorsal, 1);
  if (design.secondDorsal) addRidge(making, design.secondDorsal, 1);
  if (design.anal) addRidge(making, design.anal, -1);
  if (design.sideFins?.shape === 'wings') addWings(making, dressed);
  else addSideFins(making);
  if (design.horn) addHorn(making);
  if (design.quills) addQuills(making);
  addExtras(making);
  addEyeStalks(
    making,
    eyeSpots(design).map(({ at }) => at),
    colors.side,
  );
  addWorn(making, dressed.wears, -spine.tilt(0));
}
export type FillFish = typeof fillFish;

function addBody({ design, surface, zAt, colors, paint }: Making, dressed: Dressed, finer: number) {
  const { back, side, belly, fin } = colors;
  const lowerSide = side.clone().lerp(belly, 0.5);
  const mark = new THREE.Color(dressed.mark);
  const zoneColors = [back, side, side, lowerSide, belly];
  const bands = (design.marks ?? []).map((band) => ({ ...band, color: paint(band.color) }));

  const slices = (STATIONS - 1) * finer;
  const rings: Point[][] = [];
  for (let i = 0; i <= slices; i++) {
    const t = i / slices;
    rings.push(RING_DEGREES.map((degrees) => skinAt(design, t, (degrees * Math.PI) / 180)));
  }

  // Spots are decided once per patch of skin so both sides match.
  const random = createRandom(hash(design.id));
  const spotted = Array.from({ length: STATIONS }, () =>
    Array.from({ length: ZONES }, () => random() < design.pattern.amount),
  );
  const [firstRow, lastRow] =
    design.pattern.rows ?? (design.pattern.kind === 'net' ? [0, 3] : [0, 1]);
  /** The band of paint over a place, the first of those there are. */
  const bandAt = (station: number, zone: number) => {
    const t = (station + 0.5) / (STATIONS - 1);
    return bands.find(
      ({ from, to, rows }) =>
        t >= from && t < to && zone >= (rows?.[0] ?? 0) && zone <= (rows?.[1] ?? 4),
    );
  };
  const colorAt = (station: number, zone: number): THREE.Color => {
    const t = (station + 0.5) / (STATIONS - 1);
    const band = bandAt(station, zone);
    if (band) return band.color;
    const { kind, amount } = design.pattern;
    if (kind === 'stripe' && zone === 2 && t > 0.12) return mark;
    // Lines from the nose to the tail, all round it.
    if (kind === 'ribs' && zone % 2 === 0) return mark;
    if (t >= PATTERN_START) {
      if (kind === 'bars' && zone <= 3) {
        const slot = Math.floor(((t - PATTERN_START) / (0.94 - PATTERN_START)) * (amount * 2 + 1));
        if (slot % 2 === 1) return mark;
      }
      if (zone >= firstRow && zone <= lastRow) {
        if (kind === 'spots' && spotted[station]?.[zone]) return mark;
        // Lines crossing on the slant.
        if (kind === 'net' && ((station + zone) % 4 === 0 || (station - zone + 8) % 4 === 0)) {
          return mark;
        }
      }
    }
    return zoneColors[zone] ?? side;
  };

  // Patches of a variant's own colours, laid over all of that. A patch is
  // two slices long, so it is more than a speck at the size of the world.
  const patches = dressed.patches.map((patch) => {
    const roll = createRandom(hash(`${design.id} ${patch.colors.join()}`));
    const paints = patch.colors.map((shade) => new THREE.Color(shade));
    const cells = Array.from({ length: STATIONS }, () =>
      Array.from({ length: ZONES }, (_, zone) => {
        const here = roll() < patch.amount && (patch.where === 'all' || zone <= 1);
        const shade = paints[Math.floor(roll() * paints.length)];
        return here ? shade : undefined;
      }),
    );
    return { cells, lit: patch.glows ? 1 : 0 };
  });
  const paintAt = (station: number, zone: number): { color: THREE.Color; lit: number } => {
    if ((station + 0.5) / (STATIONS - 1) >= PATCHES_START) {
      for (const { cells, lit } of patches) {
        // Light shows between scales, in smaller cells than a patch of paint.
        const shade = cells[lit ? station : station >> 1]?.[zone];
        if (shade) return { color: shade, lit };
      }
    }
    return { color: colorAt(station, zone), lit: bandAt(station, zone)?.glows ? BAND_GLOW : 0 };
  };

  const corners = RING_DEGREES.length;
  for (let i = 0; i < slices; i++) {
    const near = rings[i];
    const far = rings[i + 1];
    if (!near || !far) continue;
    for (let j = 0; j < corners; j++) {
      const a = near[j];
      const b = near[(j + 1) % corners];
      const c = far[j];
      const d = far[(j + 1) % corners];
      if (!a || !b || !c || !d) continue;
      const zone = j < ZONES ? j : corners - 1 - j;
      const { color, lit } = paintAt(Math.floor(i / finer), zone);
      const outward: Point = [a[0] + b[0], a[1] + b[1], 0];
      surface.triangle(a, b, c, color, outward, lit);
      surface.triangle(b, d, c, color, outward, lit);
    }
  }
  // Close the nose and the tail end.
  for (const [ring, facing] of [
    [rings[0], 1],
    [rings[slices], -1],
  ] as const) {
    if (!ring) continue;
    const z = ring[0]?.[2] ?? 0;
    const color = facing > 0 ? colorAt(0, 1) : design.arms ? side : fin;
    for (let j = 0; j < corners; j++) {
      const a = ring[j];
      const b = ring[(j + 1) % corners];
      if (a && b) surface.triangle([0, 0, z], a, b, color, [0, 0, facing]);
    }
  }
}

function addTail({ design, surface, zAt, colors: { fin }, paint }: Making): void {
  const { length, tail } = design;
  const stalk = bodySection(design, 1);
  const tailZ = zAt(1);
  const reach = tail.length * length;
  const spread = tail.spread * length;
  const edge = tail.edge === undefined ? fin : paint(tail.edge);
  const rootTop: Point = [0, stalk.top, tailZ + length * 0.03];
  const rootBottom: Point = [0, -stalk.bottom, tailZ + length * 0.03];
  /** A place on the tail: up in halves of its spread, back in lengths of it. */
  const at = (up: number, back: number): Point => [0, up * spread, tailZ - back * reach];
  if (tail.shape === 'none') return;
  if (tail.shape === 'sickle') {
    // A shark's: the upper half long and swept back, the lower short.
    surface.fan([rootTop, at(1, 1), at(0.62, 0.78), at(0.1, 0.34)], fin);
    surface.fan([rootTop, at(0.1, 0.34), at(-0.62, 0.5), rootBottom], fin);
    if (tail.edge !== undefined) surface.fan([at(1, 1), at(0.62, 0.78), at(0.72, 0.62)], edge);
    return;
  }
  if (tail.shape === 'flukes') {
    // Flat, as a whale's is, with its two halves lifted a little so that they show from the side.
    for (const side of [1, -1]) {
      const out = (x: number, up: number, back: number): Point => [
        side * x * spread,
        up * spread,
        tailZ - back * reach,
      ];
      const root: Point = [0, stalk.top, tailZ + length * 0.03];
      const under: Point = [0, -stalk.bottom, tailZ + length * 0.03];
      for (const face of [root, under]) {
        surface.fan([face, out(0.5, 0.18, 0.4), out(1, 0.42, 1), out(0.45, 0.16, 0.86)], fin);
        surface.fan([face, out(0.45, 0.16, 0.86), out(0, 0, 0.7)], fin);
      }
      if (tail.edge !== undefined) {
        surface.fan([out(1, 0.43, 1), out(0.45, 0.17, 0.86), out(0.55, 0.22, 0.74)], edge);
      }
    }
    return;
  }
  if (tail.shape === 'fork') {
    const notch = at(0, 0.4);
    surface.fan([rootTop, at(1, 1), notch], fin);
    surface.fan([rootTop, notch, rootBottom], fin);
    surface.fan([notch, at(-1, 1), rootBottom], fin);
  } else if (tail.shape === 'fan') {
    surface.fan([rootTop, at(1, 0.7), at(0.6, 1), at(-0.6, 1), at(-1, 0.7), rootBottom], fin);
    if (tail.edge !== undefined) {
      surface.quad(at(1, 0.7), at(0.6, 1), at(0.5, 0.78), at(0.8, 0.55), edge);
      surface.quad(at(0.6, 1), at(-0.6, 1), at(-0.5, 0.78), at(0.5, 0.78), edge);
      surface.quad(at(-0.6, 1), at(-1, 0.7), at(-0.8, 0.55), at(-0.5, 0.78), edge);
    }
  } else if (tail.shape === 'lyre') {
    // A square tail whose corners run out into two long points.
    surface.fan([rootTop, at(0.85, 0.42), at(0, 0.36), at(-0.85, 0.42), rootBottom], fin);
    for (const side of [1, -1]) {
      surface.fan([at(side * 0.85, 0.3), at(side, 1), at(side * 0.5, 0.42)], edge);
      surface.fan([at(side * 0.3, 0.12), at(side * 0.85, 0.3), at(side * 0.5, 0.42)], edge);
    }
  } else if (tail.shape === 'three') {
    // Two broad lobes, and a small one that runs on between them.
    for (const side of [1, -1]) {
      const root = side > 0 ? rootTop : rootBottom;
      surface.fan(
        [root, at(side * 0.9, 0.16), at(side, 0.5), at(side * 0.62, 0.78), at(side * 0.2, 0.62)],
        fin,
      );
      surface.quad(
        at(side * 0.9, 0.16),
        at(side, 0.5),
        at(side * 0.78, 0.46),
        at(side * 0.68, 0.18),
        edge,
      );
    }
    surface.fan([rootTop, at(0.16, 0.66), at(-0.16, 0.66), rootBottom], fin);
    surface.fan([at(0.16, 0.66), at(0.24, 0.86), at(0, 1), at(-0.24, 0.86), at(-0.16, 0.66)], edge);
  } else if (design.sideFins?.shape === 'wings') {
    // A whip, as wide as it is tall, so that it shows from any side.
    const thick = spread * 0.5;
    surface.quad(rootTop, at(0.35, 1), at(-0.35, 1), rootBottom, fin);
    surface.quad(
      [thick * 1.4, 0, tailZ],
      [thick * 0.7, 0, tailZ - reach],
      [-thick * 0.7, 0, tailZ - reach],
      [-thick * 1.4, 0, tailZ],
      fin,
    );
  } else {
    surface.fan([rootTop, at(0, 1), rootBottom], fin);
  }
}

/** A fin along the back, or underneath. */
function addRidge(making: Making, shape: FinDesign, direction: 1 | -1): void {
  const { design, surface, zAt, colors, paint } = making;
  const { length } = design;
  const { fin } = colors;
  const edge = shape.edge === undefined ? undefined : paint(shape.edge);
  const full = shape.height * length;
  const placeAt = (u: number): { t: number; edge: number } => {
    const t = shape.from + (shape.to - shape.from) * u;
    const section = bodySection(design, t);
    return { t, edge: direction > 0 ? section.top : section.bottom };
  };
  /** A point `rise` metres over the body at `u` along the fin, leaning back by `lean` of that. */
  const over = (u: number, rise: number, lean: number): Point => {
    const { t, edge: skin } = placeAt(u);
    return [0, direction * (skin + rise), zAt(t) - rise * lean];
  };
  const base = (u: number): Point => {
    const { t, edge: skin } = placeAt(u);
    return [0, direction * skin * (1 - FIN_INSET), zAt(t)];
  };

  if (shape.shape === 'rays') {
    // Long separate spines, joined by skin only near their feet.
    const foot = 0.022 * length;
    let last: Point | undefined;
    for (let k = 0; k < FIN_RAYS; k++) {
      const u = k / (FIN_RAYS - 1);
      const rise = finHeight('rays', u, k) * full;
      // They fan out: the first lean forward and the last back.
      const lean = -0.35 + 1.15 * u;
      const root = base(u);
      const tip = over(u, rise, lean);
      const ahead: Point = [0, root[1], root[2] + foot / 2];
      const behind: Point = [0, root[1], root[2] - foot / 2];
      const neck = over(u, rise * (1 - EDGE), lean);
      const half = foot * 0.3;
      const neckAhead: Point = [0, neck[1], neck[2] + half];
      const neckBehind: Point = [0, neck[1], neck[2] - half];
      surface.quad(ahead, neckAhead, neckBehind, behind, fin);
      surface.triangle(neckAhead, tip, neckBehind, edge ?? fin);
      const web = over(u, rise * 0.34, lean);
      if (last) {
        const before = base((k - 1) / (FIN_RAYS - 1));
        surface.quad(before, last, web, root, colors.side);
      }
      last = web;
    }
    return;
  }

  if (shape.shape === 'steps') {
    for (let k = 0; k < FIN_BLOCKS; k++) {
      const [from, to] = [k / FIN_BLOCKS, (k + 1) / FIN_BLOCKS];
      const rise = finHeight('steps', from, k) * full;
      const cap = edge ? rise * (1 - EDGE) : rise;
      surface.quad(base(from), over(from, cap, 0), over(to, cap, 0), base(to), fin);
      if (edge) {
        surface.quad(
          over(from, cap, 0),
          over(from, rise, 0),
          over(to, rise, 0),
          over(to, cap, 0),
          edge,
        );
      }
    }
    return;
  }

  let previous: { root: Point; neck: Point; tip: Point } | undefined;
  for (let k = 0; k <= FIN_STEPS; k++) {
    const u = k / FIN_STEPS;
    // Fins lean back toward the tail.
    const rise = finHeight(shape.shape, u, k) * full;
    const root = base(u);
    const tip = over(u, rise, 0.45);
    const neck = edge ? over(u, rise * (1 - EDGE), 0.45) : tip;
    if (previous) {
      surface.triangle(previous.root, previous.neck, neck, fin);
      surface.triangle(previous.root, neck, root, fin);
      if (edge) surface.quad(previous.neck, previous.tip, tip, neck, edge);
    }
    previous = { root, neck, tip };
  }

  if (shape.shape === 'streamer') {
    // A ribbon from the front of the sail, rising and then trailing far behind.
    const start = over(0.17, finHeight('streamer', 0.2, 1) * full * 0.9, 0.45);
    const paintOf = edge ?? fin;
    let last: [Point, Point] | undefined;
    for (let k = 0; k <= STREAMER_PIECES; k++) {
      const s = k / STREAMER_PIECES;
      const up = direction * full * 0.62 * (1.75 * s - 1.35 * s * s);
      const behind = full * (0.3 * s + 1.55 * s * s);
      const half = length * 0.03 * (1 - 0.55 * s);
      const at = (off: number): Point => [
        0,
        start[1] + up + off * (0.4 + 0.6 * s),
        start[2] - behind + off * (1 - s),
      ];
      const pair: [Point, Point] = [at(half), at(-half)];
      if (last) surface.quad(last[0], pair[0], pair[1], last[1], paintOf);
      last = pair;
    }
  }
}

/** Turns a name into a number, for repeatable randomness per species. */
export function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  }
  return value >>> 0;
}
