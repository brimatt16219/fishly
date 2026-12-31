import type { AreaId, Corner, IslandMap, Placement } from '@fishly/content';

/**
 * Where players may stand on an island, and what water is where. The page
 * stops its own player with it as they walk, and the room checks every
 * reported move with it, so nobody stands on the sea or inside a wall.
 *
 * Everything here is plain arithmetic on the map, but the room still allows
 * a little more than the page (`ROOM_SLACK`), so that a player the page lets
 * through is never stopped by the room over a rounding difference.
 */

/** Half the width of a player, in metres: how near they come to a wall. */
export const BODY = 0.25;
/** How far from the edge of a dock or a pier a player stays. */
export const WALKWAY_EDGE = 0.2;
/** How much more the room allows than the page, in metres. */
export const ROOM_SLACK = 0.15;
/** Something this wide or less, from its middle to a corner, is walked round when bumped head on. */
const SMALL = 1.2;
/** Side of the squares the map is cut into to find what is near a spot. */
const CELL = 8;
/** The same for land and water, whose pieces are large, and how far past its own box each is filed. */
const LAND_CELL = 32;
const LAND_PAST = 4;
/** A walk over more squares than this is held against every wall there is. */
const MOST_SQUARES = 64;

/** A model's footprint as placed: turned, moved and scaled. */
export interface Box {
  x: number;
  z: number;
  cos: number;
  sin: number;
  scale: number;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  /** Distance from its middle to its farthest corner, for finding what is near. */
  radius: number;
}

export interface Segment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

export function boxOf(spot: Placement, footprint: readonly number[], share: number): Box {
  const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] = footprint;
  const scale = spot.scale ?? 1;
  const turn = spot.turn ?? 0;
  const midX = (minX + maxX) / 2;
  const midZ = (minZ + maxZ) / 2;
  const halfX = ((maxX - minX) / 2) * share;
  const halfZ = ((maxZ - minZ) / 2) * share;
  // How far the part that counts reaches from the model's origin.
  const farX = Math.abs(midX) + halfX;
  const farZ = Math.abs(midZ) + halfZ;
  return {
    x: spot.x,
    z: spot.z,
    cos: Math.cos(turn),
    sin: Math.sin(turn),
    scale,
    minX: midX - halfX,
    maxX: midX + halfX,
    minZ: midZ - halfZ,
    maxZ: midZ + halfZ,
    radius: Math.sqrt(farX * farX + farZ * farZ) * scale,
  };
}

/** Whether a spot is inside a box grown by `grow` metres on every side (less if negative). */
function inBox(box: Box, x: number, z: number, grow: number): boolean {
  // The spot as the model sees it: moved, turned back and scaled back. A
  // model turned by `turn` maps its own (u, v) to (u cos + v sin, v cos - u sin).
  const dx = (x - box.x) / box.scale;
  const dz = (z - box.z) / box.scale;
  const u = dx * box.cos - dz * box.sin;
  const v = dx * box.sin + dz * box.cos;
  const g = grow / box.scale;
  return u >= box.minX - g && u <= box.maxX + g && v >= box.minZ - g && v <= box.maxZ + g;
}

/** Whether a spot is inside an outline, by counting how many edges a line to it crosses. */
export function inside(outline: readonly Corner[], x: number, z: number): boolean {
  let within = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i] as Corner;
    const [xj, zj] = outline[j] as Corner;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) within = !within;
  }
  return within;
}

/** The square of the distance from a spot to a line segment. */
export function distanceSquared(segment: Segment, x: number, z: number): number {
  const { ax, az, bx, bz } = segment;
  const dx = bx - ax;
  const dz = bz - az;
  const length = dx * dx + dz * dz;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length));
  const px = ax + dx * t - x;
  const pz = az + dz * t - z;
  return px * px + pz * pz;
}

/** The box an outline fits in: [lowest x, lowest z, highest x, highest z]. */
export function boundsOf(
  outline: readonly Corner[],
): readonly [minX: number, minZ: number, maxX: number, maxZ: number] {
  const xs = outline.map(([x]) => x);
  const zs = outline.map(([, z]) => z);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
}

