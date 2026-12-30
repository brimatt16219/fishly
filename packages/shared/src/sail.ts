import type { Boat, BoatDock, Corner, DeckPiece, IslandMap, Mooring } from '@fishly/content';
import {
  boundsOf,
  boxOf,
  distanceSquared,
  inside,
  isNothing,
  type Segment,
  segmentsOf,
  type WalkMap,
} from './walk.ts';

/**
 * Sailing, and walking about on a deck. The page of a boat's owner sails it
 * and tells the room where it is; the room checks each report with the same
 * rules, a little looser, as it does for walking. Players aboard are placed
 * on the boat, not on the sea, so they go where it goes.
 *
 * A boat's own places are (x, z) in metres from its middle, with its bow at
 * +z, as its model is built. `facing` is in radians, 0 with the bow to the
 * sea's +z, as for players.
 */

/** How far from a deck a player may step onto it, in metres. */
export const BOARD_REACH = 3.5;
/** How far from where they stand on deck a player may step ashore. */
export const ASHORE_REACH = 3.6;
/** How near its helm the owner stands to take it, in metres. */
export const HELM_REACH = 1.8;
/** The highest step a player takes from one piece of deck to another. */
export const DECK_STEP = 0.4;
/** How much more the room allows a boat than the page, in metres. */
export const HULL_SLACK = 0.25;
/** How much of a boat's turn it keeps when hardly moving, so that it can turn round in a berth. */
const TURN_AT_REST = 0.45;
/** How quickly a boat stops slipping sideways, as a share each second. */
const GRIP = 2.2;
/** A boat left to itself slows this many times slower than it gathers way. */
const COAST = 2.2;
/** Braking takes way off this many times quicker than it is gathered. */
const BRAKE = 1.8;
/** How fast a boat backs, as a share of its speed ahead. */
const ASTERN = 0.4;
/** How quickly the wheel goes over and comes back, as shares of the whole way each second. */
const WHEEL_OVER = 4;
const WHEEL_BACK = 6;
/** A boat slower than this, in metres a second, is walked off a dock that stops it turning. */
const FENDS_UNDER = 0.5;
/** How fast it is walked off. */
const FEND_SPEED = 1.2;

export interface Pose {
  x: number;
  z: number;
  facing: number;
}

/** A boat under way: where it is and how fast it moves over the sea, in metres a second. */
export interface Sailing extends Pose {
  vx: number;
  vz: number;
  /** How far over the wheel is: 1 turns the boat to its right as fast as it can, -1 to its left. */
  spin: number;
}

/** What the player at the helm asks of a boat. */
export interface Steer {
  /** Up to 1 to speed up, down to -1 to slow down, 0 to let it run on. */
  ahead: number;
  /** Up to 1 to turn to its right, down to -1 to its left. */
  turn: number;
  /** Whether slowing goes on to back the boat, instead of ending when it lies still. */
  astern?: boolean;
}

/** Nobody steering: the boat runs on and stops. */
export const DRIFT: Steer = { ahead: 0, turn: 0 };

interface Spot {
  x: number;
  z: number;
}

/** A spot on a boat, as a spot on the sea. */
export function toSea(at: Pose, x: number, z: number): Spot {
  const cos = Math.cos(at.facing);
  const sin = Math.sin(at.facing);
  return { x: at.x + x * cos + z * sin, z: at.z + z * cos - x * sin };
}

/** A spot on the sea, as a spot on a boat. */
export function toBoat(at: Pose, x: number, z: number): Spot {
  const cos = Math.cos(at.facing);
  const sin = Math.sin(at.facing);
  const dx = x - at.x;
  const dz = z - at.z;
  return { x: dx * cos - dz * sin, z: dx * sin + dz * cos };
}

