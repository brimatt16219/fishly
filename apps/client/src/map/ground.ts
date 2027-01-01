import { type Corner, QUARTERS, type SeaPlace } from '@fishly/content';
import { LONGWHILE_AT } from '@fishly/content/lanternquay';
import { isOfStone } from '../audio/surface';
import type { ModelEntry, Placement } from '../models/ModelLibrary';
import { blank, type Sprite } from '../ui/pixelArt';
import {
  INK,
  type Known,
  LAVA,
  landColour,
  MIST,
  PALE,
  SEA,
  SHALLOW,
  SHELF_SEA,
  STONE,
  UNKNOWN,
  UNKNOWN_RIM,
  WAVE,
} from '../ui/seaChart';
import { colour, groundColour, inSeason, leafAt } from './colours';
import { farFrom, fillRound, fillShape, lineRound } from './raster';
import { onMapOf } from './things';
import { type MapView, turnedSpot, turnOf } from './view';

/**
 * An island from above, near by: its land, water, paths, docks, trees and roofs, drawn from the
 * same lists as the island itself is built from. There is no other map of any of them.
 */

/** What of a place a map is drawn from (`PlaceParts` in `scene/places.ts`). */
export interface MapPart {
  id: string;
  part?: { of: string };
  land: Readonly<Record<string, readonly Corner[]>>;
  walkways: readonly Placement[];
  things: readonly Placement[];
  /** The models its ground is made of, and its raised ground. */
  shore?: readonly Placement[];
  terraces?: readonly { y: number; outline: readonly Corner[] }[] | undefined;
  /** The middles of its ways, with its first part, if it is a big island: its ground is painted as it is. */
  roads?: readonly (readonly Corner[])[] | undefined;
  pools?: readonly {
    outline: readonly Corner[];
    liquid?: 'lava';
    cloud?: true;
    drains?: true;
    dreamt?: true;
  }[];
}

/** An outline, or something round, where it lies in the sea. */
interface Shape {
  /** x and z turn about, in metres. */
  points: Float64Array;
  colour: number;
  /** A line round it in another colour. */
  rim?: number;
  /** Round, and so far across from its middle, which is its only point. */
  radius?: number;
  x: number;
  z: number;
  /** No part of it is farther than this from `x, z`. */
  reach: number;
}

interface Drawn {
  place: SeaPlace;
  land: readonly Shape[];
  /** What lies and stands on it, the lowest first. */
  on: readonly Shape[];
}

type EntryOf = (name: string) => ModelEntry | undefined;

/** The names of land as `landColour` puts one before another: what is drawn later lies over the rest. */
const ORDER = [
  /./,
  /lawn/,
  /terrace/,
  /step[13]/,
  /summit|step2/,
  /snow|ice|frost|lake/,
  /shore$/,
  /face|jaw/,
  /lava/,
  /cliff|rock/,
];
const orderOf = (name: string): number =>
  ORDER.reduce((last, words, index) => (words.test(name) ? index : last), 0);

/** So many pixels beyond a picture the shore may be that its water shows. */
const AROUND = 16;
/** Rings of shallow water round a shore, in metres, and never narrower than some pixels nor wider than others. */
const SHALLOWS = 2;
const SHELF = 5;
const inPixels = (metres: number, scale: number): number =>
  Math.max(2, Math.min(24, Math.round(metres * scale)));

function outlined(corners: readonly Corner[], fill: number, rim?: number): Shape {
  const points = Float64Array.from(corners.flat());
  const xs = corners.map(([x]) => x);
  const zs = corners.map(([, z]) => z);
  const [low, high] = [Math.min(...xs), Math.max(...xs)];
  const [near, far] = [Math.min(...zs), Math.max(...zs)];
  return {
    points,
    colour: fill,
    ...(rim !== undefined && { rim }),
    x: (low + high) / 2,
    z: (near + far) / 2,
    reach: Math.hypot(high - low, far - near) / 2,
  };
}

/** Half as wide as the ways of big islands are (`tools/models/big_ground.py`), in metres. */
const WAY = 1.15;
/** Ground so much higher than the lawn, in metres, has a line round it, as one cannot step up to it. */
const A_WALL = 1.5;