/** The edges of an outline, or of a line when it is not closed. */
export function segmentsOf(corners: readonly Corner[], closed: boolean): Segment[] {
  const out: Segment[] = [];
  const count = closed ? corners.length : corners.length - 1;
  for (let i = 0; i < count; i++) {
    const [ax, az] = corners[i] as Corner;
    const [bx, bz] = corners[(i + 1) % corners.length] as Corner;
    out.push({ ax, az, bx, bz });
  }
  return out;
}

/**
 * Where two segments cross, as a share of the way along the first, or
 * nothing if they do not.
 */
function crossing(a: Segment, b: Segment): number | undefined {
  const rx = a.bx - a.ax;
  const rz = a.bz - a.az;
  const sx = b.bx - b.ax;
  const sz = b.bz - b.az;
  const denominator = rx * sz - rz * sx;
  if (denominator === 0) return undefined;
  const qx = b.ax - a.ax;
  const qz = b.az - a.az;
  const t = (qx * sz - qz * sx) / denominator;
  const u = (qx * rz - qz * rx) / denominator;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : undefined;
}

type Bounds = readonly [minX: number, minZ: number, maxX: number, maxZ: number];

const within = ([minX, minZ, maxX, maxZ]: Bounds, x: number, z: number, reach = 0): boolean =>
  x >= minX - reach && x <= maxX + reach && z >= minZ - reach && z <= maxZ + reach;

/**
 * Things filed by the squares of the map they reach into, so that a sea full
 * of islands, or an island 400 m long, is no slower to walk on than a small
 * one. What is in a square keeps the order it was filed in.
 */
class Cells<T> {
  private readonly cells = new Map<number, T[]>();
  private readonly size: number;

  constructor(size = CELL) {
    this.size = size;
  }

  private key(i: number, j: number): number {
    return i * 65_536 + j;
  }

  add(item: T, [minX, minZ, maxX, maxZ]: Bounds, past = 0): void {
    const { size } = this;
    for (let i = Math.floor((minX - past) / size); i <= Math.floor((maxX + past) / size); i++) {
      for (let j = Math.floor((minZ - past) / size); j <= Math.floor((maxZ + past) / size); j++) {
        const list = this.cells.get(this.key(i, j));
        if (list) list.push(item);
        else this.cells.set(this.key(i, j), [item]);
      }
    }
  }

  /** Everything filed in the square a spot is in. */
  at(x: number, z: number): readonly T[] {
    return this.cells.get(this.key(Math.floor(x / this.size), Math.floor(z / this.size))) ?? [];
  }

  /** Whether anything filed in the squares of a box answers, or nothing if it is a box of too many. */
  some([minX, minZ, maxX, maxZ]: Bounds, answers: (item: T) => boolean): boolean | undefined {
    const { size } = this;
    const [fromI, toI] = [Math.floor(minX / size), Math.floor(maxX / size)];
    const [fromJ, toJ] = [Math.floor(minZ / size), Math.floor(maxZ / size)];
    if ((toI - fromI + 1) * (toJ - fromJ + 1) > MOST_SQUARES) return undefined;
    for (let i = fromI; i <= toI; i++) {
      for (let j = fromJ; j <= toJ; j++) {
        if (this.cells.get(this.key(i, j))?.some(answers)) return true;
      }
    }
    return false;
  }
}

/** Outlines filed by the squares they reach into, to find which of them a spot is in. */
export class Outlines<T extends { outline: readonly Corner[] }> {
  private readonly cells = new Cells<{ item: T; bounds: Bounds }>(LAND_CELL);

  constructor(items: readonly T[]) {
    for (const item of items) {
      const bounds = boundsOf(item.outline);
      this.cells.add({ item, bounds }, bounds);
    }
  }

  /** The first of them that a spot is in. */
  at(x: number, z: number): T | undefined {
    return this.cells
      .at(x, z)
      .find(({ item, bounds }) => within(bounds, x, z) && inside(item.outline, x, z))?.item;
  }
}

/** How far around a spot anything is looked for: a body, the slack and some spare. */
const LOOK = 1;
/** How far a throw over a cliff runs on to find a cloud: 20 steps of a quarter of a metre. */
const RUNS_ON = { steps: 20, step: 0.25 } as const;