/** An angle brought into one turn, from -π to π. */
export function oneTurn(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

// ---------------------------------------------------------------- the sea

interface Block {
  x: number;
  z: number;
  cos: number;
  sin: number;
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  /** The boats that go under it, if any do. */
  lets?: 'all' | readonly string[];
  /** Its model, where that can be raised out of the way. */
  model?: string;
}

/** How far a spot is outside a block, or, below nothing, how deep inside. */
function fromBlock(block: Block, x: number, z: number): number {
  const dx = x - block.x;
  const dz = z - block.z;
  const u = dx * block.cos - dz * block.sin;
  const v = dx * block.sin + dz * block.cos;
  const outX = Math.max(block.minX - u, u - block.maxX);
  const outZ = Math.max(block.minZ - v, v - block.maxZ);
  if (outX <= 0 && outZ <= 0) return Math.max(outX, outZ);
  return Math.hypot(Math.max(0, outX), Math.max(0, outZ));
}

/** How far a spot is from a piece of land, or, below nothing, how far inside it. */
function fromShore({ outline, edges, side }: Shore, x: number, z: number): number {
  let nearest = Number.POSITIVE_INFINITY;
  for (const edge of edges) nearest = Math.min(nearest, distanceSquared(edge, x, z));
  const away = Math.sqrt(nearest);
  if (side !== 0) return away * side;
  return inside(outline, x, z) ? -away : away;
}

/** How thick the wall of a hall is taken to be, in metres: more than a boat sails between two looks. */
const WALL = 4;

/** The walls round a hall that boats sail in, each a block on its outer side. */
function wallsOf(outline: readonly Corner[]): (Block & { radius: number })[] {
  return outline.slice(1).flatMap(([toX, toZ], i) => {
    const [fromX, fromZ] = outline[i] ?? [toX, toZ];
    const long = Math.hypot(toX - fromX, toZ - fromZ);
    if (long < 0.001) return [];
    // A block's own x runs along (cos, -sin), and its z along (sin, cos).
    const cos = (toX - fromX) / long;
    const sin = -(toZ - fromZ) / long;
    const x = (fromX + toX) / 2;
    const z = (fromZ + toZ) / 2;
    const inward = inside(outline, x + sin * 0.05, z + cos * 0.05);
    const [minZ, maxZ] = inward ? [-WALL, 0] : [0, WALL];
    const radius = Math.hypot(long / 2, WALL);
    return [{ x, z, cos, sin, minX: -long / 2, maxX: long / 2, minZ, maxZ, radius }];
  });
}

/** The spots along a hull, and how wide it is there, that keep it off the land. */
function hull(boat: Boat): { z: number; r: number }[] {
  const r = boat.beam / 2;
  const reach = Math.max(0, boat.length / 2 - r);
  const count = Math.max(1, Math.ceil((reach * 2) / r));
  return Array.from({ length: count + 1 }, (_, i) => ({ z: -reach + (2 * reach * i) / count, r }));
}

/** One piece of land: its outline, and the edges of it that matter. */
interface Shore {
  outline: readonly Corner[];
  edges: readonly Segment[];
  /** Below nothing where every spot is on it, above where none is, or 0 where its edge runs through. */
  side: number;
}

/** What a hull could be nearest to from anywhere in one square of the sea. */
interface Square {
  shores: Shore[];
  blocks: Block[];
}

/** Metres along the side of a wide square, by which open water is told from water near something. */
const WIDE = 32;
/** Farther than this from everything, more than half the longest boat, is open water. */
const OPEN = 12;
/** Metres along the side of a square, and from its middle to a corner. */
const SQUARE = 2;
const TO_CORNER = Math.SQRT1_2 * SQUARE;

/**
 * Where a boat can go round an island: everything a hull runs up against.
 * What is near each square of the sea is worked out the first time a boat is
 * there and then kept, so a boat pressed against a dock costs little.
 */
export class SeaMap {
  private readonly shores: (Shore & { bounds: ReturnType<typeof boundsOf> })[];
  private readonly blocks: (Block & { radius: number })[];
  private readonly squares = new Map<number, Square>();
  /** How far the middle of each wide square is from anything. */
  private readonly wide = new Map<number, number>();
  /** Nobody sails farther than this from the middle of the sea, but in the halls that boats go into. */
  readonly reach: number;
  /** The bridges, by their models, that are up just now, so that every boat goes through (`harbour.ts`). */
  readonly raised = new Set<string>();
  private readonly basins: NonNullable<IslandMap['basins']>;

  constructor(map: IslandMap, walk: WalkMap) {
    this.reach = map.reach;
    this.basins = map.basins ?? [];
    this.shores = Object.values(map.land).map((outline) => ({
      outline,
      edges: segmentsOf(outline, true),
      side: 0,
      bounds: boundsOf(outline),
    }));
    const block = (spot: IslandMap['walkways'][number], share: number) => {
      const footprint = map.footprints[spot.model]?.[spot.variant ?? 0];
      if (!footprint) throw new Error(`The map has no footprint for ${spot.model}`);
      const box = boxOf(spot, footprint, share);
      return {
        ...box,
        minX: box.minX * box.scale,
        minZ: box.minZ * box.scale,
        maxX: box.maxX * box.scale,
        maxZ: box.maxZ * box.scale,
      };
    };
    // A boat goes over a floating leaf, and through what says that it stands in nobody's way.
    const stands = (spot: IslandMap['afloat'][number]) =>
      !isNothing(map.footprints[spot.model]?.[spot.variant ?? 0] ?? [0, 0, 1, 1]);
    const inWater = (spot: Spot) => !walk.onLand(spot.x, spot.z) && !walk.onWalkway(spot.x, spot.z);
    this.blocks = [
      ...map.walkways.map((spot) => {
        const lets = map.spans?.[spot.model];
        return { ...block(spot, 1), ...(lets && { lets, model: spot.model }) };
      }),
      ...map.obstacles
        .filter((spot) => stands(spot) && inWater(spot))
        .map((spot) => block(spot, map.blocking[spot.model] ?? 1)),
      ...map.afloat.filter(stands).map((spot) => block(spot, 1)),
      ...this.basins.flatMap(({ outline }) => wallsOf(outline)),
    ];
  }

  /** At least how much clear water is round a hull, in metres; below nothing when it is aground, and by how much. */
  clearance(boat: Boat, at: Pose): number {
    // Well out from everything, which is most of the time, one look is enough.
    const out = this.water(at.x, at.z, boat.id) - (boat.length + boat.beam) / 2;
    if (out > 0) return out;
    let least = Number.POSITIVE_INFINITY;
    for (const { z, r } of hull(boat)) {
      const spot = toSea(at, 0, z);
      least = Math.min(least, this.water(spot.x, spot.z, boat.id) - r);
    }
    return least;
  }

  /**
   * How far a spot is from anything a boat runs up against; below nothing
   * inside it. Out on open water, which most of the sea is, it is at least
   * that far, and no square is worked out or kept.
   */
  private water(x: number, z: number, boat: string): number {
    const i = Math.floor(x / WIDE);
    const j = Math.floor(z / WIDE);
    const midX = (i + 0.5) * WIDE;
    const midZ = (j + 0.5) * WIDE;
    const key = i * 65_536 + j;
    let nearest = this.wide.get(key);
    if (nearest === undefined) {
      const { shores, blocks } = this.nearest(midX, midZ, 0);
      nearest = Math.min(...[...shores, ...blocks].map(({ away }) => away));
      this.wide.set(key, nearest);
    }
    const open = nearest - Math.hypot(x - midX, z - midZ);
    if (open > OPEN) return open;
    const { shores, blocks } = this.square(Math.floor(x / SQUARE), Math.floor(z / SQUARE));
    let least = Number.POSITIVE_INFINITY;
    for (const shore of shores) least = Math.min(least, fromShore(shore, x, z));
    for (const block of blocks) {
      if (block.lets === 'all' || block.lets?.includes(boat)) continue;
      if (block.model !== undefined && this.raised.has(block.model)) continue;
      least = Math.min(least, fromBlock(block, x, z));
    }
    return least;
  }

  /**
   * How far a spot is from what could be nearest to it, or no more than
   * `past` metres farther than that. What the box it fits in already puts
   * farther off is passed over unmeasured, or a sea of large islands would be
   * slow to sail into.
   */
  private nearest(
    x: number,
    z: number,
    past: number,
  ): { shores: { shore: Shore; away: number }[]; blocks: { block: Block; away: number }[] } {
    const shores: { shore: Shore; away: number }[] = [];
    const blocks: { block: Block; away: number }[] = [];
    let least = Number.POSITIVE_INFINITY;
    const couldBe = this.shores
      .map((shore) => {
        const [minX, minZ, maxX, maxZ] = shore.bounds;
        const [outX, outZ] = [Math.max(minX - x, x - maxX, 0), Math.max(minZ - z, z - maxZ, 0)];
        return { shore, atLeast: Math.hypot(outX, outZ) };
      })
      .sort((a, b) => a.atLeast - b.atLeast);
    for (const { shore, atLeast } of couldBe) {
      if (atLeast > Math.max(0, least + past)) break;
      const away = fromShore(shore, x, z);
      least = Math.min(least, away);
      shores.push({ shore, away });
    }
    for (const block of this.blocks) {
      const atLeast = Math.hypot(block.x - x, block.z - z) - block.radius;
      if (atLeast > Math.max(0, least + past)) continue;
      const away = fromBlock(block, x, z);
      least = Math.min(least, away);
      blocks.push({ block, away });
    }
    return { shores, blocks };
  }

  /**
   * What can be nearest from somewhere in a square. Moving a metre changes
   * how far anything is by a metre at most, so whatever is farther from the
   * middle than the nearest by more than twice the way to a corner never is.
   */
  private square(i: number, j: number): Square {
    const key = i * 65_536 + j;
    const known = this.squares.get(key);
    if (known) return known;
    const x = (i + 0.5) * SQUARE;
    const z = (j + 0.5) * SQUARE;
    let reach = 2 * TO_CORNER + 0.001;
    const { shores, blocks } = this.nearest(x, z, reach);
    reach += Math.min(...shores.map(({ away }) => away), ...blocks.map(({ away }) => away));
    const square: Square = {
      shores: shores
        .filter(({ away }) => away <= reach)
        .map(({ shore, away }) => {
          const near = Math.abs(away) + 2 * TO_CORNER + 0.001;
          return {
            outline: shore.outline,
            edges: shore.edges.filter((edge) => distanceSquared(edge, x, z) <= near * near),
            side: Math.abs(away) > TO_CORNER + 0.001 ? Math.sign(away) : 0,
          };
        }),
      blocks: blocks.filter(({ away }) => away <= reach).map(({ block }) => block),
    };
    this.squares.set(key, square);
    return square;
  }

  /** Whether a spot is out past where boats go: past the edge of the sea, and in no hall of theirs. */
  isPast(x: number, z: number, slack = 0): boolean {
    if (Math.hypot(x, z) <= this.reach + slack) return false;
    return !this.basins.some((hall) => Math.hypot(x - hall.x, z - hall.z) <= hall.radius);
  }

  /**
   * Whether a boat may go from one place to another: it is clear there, or at
   * least no worse off. `there` is its clearance there, where already known.
   */
  allows(boat: Boat, from: Pose, to: Pose, there = this.clearance(boat, to)): boolean {
    const farther = Math.hypot(to.x, to.z) > Math.hypot(from.x, from.z);
    if (farther && this.isPast(to.x, to.z)) return false;
    return there >= 0 || there >= this.clearance(boat, from);
  }
}

/** Where a boat may go, as sailing asks it. */
export type Waters = Pick<SeaMap, 'allows' | 'clearance'>;

/** Water with nothing in it. */
export const EMPTY_WATER: Waters = { allows: () => true, clearance: () => OPEN };

/**
 * One moment of sailing. The boat gathers way while driven ahead, runs on and
 * slows by itself when not, and swings its bow as the wheel is turned. It is
 * carried the way its bow points, slipping a little sideways as it turns.
 */
export function sail(boat: Boat, at: Sailing, steer: Steer, seconds: number, sea: Waters): Sailing {
  const { ahead, turn, astern = false } = steer;
  const speedNow = Math.hypot(at.vx, at.vz);
  // The wheel takes a moment to go over, and comes back quicker.
  const over = turn - at.spin;
  const easing = Math.abs(turn) < Math.abs(at.spin) ? WHEEL_BACK : WHEEL_OVER;
  const spin = at.spin + Math.max(-easing * seconds, Math.min(easing * seconds, over));
  const share = TURN_AT_REST + (1 - TURN_AT_REST) * Math.min(1, speedNow / (boat.speed / 2));
  // With the bow at +z, a boat turning to its right turns its heading down.
  const facing = oneTurn(at.facing - ((boat.turn * Math.PI) / 180) * share * spin * seconds);
  const headX = Math.sin(facing);
  const headZ = Math.cos(facing);
  let forward = at.vx * headX + at.vz * headZ;
  let aside = at.vx * headZ - at.vz * headX;
  const gain = (boat.speed / boat.gather) * seconds;
  const drive = (ahead > 0 ? ahead : astern ? ahead * ASTERN : 0) * boat.speed;
  if (forward < drive) forward = Math.min(drive, forward + gain);
  else {
    const loss = ahead < 0 ? (forward > 0 ? gain * BRAKE * -ahead : gain) : gain / COAST;
    // A braked boat comes to rest before it backs.
    forward = Math.max(forward > 0 ? Math.max(0, drive) : drive, forward - loss);
  }
  aside *= Math.max(0, 1 - GRIP * seconds);
  const vx = headX * forward + headZ * aside;
  const vz = headZ * forward - headX * aside;
  const dx = vx * seconds;
  const dz = vz * seconds;

  const whole: Sailing = { x: at.x + dx, z: at.z + dz, facing, vx, vz, spin };
  if (sea.allows(boat, at, whole)) return whole;
  // Up against something: slide along it if it lets the boat, and lose way.
  const slow = Math.max(0, 1 - 2.5 * seconds);
  const tries: Sailing[] = [
    { x: at.x + dx, z: at.z, facing, vx: vx * slow, vz: 0, spin },
    { x: at.x, z: at.z + dz, facing, vx: 0, vz: vz * slow, spin },
  ];
  if (Math.abs(dz) > Math.abs(dx)) tries.reverse();
  const straight: Sailing = { x: at.x + dx, z: at.z + dz, facing: at.facing, vx, vz, spin };
  const spun: Sailing = { x: at.x, z: at.z, facing, vx: 0, vz: 0, spin };
  // With way on, a boat runs on along the dock it cannot turn into.
  const running = Math.hypot(vx, vz) > FENDS_UNDER;
  tries.push(...(running ? [straight, spun] : [spun]));
  for (const there of tries) if (sea.allows(boat, at, there)) return there;
  if (turn !== 0) {
    const clear = fendOff(boat, at, whole, seconds, sea);
    if (clear) return clear;
  }
  return sea.allows(boat, at, straight) ? straight : { ...at, vx: 0, vz: 0, spin: 0 };
}

/**
 * A boat with a dock in the way of its turn is walked off it, whole, to
 * whichever side or end has most water, until it has room to turn. So nobody
 * is held in a berth.
 */
function fendOff(
  boat: Boat,
  at: Sailing,
  wanted: Sailing,
  seconds: number,
  sea: Waters,
): Sailing | undefined {
  const step = FEND_SPEED * seconds;
  const now = sea.clearance(boat, at);
  for (const facing of [wanted.facing, at.facing]) {
    let best: Sailing | undefined;
    // Only toward more water, or it would go to and fro between two docks.
    let most = now;
    for (const [side, on] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ] as const) {
      const spot = toSea({ ...at, facing }, side, on);
      const there: Sailing = { ...spot, facing, vx: 0, vz: 0, spin: wanted.spin };
      const room = sea.clearance(boat, there);
      if (room <= most || !sea.allows(boat, at, there, room)) continue;
      best = there;
      most = room;
    }
    if (best) return best;
  }
  return undefined;
}