/** A way, from its middle: a strip for each stretch of it, and a round at each bend. */
function roadShapes(road: readonly Corner[], fill: number): Shape[] {
  return road.flatMap(([x, z], i): Shape[] => {
    const bend: Shape = {
      points: Float64Array.of(x, z),
      colour: fill,
      radius: WAY,
      x,
      z,
      reach: WAY,
    };
    const next = road[i + 1];
    if (!next) return [bend];
    const [alongX, alongZ] = [next[0] - x, next[1] - z];
    const long = Math.hypot(alongX, alongZ) || 1;
    const [sideX, sideZ] = [(-alongZ / long) * WAY, (alongX / long) * WAY];
    const strip: Corner[] = [
      [x + sideX, z + sideZ],
      [next[0] + sideX, next[1] + sideZ],
      [next[0] - sideX, next[1] - sideZ],
      [x - sideX, z - sideZ],
    ];
    return [bend, outlined(strip, fill)];
  });
}

const isSame = (a: readonly Corner[], b: readonly Corner[]): boolean =>
  a.length === b.length && a.every(([x, z], i) => x === b[i]?.[0] && z === b[i]?.[1]);
/** What a part of a big island is made of: the first of its models of ground that has a colour there, for an old place beside it may have its own. */
function groundOf(
  { shore = [] }: MapPart,
  at: Parameters<typeof groundColour>[1],
): number | undefined {
  for (const { model } of shore) {
    const found = groundColour(model, at);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** The turf of an island that has it on one level lies so high, and is no terrace. */
const LAWN_AT = 0.95;
const heightsOf = ({ terraces = [] }: MapPart): number[] => terraces.map(({ y }) => y);

/**
 * The land of a big island in the colours its own models have, whatever its theme: each outline by
 * the height it lies at, the lowest first, then what is raised on it. What a map has a colour for by
 * its name, such as bare rock, keeps that.
 */
function ownLand(parts: readonly MapPart[]): (Shape & { name?: string })[] {
  const flat = parts.flatMap((part) =>
    Object.entries(part.land).map(([name, outline]) => {
      const level = part.terraces?.find((one) => isSame(one.outline, outline));
      const named = landColour([`:${name}`]);
      const isLawn = name === 'lawn' || name.startsWith('lawn-');
      const high = level?.y ?? (isLawn ? LAWN_AT : undefined);
      const fill =
        (high !== undefined || named === landColour([])) &&
        (high === undefined
          ? (groundOf(part, { not: [...heightsOf(part), LAWN_AT] }) ??
            groundOf(part, { not: heightsOf(part) }))
          : groundOf(part, { y: high }));
      return {
        y: high ?? 0,
        shape: { ...outlined(outline, fill || named), name: `${part.id}:${name}` },
      };
    }),
  );
  const raised = parts.flatMap((part) =>
    (part.terraces ?? [])
      .filter(({ outline }) => !Object.values(part.land).some((land) => isSame(land, outline)))
      .map(({ y, outline }) => {
        const fill = groundOf(part, { y }) ?? colour('boulder');
        return { y, shape: outlined(outline, fill, y > A_WALL ? INK : undefined) };
      }),
  );
  return [...flat, ...raised].sort((a, b) => a.y - b.y).map(({ shape }) => shape);
}

/** The corners of a box that stands somewhere, turned as models are. */
function cornersOf(
  { x, z, turn = 0, scale = 1 }: Placement,
  [lowX, lowZ, highX, highZ]: readonly [number, number, number, number],
): Corner[] {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const at = (a: number, b: number): Corner => [
    x + (a * cos + b * sin) * scale,
    z + (b * cos - a * sin) * scale,
  ];
  return [at(lowX, lowZ), at(highX, lowZ), at(highX, highZ), at(lowX, highZ)];
}

/** The piece of an outline on one side of a line through a spot, along x or z. */
function halfOf(corners: readonly Corner[], axis: 0 | 1, at: number, side: 1 | -1): Corner[] {
  const over = (corner: Corner): number => (corner[axis] - at) * side;
  return corners.flatMap((corner, i): Corner[] => {
    const next = corners[(i + 1) % corners.length] ?? corner;
    const [a, b] = [over(corner), over(next)];
    const kept: Corner[] = a >= 0 ? [corner] : [];
    if (a * b >= 0) return kept;
    const share = a / (a - b);
    const cut: Corner = [
      corner[0] + (next[0] - corner[0]) * share,
      corner[1] + (next[1] - corner[1]) * share,
    ];
    return [...kept, cut];
  });
}

/** An outline of Longwhile in its four quarters, each in the colour of its season. */
function inQuarters<T extends Shape>(shape: T): T[] {
  const corners: Corner[] = [];
  for (let i = 0; i < shape.points.length; i += 2) {
    corners.push([shape.points[i] ?? 0, shape.points[i + 1] ?? 0]);
  }
  const sides = [1, -1] as const;
  return sides.flatMap((x) =>
    sides.flatMap((z) => {
      const piece = halfOf(halfOf(corners, 0, LONGWHILE_AT.x, x), 1, LONGWHILE_AT.z, z);
      if (piece.length < 3) return [];
      const fill = inSeason(shape.colour, LONGWHILE_AT.x + x, LONGWHILE_AT.z + z);
      return [{ ...shape, ...outlined(piece, fill, shape.rim) }];
    }),
  );
}

/** All of a place that a map shows, from the parts it is made of. */
export function placeShapes(place: SeaPlace, parts: readonly MapPart[], entryOf: EntryOf): Drawn {
  const roads = parts.flatMap((part) => part.roads ?? []);
  const isOwn = parts.some((part) => part.roads);
  const isYear = place.id === QUARTERS.place;
  const whole = isOwn ? ownLand(parts) : [];
  const own = isYear ? whole.flatMap(inQuarters) : whole;
  const named = isOwn ? [] : parts.flatMap((part) => Object.entries(part.land));
  const land = named
    .filter(([, outline]) => outline.length > 2)
    .sort(([a], [b]) => orderOf(a) - orderOf(b))
    .map(([name, outline]) => outlined(outline, landColour([name])));
  const trodden = roads.flatMap((road) => roadShapes(road, colour('path')));
  const waters = parts
    .flatMap(({ pools = [] }) => pools)
    // What is there only for some, or only at times, is on no map.
    .filter(({ drains, dreamt }) => !drains && !dreamt)
    .map(({ outline, liquid, cloud }) =>
      outlined(outline, liquid === 'lava' ? LAVA : cloud ? PALE : SHALLOW, INK),
    );
  const versionOf = ({ model, variant = 0 }: Placement) => {
    const entry = entryOf(model);
    const version = entry?.variants[variant % entry.variants.length];
    return entry && version ? { entry, version } : undefined;
  };
  const ways = parts
    .flatMap(({ walkways }) => walkways)
    .flatMap((spot) => {
      const found = versionOf(spot);
      if (!found) return [];
      const { feet, min, max } = found.version;
      // Where one walks, and not what stands under it: a great arch is wider than the way over it.
      const corners = cornersOf(spot, feet ?? [min[0], min[2], max[0], max[2]]);
      const isStone = isOfStone(spot.model);
      return [
        outlined(corners, isStone ? STONE : colour('board'), isStone ? INK : colour('boardEdge')),
      ];
    });
  const paths: Shape[] = [];
  const rounds: Shape[] = [];
  const boxes: Shape[] = [];
  for (const spot of parts.flatMap(({ things }) => things)) {
    const found = versionOf(spot);
    const shown = found && onMapOf(found.entry, found.version);
    if (!shown) continue;
    const { kind, box, rim } = shown;
    if (kind === 'round') {
      const radius = ((box[2] - box[0] + box[3] - box[1]) / 4) * (spot.scale ?? 1);
      const { x, z } = spot;
      const points = Float64Array.of(x, z);

      rounds.push({
        points,
        colour: isYear ? leafAt(x, z) : shown.colour,
        rim,
        radius,
        x,
        z,
        reach: radius,
      });
    } else if (kind === 'path') paths.push(outlined(cornersOf(spot, box), shown.colour));
    else boxes.push(outlined(cornersOf(spot, box), shown.colour, rim));
  }
  // A crown farther down the map lies over the one behind it.
  rounds.sort((a, b) => a.z - b.z);
  return {
    place,
    land: isOwn ? own.filter(({ name }) => name) : land,
    on: [
      ...own.filter(({ name }) => !name),
      ...trodden,
      ...waters,
      ...paths,
      ...ways,
      ...rounds,
      ...boxes,
    ],
  };
}

/** Everything a map near by is drawn from, each place made ready when it first comes into view. */
export class Grounds {
  private readonly drawn = new Map<string, Drawn>();
  private byName: Map<string, number> | undefined;

  constructor(
    private readonly places: readonly SeaPlace[],
    private readonly parts: readonly MapPart[],
    private readonly entryOf: EntryOf,
    private readonly known: (place: SeaPlace) => Known,
  ) {}

  private shapesOf(place: SeaPlace): Drawn {
    const made =
      this.drawn.get(place.id) ?? placeShapes(place, this.partsOf(place.id), this.entryOf);
    this.drawn.set(place.id, made);
    return made;
  }

  /** The colour of a spot of a big island by the names of the outlines it is in, for the sea chart. */
  readonly ownColour = (names: readonly string[], x: number, z: number): number | undefined => {
    this.byName ??= new Map(
      this.parts
        .filter(({ roads }) => roads)
        .flatMap(({ part, id }) => ownLand(this.partsOf(part?.of ?? id)))
        .flatMap(({ name, colour: fill }) => (name ? [[name, fill] as const] : [])),
    );
    const last = [...names].reverse().find((name) => this.byName?.has(name));
    const fill = last === undefined ? undefined : this.byName.get(last);
    const isYear = fill !== undefined && last?.startsWith(`${QUARTERS.place}/`);
    return isYear ? inSeason(fill, x, z) : fill;
  };

  private partsOf(place: string): MapPart[] {
    return this.parts.filter(({ id, part }) => (part?.of ?? id) === place);
  }

  /** The middle of a place's land and docks, and how far they reach, in metres. */
  boxOf(place: SeaPlace): { x: number; z: number; wide: number; high: number } {
    const { land, on } = this.shapesOf(place);
    const shapes = land.length > 0 ? land : on;
    if (shapes.length === 0) {
      return { x: place.x, z: place.z, wide: place.radius * 2, high: place.radius * 2 };
    }
    let [minX, minZ] = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];
    let [maxX, maxZ] = [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY];
    for (const { points } of shapes) {
      for (let i = 0; i < points.length; i += 2) {
        const [x, z] = [points[i] ?? 0, points[i + 1] ?? 0];
        [minX, maxX] = [Math.min(minX, x), Math.max(maxX, x)];
        [minZ, maxZ] = [Math.min(minZ, z), Math.max(maxZ, z)];
      }
    }
    return { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, wide: maxX - minX, high: maxZ - minZ };
  }

  /** Draws what a view shows of the sea and the places in it. One not landed on is only its outline. */
  draw(view: MapView): Sprite {
    const { width, height, left, top, scale, turn } = view;
    const picture = blank(width, height);
    const { cells } = picture;
    const { sin, cos } = turnOf(turn);
    const isSeen = ({ x, z, reach }: Pick<Shape, 'x' | 'z' | 'reach'>, more = 0): boolean => {
      const [atX, atY] = [(x * cos - z * sin) * scale - left, (x * sin + z * cos) * scale - top];
      const far = reach * scale + more;
      return atX > -far && atY > -far && atX < width + far && atY < height + far;
    };
    const placed = (points: Float64Array): Float64Array => {
      const on = new Float64Array(points.length);
      for (let i = 0; i < points.length; i += 2) {
        const [x, z] = [points[i] ?? 0, points[i + 1] ?? 0];
        on[i] = (x * cos - z * sin) * scale - left;
        on[i + 1] = (x * sin + z * cos) * scale - top;
      }
      return on;
    };
    const near = this.places.filter((place) =>
      isSeen({ x: place.x, z: place.z, reach: place.radius * 1.3 }),
    );
    const landed: Drawn[] = [];
    const seen: Drawn[] = [];
    const misty: SeaPlace[] = [];
    for (const place of near) {
      const known = this.known(place);
      if (known === 'unheard') misty.push(place);
      else (known === 'landed' ? landed : seen).push(this.shapesOf(place));
    }
    for (const { land } of landed) {
      for (const shape of land)
        if (isSeen(shape)) fillShape(picture, placed(shape.points), shape.colour);
    }
    const [shallow, shelf] = [inPixels(SHALLOWS, scale), inPixels(SHELF, scale)];
    const far = farFrom(picture, (shelf + 1) * 10);
    for (let y = 0; y < height; y++) {
      const line = (y + 1) * (width + 2) + 1;
      const waves = waveIn(y + top);
      for (let x = 0; x < width; x++) {
        const off = far[line + x] ?? 0;
        if (off === 0) continue;
        const cell = y * width + x;
        if (off <= 10) cells[cell] = INK;
        else if (off <= shallow * 10) cells[cell] = SHALLOW;
        else if (off <= shelf * 10) cells[cell] = SHELF_SEA;
        else cells[cell] = waves !== undefined && modulo(x + left - waves, 22) === 0 ? WAVE : SEA;
      }
    }
    for (const place of misty) this.putMist(picture, place, view);
    for (const { land, place } of seen) {
      for (const { points } of land) fillShape(picture, placed(points), UNKNOWN);
      for (const { points } of land) lineRound(picture, placed(points), UNKNOWN_RIM);
      // One that stands on legs has no land: a spot of the dark says that something is there.
      if (land.length === 0) {
        const [x = 0, y = 0] = placed(Float64Array.of(place.x, place.z));
        fillRound(picture, { x, y }, place.radius * scale * 0.6, UNKNOWN, UNKNOWN_RIM);
      }
    }
    for (const { on } of landed) {
      for (const shape of on) {
        if (!isSeen(shape, 1)) continue;
        const points = placed(shape.points);
        if (shape.radius !== undefined) {
          const [x = 0, y = 0] = points;
          fillRound(
            picture,
            { x, y },
            Math.max(0.8, shape.radius * scale),
            shape.colour,
            shape.rim ?? shape.colour,
          );
          continue;
        }
        fillShape(picture, points, shape.colour);
        // From far off a line round it would be all there is of it.
        if (shape.rim !== undefined && shape.reach * scale > 2)
          lineRound(picture, points, shape.rim);
      }
    }
    return picture;
  }

  /** Bands of mist over a place nobody has told the player of, as on the sea chart. Nothing says what is in it. */
  private putMist({ width, cells }: Sprite, place: SeaPlace, view: MapView): void {
    const { height, left, top, scale } = view;
    const middle = turnedSpot(place, scale, view.turn);
    const reach = place.radius * 1.5 * scale;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const [across, down] = [x + left, y + top];
        const far = Math.hypot(across - middle.x, down - middle.y) + (((down % 5) + 5) % 5) * 2;
        if (far >= reach) continue;
        const isThick = far < reach * 0.72;
        if (isThick ? (down + (across >> 4)) % 4 !== 3 : (across + down) % 2 === 0) {
          cells[y * width + x] = MIST;
        }
      }
    }
  }
}