/** The box a thing on a map stands in, as its model takes it up. */
function footprintOf(map: IslandMap, spot: Placement): readonly number[] {
  const box = map.footprints[spot.model]?.[spot.variant ?? 0];
  if (!box) throw new Error(`The map has no footprint for ${spot.model}`);
  return box;
}

/** Whether a model says that none of it is in anybody's way, as a fern does: its box has no size. */
export const isNothing = ([minX = 0, minZ = 0, maxX = 0, maxZ = 0]: readonly number[]): boolean =>
  minX === maxX && minZ === maxZ;

type MapPool = NonNullable<IslandMap['pools']>[number];

/** What only the dress of a festival bars: open on a map unless it is said to be otherwise. */
const everyDay = ({ ways = [] }: IslandMap): string[] =>
  ways.filter(({ open }) => open.some(({ by }) => by === 'plain')).map(({ id }) => id);

/** Hedges that stand for a while, such as those of a maze that is laid anew each day. */
interface Laid {
  boxes: Cells<Box>;
  /** Their middles, so that nobody goes through one between two reports of where they are. */
  lines: Cells<Segment>;
  all: Segment[];
}

/** So many lots of hedges are kept at once. The oldest goes first. */
const MOST_LAID = 4;

/** Everything about a map that is the same whichever of its ways are open. */
interface Ground {
  land: Piece[];
  /** By the squares it reaches into, as all that follows. */
  landIn: Cells<Piece>;
  pools: Outlines<MapPool>;
  /** The middles of holes in ice, and how near a throw has to come to slip in. */
  holes: readonly { x: number; z: number; slips: number }[];
  /** Those of them that are lava. */
  lava: Outlines<MapPool>;
  terraces: Outlines<{ y: number; outline: readonly Corner[] }>;
  waters: Outlines<IslandMap['waters'][number]>;
  stillWaters: Outlines<{ outline: readonly Corner[] }>;
  walkways: Deck[];
  walkwaysIn: Cells<Deck>;
  obstacles: Cells<Box>;
  walls: Cells<Segment>;
  allWalls: Segment[];
}

/** A piece of land. */
interface Piece {
  name: string;
  outline: readonly Corner[];
  edges: Segment[];
  /** The box it fits in, so that a piece of another island is passed over at once. */
  bounds: Bounds;
}

/** A walkway as it was placed, and the ground it covers. */
interface Deck {
  spot: Placement;
  box: Box;
}

function deckOf(map: IslandMap, spot: Placement): Deck {
  return { spot, box: boxOf(spot, footprintOf(map, spot), 1) };
}

/** Works out the ground of a map: once for each, as it takes a while for a whole sea. */
function groundOf(map: IslandMap): Ground {
  const land = Object.entries(map.land).map(([name, outline]) => ({
    name,
    outline,
    edges: segmentsOf(outline, true),
    bounds: boundsOf(outline),
  }));
  const landIn = new Cells<Piece>(LAND_CELL);
  for (const piece of land) landIn.add(piece, piece.bounds, LAND_PAST);
  const pools = map.pools ?? [];
  const around = ({ x, z, radius }: Box): Bounds => [
    x - radius,
    z - radius,
    x + radius,
    z + radius,
  ];
  const walkways = map.walkways.map((spot) => deckOf(map, spot));
  const walkwaysIn = new Cells<Deck>();
  for (const deck of walkways) walkwaysIn.add(deck, around(deck.box), LOOK);
  const obstacles = new Cells<Box>();
  for (const spot of map.obstacles) {
    const share = map.blocking[spot.model];
    if (share === undefined) continue;
    const footprint = footprintOf(map, spot);
    if (isNothing(footprint)) continue;
    const box = boxOf(spot, footprint, share);
    obstacles.add(box, around(box), LOOK);
  }
  const allWalls = map.walls.flatMap((wall) => segmentsOf(wall, false));
  const walls = new Cells<Segment>();
  for (const wall of allWalls) {
    const { ax, az, bx, bz } = wall;
    walls.add(wall, [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)], LOOK);
  }
  return {
    land,
    landIn,
    pools: new Outlines(pools),
    lava: new Outlines(pools.filter(({ liquid }) => liquid === 'lava')),
    holes: pools.flatMap(({ outline, slips }) => {
      if (!slips) return [];
      const middle = (axis: 0 | 1) =>
        outline.reduce((sum, corner) => sum + corner[axis], 0) / outline.length;
      return [{ x: middle(0), z: middle(1), slips }];
    }),
    terraces: new Outlines(map.terraces ?? []),
    waters: new Outlines(map.waters),
    stillWaters: new Outlines(map.stillWaters.map((outline) => ({ outline }))),
    walkways,
    walkwaysIn,
    obstacles,
    walls,
    allWalls,
  };
}