// ---------------------------------------------------------------- decks

const over = ([minX, minZ, maxX, maxZ]: DeckPiece, x: number, z: number, grow: number): boolean =>
  x >= minX - grow && x <= maxX + grow && z >= minZ - grow && z <= maxZ + grow;

/** How high the deck is over the sea at a spot on a boat, or nothing where there is none. */
export function deckHeight(boat: Boat, x: number, z: number, slack = 0): number | undefined {
  let height: number | undefined;
  for (const piece of boat.deck) {
    if (over(piece, x, z, slack)) height = Math.max(height ?? piece[4], piece[4]);
  }
  return height;
}

/** Whether a player may stand at a spot on a boat: on its deck, clear of masts. */
export function fitsDeck(boat: Boat, x: number, z: number, slack = 0): boolean {
  if (deckHeight(boat, x, z, slack) === undefined) return false;
  return !boat.posts.some(([px, pz, near]) => Math.hypot(x - px, z - pz) < near - slack - 1e-9);
}

/** Where a player walking on a deck gets to: they slide along its edge and round its masts. */
export function walkDeck(boat: Boat, from: Spot, to: Spot): Spot {
  const height = deckHeight(boat, from.x, from.z);
  const can = (spot: Spot): boolean => {
    if (!fitsDeck(boat, spot.x, spot.z)) return false;
    const there = deckHeight(boat, spot.x, spot.z) ?? 0;
    return height === undefined || Math.abs(there - height) <= DECK_STEP;
  };
  if (can(to)) return { x: to.x, z: to.z };
  const post = boat.posts.find(([x, z, near]) => Math.hypot(to.x - x, to.z - z) < near);
  if (post) {
    // Pushed out to the edge of the mast's circle, which walks the player round it.
    const [x, z, near] = post;
    const away = Math.hypot(to.x - x, to.z - z);
    // Dead on, they pass it on one side.
    const dx = away > 0.001 ? (to.x - x) / away : 1;
    const dz = away > 0.001 ? (to.z - z) / away : 0;
    const step = Math.hypot(to.x - from.x, to.z - from.z);
    const aside = { x: x + dx * near - dz * step * 0.5, z: z + dz * near + dx * step * 0.5 };
    const round = Math.hypot(aside.x - x, aside.z - z);
    const edge = { x: x + ((aside.x - x) / round) * near, z: z + ((aside.z - z) / round) * near };
    if (can(edge)) return edge;
  }
  const alongX = { x: to.x, z: from.z };
  const alongZ = { x: from.x, z: to.z };
  const wide = Math.abs(to.x - from.x) >= Math.abs(to.z - from.z);
  for (const spot of wide ? [alongX, alongZ] : [alongZ, alongX]) if (can(spot)) return spot;
  // Somewhere no one should be, after the room put them there: back onto the deck.
  return fitsDeck(boat, from.x, from.z) ? { x: from.x, z: from.z } : nearestDeck(boat, from);
}