const modulo = (value: number, by: number): number => ((value % by) + by) % by;
/** Small waves, set out evenly with every other row moved along: where the first of a row is, if it has any. */
const waveIn = (y: number): number | undefined =>
  modulo(y, 11) === 5 ? (modulo(y, 22) === 5 ? 4 : 15) : undefined;

/**
 * The ground under a map that moves, drawn larger than it is seen, so that a step of the player
 * only moves a picture that is there. It is drawn afresh when they come to its edge, and when the
 * map turns or comes nearer.
 */
export class GroundSheet {
  private view: MapView | undefined;
  private sprite: Sprite = blank(0, 0);
  /** How often it was drawn, for the tests. */
  draws = 0;

  constructor(
    private readonly grounds: Pick<Grounds, 'draw'>,
    private readonly margin: number,
  ) {}

  /** What is known has changed. */
  clear(): void {
    this.view = undefined;
  }

  /** Lays the ground of a view into a picture of its size. */
  into(picture: Sprite, view: MapView): void {
    const made = this.view;
    // While the map turns each picture is seen once, and has only what the water by a shore needs.
    const margin = made?.turn === view.turn && made.scale === view.scale ? this.margin : AROUND;
    const isThere =
      made !== undefined &&
      made.scale === view.scale &&
      made.turn === view.turn &&
      view.left >= made.left &&
      view.top >= made.top &&
      view.left + view.width <= made.left + made.width &&
      view.top + view.height <= made.top + made.height;
    if (!isThere) {
      this.view = {
        ...view,
        left: view.left - margin,
        top: view.top - margin,
        width: view.width + margin * 2,
        height: view.height + margin * 2,
      };
      this.sprite = this.grounds.draw(this.view);
      this.draws++;
    }
    const from = this.view ?? view;
    const [offX, offY] = [view.left - from.left, view.top - from.top];
    for (let y = 0; y < view.height; y++) {
      const start = (y + offY) * from.width + offX;
      picture.cells.set(this.sprite.cells.subarray(start, start + view.width), y * view.width);
    }
  }
}