/** What was laid on a map, by its ground: maps with other ways open share it. */
const laidOn = new WeakMap<Ground, Map<string, Laid>>();

/** Puts something into a small store, and the oldest out of it if there are too many. */
function keepLast<T>(store: Map<string, T>, name: string, thing: T): void {
  store.delete(name);
  store.set(name, thing);
  for (const old of [...store.keys()].slice(0, -MOST_LAID)) store.delete(old);
}

export class WalkMap {
  readonly map: IslandMap;
  private readonly ground: Ground;
  /** What is walked on where a way is open on this map: a few, so each is looked at. */
  private readonly extra: readonly Deck[];
  /** What bars the ways that are shut on this map: a few lines, so each is looked at. */
  private readonly barred: Segment[];
  /** The ways open on this map, and the maps made from it with others open. */
  private readonly opened: ReadonlySet<string>;
  private readonly made: Map<string, WalkMap>;
  /** What is laid on this map besides, and the maps made from it with something laid. */
  private readonly laid: Laid | undefined;
  private readonly over = new Map<string, WalkMap>();

  /** `from` is another map of the same place, to take over but for the ways that are open. */
  constructor(
    map: IslandMap,
    open: readonly string[] = everyDay(map),
    from?: WalkMap,
    laid?: Laid,
  ) {
    this.map = map;
    this.laid = laid;
    this.opened = new Set(open);
    this.made = from?.made ?? new Map([[[...this.opened].sort().join(' '), this]]);
    const ways = map.ways ?? [];
    this.barred = ways
      .filter(({ id }) => !this.opened.has(id))
      .flatMap(({ walls = [] }) => walls.flatMap((wall) => segmentsOf(wall, false)));
    this.ground = from?.ground ?? groundOf(map);
    this.extra = ways
      .filter(({ id }) => this.opened.has(id))
      .flatMap(({ walkways }) => walkways.map((spot) => deckOf(map, spot)));
  }

  /**
   * The same map with some of its ways open, by their ids. Each is made once.
   * Only walking goes by it: what is cast, sailed and stepped ashore onto goes
   * by the map as it stands.
   */
  with(open: readonly string[]): WalkMap {
    const known = new Set((this.map.ways ?? []).map(({ id }) => id));
    const ids = [...new Set(open)].filter((id) => known.has(id)).sort();
    const key = ids.join(' ');
    let map = this.made.get(key);
    if (!map) {
      map = new WalkMap(this.map, ids, this);
      this.made.set(key, map);
    }
    return map;
  }

  /**
   * The same map with these things standing on it besides, by a name for the lot of them. Only
   * walking goes by them, as with a way. The last few lots are kept.
   */
  laidWith(name: string, things: () => readonly Placement[]): WalkMap {
    const known = this.over.get(name);
    if (known) return known;
    // The lot itself is the same whichever ways are open.
    const lots = laidOn.get(this.ground) ?? new Map<string, Laid>();
    laidOn.set(this.ground, lots);
    const laid = lots.get(name) ?? this.lay(things());
    keepLast(lots, name, laid);
    const map = new WalkMap(this.map, [...this.opened], this, laid);
    keepLast(this.over, name, map);
    return map;
  }