/** The spot on a boat's deck nearest to another spot on the boat, clear of masts. */
export function nearestDeck(boat: Boat, to: Spot): Spot {
  let best: Spot = boat.helm;
  let least = Number.POSITIVE_INFINITY;
  const offer = (spot: Spot): void => {
    const away = Math.hypot(spot.x - to.x, spot.z - to.z);
    if (away >= least || !fitsDeck(boat, spot.x, spot.z)) return;
    best = spot;
    least = away;
  };
  for (const [minX, minZ, maxX, maxZ] of boat.deck) {
    const x = Math.max(minX, Math.min(maxX, to.x));
    const z = Math.max(minZ, Math.min(maxZ, to.z));
    offer({ x, z });
    // Beside a mast that stands there.
    for (const [px, pz, near] of boat.posts) {
      if (Math.hypot(x - px, z - pz) >= near) continue;
      for (const [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        offer({ x: px + dx * near, z: pz + dz * near });
      }
    }
  }
  return best;
}

/** How far a player ashore is from a boat's deck, in metres. */
export function deckDistance(boat: Boat, at: Pose, x: number, z: number): number {
  const here = toBoat(at, x, z);
  const deck = nearestDeck(boat, here);
  return Math.hypot(deck.x - here.x, deck.z - here.z);
}

/** Where a player on deck steps ashore: the nearest place to stand, or nothing within reach. */
export function ashoreFrom(at: Pose, deck: Spot, walk: WalkMap): Spot | undefined {
  const from = toSea(at, deck.x, deck.z);
  for (let away = 0.3; away <= ASHORE_REACH + 0.001; away += 0.2) {
    for (let i = 0; i < 24; i++) {
      const angle = at.facing + (i * Math.PI) / 12;
      const x = from.x + Math.sin(angle) * away;
      const z = from.z + Math.cos(angle) * away;
      if (walk.fits(x, z) && !walk.underSpan(x, z) && !walk.crossesWall(from.x, from.z, x, z)) {
        return { x, z };
      }
    }
  }
  return undefined;
}

// ---------------------------------------------------------------- moorings

export function moored(mooring: Mooring): Pose {
  return { x: mooring.x, z: mooring.z, facing: oneTurn((mooring.turn * Math.PI) / 180) };
}

/**
 * Where a called boat lies: the first mooring that takes it and has no other
 * boat in the way, or, with all of them taken, the one with most room. Boats
 * never stop one another, so a full harbour only looks crowded.
 */
export function chooseMooring(
  boat: Boat,
  dock: BoatDock,
  others: readonly { boat: Boat; at: Pose }[],
): Mooring | undefined {
  let best: Mooring | undefined;
  let most = Number.NEGATIVE_INFINITY;
  for (const mooring of dock.moorings) {
    if (boat.length > mooring.length || boat.beam > mooring.beam) continue;
    const at = moored(mooring);
    let room = Number.POSITIVE_INFINITY;
    for (const other of others) room = Math.min(room, between(boat, at, other.boat, other.at));
    if (room > 0) return mooring;
    if (room > most) {
      most = room;
      best = mooring;
    }
  }
  return best;
}

/** How much water is between two hulls, in metres; below nothing when they overlap. */
export function between(a: Boat, atA: Pose, b: Boat, atB: Pose): number {
  let least = Number.POSITIVE_INFINITY;
  const hullB = hull(b).map(({ z, r }) => ({ ...toSea(atB, 0, z), r }));
  for (const part of hull(a)) {
    const spot = toSea(atA, 0, part.z);
    for (const other of hullB) {
      least = Math.min(least, Math.hypot(spot.x - other.x, spot.z - other.z) - part.r - other.r);
    }
  }
  return least;
}