  private lay(things: readonly Placement[]): Laid {
    const boxes = new Cells<Box>();
    const lines = new Cells<Segment>();
    const all: Segment[] = [];
    for (const spot of things) {
      const box = boxOf(spot, footprintOf(this.map, spot), this.map.blocking[spot.model] ?? 1);
      const { x, z, cos, sin, scale, minX, maxX, radius } = box;
      const bounds: Bounds = [x - radius, z - radius, x + radius, z + radius];
      boxes.add(box, bounds, LOOK);
      const line: Segment = {
        ax: x + minX * scale * cos,
        az: z - minX * scale * sin,
        bx: x + maxX * scale * cos,
        bz: z - maxX * scale * sin,
      };
      lines.add(line, bounds);
      all.push(line);
    }
    return { boxes, lines, all };
  }

  /** The pieces of land a spot could be on, or within `reach` metres of. */
  private landNear(x: number, z: number, reach = 0): Piece[] {
    const { land, landIn } = this.ground;
    const near = reach > LAND_PAST ? land : landIn.at(x, z);
    return near.filter(({ bounds }) => within(bounds, x, z, reach));
  }

  /** Whether a spot is on the land itself, not in the water around it. */
  onLand(x: number, z: number): boolean {
    return this.landNear(x, z).some((piece) => inside(piece.outline, x, z));
  }

  /** The names of the pieces of land a spot is on, such as sand or lawn, in the map's order. */
  landAt(x: number, z: number): string[] {
    return this.landNear(x, z)
      .filter((piece) => inside(piece.outline, x, z))
      .map((piece) => piece.name);
  }

  /** The walkway a spot is on, if any: the first listed. */
  walkwayAt(x: number, z: number): Placement | undefined {
    const on = ({ box }: Deck): boolean => inBox(box, x, z, 0);
    return (this.ground.walkwaysIn.at(x, z).find(on) ?? this.extra.find(on))?.spot;
  }

  /** Whether a spot is on a bridge that boats go under. */
  underSpan(x: number, z: number): boolean {
    const { spans } = this.map;
    if (!spans) return false;
    const model = this.walkwayAt(x, z)?.model;
    return model !== undefined && spans[model] !== undefined;
  }

  /** Whether a spot is on a dock, a quay or another built walkway. */
  onWalkway(x: number, z: number, grow = 0): boolean {
    const { walkways, walkwaysIn } = this.ground;
    const on = ({ box }: Deck): boolean => inBox(box, x, z, grow);
    return (grow > LOOK ? walkways : walkwaysIn.at(x, z)).some(on) || this.extra.some(on);
  }

  /** Whether a spot is on land, or in water shallow enough to wade, `reach` metres from it. */
  private nearLand(x: number, z: number, reach: number): boolean {
    const most = reach * reach;
    return this.landNear(x, z, reach).some(
      (piece) =>
        inside(piece.outline, x, z) ||
        piece.edges.some((edge) => distanceSquared(edge, x, z) <= most),
    );
  }

  /**
   * Whether a player may stand at a spot: on land, wading near it or on a
   * walkway, and clear of every wall and everything that blocks. `slack`
   * allows that much more, in metres; the room uses `ROOM_SLACK`.
   */
  fits(x: number, z: number, slack = 0): boolean {
    // Whatever else the map says of a spot, and however much slack there is, lava is no ground.
    if (this.inLava(x, z)) return false;
    // There is ground under the spot and a little way round it, so a player
    // keeps back from the edge of a dock but walks across where two pieces of
    // it join.
    const near = this.map.wade + slack;
    const ground = (gx: number, gz: number) =>
      this.nearLand(gx, gz, near) || this.onWalkway(gx, gz, slack);
    const edge = WALKWAY_EDGE;
    // On land or this near it, a step aside is near enough too: one look does for all five.
    const well = near >= edge && this.nearLand(x, z, near - edge);
    if (
      !well &&
      (!ground(x, z) ||
        !ground(x + edge, z) ||
        !ground(x - edge, z) ||
        !ground(x, z + edge) ||
        !ground(x, z - edge))
    ) {
      return false;
    }
    const room = BODY - slack;
    const { obstacles, walls } = this.ground;
    const blocks = (box: Box): boolean => inBox(box, x, z, room);
    if (obstacles.at(x, z).some(blocks) || this.laid?.boxes.at(x, z).some(blocks)) return false;
    const most = room * room;
    const touches = (wall: Segment): boolean => distanceSquared(wall, x, z) < most;
    return !walls.at(x, z).some(touches) && !this.barred.some(touches);
  }

  /**
   * Whether walking straight from one spot to another goes through a wall.
   * A crossing within `ends` metres of either end of a wall does not count,
   * for a walk that cuts the corner round the end of one.
   */
  crossesWall(fromX: number, fromZ: number, toX: number, toZ: number, ends = 0): boolean {
    const walk: Segment = { ax: fromX, az: fromZ, bx: toX, bz: toZ };
    const most = ends * ends;
    const goesThrough = (wall: Segment): boolean => {
      const t = crossing(walk, wall);
      if (t === undefined) return false;
      if (ends <= 0) return true;
      const x = fromX + (toX - fromX) * t;
      const z = fromZ + (toZ - fromZ) * t;
      const ax = x - wall.ax;
      const az = z - wall.az;
      const bx = x - wall.bx;
      const bz = z - wall.bz;
      return ax * ax + az * az > most && bx * bx + bz * bz > most;
    };
    const { walls, allWalls } = this.ground;
    const over: Bounds = [
      Math.min(fromX, toX),
      Math.min(fromZ, toZ),
      Math.max(fromX, toX),
      Math.max(fromZ, toZ),
    ];
    const { laid } = this;
    return (
      (walls.some(over, goesThrough) ?? allWalls.some(goesThrough)) ||
      this.barred.some(goesThrough) ||
      (laid !== undefined && (laid.lines.some(over, goesThrough) ?? laid.all.some(goesThrough)))
    );
  }

  /**
   * Where a player walking from one spot towards another gets to. Blocked
   * head on, they slide along whatever is in the way, as far as it lets them.
   * A player a hair's breadth past an edge, where the room's slack lets them
   * be, may walk back. From anywhere worse nobody walks at all: the room puts
   * them on the last firm ground they stood on.
   */
  step(fromX: number, fromZ: number, toX: number, toZ: number): { x: number; z: number } {
    const can = (x: number, z: number) => this.fits(x, z) && !this.crossesWall(fromX, fromZ, x, z);
    if (can(toX, toZ)) return { x: toX, z: toZ };
    if (!this.fits(fromX, fromZ)) {
      const back = this.fits(toX, toZ, ROOM_SLACK) && !this.crossesWall(fromX, fromZ, toX, toZ);
      return back ? { x: toX, z: toZ } : { x: fromX, z: fromZ };
    }
    // Try the two halves of the step, the longer one first, if they go anywhere.
    const alongX = { x: toX, z: fromZ };
    const alongZ = { x: fromX, z: toZ };
    const tries = (
      Math.abs(toX - fromX) >= Math.abs(toZ - fromZ) ? [alongX, alongZ] : [alongZ, alongX]
    ).filter((spot) => spot.x !== fromX || spot.z !== fromZ);
    for (const spot of tries) if (can(spot.x, spot.z)) return spot;
    // Head on into something small, such as a post or a barrel: step aside,
    // away from its middle, to walk round it. A building or a wall stops the
    // player instead.
    const small = this.ground.obstacles
      .at(toX, toZ)
      .find((box) => box.radius <= SMALL && inBox(box, toX, toZ, BODY));
    if (small) {
      const dx = toX - fromX;
      const dz = toZ - fromZ;
      // Which side of the way ahead its middle is on.
      const side = dx * (small.z - fromZ) - dz * (small.x - fromX) > 0 ? 1 : -1;
      const aside = { x: fromX + dz * side, z: fromZ - dx * side };
      if (can(aside.x, aside.z)) return aside;
    }
    return { x: fromX, z: fromZ };
  }

  /**
   * A way to walk from one spot to another, as corners to walk between in a
   * straight line, or nothing if there is none within `most` metres of the
   * start. It goes over a grid of `grid` metres, so it is for setting out
   * paths and for tests, not for every frame.
   */
  route(
    from: { x: number; z: number },
    to: { x: number; z: number },
    grid = 0.25,
    most = 80,
  ): { x: number; z: number }[] | undefined {
    // Nowhere a player cannot stand can be walked to, so do not search the island for it.
    if (!this.fits(to.x, to.z)) return undefined;
    const at = (i: number, j: number) => ({ x: from.x + i * grid, z: from.z + j * grid });
    const reach = Math.ceil(most / grid);
    const wide = 2 * reach + 1;
    const key = (i: number, j: number) => (i + reach) * wide + (j + reach);
    const toI = (to.x - from.x) / grid;
    const toJ = (to.z - from.z) / grid;
    // It ends beside the goal, so two steps fewer than the way along the grid.
    const left = (i: number, j: number) => Math.max(0, Math.abs(i - toI) + Math.abs(j - toJ) - 2);

    // Spots are looked at in the order of how long a way through them is at
    // least: the steps to them and those still left. So it heads for the goal,
    // and spreads out only where something is in the way.
    const cameFrom = new Map<number, number>();
    const steps = new Map<number, number>([[key(0, 0), 0]]);
    const least = Math.floor(left(0, 0));
    const open: [number, number, number][][] = [[[0, 0, 0]]];
    for (let longer = 0; longer < open.length; longer++) {
      const next = open[longer] ?? [];
      for (let spot = next.pop(); spot; spot = next.pop()) {
        const [i, j, taken] = spot;
        const here = key(i, j);
        // A shorter way here was found since.
        if (steps.get(here) !== taken) continue;
        if (Math.abs(i - toI) <= 1 && Math.abs(j - toJ) <= 1) {
          const path = [to];
          for (let k = here; k !== key(0, 0); k = cameFrom.get(k) as number) {
            path.push(at(Math.floor(k / wide) - reach, (k % wide) - reach));
          }
          return this.straightened(from, path.reverse(), grid / 2);
        }
        for (const [di, dj] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const ni = i + di;
          const nj = j + dj;
          if (Math.abs(ni) > reach || Math.abs(nj) > reach) continue;
          const there = key(ni, nj);
          if ((steps.get(there) ?? Number.POSITIVE_INFINITY) <= taken + 1) continue;
          const [a, b] = [at(i, j), at(ni, nj)];
          if (!this.fits(b.x, b.z) || this.crossesWall(a.x, a.z, b.x, b.z)) continue;
          steps.set(there, taken + 1);
          cameFrom.set(there, here);
          const length = Math.max(longer, Math.floor(taken + 1 + left(ni, nj)) - least);
          open[length] ??= [];
          open[length].push([ni, nj, taken + 1]);
        }
      }
    }
    return undefined;
  }

  /**
   * A path of many small steps pulled straight: from each corner on to one far
   * along that can be walked to in a straight line, looked for by halves.
   */
  private straightened(
    from: { x: number; z: number },
    path: readonly { x: number; z: number }[],
    every: number,
  ): { x: number; z: number }[] {
    const corners: { x: number; z: number }[] = [];
    let here = from;
    let index = 0;
    while (index < path.length) {
      let low = index;
      let high = path.length;
      while (high - low > 1) {
        // The very end first, as most ways are open.
        const middle = high === path.length ? high - 1 : Math.floor((low + high) / 2);
        if (this.straight(here, path[middle] as { x: number; z: number }, every)) low = middle;
        else high = middle;
      }
      here = path[low] as { x: number; z: number };
      corners.push(here);
      index = low + 1;
    }
    return corners;
  }

  /** Whether a straight walk between two spots fits all the way, looked at every `every` metres. */
  straight(from: { x: number; z: number }, to: { x: number; z: number }, every = 0.1): boolean {
    if (this.crossesWall(from.x, from.z, to.x, to.z)) return false;
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const count = Math.ceil(length / every);
    for (let i = 1; i <= count; i++) {
      const t = i / count;
      if (!this.fits(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t)) return false;
    }
    return true;
  }

  /** The pool on raised ground a spot is in, if any, and how high its water lies. */
  poolAt(x: number, z: number): MapPool | undefined {
    const pool = this.ground.pools.at(x, z);
    return pool && !this.onWalkway(x, z) ? pool : undefined;
  }

  /** Whether a spot is over lava, and not on a bridge across it. Asked at every step, so only lava is looked at. */
  inLava(x: number, z: number): boolean {
    return this.ground.lava.at(x, z) !== undefined && !this.onWalkway(x, z);
  }

  /** How high the ground is at a spot, where it is raised beside a pool: 0 for the shore, a deck or the sea. */
  private terraceAt(x: number, z: number): number {
    return this.ground.terraces.at(x, z)?.y ?? 0;
  }

  /** Whether a line thrown from one spot can land at another: not up onto a step higher than its thrower's. */
  castReaches(fromX: number, fromZ: number, x: number, z: number): boolean {
    return this.terraceAt(x, z) <= this.terraceAt(fromX, fromZ);
  }

  /**
   * Where a throw comes to rest that went over the edge of a cliff and would fall short of a cloud
   * under it: it runs on ahead until it lies on that cloud, or stays where it was if there is none.
   */
  runsOn(from: { x: number; z: number }, to: { x: number; z: number }): { x: number; z: number } {
    const long = Math.hypot(to.x - from.x, to.z - from.z);
    const hole = this.holeOnTheWay(from, to, long);
    if (hole) return hole;
    const top = this.terraceAt(from.x, from.z);
    if (long === 0 || this.poolAt(to.x, to.z) || this.terraceAt(to.x, to.z) >= top) return to;
    const [aheadX, aheadZ] = [(to.x - from.x) / long, (to.z - from.z) / long];
    for (let i = 1; i <= RUNS_ON.steps; i++) {
      const at = {
        x: to.x + aheadX * i * RUNS_ON.step,
        z: to.z + aheadZ * i * RUNS_ON.step,
      };
      // Not up onto another ledge, nor through it.
      if (this.terraceAt(at.x, at.z) >= top) return to;
      const pool = this.poolAt(at.x, at.z);
      if (pool?.below) return pool.y < top ? at : to;
    }
    return to;
  }

  /** The first hole in the ice that a throw goes over or comes down beside. */
  private holeOnTheWay(
    from: { x: number; z: number },
    to: { x: number; z: number },
    long: number,
  ): { x: number; z: number } | undefined {
    if (long === 0) return undefined;
    const [aheadX, aheadZ] = [(to.x - from.x) / long, (to.z - from.z) / long];
    let first: { x: number; z: number } | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (const { x, z, slips } of this.ground.holes) {
      const [byX, byZ] = [x - from.x, z - from.z];
      const along = byX * aheadX + byZ * aheadZ;
      if (along <= 0 || along > long + slips || along >= least) continue;
      if (Math.abs(byX * aheadZ - byZ * aheadX) > slips) continue;
      [first, least] = [{ x, z }, along];
    }
    return first;
  }

  /**
   * Whose water is at a spot and which of its habitats, or nothing where it
   * is not water (on land or on a walkway) or where it is not fished. `liquid`
   * says so where it is lava.
   */
  waterAt(x: number, z: number): { area: AreaId; habitat: string; liquid?: 'lava' } | undefined {
    const pool = this.poolAt(x, z);
    if (pool) {
      const { area = this.map.area, habitat, liquid } = pool;
      return { area, habitat, ...(liquid && { liquid }) };
    }
    if (this.onLand(x, z) || this.onWalkway(x, z)) return undefined;
    if (this.ground.stillWaters.at(x, z)) return undefined;
    const { area, openWater, beyond } = this.map;
    const named = this.ground.waters.at(x, z);
    const out = Math.hypot(x, z);
    if (!beyond || out < beyond.from) {
      return { area: named?.area ?? area, habitat: named?.habitat ?? openWater };
    }
    // An island's own waters reach no farther than its sea does.
    if (named?.area) return { area: named.area, habitat: named.habitat };
    const { near, deep, places } = beyond;
    const far =
      out >= deep.from &&
      places.every((place) => Math.hypot(x - place.x, z - place.z) >= place.radius + deep.clear);
    return { area: beyond.area, habitat: far ? deep.habitat : near };
  }
}
